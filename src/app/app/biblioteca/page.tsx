import Link from "next/link";
import {
  BookOpenCheck,
  ChevronDown,
  ExternalLink,
  FileText,
  Landmark,
  Scale,
  Search,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CitationCard } from "@/components/citation-card";
import { NormWebSearch } from "@/components/norm-web-search";
import { PersonalArticleActions } from "@/components/personal-article-actions";
import { Badge } from "@/components/ui/badge";
import { requireSession } from "@/lib/auth";
import {
  getCorpusStats,
  listNormsWithArticles,
  searchArticles,
} from "@/lib/db";
import { cn } from "@/lib/utils";

export default async function BibliotecaPage(
  props: PageProps<"/app/biblioteca">,
) {
  const user = await requireSession();
  const searchParams = await props.searchParams;
  const rawQuery = Array.isArray(searchParams.q) ? searchParams.q[0] : searchParams.q;
  const rawScope = Array.isArray(searchParams.ambito)
    ? searchParams.ambito[0]
    : searchParams.ambito;
  const query = (rawQuery ?? "").trim();
  const scope =
    rawScope === "nacional" || rawScope === "municipal" ? rawScope : undefined;
  const stats = getCorpusStats(user.id);
  const norms = listNormsWithArticles(scope, user.id);
  const results = query ? searchArticles(query, 20, user.id) : [];

  return (
    <AppShell
      title="Biblioteca normativa"
      subtitle={`${stats.norms} normas · ${stats.articles} artículos y fragmentos`}
    >
      <div className="mx-auto max-w-6xl space-y-5">
        <section className="paper-card p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <BookOpenCheck className="h-4 w-4 text-forest" />
                Corpus común y mis artículos
              </h2>
              <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-muted">
                Consulta el corpus común del piloto y tus artículos privados.
                Estos últimos solo se usan en tus búsquedas y conversaciones.
              </p>
            </div>
            <div className="flex gap-2">
              <Badge tone="green">{stats.norms} normas</Badge>
              <Badge tone="gold">{stats.articles} artículos y fragmentos</Badge>
              <Badge tone="blue">{stats.municipal} municipales</Badge>
            </div>
          </div>

          <form action="/app/biblioteca" method="get" className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                defaultValue={query}
                placeholder="Buscar por tema, norma o artículo: «términos», «JAL», «alcantarillado»…"
                className="w-full rounded-xl border border-line bg-[#fbfaf6] py-2.5 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-forest/40 focus:bg-white focus:ring-2 focus:ring-forest/10"
              />
            </div>
            {scope && <input type="hidden" name="ambito" value={scope} />}
            <button
              type="submit"
              className="rounded-xl bg-forest px-4 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
            >
              Buscar
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { value: undefined, label: "Todo el corpus" },
              { value: "nacional", label: "Normativa nacional" },
              { value: "municipal", label: "Popayán" },
            ].map((filter) => {
              const active = scope === filter.value;
              const params = new URLSearchParams();
              if (filter.value) params.set("ambito", filter.value);
              if (query) params.set("q", query);
              const href = params.toString()
                ? `/app/biblioteca?${params.toString()}`
                : "/app/biblioteca";
              return (
                <Link
                  key={filter.label}
                  href={href}
                  className={cn(
                    "rounded-full border px-3 py-1 text-[10px] font-medium transition-colors",
                    active
                      ? "border-forest bg-forest text-white"
                      : "border-line bg-white text-muted hover:border-forest/30 hover:text-forest",
                  )}
                >
                  {filter.label}
                </Link>
              );
            })}
          </div>
        </section>

        <NormWebSearch />

        {query ? (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Resultados para «{query}»
              </h2>
              <Badge tone="muted">{results.length} coincidencias</Badge>
            </div>
            {results.length === 0 ? (
              <div className="paper-card p-8 text-center">
                <p className="text-sm font-medium">No encontramos coincidencias</p>
                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted">
                  Pruebe con términos más generales como «petición», «términos»,
                  «JAL», «presupuesto» o «servicios públicos».
                </p>
                <Link
                  href="/app/biblioteca"
                  className="mt-3 inline-block text-xs font-medium text-forest hover:underline"
                >
                  Ver todo el corpus
                </Link>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {results.map((citation) => (
                  <CitationCard key={citation.id} citation={citation} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-3">
            {norms.map((norm) => (
              <details key={norm.id} className="paper-card group overflow-hidden">
                <summary className="flex cursor-pointer list-none flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-forest-soft text-forest">
                      {norm.scope === "municipal" ? (
                        <Landmark className="h-4 w-4" />
                      ) : (
                        <Scale className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h3 className="text-sm font-semibold">{norm.code}</h3>
                        <Badge tone={norm.status === "vigente" ? "green" : "gold"}>
                          {norm.status}
                        </Badge>
                        <Badge tone={norm.scope === "municipal" ? "blue" : "muted"}>
                          {norm.scope}
                        </Badge>
                        {norm.isPersonal && (
                          <Badge tone="gold">Mi corpus privado</Badge>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted">
                        {norm.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#5b625c]">
                        {norm.summary}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
                    <span className="text-[10px] text-muted">
                      {norm.articles.length} artículos
                      {norm.fragmentCount > 0
                        ? ` · ${norm.fragmentCount} fragmentos`
                        : ""}
                    </span>
                    <a
                      href={norm.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 text-[10px] font-medium text-forest hover:underline"
                    >
                      Fuente oficial <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                    <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" />
                  </div>
                </summary>

                <div className="border-t border-line bg-[#fbfaf6] px-5 py-4">
                  <div className="space-y-3">
                    {norm.articles.map((article) => (
                      <div
                        key={article.id}
                        className="rounded-xl border border-line bg-white p-3.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-forest-soft px-2 py-0.5 text-[10px] font-semibold text-forest">
                            {article.article}
                          </span>
                          <span className="text-xs font-semibold text-ink">
                            {article.title}
                          </span>
                          <Badge
                            tone={article.status === "vigente" ? "green" : "gold"}
                            className="ml-auto"
                          >
                            {article.status}
                          </Badge>
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-[#4d544e]">
                          {article.text}
                        </p>
                        {norm.isPersonal && (
                          <div className="mt-2">
                            <PersonalArticleActions articleId={article.id} />
                          </div>
                        )}
                        <div className="mt-2 flex flex-wrap gap-1">
                          {article.topics.split(",").map((topic) => (
                            <span
                              key={topic}
                              className="rounded-full border border-line bg-[#fbfaf6] px-2 py-0.5 text-[9px] text-muted"
                            >
                              {topic.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    {norm.fragmentCount > 0 && (
                      <div className="flex items-center gap-2 rounded-xl border border-dashed border-line bg-white/60 px-3.5 py-3 text-[10px] leading-relaxed text-muted">
                        <FileText className="h-3.5 w-3.5 text-forest" />
                        Además, el documento completo está indexado en{" "}
                        {norm.fragmentCount} fragmentos para búsqueda y citas.
                      </div>
                    )}
                  </div>
                </div>
              </details>
            ))}
          </section>
        )}

        <section className="flex items-start gap-2.5 rounded-xl border border-line bg-white/60 p-4 text-[10px] leading-relaxed text-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
          <p>
            Corpus curado para el piloto. Antes de radicar, verifique la
            vigencia y el texto completo en la fuente oficial. La inclusión de
            una norma no constituye asesoría jurídica.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
