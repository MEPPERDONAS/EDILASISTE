import { getSession } from "@/lib/auth";
import {
  addNote,
  closeDossier,
  fileDossier,
  getDossier,
  getDossierEvents,
  respondDossier,
} from "@/lib/db";
import { todayISO } from "@/lib/utils";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/dossiers/[id]">,
) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await ctx.params;
  const dossier = getDossier(id);
  if (!dossier) return Response.json({ error: "No encontrado" }, { status: 404 });
  if (user.role === "edil" && dossier.user_id !== user.id) {
    return Response.json({ error: "Sin permiso" }, { status: 403 });
  }
  return Response.json({ dossier, events: getDossierEvents(id) });
}

export async function PATCH(
  request: Request,
  ctx: RouteContext<"/api/dossiers/[id]">,
) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await ctx.params;
  const dossier = getDossier(id);
  if (!dossier) return Response.json({ error: "No encontrado" }, { status: 404 });
  if (user.role === "edil" && dossier.user_id !== user.id) {
    return Response.json({ error: "Sin permiso" }, { status: 403 });
  }

  let body: { action?: string; filedAt?: string; note?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Cuerpo inválido" }, { status: 400 });
  }

  try {
    switch (body.action) {
      case "file": {
        const filedAt =
          body.filedAt && /^\d{4}-\d{2}-\d{2}$/.test(body.filedAt)
            ? body.filedAt
            : todayISO();
        const updated = fileDossier(id, filedAt);
        return Response.json({ dossier: updated, events: getDossierEvents(id) });
      }
      case "respond": {
        const updated = respondDossier(id, (body.note ?? "").slice(0, 1200));
        return Response.json({ dossier: updated, events: getDossierEvents(id) });
      }
      case "close": {
        const updated = closeDossier(id, (body.note ?? "").slice(0, 1200));
        return Response.json({ dossier: updated, events: getDossierEvents(id) });
      }
      case "note": {
        if (!body.note?.trim()) {
          return Response.json({ error: "La nota está vacía" }, { status: 400 });
        }
        addNote(id, body.note.slice(0, 1200));
        return Response.json({ dossier: getDossier(id), events: getDossierEvents(id) });
      }
      default:
        return Response.json({ error: "Acción no válida" }, { status: 400 });
    }
  } catch (error) {
    console.error("[edilasiste] dossier action error", error);
    return Response.json(
      { error: "No fue posible actualizar el expediente." },
      { status: 500 },
    );
  }
}
