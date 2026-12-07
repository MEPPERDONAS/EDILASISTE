import { z } from "zod";
import { getSession } from "@/lib/auth";
import { savePersonalNormArticle } from "@/lib/db";
import { normalizeOfficialNormUrl } from "@/lib/official-norm-search";

export const runtime = "nodejs";

const yearMax = new Date().getFullYear() + 1;
const ArticleSchema = z.object({
  source: z.enum(["suin", "funcionpublica", "popayan"]),
  title: z.string().trim().min(1).max(400),
  url: z.string().url().max(2000),
  summary: z.string().trim().max(1200),
  code: z.string().trim().min(1).max(100),
  type: z.string().trim().min(2).max(80),
  scope: z.enum(["nacional", "municipal"]),
  year: z.number().int().min(1800).max(yearMax),
  entity: z.string().trim().min(2).max(160),
  article: z.string().trim().min(1).max(100),
  articleTitle: z.string().trim().min(2).max(250),
  articleText: z.string().trim().min(20).max(20000),
  topics: z.string().trim().min(2).max(300),
  confirmedOfficialText: z.literal(true),
});

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  const parsed = ArticleSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Complete los datos y confirme el texto oficial del artículo." },
      { status: 400 },
    );
  }

  const url = normalizeOfficialNormUrl(parsed.data.source, parsed.data.url);
  if (!url) {
    return Response.json(
      { error: "Solo se aceptan enlaces HTTPS de las fuentes oficiales seleccionadas." },
      { status: 400 },
    );
  }

  try {
    const result = savePersonalNormArticle({
      source: parsed.data.source,
      code: parsed.data.code,
      title: parsed.data.title,
      type: parsed.data.type,
      scope: parsed.data.scope,
      year: parsed.data.year,
      entity: parsed.data.entity,
      url,
      summary: parsed.data.summary,
      article: parsed.data.article,
      articleTitle: parsed.data.articleTitle,
      articleText: parsed.data.articleText,
      topics: parsed.data.topics,
      userId: user.id,
    });
    return Response.json(result, { status: result.created ? 201 : 200 });
  } catch (error) {
    console.error("No se pudo guardar el artículo en el corpus personal:", error);
    return Response.json(
      { error: "No se pudo guardar el artículo. Inténtelo de nuevo." },
      { status: 500 },
    );
  }
}
