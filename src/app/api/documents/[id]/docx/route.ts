import { getSession } from "@/lib/auth";
import { getDocumentById, getDossier } from "@/lib/db";
import { documentFileName, generateDocx } from "@/lib/legal/documents";
import type { DocContent } from "@/lib/types";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/documents/[id]/docx">,
) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await ctx.params;
  const document = getDocumentById(id);
  if (!document) return Response.json({ error: "No encontrado" }, { status: 404 });
  const dossier = getDossier(document.dossier_id);
  if (!dossier) return Response.json({ error: "No encontrado" }, { status: 404 });
  if (user.role === "edil" && dossier.user_id !== user.id) {
    return Response.json({ error: "Sin permiso" }, { status: 403 });
  }

  const content = JSON.parse(document.content_json) as DocContent;
  const buffer = await generateDocx(content);
  const name = documentFileName(content, "docx");

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "no-store",
    },
  });
}
