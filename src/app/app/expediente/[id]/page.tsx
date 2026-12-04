import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  FileText,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CitationCard } from "@/components/citation-card";
import { DossierActions } from "@/components/dossier-actions";
import { DossierTabs } from "@/components/dossier-tabs";
import { Badge } from "@/components/ui/badge";
import { requireSession } from "@/lib/auth";
import {
  getDossier,
  getDossierDocument,
  getDossierEvents,
  getDossierMessages,
} from "@/lib/db";
import { deadlineState } from "@/lib/legal/deadline";
import { planFromJson } from "@/lib/legal/documents";
import type { Citation, DocContent, DossierStatus } from "@/lib/types";
import { DOC_TYPE_LABELS, STATUS_LABELS } from "@/lib/types";
import { formatDate, safeJson } from "@/lib/utils";

const statusTone: Record<DossierStatus, "neutral" | "green" | "gold" | "red" | "blue" | "muted"> = {
  borrador: "neutral",
  radicado: "blue",
  respondido: "green",
  cerrado: "muted",
  vencido: "red",
};

export default async function DossierPage(props: PageProps<"/app/expediente/[id]">) {
  const user = await requireSession();
  const { id } = await props.params;
  const dossier = getDossier(id);
  if (!dossier) notFound();
  if (user.role === "edil" && dossier.user_id !== user.id) notFound();

  const plan = planFromJson(dossier.plan_json);
  const citations = safeJson<Citation[]>(dossier.citations_json, plan.legalBasis ?? []);
  const messages = getDossierMessages(dossier.id);
  const events = getDossierEvents(dossier.id);
  const documentRecord = getDossierDocument(dossier.id);
  const document = documentRecord
    ? {
        id: documentRecord.id,
        title: documentRecord.title,
        content: JSON.parse(documentRecord.content_json) as DocContent,
      }
    : null;
  const deadline = deadlineState(dossier.deadline_date, dossier.status);
  const deadlineClass =
    deadline.tone === "danger"
      ? "border-danger/30 bg-danger-soft text-danger"
      : deadline.tone === "warn"
        ? "border-gold/40 bg-gold-soft text-[#7a5c12]"
        : deadline.tone === "ok"
          ? "border-forest/20 bg-forest-soft text-forest"
          : "border-line bg-[#fbfaf6] text-muted";

  return (
    <AppShell
      title={dossier.code}
      subtitle={`${DOC_TYPE_LABELS[dossier.type]} · ${dossier.entity}`}
    >
      <div className="mx-auto max-w-6xl space-y-5">
        <Link
          href="/app/expedientes"
          className="inline-flex items-center gap-1.5 text-[11px] text-muted transition-colors hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Volver a expedientes
        </Link>

        <section className="paper-card overflow-hidden">
          <div className="grid gap-5 p-5 lg:grid-cols-[1.5fr_1fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone={statusTone[dossier.status]}>
                  {STATUS_LABELS[dossier.status]}
                </Badge>
                <Badge tone="green">{DOC_TYPE_LABELS[dossier.type]}</Badge>
                <span className="font-mono text-[10px] text-muted">{dossier.code}</span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-semibold leading-snug tracking-tight">
                {dossier.title}
              </h2>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                <Building2 className="h-3.5 w-3.5" /> {dossier.entity}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted">
                <CalendarClock className="h-3.5 w-3.5" />
                Creado el {formatDate(dossier.created_at)}
                {dossier.filed_at
                  ? ` · Radicado el ${formatDate(dossier.filed_at)}`
                  : " · Sin radicar"}
              </p>
            </div>
            <div className={`rounded-xl border p-4 ${deadlineClass}`}>
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] opacity-80">
                <CalendarClock className="h-3.5 w-3.5" /> Control del término
              </p>
              <p className="mt-1.5 font-display text-xl font-semibold">
                {deadline.label}
              </p>
              {dossier.deadline_date && (
                <p className="mt-0.5 text-[11px] opacity-80">
                  Fecha límite: {formatDate(dossier.deadline_date)}
                </p>
              )}
              {!dossier.filed_at && (
                <p className="mt-0.5 text-[11px] opacity-80">
                  Radique y registre la fecha para activar el cálculo.
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <DossierTabs
            dossier={dossier}
            plan={plan}
            citations={citations}
            document={document}
            messages={messages}
            events={events}
          />

          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <Scale className="h-4 w-4 text-forest" /> Plan jurídico
              </h2>
              <p className="mt-2 text-[11px] leading-relaxed text-[#4d544e]">
                {plan.objective}
              </p>
              <div className="mt-3">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-muted">
                  <span>Preparación</span>
                  <span>{plan.readiness}%</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#ece8dd]">
                  <div
                    className="h-full rounded-full bg-forest"
                    style={{ width: `${Math.max(4, plan.readiness)}%` }}
                  />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between rounded-lg border border-line bg-[#fbfaf6] px-3 py-2">
                  <span className="text-[10px] text-muted">Término</span>
                  <span className="text-[11px] font-medium text-ink">
                    {plan.deadlineLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-line bg-[#fbfaf6] px-3 py-2">
                  <span className="text-[10px] text-muted">Fuentes</span>
                  <span className="text-[11px] font-medium text-ink">
                    {citations.length} normas / artículos
                  </span>
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                {citations.slice(0, 2).map((citation) => (
                  <CitationCard key={citation.id} citation={citation} compact />
                ))}
              </div>
            </div>

            <div className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="h-4 w-4 text-forest" /> Acciones
              </h2>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                Registre la radicación, la respuesta o una nota de seguimiento.
              </p>
              <div className="mt-3">
                <DossierActions dossier={dossier} />
              </div>
            </div>

            <div className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <FileText className="h-4 w-4 text-forest" /> Datos del expediente
              </h2>
              <dl className="mt-3 space-y-2 text-[11px]">
                {[
                  ["Código", dossier.code],
                  ["Tipo", DOC_TYPE_LABELS[dossier.type]],
                  ["Estado", STATUS_LABELS[dossier.status]],
                  ["Entidad", dossier.entity],
                  ["Municipio", user.municipality_name],
                  ["Creado", formatDate(dossier.created_at)],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="shrink-0 text-muted">{label}</dt>
                    <dd className="text-right font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
