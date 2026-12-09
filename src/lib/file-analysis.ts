import { DOMMatrix, ImageData, Path2D } from "@napi-rs/canvas";
import { readSheet } from "read-excel-file/node";
import type { CellValue, SheetData } from "read-excel-file/node";

const MAX_EXCEL_ROWS = 10_000;
const MAX_EXCEL_COLUMNS = 40;
const MAX_PDF_PAGES = 20;
const MAX_AI_CONTEXT_LENGTH = 12_000;

export type AnalysisMetric = { label: string; value: string };
export type AnalysisColumn = {
  name: string;
  type: string;
  nonEmpty: number;
  empty: number;
  min?: number;
  max?: number;
  average?: number;
  topValues: { label: string; count: number }[];
};
export type AnalysisChart = {
  title: string;
  kind: "count" | "value";
  labels: string[];
  values: number[];
};
export type PoaiDashboard = {
  year?: string;
  isDemo: boolean;
  activityCount: number;
  budgetTotal: number;
  programCount: number;
  fundingSourceCount: number;
  budgetByProgram: { label: string; value: number; count: number }[];
  budgetBySource: { label: string; value: number }[];
  activitiesByStatus: { label: string; value: number }[];
  activitiesByPeriod: { label: string; value: number }[];
};
export type OfficialComparison = {
  municipality: string;
  department: string;
  topic: string;
  consultedAt: string;
  dane: {
    status: "ok" | "error";
    sourceUrl: string;
    message: string;
    municipalityCode?: string;
  };
  secop: {
    status: "ok" | "error";
    sourceUrl: string;
    message: string;
    total?: number;
    records: {
      entity: string;
      subject: string;
      value?: string;
      signedAt?: string;
      status?: string;
    }[];
  };
  catalog: {
    status: "ok" | "error";
    sourceUrl: string;
    message: string;
    datasets: {
      id: string;
      name: string;
      publisher: string;
      url: string;
    }[];
  };
};
export type FileAnalysis = {
  fileName: string;
  format: "Excel XLSX" | "PDF";
  summary: string;
  report: string;
  insights: string[];
  metrics: AnalysisMetric[];
  columns?: AnalysisColumn[];
  chart?: AnalysisChart;
  poaiDashboard?: PoaiDashboard;
  preview?: { headers: string[]; rows: string[][] };
  pdfPreview?: string;
  tables?: string[][][];
  officialComparison?: OfficialComparison;
  mode: "local" | "ia";
  notice?: string;
};

export type AnalysisDraft = {
  result: FileAnalysis;
  aiContext: string;
};

export class FileAnalysisError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "FileAnalysisError";
  }
}

function numberLabel(value: number) {
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 }).format(value);
}

function localReport(title: string, summary: string, insights: string[]) {
  return [
    `# Informe de análisis: ${title}`,
    "",
    "## Resumen",
    summary,
    "",
    "## Hallazgos",
    ...insights.map((insight) => `- ${insight}`),
    "",
    "## Alcance",
    "Análisis automático de apoyo. Verifique las cifras y el contexto en el archivo original antes de tomar decisiones.",
  ].join("\n");
}

function cellText(value: CellValue | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value).trim();
  }
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return "";
}

function cellKind(value: CellValue | null | undefined): "número" | "fecha" | "texto" | "lógico" | "vacío" {
  if (value === null || value === undefined || value === "") return "vacío";
  if (value instanceof Date) return "fecha";
  if (typeof value === "number") return "número";
  if (typeof value === "boolean") return "lógico";
  return "texto";
}

