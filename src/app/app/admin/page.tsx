import {
  BookOpenCheck,
  CheckCircle2,
  Database,
  FileText,
  KeyRound,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { requireSession } from "@/lib/auth";
import { llmMode } from "@/lib/ai/provider";
import {
  getCorpusStats,
  listNormsWithArticles,
  listUsers,
} from "@/lib/db";

export default async function AdminPage() {
  const user = await requireSession();
  const mode = llmMode();
  const stats = getCorpusStats();
  const norms = listNormsWithArticles();
  const users = listUsers();
  const fragments = norms.reduce((sum, norm) => sum + norm.fragmentCount, 0);

  return (
    <AppShell
      title="Administración del piloto"
      subtitle="Corpus, usuarios y estado del agente"
    >
      <div className="mx-auto max-w-6xl space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Normas",
              value: stats.norms,
              hint: `${stats.municipal} municipales`,
              icon: Scale,
              tone: "bg-forest-soft text-forest",
            },
            {
              label: "Artículos y fragmentos",
              value: stats.articles,
              hint: `${fragments} del PDM`,
              icon: FileText,
              tone: "bg-gold-soft text-[#8a6417]",
            },
            {
              label: "Usuarios del piloto",
              value: users.length,
              hint: `${users.filter((item) => item.role === "edil").length} ediles`,
              icon: Users,
              tone: "bg-[#e8f0f5] text-[#1d5b79]",
            },
            {
              label: "Modo del agente",
              value: mode === "ia" ? "IA" : "Demo",
              hint: mode === "ia" ? "Modelo conectado" : "Motor determinista",
              icon: KeyRound,
              tone: "bg-[#f0eee7] text-[#5b625c]",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="paper-card p-4">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <p className="mt-3 font-display text-2xl font-semibold leading-none">
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs font-medium">{card.label}</p>
                <p className="text-[10px] text-muted">{card.hint}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <section className="paper-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                  <Database className="h-4 w-4 text-forest" /> Corpus normativo
                </h2>
                <p className="mt-0.5 text-[11px] text-muted">
                  Estado de vigencia y cobertura por norma
                </p>
              </div>
              <Badge tone="green">Corte 2026</Badge>
            </div>
            <div className="divide-y divide-line">
              {norms.map((norm) => (
                <div key={norm.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-forest-soft text-forest">
                    <BookOpenCheck className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{norm.code}</p>
                    <p className="truncate text-[10px] text-muted">
                      {norm.scope === "municipal" ? "Popayán" : "Nacional"} ·{" "}
                      {norm.articles.length} artículos
                      {norm.fragmentCount > 0
                        ? ` · ${norm.fragmentCount} fragmentos`
                        : ""}
                    </p>
                  </div>
                  <Badge tone={norm.status === "vigente" ? "green" : "gold"}>
                    {norm.status}
                  </Badge>
                </div>
              ))}
            </div>
          </section>

          <div className="space-y-5">
            <section className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <KeyRound className="h-4 w-4 text-gold" /> Configuración del agente
              </h2>
              <div className="mt-3 rounded-xl border border-line bg-[#fbfaf6] p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-wide text-muted">
                    Modo actual
                  </span>
                  <Badge tone={mode === "ia" ? "green" : "gold"}>
                    {mode === "ia" ? "IA conectada" : "Demostración"}
                  </Badge>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  {mode === "ia"
                    ? "El agente usa un modelo de lenguaje con el corpus recuperado. Cada respuesta conserva las citas del contexto."
                    : "El agente funciona sin llamadas externas: usa el motor jurídico determinista, la búsqueda en el corpus y las plantillas. Para conectar un modelo, configure GEMINI_API_KEY, OPENAI_API_KEY o ANTHROPIC_API_KEY."}
                </p>
              </div>
              <div className="mt-3 space-y-1.5">
                {[
                  "Sin fuente no hay afirmación normativa",
                  "Cada respuesta conserva norma, artículo y enlace",
                  "El documento es un borrador sujeto a revisión",
                  "La firma y radicación son responsabilidad del edil",
                ].map((rule) => (
                  <p key={rule} className="flex items-start gap-1.5 text-[10px] leading-snug text-muted">
                    <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-forest" />
                    {rule}
                  </p>
                ))}
              </div>
            </section>

            <section className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <ShieldCheck className="h-4 w-4 text-forest" /> Curaduría legal
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Antes de producción, el revisor jurídico debe validar:
              </p>
              <ol className="mt-2 space-y-1.5">
                {[
                  "Vigencia y texto de cada artículo.",
                  "Modificaciones, derogatorias y jurisprudencia relevante.",
                  "Competencia de la entidad en cada plantilla.",
                  "Requisitos formales del documento.",
                  "Términos aplicables y silencio administrativo.",
                ].map((item, index) => (
                  <li key={item} className="flex gap-2 text-[10px] leading-snug text-[#4d544e]">
                    <span className="font-semibold text-forest">{index + 1}.</span>
                    {item}
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <section className="paper-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <Users className="h-4 w-4 text-forest" /> Usuarios del piloto
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Perfiles de demostración y roles del espacio de trabajo
              </p>
            </div>
            <Badge tone="muted">{users.length} perfiles</Badge>
          </div>
          <div className="divide-y divide-line">
            {users.map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-5 py-3">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: item.avatar_color }}
                >
                  {item.name
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{item.name}</p>
                  <p className="truncate text-[10px] text-muted">
                    {item.position} · {item.jal}
                  </p>
                </div>
                <Badge tone={item.role === "edil" ? "green" : "gold"}>
                  {item.role}
                </Badge>
              </div>
            ))}
          </div>
        </section>

        {user.role === "edil" && (
          <p className="rounded-xl border border-gold/30 bg-gold-soft/40 px-4 py-3 text-[10px] leading-relaxed text-[#6b5a2a]">
            Esta es una vista informativa del piloto. La edición del corpus y de
            los usuarios está reservada al revisor jurídico y al administrador.
          </p>
        )}
      </div>
    </AppShell>
  );
}
