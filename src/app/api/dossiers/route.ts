import { getSession } from "@/lib/auth";
import { createDossier, listDossiers } from "@/lib/db";
import { buildDocContent } from "@/lib/legal/documents";
import type {
  CaseProfile,
  ChatMessage,
  Citation,
  DocType,
  DossierRecord,
  Plan,
} from "@/lib/types";
import { truncate, splitSentences } from "@/lib/utils";

const TYPES: DocType[] = ["peticion", "informacion", "control", "proyecto", "seguimiento"];

export async function GET() {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });
  const dossiers =
    user.role === "revisor" || user.role === "admin"
      ? listDossiers()
      : listDossiers(user.id);
  return Response.json({ dossiers });
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  let body: {
    messages?: ChatMessage[];
    profile?: CaseProfile;
    plan?: Plan;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const messages = Array.isArray(body.messages)
    ? body.messages.filter(
        (message) =>
          message &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string",
      )
    : [];
  const profile = body.profile ?? {};
  const plan = body.plan;
  if (!plan || !TYPES.includes(plan.type)) {
    return Response.json({ error: "Falta el plan jurídico" }, { status: 400 });
  }

  const userMessages = messages.filter((message) => message.role === "user");
  const firstUser = userMessages[0]?.content ?? "";
  const description =
    userMessages.map((message) => message.content).join("\n\n").slice(0, 5000) ||
    profile.topic ||
    "Solicitud elaborada con el agente EdilAsiste.";
  const firstSentence =
    splitSentences(profile.topic || description)[0] || firstUser || "Nueva solicitud";
  const title = truncate(firstSentence.replace(/…$/, ""), 110);
  const citations: Citation[] = plan.legalBasis?.length
    ? plan.legalBasis
    : [];
  const now = new Date().toISOString();

  const draft = {
    id: "",
    code: "",
    user_id: user.id,
    municipality_id: user.municipality_id,
    title,
    description,
    type: plan.type,
    status: "borrador",
    entity: plan.entity,
    objective: plan.objective,
    plan_json: JSON.stringify(plan),
    citations_json: JSON.stringify(citations),
    deadline_days: plan.deadlineDays ?? 15,
    deadline_date: null,
    filed_at: null,
    responded_at: null,
    created_at: now,
    updated_at: now,
  } satisfies DossierRecord;

  const content = buildDocContent({
    dossier: draft,
    plan,
    citations,
    user,
    municipality: user.municipality_name,
  });

  try {
    const dossier = createDossier({
      userId: user.id,
      municipalityId: user.municipality_id,
      title,
      description,
      type: plan.type,
      entity: plan.entity,
      objective: plan.objective,
      plan,
      citations,
      deadlineDays: plan.deadlineDays ?? 15,
      messages,
      document: { title: content.title, content },
    });
    return Response.json({ id: dossier.id, code: dossier.code }, { status: 201 });
  } catch (error) {
    console.error("[edilasiste] create dossier error", error);
    return Response.json(
      { error: "No fue posible crear el expediente." },
      { status: 500 },
    );
  }
}
