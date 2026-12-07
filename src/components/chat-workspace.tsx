"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Circle,
  Clock3,
  ExternalLink,
  FileText,
  Loader2,
  MessageSquare,
  RefreshCw,
  Scale,
  Send,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Markdown } from "@/components/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  CaseProfile,
  ChatMessage,
  ChatResponse,
  Citation,
  DocType,
  Plan,
  User,
} from "@/lib/types";
import { DOC_TYPE_LABELS } from "@/lib/types";
import { cn, formatDate, todayISO } from "@/lib/utils";
import { addBusinessDays } from "@/lib/legal/deadline";

const SUGGESTIONS = [
  {
    label: "Alcantarillado sin respuesta",
    text: "En la comuna 5 llevamos meses sin respuesta sobre el estado del alcantarillado. Adjunto fotos y oficios radicados desde enero de 2025.",
  },
  {
    label: "Copias de un contrato",
    text: "Solicito copia del contrato y de los estudios previos de la obra del parque de mi comuna, con el estado de ejecución y los pagos realizados.",
  },
  {
    label: "Citar al secretario",
    text: "Quiero citar al secretario de infraestructura para que explique por qué no se ha ejecutado el mantenimiento de las vías de la comuna 8.",
  },
  {
    label: "Proyecto de resolución",
    text: "Quiero radicar un proyecto de resolución de la JAL para priorizar el presupuesto participativo de la comuna en seguridad y espacio público.",
  },
];

function introFor(initialType?: DocType) {
  if (initialType) {
    return `Vamos a preparar un **${DOC_TYPE_LABELS[initialType]}**. Cuénteme el caso con el mayor detalle posible: qué ocurre, a quién afecta, qué ha intentado y qué resultado busca. Yo le ayudaré con la ruta, la competencia y los fundamentos.`;
  }
  return [
    "Hola, soy **EdilAsiste**, su asistente jurídico para el piloto de Popayán.",
    "",
    "Cuénteme qué situación quiere atender. Le ayudaré a identificar la ruta correcta, la entidad competente, las normas aplicables y el documento.",
    "",
    "Puede escribir con sus palabras. Si quiere, empiece con uno de los casos de abajo.",
  ].join("\n");
}

function CitationMini({ citation }: { citation: Citation }) {
  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noreferrer"
      className="group flex items-start gap-2 rounded-lg border border-line bg-[#fbfaf6] px-2.5 py-2 transition-colors hover:border-forest/30 hover:bg-forest-soft/40"
    >
      <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest/70" />
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-forest">
          {citation.normCode}
          <span className="font-normal normal-case text-muted">· {citation.article}</span>
          {citation.isPersonal && (
            <span className="rounded-full bg-gold-soft px-1.5 py-0.5 text-[8px] font-medium normal-case text-[#8a6417]">
              Mi corpus · por verificar
            </span>
          )}
          <ExternalLink className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-60" />
        </span>
        <span className="mt-0.5 line-clamp-2 block text-[11px] leading-snug text-[#5b625c]">
          {citation.text}
        </span>
      </span>
    </a>
  );
}

function ReadinessBar({ value }: { value: number }) {
  const color =
    value >= 65 ? "bg-forest" : value >= 40 ? "bg-gold" : "bg-[#c07a5e]";
  return (
    <div>
      <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wide text-muted">
        <span>Preparación del caso</span>
        <span>{value}%</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#ece8dd]">
        <div
          className={cn("h-full rounded-full transition-all duration-500", color)}
          style={{ width: `${Math.max(4, value)}%` }}
        />
      </div>
    </div>
  );
}

