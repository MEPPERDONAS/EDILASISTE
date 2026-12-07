import { getSession } from "@/lib/auth";
import { searchArticles } from "@/lib/db";

export async function GET(request: Request) {
  const user = await getSession();
  const url = new URL(request.url);
  const query = url.searchParams.get("q") ?? "";
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 8) || 8, 20);
  if (!query.trim()) return Response.json({ results: [] });
  const results = searchArticles(query, limit, user?.id);
  return Response.json({ results });
}
