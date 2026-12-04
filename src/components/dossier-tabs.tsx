"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Download,
  FileText,
  History,
  LayoutList,
  MessageSquare,
  NotebookPen,
  Scale,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { CitationCard } from "@/components/citation-card";
import { Markdown } from "@/components/markdown";
import type {
  Citation,
  DocContent,
  DossierRecord,
  EventRecord,
  Plan,
} from "@/lib/types";
import { DOC_SECTION_LABELS, DOC_TYPE_LABELS } from "@/lib/types";
import { cn, formatDate, safeJson } from "@/lib/utils";

type Tab = "resumen" | "documento" | "conversacion" | "seguimiento";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "resumen", label: "Resumen", icon: LayoutList },
  { id: "documento", label: "Documento", icon: FileText },
  { id: "conversacion", label: "Conversación", icon: MessageSquare },
  { id: "seguimiento", label: "Seguimiento", icon: History },
];

function eventIcon(type: string) {
  switch (type) {
    case "creacion":
      return Sparkles;
    case "radicacion":
      return CalendarCheck2;
    case "vencimiento":
      return Clock3;
    case "respuesta":
      return CheckCircle2;
    case "cierre":
      return XCircle;
    default:
      return NotebookPen;
  }
}

function eventTone(type: string) {
  switch (type) {
    case "radicacion":
      return "bg-[#e8f0f5] text-[#1d5b79]";
    case "vencimiento":
      return "bg-gold-soft text-[#8a6417]";
    case "respuesta":
      return "bg-forest-soft text-forest";
    case "cierre":
      return "bg-[#f0eee7] text-[#5b625c]";
    default:
      return "bg-forest-soft text-forest";
  }
}

