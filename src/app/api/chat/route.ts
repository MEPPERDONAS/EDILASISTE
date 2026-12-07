import { getSession } from "@/lib/auth";
import { runAgent } from "@/lib/legal/agent";
import type { CaseProfile, ChatMessage } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) {
    return Response.json({ error: "No autenticado" }, { status: 401 });
  }

  let body: { messages?: unknown; profile?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const messages: ChatMessage[] = Array.isArray(body.messages)
    ? (body.messages as ChatMessage[])
        .filter(
          (message) =>
            message &&
            (message.role === "user" || message.role === "assistant") &&
            typeof message.content === "string",
        )
        .slice(-16)
        .map((message) => ({
          role: message.role,
          content: message.content.slice(0, 6000),
        }))
    : [];

  const profile =
    body.profile && typeof body.profile === "object"
      ? (body.profile as CaseProfile)
      : {};

  try {
    const { analysis, message } = await runAgent(messages, profile, user.id);
    return Response.json({
      message,
      plan: analysis.plan,
      profile: analysis.profile,
      citations: analysis.citations,
      ready: analysis.ready,
      mode: analysis.mode,
    });
  } catch (error) {
    console.error("[edilasiste] chat error", error);
    return Response.json(
      { error: "No fue posible procesar la conversación. Intente de nuevo." },
      { status: 500 },
    );
  }
}