function normalizedHeader(value: CellValue | null | undefined) {
  return cellText(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .replace(/[^a-z0-9]/g, "");
}

function findPoaiHeaderRow(sheetData: SheetData) {
  return sheetData.findIndex((row) => {
    const headers = row.map(normalizedHeader);
    return (
      headers.some((header) => header.includes("programa")) &&
      headers.some((header) => header.includes("presupuesto")) &&
      headers.some((header) => header.includes("fuente")) &&
      headers.some((header) => header.includes("estado")) &&
      headers.some((header) => header.includes("periodo"))
    );
  });
}

function parseSpreadsheetNumber(value: string) {
  const cleaned = value.trim().replace(/[^\d,.-]/g, "");
  if (!cleaned) return 0;
  if (/^-?\d{1,3}(?:[.,]\d{3})+$/.test(cleaned)) {
    return Number(cleaned.replace(/[.,]/g, ""));
  }
  if (cleaned.includes(",") && cleaned.includes(".")) {
    const decimalSeparator = cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".") ? "," : ".";
    const thousandsSeparator = decimalSeparator === "," ? "." : ",";
    return Number(
      cleaned.replaceAll(thousandsSeparator, "").replace(decimalSeparator, "."),
    );
  }
  return Number(cleaned.replace(",", "."));
}