function PlanPanel({
  plan,
  ready,
  creating,
  onCreate,
  onReset,
}: {
  plan: Plan | null;
  ready: boolean;
  creating: boolean;
  onCreate: () => void;
  onReset: () => void;
}) {
  if (!plan) {
    return (
      <div className="paper-card p-5">
        <div className="flex items-center gap-2 text-forest">
          <Sparkles className="h-4 w-4" />
          <h2 className="text-sm font-semibold">Plan de la solicitud</h2>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          A medida que converse con el agente, aquí aparecerá el plan jurídico:
          tipo de solicitud, entidad competente, fundamentos, peticiones,
          término y riesgos.
        </p>
        <div className="mt-5 space-y-2.5">
          {[
            "Diagnóstico del caso",
            "Verificación de competencia",
            "Normas y artículos aplicables",
            "Borrador y anexos",
            "Radicación y seguimiento",
          ].map((step, index) => (
            <div key={step} className="flex items-center gap-2.5 text-xs text-muted">
              <span className="grid h-5 w-5 place-items-center rounded-full border border-line bg-white text-[10px] font-semibold text-forest/60">
                {index + 1}
              </span>
              {step}
            </div>
          ))}
        </div>
        <div className="mt-5 rounded-xl border border-dashed border-line bg-[#fbfaf6] p-3 text-[11px] leading-relaxed text-muted">
          <strong className="text-ink">Consejo:</strong> describa hechos,
          fechas, entidad y qué ha intentado. Con eso el agente puede citar
          normas y calcular el término.
        </div>
      </div>
    );
  }

  const deadlineDate =
    plan.deadlineDays > 0
      ? addBusinessDays(todayISO(), plan.deadlineDays)
      : null;

  return (
    <div className="space-y-3">
      <div className="paper-card overflow-hidden">
        <div className="border-b border-line bg-forest px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-soft/90">
              Plan jurídico
            </span>
            <Badge tone="gold" className="border-white/20 bg-white/10 text-gold-soft">
              {plan.typeLabel}
            </Badge>
          </div>
          <h2 className="mt-2 font-display text-lg leading-snug">{plan.entity}</h2>
          <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-white/65">
            {plan.objective}
          </p>
        </div>

        <div className="space-y-4 p-4">
          <ReadinessBar value={plan.readiness} />

          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
              <Building2 className="h-3 w-3" /> Entidad destinataria
            </p>
            <p className="mt-1 text-xs leading-snug text-ink">{plan.entity}</p>
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
              <Clock3 className="h-3 w-3" /> Término estimado
            </p>
            <p className="mt-1 text-xs font-medium text-ink">{plan.deadlineLabel}</p>
            {deadlineDate && (
              <p className="text-[11px] text-muted">
                Si radica hoy: {formatDate(deadlineDate)}
              </p>
            )}
            <p className="mt-0.5 text-[10px] leading-snug text-muted">{plan.deadlineBasis}</p>
          </div>

          {plan.missing.length > 0 && (
            <div className="rounded-xl border border-gold/30 bg-gold-soft/50 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#7a5c12]">
                <Circle className="h-3 w-3" /> Falta confirmar
              </p>
              <ul className="mt-1.5 space-y-1">
                {plan.missing.map((item) => (
                  <li key={item} className="flex gap-1.5 text-[11px] leading-snug text-[#6b5a2a]">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-gold" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
              <FileText className="h-3 w-3" /> Peticiones propuestas
            </p>
            <ul className="mt-1.5 space-y-1.5">
              {plan.requests.slice(0, 3).map((request) => (
                <li key={request} className="flex gap-2 text-[11px] leading-snug text-[#4d544e]">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-forest/60" />
                  {request}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
              <Scale className="h-3 w-3" /> Fuentes citadas ({plan.legalBasis.length})
            </p>
            <div className="mt-1.5 space-y-1.5">
              {plan.legalBasis.slice(0, 3).map((citation) => (
                <CitationMini key={citation.id} citation={citation} />
              ))}
            </div>
          </div>

          {plan.risks.length > 0 && (
            <details className="group rounded-xl border border-line bg-[#fbfaf6] p-3">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
                <AlertTriangle className="h-3 w-3" /> Riesgos y advertencias
                <span className="ml-auto text-[10px] text-muted group-open:hidden">Ver</span>
              </summary>
              <ul className="mt-2 space-y-1.5">
                {plan.risks.map((risk) => (
                  <li key={risk} className="text-[11px] leading-snug text-[#5b625c]">
                    • {risk}
                  </li>
                ))}
              </ul>
            </details>
          )}

          <div className="space-y-2 pt-1">
            <Button
              onClick={onCreate}
              disabled={creating}
              className="w-full"
              variant={ready ? "primary" : "outline"}
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {creating ? "Generando expediente…" : "Crear expediente y borrador"}
            </Button>
            {!ready && (
              <p className="text-center text-[10px] leading-snug text-muted">
                Puede crearlo ahora o completar el diagnóstico para un documento
                más preciso.
              </p>
            )}
            <button
              type="button"
              onClick={onReset}
              className="flex w-full items-center justify-center gap-1.5 py-1 text-[10px] text-muted hover:text-ink"
            >
              <RefreshCw className="h-3 w-3" /> Reiniciar conversación
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChatWorkspace({
  user,
  initialType,
}: {
  user: User;
  initialType?: DocType;
}) {
  const router = useRouter();
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    { role: "assistant", content: introFor(initialType) },
  ]);
  const [profile, setProfile] = React.useState<CaseProfile>(
    initialType ? { type: initialType } : {},
  );
  const [plan, setPlan] = React.useState<Plan | null>(null);
  const [ready, setReady] = React.useState(false);
  const [mode, setMode] = React.useState<"ia" | "demo">("demo");
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, loading]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setError(null);
    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: trimmed },
    ];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          profile,
        }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "No fue posible procesar el mensaje.");
      }
      const data = (await response.json()) as ChatResponse;
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.message,
          citations: data.citations,
        },
      ]);
      setPlan(data.plan);
      setProfile(data.profile);
      setReady(data.ready);
      setMode(data.mode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión.");
      setMessages((current) => current.slice(0, -1));
    } finally {
      setLoading(false);
    }
  }

  async function createDossier() {
    if (!plan || creating) return;
    setCreating(true);
    setError(null);
    try {
      const response = await fetch("/api/dossiers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages, profile, plan }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "No fue posible crear el expediente.");
      }
      const data = (await response.json()) as { id: string };
      router.push(`/app/expediente/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error de conexión.");
      setCreating(false);
    }
  }

  function reset() {
    setMessages([{ role: "assistant", content: introFor(initialType) }]);
    setProfile(initialType ? { type: initialType } : {});
    setPlan(null);
    setReady(false);
    setInput("");
    setError(null);
  }

  const showSuggestions = messages.filter((message) => message.role === "user").length === 0;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.12fr)_minmax(340px,0.88fr)]">
      <div className="paper-card flex min-h-[70vh] flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-forest-soft text-forest">
              <MessageSquare className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">Conversación con el agente</p>
              <p className="text-[10px] text-muted">
                {user.jal} · {user.municipality_name}
              </p>
            </div>
          </div>
          <Badge tone={mode === "ia" ? "green" : "gold"}>
            {mode === "ia" ? "IA conectada" : "Motor demo"}
          </Badge>
        </div>

        <div
          ref={scrollRef}
          className="chat-scroll flex-1 space-y-4 overflow-y-auto px-4 py-5"
        >
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={cn(
                "flex gap-2.5 animate-fade-up",
                message.role === "user" && "flex-row-reverse",
              )}
            >
              {message.role === "assistant" ? (
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-white">
                  <Scale className="h-3.5 w-3.5" />
                </span>
              ) : (
                <span
                  className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: user.avatar_color }}
                >
                  {user.name
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")}
                </span>
              )}
              <div
                className={cn(
                  "max-w-[88%] rounded-2xl px-3.5 py-2.5",
                  message.role === "assistant"
                    ? "rounded-tl-sm border border-line bg-[#fbfaf6]"
                    : "rounded-tr-sm bg-forest text-white",
                )}
              >
                {message.role === "assistant" ? (
                  <Markdown text={message.content} />
                ) : (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </p>
                )}
                {message.role === "assistant" &&
                  message.citations &&
                  message.citations.length > 0 && (
                    <div className="mt-3 space-y-1.5 border-t border-line pt-2.5">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
                        Fuentes consultadas
                      </p>
                      {message.citations.slice(0, 3).map((citation) => (
                        <CitationMini key={citation.id} citation={citation} />
                      ))}
                    </div>
                  )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5">
              <span className="mt-0.5 grid h-7 w-7 place-items-center rounded-full bg-forest text-white">
                <Scale className="h-3.5 w-3.5" />
              </span>
              <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-line bg-[#fbfaf6] px-4 py-3">
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-forest" />
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-forest [animation-delay:0.15s]" />
                <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-forest [animation-delay:0.3s]" />
                <span className="ml-1 text-[10px] text-muted">
                  Revisando el corpus normativo…
                </span>
              </div>
            </div>
          )}

          {showSuggestions && (
            <div className="grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion.label}
                  type="button"
                  onClick={() => send(suggestion.text)}
                  className="group rounded-xl border border-line bg-white px-3 py-2.5 text-left transition-colors hover:border-forest/30 hover:bg-forest-soft/30"
                >
                  <span className="flex items-center justify-between gap-2 text-[11px] font-semibold text-forest">
                    {suggestion.label}
                    <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                  </span>
                  <span className="mt-1 line-clamp-2 block text-[10px] leading-snug text-muted">
                    {suggestion.text}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-line bg-white px-3 py-3">
          {error && (
            <p className="mb-2 rounded-lg bg-danger-soft px-2.5 py-1.5 text-[11px] text-danger">
              {error}
            </p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(input);
                }
              }}
              rows={2}
              placeholder="Describa la situación, la entidad y qué resultado busca…"
              className="max-h-32 min-h-[52px] flex-1 resize-none rounded-xl border border-line bg-[#fbfaf6] px-3 py-2.5 text-sm leading-relaxed outline-none transition-colors placeholder:text-muted/70 focus:border-forest/40 focus:bg-white focus:ring-2 focus:ring-forest/10"
            />
            <Button
              onClick={() => void send(input)}
              disabled={loading || !input.trim()}
              size="icon"
              className="mb-0.5 h-11 w-11 rounded-xl"
              aria-label="Enviar mensaje"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
          <p className="mt-1.5 text-[9px] text-muted">
            Enter para enviar · Shift + Enter para nueva línea. El agente no
            sustituye la revisión jurídica.
          </p>
        </div>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <PlanPanel
          plan={plan}
          ready={ready}
          creating={creating}
          onCreate={() => void createDossier()}
          onReset={reset}
        />
        <div className="mt-3 rounded-xl border border-line bg-white/60 px-3.5 py-3">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
            <Sparkles className="h-3 w-3 text-gold" /> Caso de {user.name.split(" ")[0]}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            {user.position} · {user.jal}
          </p>
          {plan && (
            <p className="mt-2 text-[11px] leading-relaxed text-[#4d544e]">
              Tipo detectado: <strong>{DOC_TYPE_LABELS[plan.type]}</strong>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
