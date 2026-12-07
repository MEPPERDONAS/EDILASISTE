import type { OfficialComparison } from "@/lib/file-analysis";

const DATA_GOV = "https://www.datos.gov.co";
const DANE_DATASET = "gdxc-w37w";
const SECOP_DATASET = "jbjy-vk9h";
const REQUEST_TIMEOUT_MS = 4_000;

type DaneMunicipality = {
  cod_mpio: string;
  dpto: string;
  nom_mpio: string;
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleUpperCase("es-CO");
}

function escapeSoql(value: string) {
  return value.replace(/'/g, "''");
}

async function fetchJson(url: URL): Promise<unknown> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`La fuente respondió HTTP ${response.status}.`);
  return response.json();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function findDaneMunicipality(
  municipality: string,
  department: string,
): Promise<DaneMunicipality | null> {
  const findMatch = (payload: unknown): DaneMunicipality | undefined => {
    if (!Array.isArray(payload)) {
      throw new Error("La respuesta de DANE no tiene el formato esperado.");
    }
    return payload.find(
      (row): row is DaneMunicipality =>
      isRecord(row) &&
      typeof row.cod_mpio === "string" &&
      typeof row.nom_mpio === "string" &&
      typeof row.dpto === "string" &&
      normalize(row.nom_mpio) === normalize(municipality) &&
      normalize(row.dpto) === normalize(department),
    );
  };
  const firstWord = normalize(municipality).split(" ")[0];
  const prefix = firstWord.slice(0, Math.min(3, firstWord.length));
  const url = new URL(`${DATA_GOV}/resource/${DANE_DATASET}.json`);
  url.searchParams.set("$select", "cod_mpio,cod_dpto,nom_mpio,dpto");
  url.searchParams.set("$where", `starts_with(upper(nom_mpio), '${escapeSoql(prefix)}')`);
  url.searchParams.set("$limit", "250");
  const match = findMatch(await fetchJson(url));
  if (match) return match;

  const fallbackUrl = new URL(`${DATA_GOV}/resource/${DANE_DATASET}.json`);
  fallbackUrl.searchParams.set("$select", "cod_mpio,cod_dpto,nom_mpio,dpto");
  fallbackUrl.searchParams.set("$limit", "2000");
  return findMatch(await fetchJson(fallbackUrl)) ?? null;
}

async function searchCatalog(topic: string): Promise<OfficialComparison["catalog"]> {
  const sourceUrl = `${DATA_GOV}/browse`;
  try {
    const url = new URL(`${DATA_GOV}/api/catalog/v1`);
    url.searchParams.set("search_context", "www.datos.gov.co");
    url.searchParams.set("q", topic);
    url.searchParams.set("limit", "10");
    const payload = await fetchJson(url);
    const results =
      isRecord(payload) && Array.isArray(payload.results) ? payload.results : null;
    if (!results) throw new Error("El catálogo devolvió una respuesta inválida.");
    const datasets = results.flatMap((item) => {
      if (
        !isRecord(item) ||
        !isRecord(item.resource) ||
        item.resource.provenance !== "official" ||
        typeof item.resource.id !== "string" ||
        typeof item.resource.name !== "string"
      ) {
        return [];
      }
      const publisher =
        isRecord(item.owner) && typeof item.owner.display_name === "string"
          ? item.owner.display_name
          : typeof item.resource.attribution === "string"
            ? item.resource.attribution
            : "Entidad oficial";
      const id = item.resource.id;
      return [{
        id,
        name: item.resource.name,
        publisher,
        url: `${DATA_GOV}/d/${id}`,
      }];
    }).slice(0, 5);
    return {
      status: "ok",
      sourceUrl,
      message: datasets.length
        ? `Se encontraron ${datasets.length} conjuntos oficiales relacionados con el tema.`
        : "No se encontraron conjuntos oficiales para este término.",
      datasets,
    };
  } catch (error) {
    return {
      status: "error",
      sourceUrl,
      message: error instanceof Error ? error.message : "No se pudo consultar el catálogo.",
      datasets: [],
    };
  }
}

