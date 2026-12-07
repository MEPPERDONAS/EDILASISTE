import { getSession } from "@/lib/auth";
import { searchOfficialNorms } from "@/lib/official-norm-search";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(request: Request) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const rawQuery = new URL(request.url).searchParams.get("q") ?? "";
  const query = rawQuery.trim().replace(/\s+/g, " ");
  if (query.length < 2 || query.length > 180) {
    return Response.json(
      { error: "Escriba una búsqueda de 2 a 180 caracteres." },
      { status: 400 },
    );
  }

  const result = await searchOfficialNorms(query);
  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}
