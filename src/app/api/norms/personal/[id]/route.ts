import { getSession } from "@/lib/auth";
import { deletePersonalNormArticle } from "@/lib/db";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const { id } = await context.params;
  try {
    const deleted = deletePersonalNormArticle(user.id, id);
    if (!deleted) {
      return Response.json(
        { error: "No se encontró el artículo en su corpus personal." },
        { status: 404 },
      );
    }
    return Response.json({ deleted: true });
  } catch (error) {
    console.error("No se pudo eliminar el artículo personal:", error);
    return Response.json(
      { error: "No se pudo eliminar el artículo. Inténtelo de nuevo." },
      { status: 500 },
    );
  }
}
