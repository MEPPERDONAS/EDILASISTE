import { normalize } from "@/lib/utils";
import type { NormSource } from "@/lib/types";

export type OfficialNormSearchResult = {
  source: NormSource;
  title: string;
  url: string;
  summary: string;
};

export type OfficialNormSearchResponse = {
  results: OfficialNormSearchResult[];
  errors: { source: NormSource; message: string; url?: string }[];
};

const SOURCES: Record<
  NormSource,
  { label: string; domain: string }
> = {
  suin: { label: "SUIN-Juriscol", domain: "suin-juriscol.gov.co" },
  funcionpublica: {
    label: "Función Pública",
    domain: "funcionpublica.gov.co",
  },
  popayan: { label: "Alcaldía de Popayán", domain: "popayan.gov.co" },
};

const SOURCE_PORTALS: Partial<Record<NormSource, string>> = {
  suin: "https://www.suin-juriscol.gov.co/suin",
  funcionpublica: "https://www.funcionpublica.gov.co/eva/gestornormativo/",
};

type PopayanDocument = {
  FileLeafRef?: unknown;
  FileRef?: unknown;
  Description?: unknown;
  Descripcion?: unknown;
  "Descripción"?: unknown;
};

type PopayanIndexCache = {
  expiresAt: number;
  documents: PopayanDocument[];
};

const globalCache = globalThis as typeof globalThis & {
  __popayanNormIndex?: PopayanIndexCache;
};

const CACHE_TIME_MS = 10 * 60 * 1000;
const MAX_SOURCE_RESULTS = 6;

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function xmlField(item: string, field: string) {
  const match = item.match(
    new RegExp(`<${field}(?:\\s[^>]*)?>([\\s\\S]*?)</${field}>`, "i"),
  );
  return match ? decodeXml(match[1]) : "";
}

function officialUrl(source: NormSource, rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    const domain = SOURCES[source].domain;
    if (
      url.protocol !== "https:" ||
      (url.hostname !== domain && !url.hostname.endsWith(`.${domain}`))
    ) {
      return null;
    }
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

export function normalizeOfficialNormUrl(
  source: NormSource,
  rawUrl: string,
) {
  return officialUrl(source, rawUrl);
}

async function searchBingSource(
  source: "suin" | "funcionpublica",
  query: string,
): Promise<OfficialNormSearchResult[]> {
  const domain = SOURCES[source].domain;
  const url = new URL("https://www.bing.com/search");
  url.searchParams.set("format", "rss");
  url.searchParams.set("q", `site:${domain} ${query}`);
  const response = await fetch(url, {
    headers: { "User-Agent": "EdilAsiste/1.0 (+https://datasist.vercel.app)" },
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Bing respondió HTTP ${response.status}.`);
  }

  const xml = await response.text();
  if (!/<rss(?:\s|>)/i.test(xml)) {
    throw new Error("Bing no devolvió resultados RSS.");
  }

  const results: OfficialNormSearchResult[] = [];
  const seen = new Set<string>();
  for (const [, item] of xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)) {
    const title = xmlField(item, "title");
    const rawUrl = xmlField(item, "link");
    const resultUrl = officialUrl(source, rawUrl);
    if (!title || !resultUrl || seen.has(resultUrl)) continue;
    seen.add(resultUrl);
    results.push({
      source,
      title: title.slice(0, 400),
      url: resultUrl,
      summary: xmlField(item, "description").slice(0, 1200),
    });
    if (results.length >= MAX_SOURCE_RESULTS) break;
  }
  return results;
}

async function getPopayanNormIndex(): Promise<PopayanDocument[]> {
  const now = Date.now();
  const cached = globalCache.__popayanNormIndex;
  if (cached && cached.expiresAt > now) {
    return cached.documents;
  }

  const response = await fetch(
    "https://www.popayan.gov.co/sp_api.aspx?ref=get-list-items",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        site: "/NuestraAlcaldia/",
        list: "Normatividad",
        fields: ["FileLeafRef", "FileRef", "Description", "Descripcion", "Descripción"],
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    },
  );
  if (!response.ok) {
    throw new Error(`El portal de Popayán respondió HTTP ${response.status}.`);
  }
  const payload: unknown = await response.json();
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("status" in payload) ||
    payload.status !== "ok" ||
    !("data" in payload) ||
    !Array.isArray(payload.data)
  ) {
    throw new Error("El portal de Popayán devolvió una respuesta inesperada.");
  }
  const documents = payload.data as PopayanDocument[];
  globalCache.__popayanNormIndex = {
    expiresAt: now + CACHE_TIME_MS,
    documents,
  };
  return documents;
}

async function searchPopayan(
  query: string,
): Promise<OfficialNormSearchResult[]> {
  const terms = normalize(query)
    .split(" ")
    .filter((term) => term.length > 1 && !["de", "del", "la", "las", "los", "por", "para", "una", "uno"].includes(term));
  if (!terms.length) return [];

  const documents = await getPopayanNormIndex();
  return documents
    .map((document) => {
      const title = String(document["Descripción"] ?? document.FileLeafRef ?? "").trim();
      const fileName = String(document.FileLeafRef ?? "").trim();
      const description = String(
        document.Description ?? document.Descripcion ?? document["Descripción"] ?? "",
      ).trim();
      const text = normalize(`${title} ${fileName} ${description}`);
      const score = terms.reduce(
        (total, term) => total + (text.includes(term) ? 1 : 0),
        0,
      );
      const rawPath = String(document.FileRef ?? "");
      const url = rawPath
        ? officialUrl("popayan", new URL(rawPath, "https://www.popayan.gov.co").toString())
        : null;
      return { title: title || fileName, description, score, url };
    })
    .filter(
      (result): result is typeof result & { url: string } =>
        result.score > 0 && result.url !== null,
    )
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, MAX_SOURCE_RESULTS)
    .map((result) => ({
      source: "popayan" as const,
      title: result.title.slice(0, 400),
      url: result.url,
      summary: result.description.slice(0, 1200),
    }));
}

export async function searchOfficialNorms(
  rawQuery: string,
): Promise<OfficialNormSearchResponse> {
  const query = rawQuery.trim().replace(/\s+/g, " ").slice(0, 180);
  const sources: {
    source: NormSource;
    search: () => Promise<OfficialNormSearchResult[]>;
  }[] = [
    { source: "suin", search: () => searchBingSource("suin", query) },
    {
      source: "funcionpublica",
      search: () => searchBingSource("funcionpublica", query),
    },
    { source: "popayan", search: () => searchPopayan(query) },
  ];

  const outcomes = await Promise.all(
    sources.map(async ({ source, search }) => {
      try {
        return { source, results: await search(), error: null };
      } catch (error) {
        console.error(`Falló la búsqueda normativa en ${source}:`, error);
        return { source, results: [], error };
      }
    }),
  );

  return {
    results: outcomes.flatMap((outcome) => outcome.results),
    errors: outcomes
      .flatMap(({ source, results, error }) => {
        if (error) {
          return [{
            source,
            message: `No fue posible consultar ${SOURCES[source].label} en este momento.`,
          }];
        }
        if (source !== "popayan" && results.length === 0) {
          return [{
            source,
            message: `Bing no encontró enlaces indexados de ${SOURCES[source].label} para esta búsqueda. Consulte directamente el portal oficial.`,
            url: SOURCE_PORTALS[source],
          }];
        }
        return [];
      }),
  };
}