async function searchSecop(
  municipality: string,
  department: string,
  topic: string,
): Promise<OfficialComparison["secop"]> {
  const sourceUrl = `${DATA_GOV}/d/${SECOP_DATASET}`;
  const city = municipality.toLocaleUpperCase("es-CO");
  const region = department.toLocaleUpperCase("es-CO");
  const keyword = topic.toLocaleUpperCase("es-CO");
  const where = [
    `upper(ciudad) = '${escapeSoql(city)}'`,
    `upper(departamento) = '${escapeSoql(region)}'`,
    `(upper(objeto_del_contrato) like '%${escapeSoql(keyword)}%' OR upper(descripcion_del_proceso) like '%${escapeSoql(keyword)}%')`,
  ].join(" AND ");
  const contractsUrl = new URL(`${DATA_GOV}/resource/${SECOP_DATASET}.json`);
  contractsUrl.searchParams.set(
    "$select",
    "nombre_entidad,objeto_del_contrato,valor_del_contrato,fecha_de_firma,estado_contrato",
  );
  contractsUrl.searchParams.set("$where", where);
  contractsUrl.searchParams.set("$order", "fecha_de_firma DESC");
  contractsUrl.searchParams.set("$limit", "8");
  const countUrl = new URL(`${DATA_GOV}/resource/${SECOP_DATASET}.json`);
  countUrl.searchParams.set("$select", "count(*) as total");
  countUrl.searchParams.set("$where", where);

  try {
    const [recordsPayload, countPayload] = await Promise.all([
      fetchJson(contractsUrl),
      fetchJson(countUrl),
    ]);
    if (
      !Array.isArray(recordsPayload) ||
      !Array.isArray(countPayload) ||
      !isRecord(countPayload[0])
    ) {
      throw new Error("SECOP devolvió una respuesta con formato inválido.");
    }
    const records = recordsPayload.filter(isRecord).map((record) => ({
      entity:
        typeof record.nombre_entidad === "string"
          ? record.nombre_entidad
          : "Entidad no informada",
      subject:
        typeof record.objeto_del_contrato === "string"
          ? record.objeto_del_contrato
          : "Objeto no informado",
      ...(typeof record.valor_del_contrato === "string"
        ? { value: record.valor_del_contrato }
        : {}),
      ...(typeof record.fecha_de_firma === "string"
        ? { signedAt: record.fecha_de_firma }
        : {}),
      ...(typeof record.estado_contrato === "string"
        ? { status: record.estado_contrato }
        : {}),
    }));
    const total = Number(countPayload[0].total);
    return {
      status: "ok",
      sourceUrl,
      message: `Resultados de contratos de SECOP II para ${municipality}, ${department} y el término indicado.`,
      ...(Number.isFinite(total) ? { total } : {}),
      records,
    };
  } catch (error) {
    return {
      status: "error",
      sourceUrl,
      message: error instanceof Error ? error.message : "No se pudo consultar SECOP II.",
      records: [],
    };
  }
}

export async function compareWithOfficialData(
  municipality: string,
  department: string,
  topic: string,
): Promise<OfficialComparison> {
  const [daneLookup, catalog] = await Promise.all([
    findDaneMunicipality(municipality, department).then(
      (record) => ({ record, error: undefined }),
      (error: unknown) => ({ record: null, error }),
    ),
    searchCatalog(topic),
  ]);
  const dane = daneLookup.record;
  const daneResult: OfficialComparison["dane"] = dane
    ? {
        status: "ok",
        sourceUrl: `${DATA_GOV}/d/${DANE_DATASET}`,
        message: "Municipio verificado con la codificación DIVIPOLA publicada por DANE.",
        municipalityCode: dane.cod_mpio,
      }
    : {
        status: "error",
        sourceUrl: `${DATA_GOV}/d/${DANE_DATASET}`,
        message: daneLookup.error instanceof Error
          ? daneLookup.error.message
          : "No se encontró una coincidencia exacta de municipio y departamento en DIVIPOLA de DANE.",
      };
  const secop = await searchSecop(
    dane?.nom_mpio ?? municipality,
    dane?.dpto ?? department,
    topic,
  );

  return {
    municipality,
    department,
    topic,
    consultedAt: new Date().toISOString(),
    dane: daneResult,
    secop,
    catalog,
  };
}

function escapeMarkdown(value: string) {
  return value.replace(/[\n\r]+/g, " ").replace(/[\\`*_{}[\]()#+.!|>-]/g, "\\$&");
}

export function officialComparisonMarkdown(comparison: OfficialComparison) {
  const lines = [
    "",
    "## Cruce con fuentes oficiales",
    "",
    `- Territorio consultado: ${comparison.municipality}, ${comparison.department}`,
    `- Tema consultado: ${comparison.topic}`,
    `- DIVIPOLA (DANE): ${comparison.dane.message}${comparison.dane.municipalityCode ? ` Código municipal: ${comparison.dane.municipalityCode}.` : ""}`,
    `- SECOP II: ${comparison.secop.message}${comparison.secop.total === undefined ? "" : ` Registros coincidentes: ${comparison.secop.total}.`}`,
    `- Catálogo datos.gov.co: ${comparison.catalog.message}`,
    "",
    "### Fuentes consultadas",
    `- [DANE · DIVIPOLA](${comparison.dane.sourceUrl})`,
    `- [SECOP II · Contratos electrónicos](${comparison.secop.sourceUrl})`,
    `- [datos.gov.co · Catálogo](${comparison.catalog.sourceUrl})`,
  ];
  for (const contract of comparison.secop.records) {
    lines.push(
      `- ${escapeMarkdown(contract.entity)}: ${escapeMarkdown(contract.subject)}${contract.value ? ` (valor publicado: ${escapeMarkdown(contract.value)})` : ""}${contract.signedAt ? ` (firma: ${escapeMarkdown(contract.signedAt)})` : ""}`,
    );
  }
  for (const dataset of comparison.catalog.datasets) {
    lines.push(`- [${escapeMarkdown(dataset.name)}](${dataset.url}) — ${escapeMarkdown(dataset.publisher)}`);
  }
  lines.push(
    "",
    "Las coincidencias son referencias y muestras del momento de consulta; confirme filtros, cobertura, vigencia y datos completos en cada fuente oficial.",
  );
  return lines.join("\n");
}