function DocumentPreview({ content }: { content: DocContent }) {
  const labels = DOC_SECTION_LABELS[content.kind];
  return (
    <div className="paper-sheet mx-auto max-w-[760px] px-7 py-9 sm:px-12 sm:py-12">
      <div className="text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-forest">
          Junta Administradora Local
        </p>
        <p className="mt-0.5 text-[9px] text-muted">{content.city} · Colombia</p>
        <h2 className="mt-6 font-display text-lg font-bold uppercase tracking-wide text-ink">
          {content.title}
        </h2>
        <p className="mt-1 text-[9px] italic text-muted">
          Documento borrador para revisión y firma
        </p>
      </div>
      <p className="mt-7 text-right text-[11px] text-ink">
        {content.city}, {content.date}
      </p>
      <div className="mt-5 text-[11px] leading-relaxed text-ink">
        <p className="font-semibold">Señores</p>
        <p className="font-semibold">{content.addressee}</p>
        <p>Ciudad</p>
        <p className="mt-4">
          <span className="font-semibold">Asunto: </span>
          {content.subject}
        </p>
        <p className="mt-4">Respetados señores:</p>
        <p className="mt-2 text-justify">{content.intro}</p>

        <h3 className="mt-5 border-b border-gold/50 pb-1 text-[10px] font-bold uppercase tracking-wide text-forest">
          {labels.facts}
        </h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-justify">
          {content.facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </ol>

        <h3 className="mt-5 border-b border-gold/50 pb-1 text-[10px] font-bold uppercase tracking-wide text-forest">
          {labels.basis}
        </h3>
        <div className="mt-2 space-y-2 text-justify">
          {content.legalBasis.map((basis) => (
            <p key={basis.label}>
              <span className="font-semibold">{basis.label}. </span>
              {basis.text}
            </p>
          ))}
        </div>

        <h3 className="mt-5 border-b border-gold/50 pb-1 text-[10px] font-bold uppercase tracking-wide text-forest">
          {labels.requests}
        </h3>
        <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-justify">
          {content.requests.map((request) => (
            <li key={request}>{request}</li>
          ))}
        </ol>

        <h3 className="mt-5 border-b border-gold/50 pb-1 text-[10px] font-bold uppercase tracking-wide text-forest">
          Anexos
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-4">
          {content.evidence.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <p className="mt-5 text-justify">{content.closing}</p>
        <div className="mt-10">
          <div className="h-px w-56 bg-[#8a8f89]" />
          <p className="mt-1.5 font-semibold">{content.signature.name}</p>
          <p className="text-[10px] text-muted">{content.signature.role}</p>
          <p className="text-[10px] text-muted">{content.signature.jal}</p>
          <p className="text-[10px] text-muted">{content.signature.email}</p>
        </div>
        <p className="mt-6 border-t border-line pt-2 text-[8px] italic leading-relaxed text-muted">
          {content.disclaimer}
        </p>
      </div>
    </div>
  );
}

export function DossierTabs({
  dossier,
  plan,
  citations,
  document,
  messages,
  events,
}: {
  dossier: DossierRecord;
  plan: Plan;
  citations: Citation[];
  document: { id: string; title: string; content: DocContent } | null;
  messages: {
    id: string;
    role: "user" | "assistant";
    content: string;
    citations_json: string | null;
    created_at: string;
  }[];
  events: EventRecord[];
}) {
  const [tab, setTab] = React.useState<Tab>("resumen");

  return (
    <div>
      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-white p-1">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-medium transition-colors",
                active
                  ? "bg-forest text-white"
                  : "text-muted hover:bg-forest-soft/50 hover:text-forest",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "resumen" && (
        <div className="space-y-4">
          <div className="paper-card p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-gold" /> Objetivo de la solicitud
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4d544e]">{plan.objective}</p>
            <p className="mt-2 rounded-lg border border-line bg-[#fbfaf6] px-3 py-2 text-[11px] leading-relaxed text-muted">
              {plan.summary}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="paper-card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                Peticiones
              </h3>
              <ul className="mt-2 space-y-2">
                {plan.requests.map((request) => (
                  <li key={request} className="flex gap-2 text-[11px] leading-snug text-[#4d544e]">
                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-forest/60" />
                    {request}
                  </li>
                ))}
              </ul>
            </div>
            <div className="paper-card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
                Evidencia y anexos
              </h3>
              <ul className="mt-2 space-y-2">
                {plan.evidence.map((item) => (
                  <li key={item} className="flex gap-2 text-[11px] leading-snug text-[#4d544e]">
                    <FileText className="mt-0.5 h-3 w-3 shrink-0 text-[#1d5b79]/60" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="paper-card p-5">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
              <Scale className="h-3.5 w-3.5" /> Fuentes normativas ({citations.length})
            </h3>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {citations.map((citation) => (
                <CitationCard key={citation.id} citation={citation} />
              ))}
            </div>
          </div>

          {plan.risks.length > 0 && (
            <div className="paper-card border-gold/30 bg-gold-soft/30 p-5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#7a5c12]">
                <AlertTriangle className="h-3.5 w-3.5" /> Riesgos y advertencias
              </h3>
              <ul className="mt-2 space-y-1.5">
                {plan.risks.map((risk) => (
                  <li key={risk} className="text-[11px] leading-relaxed text-[#6b5a2a]">
                    • {risk}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {tab === "documento" && (
        <div className="space-y-3">
          <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold">{document?.title ?? "Borrador del documento"}</p>
              <p className="text-[11px] text-muted">
                {DOC_TYPE_LABELS[dossier.type]} · revísalo antes de firmar y radicar.
              </p>
            </div>
            {document && (
              <div className="flex flex-wrap gap-2">
                <a
                  href={`/api/documents/${document.id}/docx`}
                  className={buttonClasses("primary", "sm")}
                >
                  <Download className="h-3.5 w-3.5" /> DOCX
                </a>
                <a
                  href={`/api/documents/${document.id}/pdf`}
                  className={buttonClasses("outline", "sm")}
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </a>
              </div>
            )}
          </div>
          {document ? (
            <DocumentPreview content={document.content} />
          ) : (
            <div className="paper-card p-8 text-center text-sm text-muted">
              No se encontró el documento de este expediente.
            </div>
          )}
        </div>
      )}

      {tab === "conversacion" && (
        <div className="paper-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Conversación original</h2>
            <Badge tone="muted">{messages.length} mensajes</Badge>
          </div>
          <div className="space-y-4">
            {messages.map((message) => {
              const messageCitations = safeJson<Citation[]>(message.citations_json, []);
              return (
                <div
                  key={message.id}
                  className={cn(
                    "flex gap-2.5",
                    message.role === "user" && "flex-row-reverse",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full",
                      message.role === "assistant"
                        ? "bg-forest text-white"
                        : "bg-[#e8f0f5] text-[#1d5b79]",
                    )}
                  >
                    {message.role === "assistant" ? (
                      <Scale className="h-3.5 w-3.5" />
                    ) : (
                      <MessageSquare className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-3.5 py-2.5",
                      message.role === "assistant"
                        ? "rounded-tl-sm border border-line bg-[#fbfaf6]"
                        : "rounded-tr-sm bg-forest text-white",
                    )}
                  >
                    {message.role === "assistant" ? (
                      <>
                        <Markdown text={message.content} />
                        {messageCitations.length > 0 && (
                          <div className="mt-2 space-y-1.5 border-t border-line pt-2">
                            {messageCitations.slice(0, 3).map((citation) => (
                              <CitationCard key={citation.id} citation={citation} compact />
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">
                        {message.content}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "seguimiento" && (
        <div className="space-y-4">
          <div className="paper-card p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <History className="h-4 w-4 text-forest" /> Línea de tiempo
            </h2>
            <div className="mt-4 space-y-0">
              {events.map((event, index) => {
                const Icon = eventIcon(event.type);
                return (
                  <div key={event.id} className="relative flex gap-3 pb-5 last:pb-0">
                    {index < events.length - 1 && (
                      <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-line" />
                    )}
                    <span
                      className={cn(
                        "relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full",
                        eventTone(event.type),
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-ink">{event.title}</p>
                        <span className="text-[9px] text-muted">
                          {formatDate(event.created_at, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      {event.description && (
                        <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                          {event.description}
                        </p>
                      )}
                      {event.due_date && (
                        <p className="mt-0.5 text-[10px] text-[#8a6417]">
                          Fecha límite: {formatDate(event.due_date)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="paper-card p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Siguiente paso sugerido
            </h3>
            <p className="mt-2 text-[11px] leading-relaxed text-[#4d544e]">
              {dossier.status === "borrador"
                ? "Revise el documento, descárguelo y radíquelo. Luego registre la fecha para activar el control del término."
                : dossier.status === "radicado"
                  ? "Controle el vencimiento. Si la entidad no responde en el término, evalúe insistencia, tutela o control político."
                  : dossier.status === "respondido"
                    ? "Registre el resultado y cierre el expediente, o evalúe si la respuesta satisface la solicitud."
                    : "El expediente está cerrado. Conserve el radicado y los soportes para la rendición de cuentas."}
            </p>
            <Link
              href="/app/nuevo"
              className={buttonClasses("secondary", "sm", "mt-3")}
            >
              Crear otra solicitud
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
