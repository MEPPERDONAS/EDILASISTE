"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Globe2, Search } from "lucide-react";
import type { NormSource } from "@/lib/types";

type SearchResult = {
  source: NormSource;
  title: string;
  url: string;
  summary: string;
};

type SearchResponse = {
  results: SearchResult[];
  errors: { source: NormSource; message: string; url?: string }[];
};

const SOURCE_LABELS: Record<NormSource, string> = {
  suin: "SUIN-Juriscol",
  funcionpublica: "Función Pública",
  popayan: "Alcaldía de Popayán",
};

export function NormWebSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [errors, setErrors] = useState<SearchResponse["errors"]>([]);
  const [saved, setSaved] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingUrl, setSavingUrl] = useState("");
  const [addingUrl, setAddingUrl] = useState("");
  const [searched, setSearched] = useState(false);

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setMessage("Escriba al menos dos caracteres.");
      return;
    }

    setLoading(true);
    setMessage("");
    setResults([]);
    setErrors([]);
    setSearched(true);
    try {
      const response = await fetch(
        `/api/norms/search?q=${encodeURIComponent(trimmed)}`,
        { cache: "no-store" },
      );
      const data = (await response.json()) as SearchResponse & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "No se pudo completar la búsqueda.");
      setResults(data.results);
      setErrors(data.errors);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo completar la búsqueda.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function addToPersonalCorpus(
    event: FormEvent<HTMLFormElement>,
    result: SearchResult,
  ) {
    event.preventDefault();
    setSavingUrl(result.url);
    setMessage("");
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch("/api/norms/personal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: result.source,
          title: form.get("title"),
          url: result.url,
          summary: result.summary,
          code: form.get("code"),
          type: form.get("type"),
          scope: form.get("scope"),
          year: Number(form.get("year")),
          entity: form.get("entity"),
          article: form.get("article"),
          articleTitle: form.get("articleTitle"),
          articleText: form.get("articleText"),
          topics: form.get("topics"),
          confirmedOfficialText: form.get("confirmedOfficialText") === "on",
        }),
      });
      const data = (await response.json()) as {
        created?: boolean;
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? "No se pudo guardar en su corpus.");
      setSaved((current) => ({
        ...current,
        [result.url]: data.created
          ? "Artículo agregado a su corpus personal."
          : "Ese artículo ya está en su corpus personal.",
      }));
      setAddingUrl("");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "No se pudo guardar en su corpus.",
      );
    } finally {
      setSavingUrl("");
    }
  }

  return (
    <section className="paper-card p-5">
      <div className="flex items-start gap-2.5">
        <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
        <div>
          <h2 className="text-sm font-semibold">Buscar en fuentes oficiales</h2>
          <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-muted">
            Consulta SUIN-Juriscol, Función Pública y la normatividad de Popayán.
            En las dos fuentes nacionales, el término se envía a Bing para
            encontrar páginas oficiales; solo se muestran enlaces de esos
            dominios. Los documentos no se agregan automáticamente.
          </p>
        </div>
      </div>

      <form onSubmit={search} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={180}
            placeholder="Ej.: Ley 136 de 1994, Juntas Administradoras Locales…"
            className="w-full rounded-xl border border-line bg-[#fbfaf6] py-2.5 pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted/70 focus:border-forest/40 focus:bg-white focus:ring-2 focus:ring-forest/10"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-forest-dark disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? "Buscando…" : "Buscar en internet"}
        </button>
      </form>

      <p className="mt-2 text-[10px] text-muted">
        Los artículos agregados son privados de su perfil y se incluyen en su
        búsqueda y en las citas del asistente. Para guardarlos, debe pegar el
        texto completo verificado en la fuente oficial.
      </p>
      {message && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">
          {message}
        </p>
      )}
      {errors.map((error) => (
        <p
          key={error.source}
          role="status"
          className="mt-3 rounded-lg border border-gold/30 bg-gold-soft/40 px-3 py-2 text-xs text-[#6b5a2a]"
        >
          {error.message}{" "}
          {error.url && (
            <a href={error.url} target="_blank" rel="noreferrer" className="font-semibold underline">
              Abrir {SOURCE_LABELS[error.source]}
            </a>
          )}
        </p>
      ))}

      {searched && !loading && results.length === 0 && !message && (
        <p className="mt-4 text-xs text-muted">
          No se encontraron coincidencias oficiales. Pruebe otras palabras clave.
        </p>
      )}
      {results.length > 0 && (
        <div className="mt-4 divide-y divide-line rounded-xl border border-line">
          {results.map((result) => (
            <article
              key={result.url}
              className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-forest">
                  {SOURCE_LABELS[result.source]}
                </p>
                <a
                  href={result.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-start gap-1 text-xs font-semibold text-ink hover:text-forest hover:underline"
                >
                  {result.title}
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
                </a>
                {result.summary && (
                  <p className="mt-1 text-[11px] leading-relaxed text-muted">
                    {result.summary}
                  </p>
                )}
              </div>
              <button
                type="button"
                disabled={Boolean(savingUrl)}
                onClick={() =>
                  setAddingUrl((current) =>
                    current === result.url ? "" : result.url,
                  )
                }
                className="shrink-0 rounded-lg border border-forest/20 px-3 py-2 text-[11px] font-medium text-forest transition-colors hover:bg-forest-soft disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingUrl === result.url
                  ? "Guardando…"
                  : saved[result.url]
                    ? "Agregar otro artículo"
                    : "Agregar a mi corpus"}
              </button>
            </article>
          ))}
          {results
            .filter((result) => addingUrl === result.url)
            .map((result) => (
              <form
                key={`${result.url}-personal`}
                onSubmit={(event) => void addToPersonalCorpus(event, result)}
                className="grid gap-3 border-t border-line bg-[#fbfaf6] p-4 sm:grid-cols-2"
              >
                <p className="text-[11px] leading-relaxed text-muted sm:col-span-2">
                  Complete los datos de la norma y pegue el texto completo del
                  artículo abierto en la fuente oficial. No se guarda el resumen
                  de Bing como texto normativo.
                </p>
                <EntryField
                  label="Identificación de la norma"
                  name="code"
                  required
                  placeholder="Ley 136 de 1994"
                  defaultValue={result.title.match(/\b(?:Ley|Decreto|Acuerdo|Resolución)\s*(?:N[úu]m(?:ero)?\.?\s*)?[\w.-]+(?:\s+de\s+\d{4})?/i)?.[0] ?? ""}
                />
                <EntryField
                  label="Título de la norma"
                  name="title"
                  required
                  defaultValue={result.title}
                  maxLength={400}
                />
                <EntryField
                  label="Tipo de norma"
                  name="type"
                  required
                  placeholder="Ley, decreto, acuerdo…"
                  defaultValue={result.title.match(/^(Ley|Decreto|Acuerdo|Resolución)/i)?.[1] ?? ""}
                />
                <EntryField
                  label="Entidad emisora"
                  name="entity"
                  required
                  placeholder="Congreso, Alcaldía…"
                  defaultValue={
                    result.source === "popayan"
                      ? "Alcaldía de Popayán"
                      : result.source === "funcionpublica"
                        ? "Función Pública"
                        : "Fuente nacional"
                  }
                />
                <EntryField
                  label="Año"
                  name="year"
                  type="number"
                  min="1800"
                  max={String(new Date().getFullYear() + 1)}
                  required
                  defaultValue={result.title.match(/\b(18|19|20)\d{2}\b/)?.[0] ?? ""}
                />
                <label className="block text-[10px] font-medium text-[#4d544e]">
                  Ámbito
                  <select
                    name="scope"
                    defaultValue={result.source === "popayan" ? "municipal" : "nacional"}
                    className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-forest/40"
                  >
                    <option value="nacional">Nacional</option>
                    <option value="municipal">Municipal</option>
                  </select>
                </label>
                <EntryField
                  label="Artículo"
                  name="article"
                  required
                  placeholder="1, 2, parágrafo 1…"
                />
                <EntryField
                  label="Título del artículo"
                  name="articleTitle"
                  required
                  placeholder="Objeto, funciones…"
                />
                <EntryField
                  label="Temas (separados por comas)"
                  name="topics"
                  required
                  defaultValue={query}
                  className="sm:col-span-2"
                />
                <label className="block text-[10px] font-medium text-[#4d544e] sm:col-span-2">
                  Texto completo del artículo
                  <textarea
                    name="articleText"
                    minLength={20}
                    maxLength={20000}
                    rows={6}
                    required
                    placeholder="Copie el texto completo desde la fuente oficial abierta arriba."
                    className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-forest/40"
                  />
                </label>
                <label className="flex items-start gap-2 text-[10px] leading-relaxed text-muted sm:col-span-2">
                  <input
                    name="confirmedOfficialText"
                    type="checkbox"
                    required
                    className="mt-0.5 accent-[#1f5a3d]"
                  />
                  Confirmo que revisé la fuente oficial y pegué el texto del
                  artículo, no un resumen del buscador.
                </label>
                <div className="flex gap-2 sm:col-span-2">
                  <button
                    type="submit"
                    disabled={Boolean(savingUrl)}
                    className="rounded-lg bg-forest px-3 py-2 text-[11px] font-medium text-white hover:bg-forest-dark disabled:opacity-60"
                  >
                    {savingUrl === result.url ? "Guardando…" : "Guardar artículo privado"}
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(savingUrl)}
                    onClick={() => setAddingUrl("")}
                    className="rounded-lg border border-line px-3 py-2 text-[11px] font-medium text-muted hover:bg-white"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ))}
        </div>
      )}
      {saved[addingUrl] && (
        <p role="status" className="mt-3 text-xs text-forest">
          {saved[addingUrl]}
        </p>
      )}
      {Object.values(saved).length > 0 && !addingUrl && (
        <p role="status" className="mt-3 text-xs text-forest">
          {Object.values(saved).at(-1)}
        </p>
      )}
    </section>
  );
}

function EntryField({
  label,
  name,
  className = "",
  ...props
}: {
  label: string;
  name: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block text-[10px] font-medium text-[#4d544e] ${className}`}>
      {label}
      <input
        name={name}
        {...props}
        className="mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-xs outline-none focus:border-forest/40"
      />
    </label>
  );
}