function buildPoaiDashboard(
  headers: string[],
  rows: string[][],
  leadingRows: string,
): PoaiDashboard | undefined {
  const normalizedHeaders = headers.map(normalizedHeader);
  const programIndex = normalizedHeaders.findIndex((header) => header.includes("programa"));
  const budgetIndex = normalizedHeaders.findIndex((header) => header.includes("presupuesto"));
  const sourceIndex = normalizedHeaders.findIndex((header) => header.includes("fuente"));
  const statusIndex = normalizedHeaders.findIndex((header) => header.includes("estado"));
  const periodIndex = normalizedHeaders.findIndex((header) => header.includes("periodo"));
  if ([programIndex, budgetIndex, sourceIndex, statusIndex, periodIndex].some((index) => index < 0)) {
    return undefined;
  }

  const sumGroups = (index: number) => {
    const groups = new Map<string, number>();
    for (const row of rows) {
      const label = row[index]?.trim() || "Sin clasificar";
      groups.set(label, (groups.get(label) ?? 0) + parseSpreadsheetNumber(row[budgetIndex]));
    }
    return [...groups.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  };
  const countGroups = (index: number) => {
    const groups = new Map<string, number>();
    for (const row of rows) {
      const label = row[index]?.trim() || "Sin clasificar";
      groups.set(label, (groups.get(label) ?? 0) + 1);
    }
    return [...groups.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  };
  const programGroups = new Map<string, { value: number; count: number }>();
  for (const row of rows) {
    const label = row[programIndex]?.trim() || "Sin clasificar";
    const group = programGroups.get(label) ?? { value: 0, count: 0 };
    group.value += parseSpreadsheetNumber(row[budgetIndex]);
    group.count += 1;
    programGroups.set(label, group);
  }
  const budgetByProgram = [...programGroups.entries()]
    .map(([label, group]) => ({ label, ...group }))
    .sort((a, b) => b.value - a.value);
  const budgetTotal = rows.reduce(
    (total, row) => total + parseSpreadsheetNumber(row[budgetIndex]),
    0,
  );
  const year = leadingRows.match(/\b(?:vigencia|a[nñ]o)\D{0,24}(20\d{2})\b/i)?.[1];

  return {
    ...(year ? { year } : {}),
    isDemo: /demostrativ|datos ficticios|ilustrativ/i.test(leadingRows),
    activityCount: rows.length,
    budgetTotal,
    programCount: programGroups.size,
    fundingSourceCount: new Set(
      rows.map((row) => row[sourceIndex]?.trim()).filter(Boolean),
    ).size,
    budgetByProgram,
    budgetBySource: sumGroups(sourceIndex),
    activitiesByStatus: countGroups(statusIndex),
    activitiesByPeriod: countGroups(periodIndex),
  };
}

function chartForColumns(
  columns: AnalysisColumn[],
  rows: string[][],
): AnalysisChart | undefined {
  const categoryIndex = columns.findIndex(
    (column) => column.type === "texto" && column.topValues.length > 1,
  );
  if (categoryIndex >= 0) {
    const column = columns[categoryIndex];
    const values = column.topValues.slice(0, 10);
    return {
      title: `Registros por ${column.name}`,
      kind: "count",
      labels: values.map((value) => value.label),
      values: values.map((value) => value.count),
    };
  }

  const numericIndex = columns.findIndex((column) => column.type === "número");
  if (numericIndex < 0) return undefined;
  const numericColumn = columns[numericIndex];
  const points = rows
    .map((row, index) => ({ label: `Fila ${index + 1}`, value: Number(row[numericIndex]) }))
    .filter((point) => Number.isFinite(point.value))
    .slice(0, 10);
  return points.length > 1
    ? {
        title: `Valores de ${numericColumn.name} (muestra inicial)`,
        kind: "value",
        labels: points.map((point) => point.label),
        values: points.map((point) => point.value),
      }
    : undefined;
}

export async function analyzeSpreadsheet(
  fileName: string,
  buffer: ArrayBuffer,
): Promise<AnalysisDraft> {
  let sheetData: SheetData;
  try {
    sheetData = await readSheet(buffer);
  } catch {
    throw new FileAnalysisError(
      "No se pudo leer el Excel. Verifique que sea un archivo XLSX válido y que no esté protegido.",
    );
  }

  if (sheetData.length === 0 || !sheetData[0]?.some((value) => cellText(value))) {
    throw new FileAnalysisError("El Excel no contiene hojas con datos.");
  }
  const poaiHeaderIndex = findPoaiHeaderRow(sheetData);
  const headerRowIndex = poaiHeaderIndex >= 0 ? poaiHeaderIndex : 0;
  const dataRows = sheetData.slice(headerRowIndex + 1);
  if (dataRows.length > MAX_EXCEL_ROWS) {
    throw new FileAnalysisError(
      `La hoja supera el límite de ${numberLabel(MAX_EXCEL_ROWS)} filas de datos.`,
      413,
    );
  }
  const columnCount = Math.max(...sheetData.slice(headerRowIndex).map((row) => row.length));
  if (columnCount > MAX_EXCEL_COLUMNS) {
    throw new FileAnalysisError(
      `La hoja supera el límite de ${MAX_EXCEL_COLUMNS} columnas.`,
      413,
    );
  }

  const headers = Array.from({ length: columnCount }, (_, index) => {
    const value = cellText(sheetData[headerRowIndex][index]);
    return value || `Columna ${index + 1}`;
  });
  const leadingRows = sheetData
    .slice(0, headerRowIndex)
    .flatMap((row) => row.map(cellText))
    .filter(Boolean)
    .join(" ");
  const rows: string[][] = [];
  const valueKinds = Array.from({ length: columnCount }, () => new Map<string, number>());
  const numericValues = Array.from({ length: columnCount }, () => [] as number[]);
  let emptyCells = 0;

  for (const row of dataRows) {
    if (!row.some((value) => cellText(value))) continue;
    const values = Array.from({ length: columnCount }, (_, index) => {
      const value = row[index];
      const text = cellText(value);
      if (!text) {
        emptyCells += 1;
        return "";
      }
      const kind = cellKind(value);
      const kinds = valueKinds[index];
      kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
      if (kind === "número" && typeof value === "number") numericValues[index].push(value);
      return text;
    });
    rows.push(values);
  }

  if (rows.length === 0) {
    throw new FileAnalysisError("La hoja no tiene registros debajo de la fila de encabezados.");
  }

  const columns: AnalysisColumn[] = headers.map((name, index) => {
    const kinds = valueKinds[index];
    const orderedKinds = [...kinds.entries()].sort((a, b) => b[1] - a[1]);
    const type = orderedKinds.length > 1 ? "mixto" : orderedKinds[0]?.[0] ?? "vacío";
    const empty = kinds.get("vacío") ?? 0;
    const counts = new Map<string, number>();
    for (const row of rows) {
      const value = row[index];
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    const numbers = numericValues[index];
    return {
      name,
      type,
      nonEmpty: rows.length - empty,
      empty,
      ...(numbers.length
        ? {
            min: Math.min(...numbers),
            max: Math.max(...numbers),
            average: numbers.reduce((sum, value) => sum + value, 0) / numbers.length,
          }
        : {}),
      topValues: [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([label, count]) => ({ label, count })),
    };
  });

  const numericColumns = columns.filter((column) => column.type === "número");
  const missingPercent = Math.round((emptyCells / (rows.length * columnCount)) * 100);
  const poaiDashboard = buildPoaiDashboard(headers, rows, leadingRows);
  const topProgram = poaiDashboard?.budgetByProgram[0];
  const topFundingSource = poaiDashboard?.budgetBySource[0];
  const summary = poaiDashboard
    ? `POAI${poaiDashboard.year ? ` de la vigencia ${poaiDashboard.year}` : ""} con ${numberLabel(poaiDashboard.activityCount)} actividades en ${numberLabel(poaiDashboard.programCount)} programas y una inversión total ${poaiDashboard.isDemo ? "ilustrativa " : ""}de $${numberLabel(poaiDashboard.budgetTotal)} COP.`
    : `La primera hoja contiene ${numberLabel(rows.length)} registros y ${columnCount} columnas. ${numericColumns.length} columnas son numéricas; el ${missingPercent}% de las celdas de datos está vacío.`;
  const insights = poaiDashboard
    ? [
        `${numberLabel(poaiDashboard.activityCount)} actividades distribuidas en ${numberLabel(poaiDashboard.programCount)} programas.`,
        topProgram
          ? `El programa con mayor inversión es “${topProgram.label}”, con $${numberLabel(topProgram.value)} COP en ${numberLabel(topProgram.count)} actividades.`
          : "No se encontraron programas con presupuesto asignado.",
        topFundingSource
          ? `La principal fuente de financiación es “${topFundingSource.label}”, con $${numberLabel(topFundingSource.value)} COP.`
          : "No se identificaron fuentes de financiación.",
        `${numberLabel(poaiDashboard.fundingSourceCount)} fuentes de financiación y ${numberLabel(poaiDashboard.activitiesByStatus.length)} estados registrados.`,
        ...(poaiDashboard.isDemo
          ? ["El archivo indica que sus datos son ficticios y se usan únicamente para demostración."]
          : []),
      ]
    : [
        `Se analizaron ${numberLabel(rows.length)} filas con datos y ${columnCount} campos.`,
        `${numericColumns.length} de ${columnCount} columnas contienen principalmente valores numéricos.`,
        missingPercent > 0
          ? `${missingPercent}% de las celdas de datos no tienen valor. Revise si esos vacíos son esperados.`
          : "No se encontraron celdas vacías en las filas analizadas.",
        ...numericColumns.slice(0, 4).map(
          (column) =>
            `${column.name}: promedio ${numberLabel(column.average ?? 0)}, mínimo ${numberLabel(column.min ?? 0)} y máximo ${numberLabel(column.max ?? 0)}.`,
        ),
      ];
  const metrics = poaiDashboard
    ? [
        { label: "Actividades", value: numberLabel(poaiDashboard.activityCount) },
        { label: "Inversión total · COP", value: `$${numberLabel(poaiDashboard.budgetTotal)}` },
        { label: "Programas", value: numberLabel(poaiDashboard.programCount) },
        { label: "Fuentes de financiación", value: numberLabel(poaiDashboard.fundingSourceCount) },
      ]
    : [
        { label: "Registros", value: numberLabel(rows.length) },
        { label: "Columnas", value: numberLabel(columnCount) },
        { label: "Columnas numéricas", value: numberLabel(numericColumns.length) },
        { label: "Celdas vacías", value: `${missingPercent}%` },
      ];
  const chart = poaiDashboard ? undefined : chartForColumns(columns, rows);
  const result: FileAnalysis = {
    fileName,
    format: "Excel XLSX",
    summary,
    report: localReport(fileName, summary, insights),
    insights,
    metrics,
    columns,
    chart,
    ...(poaiDashboard ? { poaiDashboard } : {}),
    preview: { headers, rows: rows.slice(0, 8) },
    mode: "local",
  };
  const aiContext = JSON.stringify({
    sheet: "Primera hoja",
    summary,
    metrics,
    columns: columns.map(({ name, type, min, max, average, topValues }) => ({
      name,
      type,
      min,
      max,
      average,
      topValues,
    })),
    sampleRows: rows.slice(0, 8),
  }).slice(0, MAX_AI_CONTEXT_LENGTH);
  return { result, aiContext };
}

const STOP_WORDS = new Set(
  "para como desde donde esta estas este estos entre sobre cuando porque pero una uno unas unos los las del al que con por sin sus fue han hay más muy todo todos".split(
    " ",
  ),
);

function topWords(text: string) {
  const counts = new Map<string, number>();
  for (const word of text.toLocaleLowerCase("es").match(/[a-záéíóúñü]{4,}/g) ?? []) {
    if (STOP_WORDS.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => `${word} (${count})`);
}

export async function analyzePdf(
  fileName: string,
  buffer: Buffer,
): Promise<AnalysisDraft> {
  Object.assign(globalThis, { DOMMatrix, ImageData, Path2D });
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const textResult = await parser.getText({
      first: MAX_PDF_PAGES,
      pageJoiner: "\n",
    });
    const extractedText = textResult.text.replace(/\s+/g, " ").trim();
    if (!extractedText) {
      throw new FileAnalysisError(
        "El PDF no contiene texto extraíble. Si es un escaneo, primero aplique OCR y vuelva a cargarlo.",
      );
    }
    const tableResult = await parser.getTable({ first: MAX_PDF_PAGES });
    const tables = tableResult.mergedTables
      .filter((table) => table.length > 0)
      .slice(0, 3)
      .map((table) =>
        table.slice(0, 10).map((row) => row.slice(0, 8).map((cell) => cell.trim())),
      );
    const words = extractedText.split(/\s+/).filter(Boolean);
    const keywords = topWords(extractedText);
    const summaryText = extractedText.slice(0, 700);
    const summary = `PDF de ${numberLabel(textResult.total)} páginas; se revisaron hasta ${numberLabel(Math.min(textResult.total, MAX_PDF_PAGES))}. Se extrajeron ${numberLabel(words.length)} palabras y ${numberLabel(tableResult.mergedTables.length)} tablas detectables. Inicio del documento: “${summaryText}${extractedText.length > 700 ? "…" : ""}”`;
    const insights = [
      `El documento tiene ${numberLabel(textResult.total)} páginas; el análisis automático procesa como máximo ${MAX_PDF_PAGES}.`,
      `Se extrajeron ${numberLabel(words.length)} palabras de texto.`,
      tableResult.mergedTables.length
        ? `Se detectaron ${numberLabel(tableResult.mergedTables.length)} tablas; se muestran hasta 3 tablas, con 10 filas y 8 columnas cada una.`
        : "No se detectaron tablas estructuradas automáticamente; revise el texto y las tablas visuales en el PDF original.",
      ...(keywords.length ? [`Términos frecuentes: ${keywords.join(", ")}.`] : []),
    ];
    const metrics = [
      { label: "Páginas", value: numberLabel(textResult.total) },
      { label: "Páginas analizadas", value: numberLabel(Math.min(textResult.total, MAX_PDF_PAGES)) },
      { label: "Palabras extraídas", value: numberLabel(words.length) },
      { label: "Tablas detectadas", value: numberLabel(tableResult.mergedTables.length) },
    ];
    const result: FileAnalysis = {
      fileName,
      format: "PDF",
      summary,
      report: localReport(fileName, summary, insights),
      insights,
      metrics,
      pdfPreview: extractedText.slice(0, 1800),
      tables: tables.length ? tables : undefined,
      mode: "local",
    };
    return {
      result,
      aiContext: JSON.stringify({
        summary,
        keywords,
        extractedText: extractedText.slice(0, MAX_AI_CONTEXT_LENGTH),
        tables,
      }).slice(0, MAX_AI_CONTEXT_LENGTH),
    };
  } catch (error) {
    if (error instanceof FileAnalysisError) throw error;
    console.error("[edilasiste] PDF extraction failed", error);
    throw new FileAnalysisError(
      "No se pudo procesar el PDF. Verifique que no esté dañado ni protegido con contraseña.",
    );
  } finally {
    await parser.destroy();
  }
}

export function applyAiReport(
  result: FileAnalysis,
  summary: string,
  insights: string[],
): FileAnalysis {
  const cleanInsights = insights.map((insight) => insight.trim()).filter(Boolean).slice(0, 8);
  const finalInsights = cleanInsights.length ? cleanInsights : result.insights;
  return {
    ...result,
    summary: summary.trim() || result.summary,
    insights: finalInsights,
    report: localReport(result.fileName, summary.trim() || result.summary, finalInsights),
    mode: "ia",
  };
}
