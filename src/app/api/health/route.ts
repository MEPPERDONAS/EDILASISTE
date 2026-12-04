import { llmMode } from "@/lib/ai/provider";
import { getCorpusStats } from "@/lib/db";

export async function GET() {
  return Response.json({
    ok: true,
    app: "EdilAsiste Cauca",
    mode: llmMode(),
    corpus: getCorpusStats(),
    timestamp: new Date().toISOString(),
  });
}
