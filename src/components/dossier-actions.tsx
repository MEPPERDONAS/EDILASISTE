"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CalendarCheck2,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  NotebookPen,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DossierRecord } from "@/lib/types";
import { formatDate, todayISO } from "@/lib/utils";

export function DossierActions({ dossier }: { dossier: DossierRecord }) {
  const router = useRouter();
  const [filedAt, setFiledAt] = React.useState(todayISO());
  const [note, setNote] = React.useState("");
  const [panel, setPanel] = React.useState<"respond" | "note" | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    setBusy(action);
    setError(null);
    try {
      const response = await fetch(`/api/dossiers/${dossier.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "No fue posible actualizar el expediente.");
      }
      setNote("");
      setPanel(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      {error && (
        <p className="rounded-lg bg-danger-soft px-2.5 py-1.5 text-[11px] text-danger">
          {error}
        </p>
      )}

      {dossier.status === "borrador" && (
        <div className="space-y-2">
          <label className="block text-[10px] font-semibold uppercase tracking-wide text-muted">
            Fecha de radicación
          </label>
          <input
            type="date"
            value={filedAt}
            onChange={(event) => setFiledAt(event.target.value)}
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-forest/40 focus:ring-2 focus:ring-forest/10"
          />
          <Button
            onClick={() => void act("file", { filedAt })}
            disabled={busy !== null}
            className="w-full"
          >
            {busy === "file" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CalendarCheck2 className="h-4 w-4" />
            )}
            Marcar como radicado
          </Button>
          <p className="text-[10px] leading-relaxed text-muted">
            Al radicar, el sistema calculará el vencimiento de{" "}
            {dossier.deadline_days > 0 ? `${dossier.deadline_days} días hábiles` : "trámite"}.
          </p>
        </div>
      )}

      {(dossier.status === "radicado" || dossier.status === "respondido") && (
        <div className="space-y-2">
          <Button
            onClick={() => setPanel(panel === "respond" ? null : "respond")}
            variant="secondary"
            className="w-full"
          >
            <CheckCircle2 className="h-4 w-4" />
            Registrar respuesta
          </Button>
          <Button
            onClick={() => setPanel(panel === "note" ? null : "note")}
            variant="outline"
            className="w-full"
          >
            <NotebookPen className="h-4 w-4" />
            Agregar nota de seguimiento
          </Button>
          {dossier.status === "radicado" && (
            <Button
              onClick={() => void act("close", { note: "Expediente cerrado por el edil." })}
              disabled={busy !== null}
              variant="ghost"
              className="w-full text-muted"
            >
              {busy === "close" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              Cerrar expediente
            </Button>
          )}
        </div>
      )}

      {dossier.status === "cerrado" && (
        <div className="rounded-xl border border-line bg-[#fbfaf6] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-forest">
            <CheckCircle2 className="h-3.5 w-3.5" /> Expediente cerrado
          </p>
          {dossier.responded_at && (
            <p className="mt-1 text-[10px] text-muted">
              Respondido el {formatDate(dossier.responded_at)}
            </p>
          )}
        </div>
      )}

      {panel && (
        <div className="rounded-xl border border-line bg-[#fbfaf6] p-3">
          <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
            <MessageSquarePlus className="h-3 w-3" />
            {panel === "respond" ? "Respuesta de la entidad" : "Nota de seguimiento"}
          </label>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            placeholder={
              panel === "respond"
                ? "Resuma la respuesta, la fecha y los compromisos de la entidad…"
                : "Registre una gestión, una llamada o un documento recibido…"
            }
            className="mt-2 w-full resize-none rounded-lg border border-line bg-white px-3 py-2 text-xs leading-relaxed outline-none focus:border-forest/40 focus:ring-2 focus:ring-forest/10"
          />
          <Button
            onClick={() => void act(panel === "respond" ? "respond" : "note", { note })}
            disabled={busy !== null || !note.trim()}
            size="sm"
            className="mt-2 w-full"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Guardar
          </Button>
        </div>
      )}
    </div>
  );
}
