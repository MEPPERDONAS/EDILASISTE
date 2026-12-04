import Link from "next/link";
import { ArrowRight, CalendarClock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DossierRecord, DossierStatus } from "@/lib/types";
import { DOC_TYPE_LABELS, STATUS_LABELS } from "@/lib/types";
import { deadlineState } from "@/lib/legal/deadline";
import { formatShortDate } from "@/lib/utils";

const statusTone: Record<DossierStatus, "neutral" | "green" | "gold" | "red" | "blue" | "muted"> = {
  borrador: "neutral",
  radicado: "blue",
  respondido: "green",
  cerrado: "muted",
  vencido: "red",
};

export function DossierList({ dossiers }: { dossiers: DossierRecord[] }) {
  if (dossiers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-white/60 px-5 py-10 text-center">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-forest-soft text-forest">
          <FileText className="h-5 w-5" />
        </span>
        <p className="mt-3 text-sm font-semibold">Todavía no hay expedientes</p>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted">
          Cree su primera solicitud y el agente le ayudará a diagnosticar la
          ruta, citar las normas y preparar el borrador.
        </p>
        <Link
          href="/app/nuevo"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline"
        >
          Crear una solicitud <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="divide-y divide-line">
      {dossiers.map((dossier) => {
        const deadline = deadlineState(dossier.deadline_date, dossier.status);
        return (
          <Link
            key={dossier.id}
            href={`/app/expediente/${dossier.id}`}
            className="group flex flex-col gap-2 py-3.5 transition-colors first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] tracking-wide text-muted">
                  {dossier.code}
                </span>
                <Badge tone={statusTone[dossier.status]}>
                  {STATUS_LABELS[dossier.status]}
                </Badge>
                <Badge tone="muted">{DOC_TYPE_LABELS[dossier.type]}</Badge>
              </div>
              <p className="mt-1 truncate text-sm font-medium text-ink group-hover:text-forest">
                {dossier.title}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted">
                {dossier.entity}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
              <span
                className={
                  deadline.tone === "danger"
                    ? "flex items-center gap-1 text-[10px] font-medium text-danger"
                    : deadline.tone === "warn"
                      ? "flex items-center gap-1 text-[10px] font-medium text-warn"
                      : deadline.tone === "ok"
                        ? "flex items-center gap-1 text-[10px] font-medium text-forest"
                        : "flex items-center gap-1 text-[10px] text-muted"
                }
              >
                <CalendarClock className="h-3 w-3" />
                {deadline.label}
              </span>
              <span className="text-[10px] text-muted">
                {dossier.filed_at
                  ? `Radicado ${formatShortDate(dossier.filed_at)}`
                  : `Creado ${formatShortDate(dossier.created_at)}`}
              </span>
            </div>
            <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted/40 transition-transform group-hover:translate-x-0.5 group-hover:text-forest sm:block" />
          </Link>
        );
      })}
    </div>
  );
}
