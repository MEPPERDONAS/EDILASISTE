"use client";

import * as React from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  FileText,
  Loader2,
  LockKeyhole,
  Sparkles,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FileAnalysis, PoaiDashboard } from "@/lib/file-analysis";

const MAX_FILE_SIZE = 8 * 1024 * 1024;
const numberFormat = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

function downloadReport(result: FileAnalysis) {
  const blob = new Blob([result.report], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${result.fileName.replace(/\.[^.]+$/, "")}-informe.md`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isOfficialComparison(
  value: unknown,
): value is NonNullable<FileAnalysis["officialComparison"]> {
  if (!isRecord(value)) return false;
  const comparison = value;
  const secop = comparison.secop;
  const catalog = comparison.catalog;
  const sourceIsValid = (source: unknown) =>
    isRecord(source) &&
    "status" in source &&
    (source.status === "ok" || source.status === "error") &&
    "sourceUrl" in source &&
    typeof source.sourceUrl === "string" &&
    source.sourceUrl.startsWith("https://www.datos.gov.co/") &&
    "message" in source &&
    typeof source.message === "string";
  return (
    typeof comparison.municipality === "string" &&
    typeof comparison.department === "string" &&
    typeof comparison.topic === "string" &&
    typeof comparison.consultedAt === "string" &&
    sourceIsValid(comparison.dane) &&
    isRecord(secop) &&
    sourceIsValid(secop) &&
    Array.isArray(secop.records) &&
    secop.records.every(
      (record) =>
        isRecord(record) &&
        "entity" in record &&
        typeof record.entity === "string" &&
        "subject" in record &&
        typeof record.subject === "string",
    ) &&
    isRecord(catalog) &&
    sourceIsValid(catalog) &&
    Array.isArray(catalog.datasets) &&
    catalog.datasets.every(
      (dataset) =>
        isRecord(dataset) &&
        "id" in dataset &&
        typeof dataset.id === "string" &&
        "name" in dataset &&
        typeof dataset.name === "string" &&
        "publisher" in dataset &&
        typeof dataset.publisher === "string" &&
        "url" in dataset &&
        typeof dataset.url === "string" &&
        dataset.url.startsWith("https://www.datos.gov.co/"),
    )
  );
}

function isPoaiDashboard(value: unknown): value is PoaiDashboard {
  if (!isRecord(value)) return false;
  const isGroup = (group: unknown) =>
    isRecord(group) &&
    typeof group.label === "string" &&
    typeof group.value === "number" &&
    Number.isFinite(group.value) &&
    group.value >= 0;
  const isProgram = (group: unknown) =>
    isGroup(group) &&
    isRecord(group) &&
    typeof group.count === "number" &&
    Number.isFinite(group.count) &&
    group.count >= 0;
  return (
    (value.year === undefined || typeof value.year === "string") &&
    typeof value.isDemo === "boolean" &&
    typeof value.activityCount === "number" &&
    Number.isFinite(value.activityCount) &&
    value.activityCount >= 0 &&
    typeof value.budgetTotal === "number" &&
    Number.isFinite(value.budgetTotal) &&
    value.budgetTotal >= 0 &&
    typeof value.programCount === "number" &&
    Number.isFinite(value.programCount) &&
    value.programCount >= 0 &&
    typeof value.fundingSourceCount === "number" &&
    Number.isFinite(value.fundingSourceCount) &&
    value.fundingSourceCount >= 0 &&
    Array.isArray(value.budgetByProgram) &&
    value.budgetByProgram.every(isProgram) &&
    Array.isArray(value.budgetBySource) &&
    value.budgetBySource.every(isGroup) &&
    Array.isArray(value.activitiesByStatus) &&
    value.activitiesByStatus.every(isGroup) &&
    Array.isArray(value.activitiesByPeriod) &&
    value.activitiesByPeriod.every(isGroup)
  );
}

function isFileAnalysis(value: unknown): value is FileAnalysis {
  if (typeof value !== "object" || value === null) return false;
  const analysis = value as Record<string, unknown>;
  return (
    typeof analysis.fileName === "string" &&
    (analysis.format === "PDF" || analysis.format === "Excel XLSX") &&
    typeof analysis.summary === "string" &&
    typeof analysis.report === "string" &&
    Array.isArray(analysis.insights) &&
    analysis.insights.every((item) => typeof item === "string") &&
    Array.isArray(analysis.metrics) &&
    analysis.metrics.every(
      (metric) =>
        typeof metric === "object" &&
        metric !== null &&
        "label" in metric &&
        typeof metric.label === "string" &&
        "value" in metric &&
        typeof metric.value === "string",
    ) &&
    (analysis.mode === "local" || analysis.mode === "ia") &&
    (analysis.poaiDashboard === undefined || isPoaiDashboard(analysis.poaiDashboard)) &&
    (analysis.officialComparison === undefined ||
      isOfficialComparison(analysis.officialComparison))
  );
}

const chartColors = ["#0f5132", "#b8912a", "#588a6d", "#8d7744", "#9ab5a3", "#d4c38e"];

function compactCOP(value: number) {
  return value >= 1_000_000
    ? `$${numberFormat.format(value / 1_000_000)} M`
    : `$${numberFormat.format(value)}`;
}

function DonutChart({
  title,
  values,
  centerValue,
  centerLabel,
  formatValue,
}: {
  title: string;
  values: { label: string; value: number }[];
  centerValue: string;
  centerLabel: string;
  formatValue: (value: number) => string;
}) {
  const total = values.reduce((sum, item) => sum + item.value, 0);
  const circumference = 2 * Math.PI * 42;
  const segments = values.map((item, index) => ({
    item,
    index,
    length: total > 0 ? (item.value / total) * circumference : 0,
    offset:
      total > 0
        ? (values
            .slice(0, index)
            .reduce((sum, previous) => sum + previous.value, 0) /
            total) *
          circumference
        : 0,
  }));

  return (
    <section className="paper-card p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[140px_1fr]">
        <div className="relative mx-auto h-36 w-36">
          <svg
            className="h-full w-full"
            viewBox="0 0 120 120"
            role="img"
            aria-label={`${title}: ${values.map(({ label, value }) => `${label}, ${formatValue(value)}`).join("; ")}`}
          >
            <g transform="rotate(-90 60 60)">
              <circle
                cx="60"
                cy="60"
                r="42"
                fill="none"
                stroke="#f0eee7"
                strokeWidth="15"
              />
              {segments.map(({ item, index, length, offset }) => {
                return length > 0 ? (
                  <circle
                    key={`${item.label}-${index}`}
                    cx="60"
                    cy="60"
                    r="42"
                    fill="none"
                    stroke={chartColors[index % chartColors.length]}
                    strokeWidth="15"
                    strokeDasharray={`${length} ${circumference - length}`}
                    strokeDashoffset={-offset}
                  />
                ) : null;
              })}
            </g>
            <text x="60" y="58" textAnchor="middle" className="fill-ink text-[14px] font-semibold">
              {centerValue}
            </text>
            <text x="60" y="73" textAnchor="middle" className="fill-muted text-[7px]">
              {centerLabel}
            </text>
          </svg>
        </div>
        <ul className="space-y-2.5">
          {values.map((item, index) => (
            <li className="flex items-start gap-2 text-[11px]" key={`${item.label}-${index}`}>
              <span
                aria-hidden="true"
                className="mt-1 h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ backgroundColor: chartColors[index % chartColors.length] }}
              />
              <span className="min-w-0 flex-1 text-muted">{item.label}</span>
              <span className="whitespace-nowrap font-medium text-ink">
                {formatValue(item.value)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PoaiDashboardView({ dashboard }: { dashboard: PoaiDashboard }) {
  const maxProgramBudget = Math.max(...dashboard.budgetByProgram.map((item) => item.value), 1);
  const maxPeriodCount = Math.max(...dashboard.activitiesByPeriod.map((item) => item.value), 1);

  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-2xl bg-[linear-gradient(125deg,#0f5132,#0a3a2b)] p-5 text-white shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/65">
              Resumen visual de inversión
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold">
              Panorama del POAI{dashboard.year ? ` · ${dashboard.year}` : ""}
            </h2>
            <p className="mt-1 text-xs text-white/75">
              Actividades, presupuesto y distribución del plan anual.
            </p>
          </div>
          <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-medium">
            {dashboard.isDemo ? "Datos ficticios · demostración" : "Vista preliminar"}
          </span>
        </div>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-white/15 pt-4">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-white/65">
              Presupuesto total
            </p>
            <p className="mt-1 font-display text-3xl font-semibold">
              {compactCOP(dashboard.budgetTotal)}
            </p>
            <p className="mt-1 text-[10px] text-white/70">
              COP {numberFormat.format(dashboard.budgetTotal)}
            </p>
          </div>
          <p className="text-xs text-white/75">
            {numberFormat.format(dashboard.activityCount)} actividades ·{" "}
            {numberFormat.format(dashboard.programCount)} programas
          </p>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="paper-card p-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-forest" />
            <h3 className="text-sm font-semibold">Presupuesto por programa</h3>
          </div>
          <div className="mt-5 space-y-4">
            {dashboard.budgetByProgram.map((program, index) => (
              <div key={`${program.label}-${index}`}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
                  <span className="min-w-0 truncate font-medium text-ink" title={program.label}>
                    {program.label}
                  </span>
                  <span className="shrink-0 text-muted">{compactCOP(program.value)}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f0eee7]">
                  <div
                    className="h-full rounded-full bg-forest transition-[width]"
                    style={{
                      width: `${(program.value / maxProgramBudget) * 100}%`,
                      backgroundColor: chartColors[index % chartColors.length],
                    }}
                  />
                </div>
                <p className="mt-1 text-right text-[9px] text-muted">
                  {numberFormat.format(program.count)}{" "}
                  {program.count === 1 ? "actividad" : "actividades"}
                  {dashboard.budgetTotal > 0
                    ? ` · ${numberFormat.format((program.value / dashboard.budgetTotal) * 100)}% del total`
                    : ""}
                </p>
              </div>
            ))}
          </div>
        </section>

        <DonutChart
          title="Fuentes de financiación"
          values={dashboard.budgetBySource}
          centerValue={compactCOP(dashboard.budgetTotal)}
          centerLabel="COP en total"
          formatValue={compactCOP}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <DonutChart
          title="Actividades por estado"
          values={dashboard.activitiesByStatus}
          centerValue={numberFormat.format(dashboard.activityCount)}
          centerLabel="actividades"
          formatValue={(value) => numberFormat.format(value)}
        />
        <section className="paper-card p-5">
          <h3 className="text-sm font-semibold">Actividades por periodo previsto</h3>
          <div className="mt-5 space-y-4">
            {dashboard.activitiesByPeriod.map((period, index) => (
              <div key={`${period.label}-${index}`}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
                  <span className="truncate text-muted" title={period.label}>{period.label}</span>
                  <span className="font-medium text-ink">
                    {numberFormat.format(period.value)}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-[#f0eee7]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(period.value / maxPeriodCount) * 100}%`,
                      backgroundColor: chartColors[index % chartColors.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-[10px] leading-relaxed text-muted">
            El conteo agrupa las actividades según el periodo registrado en el archivo.
          </p>
        </section>
      </div>
      <p className="px-1 text-[10px] leading-relaxed text-muted">
        Visualización automática para demostración; confirme los valores y las
        clasificaciones en el Excel original antes de utilizarlos.
      </p>
    </section>
  );
}

function DistributionChart({ chart }: { chart: NonNullable<FileAnalysis["chart"]> }) {
  const maxMagnitude = Math.max(...chart.values.map((value) => Math.abs(value)), 1);

  return (
    <section className="paper-card p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <BarChart3 className="h-4 w-4 text-forest" />
        {chart.title}
      </h2>
      <div className="mt-4 space-y-3">
        {chart.labels.map((label, index) => {
          const value = chart.values[index];
          const width =
            chart.kind === "count"
              ? (value / maxMagnitude) * 100
              : (Math.abs(value) / maxMagnitude) * 50;
          return (
            <div key={`${label}-${index}`} className="grid grid-cols-[minmax(75px,0.8fr)_2fr_auto] items-center gap-3 text-[10px]">
              <span className="truncate text-muted" title={label}>{label}</span>
              <div className="relative h-3 rounded bg-[#f0eee7]">
                {chart.kind === "count" ? (
                  <span
                    className="absolute inset-y-0 left-0 rounded bg-forest"
                    style={{ width: `${width}%` }}
                  />
                ) : (
                  <>
                    <span className="absolute inset-y-0 left-1/2 w-px bg-muted/40" />
                    <span
                      className={`absolute inset-y-0 rounded ${value < 0 ? "bg-gold" : "bg-forest"}`}
                      style={
                        value < 0
                          ? { right: "50%", width: `${width}%` }
                          : { left: "50%", width: `${width}%` }
                      }
                    />
                  </>
                )}
              </div>
              <span className="min-w-12 text-right font-medium text-ink">
                {numberFormat.format(value)}
              </span>
            </div>
          );
        })}
      </div>
      {chart.kind === "value" && (
        <p className="mt-3 text-[10px] text-muted">
          Muestra de hasta 10 filas; verde indica valores positivos y dorado valores negativos.
        </p>
      )}
    </section>
  );
}

function AnalysisResults({ result }: { result: FileAnalysis }) {
  const [downloadingWord, setDownloadingWord] = React.useState(false);
  const [wordDownloadError, setWordDownloadError] = React.useState<string | null>(null);

  async function downloadWordReport() {
    setDownloadingWord(true);
    setWordDownloadError(null);
    try {
      const response = await fetch("/api/analysis/docx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: result.fileName, report: result.report }),
      });
      if (!response.ok) {
        const responseText = await response.text();
        let message = "No se pudo generar el archivo de Word.";
        try {
          const payload: unknown = responseText ? JSON.parse(responseText) : null;
          if (
            isRecord(payload) &&
            "error" in payload &&
            typeof payload.error === "string"
          ) {
            message = payload.error;
          }
        } catch {
          message = `No se pudo generar el archivo de Word (HTTP ${response.status}).`;
        }
        throw new Error(message);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${result.fileName.replace(/\.[^.]+$/, "")}-informe.docx`;
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } catch (caught) {
      setWordDownloadError(
        caught instanceof Error ? caught.message : "Error de conexión al generar Word.",
      );
    } finally {
      setDownloadingWord(false);
    }
  }

  return (
    <div className="space-y-4">
      <section className="paper-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-sm font-semibold">{result.fileName}</h2>
              <Badge tone={result.mode === "ia" ? "green" : "blue"}>
                {result.mode === "ia" ? "Informe con IA" : "Análisis local"}
              </Badge>
            </div>
            <p className="mt-1 text-[10px] text-muted">{result.format}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => void downloadWordReport()}
              disabled={downloadingWord}
            >
              {downloadingWord ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              {downloadingWord ? "Generando Word…" : "Descargar Word"}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => downloadReport(result)}>
              <Download className="h-3.5 w-3.5" />
              Markdown
            </Button>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#4d544e]">{result.summary}</p>
        {wordDownloadError && (
          <p className="mt-3 rounded-lg bg-danger-soft px-3 py-2 text-[11px] text-danger" role="alert">
            {wordDownloadError}
          </p>
        )}
        {result.notice && (
          <p className="mt-3 flex items-start gap-2 rounded-lg border border-gold/30 bg-gold-soft/40 px-3 py-2 text-[11px] leading-relaxed text-[#6b5a2a]">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {result.notice}
          </p>
        )}
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {result.metrics.map((metric) => (
          <div className="paper-card p-4" key={metric.label}>
            <p className="font-display text-xl font-semibold text-forest">{metric.value}</p>
            <p className="mt-1 text-[10px] text-muted">{metric.label}</p>
          </div>
        ))}
      </section>

      {result.poaiDashboard && <PoaiDashboardView dashboard={result.poaiDashboard} />}

      <section className="paper-card p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 className="h-4 w-4 text-forest" />
          Hallazgos e informe
        </h2>
        <ul className="mt-3 space-y-2">
          {result.insights.map((insight, index) => (
            <li className="flex gap-2 text-xs leading-relaxed text-[#4d544e]" key={`${index}-${insight}`}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              {insight}
            </li>
          ))}
        </ul>
      </section>

      {result.chart && <DistributionChart chart={result.chart} />}

      {result.officialComparison && (
        <section className="paper-card space-y-4 p-5">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <ExternalLink className="h-4 w-4 text-forest" />
              Cruce con fuentes oficiales
            </h2>
            <p className="mt-1 text-[10px] text-muted">
              Tema: {result.officialComparison.topic} · Territorio:{" "}
              {result.officialComparison.municipality},{" "}
              {result.officialComparison.department}
            </p>
            <p className="mt-1 text-[10px] text-muted">
              Consulta: {new Date(result.officialComparison.consultedAt).toLocaleString("es-CO")}
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-lg border border-line p-3">
              <h3 className="text-xs font-semibold">DANE · DIVIPOLA</h3>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                {result.officialComparison.dane.message}
                {result.officialComparison.dane.municipalityCode &&
                  ` Código: ${result.officialComparison.dane.municipalityCode}.`}
              </p>
              <a
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-forest underline"
                href={result.officialComparison.dane.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                Abrir fuente <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-lg border border-line p-3">
              <h3 className="text-xs font-semibold">SECOP II · Contratos</h3>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                {result.officialComparison.secop.message}
                {result.officialComparison.secop.total !== undefined &&
                  ` Coincidencias: ${numberFormat.format(result.officialComparison.secop.total)}.`}
              </p>
              <a
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-forest underline"
                href={result.officialComparison.secop.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                Abrir fuente <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="rounded-lg border border-line p-3">
              <h3 className="text-xs font-semibold">datos.gov.co · Catálogo</h3>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                {result.officialComparison.catalog.message}
              </p>
              <a
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-forest underline"
                href={result.officialComparison.catalog.sourceUrl}
                target="_blank"
                rel="noreferrer"
              >
                Abrir fuente <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {result.officialComparison.secop.records.length > 0 && (
            <div className="overflow-x-auto">
              <h3 className="mb-2 text-xs font-semibold">
                Contratos coincidentes (muestra más reciente, máximo 8)
              </h3>
              <table className="w-full min-w-[600px] text-left text-[10px]">
                <thead className="bg-[#fbfaf6] text-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">Entidad</th>
                    <th className="px-3 py-2 font-medium">Objeto publicado</th>
                    <th className="px-3 py-2 text-right font-medium">Valor</th>
                    <th className="px-3 py-2 font-medium">Firma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {result.officialComparison.secop.records.map((record, index) => (
                    <tr key={`${record.entity}-${index}`}>
                      <td className="max-w-40 px-3 py-2 font-medium">{record.entity}</td>
                      <td className="max-w-80 px-3 py-2 text-muted">{record.subject}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-right">
                        {record.value ? `$${record.value}` : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-muted">
                        {record.signedAt
                          ? new Date(record.signedAt).toLocaleDateString("es-CO")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {result.officialComparison.catalog.datasets.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold">Conjuntos oficiales relacionados</h3>
              <ul className="space-y-1">
                {result.officialComparison.catalog.datasets.map((dataset) => (
                  <li key={dataset.id} className="text-[10px] leading-relaxed">
                    <a
                      className="font-medium text-forest underline"
                      href={dataset.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {dataset.name}
                    </a>
                    <span className="text-muted"> · {dataset.publisher}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="border-t border-line pt-3 text-[10px] leading-relaxed text-muted">
            Son referencias y resultados limitados al filtro consultado, no una
            verificación definitiva del documento. Confirme cobertura, vigencia
            y datos completos en cada fuente.
          </p>
        </section>
      )}

      {result.columns && result.columns.length > 0 && (
        <section className="paper-card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Perfil de columnas</h2>
            <p className="mt-1 text-[10px] text-muted">
              Estadísticas descriptivas de las columnas que contienen números.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[11px]">
              <thead className="bg-[#fbfaf6] text-muted">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Columna</th>
                  <th className="px-3 py-2.5 font-medium">Tipo</th>
                  <th className="px-3 py-2.5 text-right font-medium">Con datos</th>
                  <th className="px-3 py-2.5 text-right font-medium">Vacíos</th>
                  <th className="px-5 py-2.5 text-right font-medium">Promedio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.columns.map((column, index) => (
                  <tr key={`${column.name}-${index}`}>
                    <td className="max-w-48 truncate px-5 py-2.5 font-medium text-ink">{column.name}</td>
                    <td className="px-3 py-2.5 text-muted">{column.type}</td>
                    <td className="px-3 py-2.5 text-right text-ink">{column.nonEmpty}</td>
                    <td className="px-3 py-2.5 text-right text-muted">{column.empty}</td>
                    <td className="px-5 py-2.5 text-right text-ink">
                      {column.average === undefined ? "—" : numberFormat.format(column.average)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {result.preview && (
        <section className="paper-card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Vista previa de datos</h2>
            <p className="mt-1 text-[10px] text-muted">Primeras {result.preview.rows.length} filas.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left text-[10px]">
              <thead className="bg-[#fbfaf6] text-muted">
                <tr>
                  {result.preview.headers.map((header, index) => (
                    <th className="max-w-56 px-3 py-2.5 font-medium first:pl-5" key={`${index}-${header}`}>
                      <span className="block truncate">{header}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.preview.rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {result.preview?.headers.map((header, columnIndex) => (
                      <td className="max-w-56 truncate px-3 py-2 text-[#4d544e] first:pl-5" key={`${rowIndex}-${columnIndex}-${header}`}>
                        {row[columnIndex] || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {result.tables?.map((table, tableIndex) => (
        <section className="paper-card overflow-hidden" key={`table-${tableIndex}`}>
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold">Tabla detectada {tableIndex + 1}</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-max text-left text-[10px]">
              <tbody className="divide-y divide-line">
                {table.map((row, rowIndex) => (
                  <tr className={rowIndex === 0 ? "bg-[#fbfaf6] font-semibold" : ""} key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <td className="max-w-60 px-3 py-2 first:pl-5" key={`${rowIndex}-${cellIndex}`}>
                        {cell || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {result.pdfPreview && (
        <details className="paper-card p-5">
          <summary className="cursor-pointer text-sm font-semibold">
            <FileText className="mr-2 inline h-4 w-4 text-forest" />
            Vista previa del texto extraído
          </summary>
          <p className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-muted">
            {result.pdfPreview}
          </p>
        </details>
      )}
    </div>
  );
}

export function FileAnalysisWorkspace() {
  const [file, setFile] = React.useState<File | null>(null);
  const [allowAi, setAllowAi] = React.useState(false);
  const [useOfficialData, setUseOfficialData] = React.useState(false);
  const [municipality, setMunicipality] = React.useState("Popayán");
  const [department, setDepartment] = React.useState("Cauca");
  const [topic, setTopic] = React.useState("");
  const [result, setResult] = React.useState<FileAnalysis | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || loading) return;
    setError(null);
    setResult(null);
    setLoading(true);
    const formData = new FormData();
    formData.set("file", file);
    formData.set("allowAi", String(allowAi));
    formData.set("useOfficialData", String(useOfficialData));
    if (useOfficialData) {
      formData.set("municipality", municipality);
      formData.set("department", department);
      formData.set("topic", topic);
    }
    try {
      const response = await fetch("/api/analysis", { method: "POST", body: formData });
      const responseBody = await response.text();
      let payload: unknown;
      try {
        payload = responseBody ? JSON.parse(responseBody) : null;
      } catch {
        throw new Error(
          `El servidor devolvió una respuesta no válida (HTTP ${response.status}). Revise los registros de la función en Vercel.`,
        );
      }
      if (payload === null) {
        throw new Error(
          `El servidor devolvió una respuesta vacía (HTTP ${response.status}). La función pudo superar su tiempo límite; revise los registros de Vercel.`,
        );
      }
      if (!response.ok) {
        const message =
          typeof payload === "object" &&
          payload !== null &&
          "error" in payload &&
          typeof payload.error === "string"
            ? payload.error
            : "No se pudo analizar el archivo.";
        throw new Error(message);
      }
      if (!isFileAnalysis(payload)) {
        throw new Error("El servidor devolvió un resultado de análisis inválido.");
      }
      setResult(payload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Error de conexión.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="paper-card p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-forest-soft text-forest">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-semibold">Analice un archivo</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Cargue una hoja de cálculo XLSX o un PDF para generar un resumen,
              hallazgos e informe descargable. En Excel también se calculan
              estadísticas y un gráfico básico.
            </p>
          </div>
        </div>

        <form className="mt-5 space-y-4" onSubmit={analyze}>
          <label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-forest/30 bg-[#fbfaf6] px-4 py-8 text-center transition-colors hover:border-forest/60 hover:bg-forest-soft/20">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-forest shadow-sm">
              {file?.name.toLowerCase().endsWith(".pdf") ? (
                <FileText className="h-5 w-5" />
              ) : (
                <FileSpreadsheet className="h-5 w-5" />
              )}
            </span>
            <span className="mt-3 text-xs font-semibold text-ink">
              {file ? file.name : "Seleccione un archivo XLSX o PDF"}
            </span>
            <span className="mt-1 text-[10px] text-muted">
              Máximo 8 MB · Se procesa temporalmente
            </span>
            <input
              className="sr-only"
              type="file"
              accept=".xlsx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(event) => {
                const nextFile = event.target.files?.[0] ?? null;
                setFile(nextFile);
                setResult(null);
                setError(
                  nextFile && nextFile.size > MAX_FILE_SIZE
                    ? "El archivo supera el límite de 8 MB."
                    : null,
                );
              }}
            />
          </label>

          <label className="flex items-start gap-2.5 rounded-xl border border-line bg-white p-3.5">
            <input
              type="checkbox"
              checked={allowAi}
              onChange={(event) => setAllowAi(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#0f5132]"
            />
            <span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                Usar IA externa para redactar el informe
              </span>
              <span className="mt-1 block text-[10px] leading-relaxed text-muted">
                Al marcarlo, se enviará al proveedor de IA configurado un resumen
                y una muestra del contenido extraído. Desmarcado, el análisis
                permanece en el servidor de la aplicación.
              </span>
            </span>
          </label>

          <div className="rounded-xl border border-line bg-white p-3.5">
            <label className="flex items-start gap-2.5">
              <input
                type="checkbox"
                checked={useOfficialData}
                onChange={(event) => setUseOfficialData(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#0f5132]"
              />
              <span>
                <span className="block text-xs font-medium text-ink">
                  Cruzar con DANE, SECOP II y datos.gov.co
                </span>
                <span className="mt-1 block text-[10px] leading-relaxed text-muted">
                  Consulta DIVIPOLA, contratos y el catálogo de datos oficiales.
                  Solo se envían el municipio, departamento y tema; el archivo
                  no se comparte con esas fuentes.
                </span>
              </span>
            </label>
            {useOfficialData && (
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="text-[10px] font-medium text-muted">
                  Municipio
                  <input
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 text-xs text-ink"
                    value={municipality}
                    onChange={(event) => setMunicipality(event.target.value)}
                    maxLength={80}
                    required
                  />
                </label>
                <label className="text-[10px] font-medium text-muted">
                  Departamento
                  <input
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 text-xs text-ink"
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    maxLength={80}
                    required
                  />
                </label>
                <label className="text-[10px] font-medium text-muted">
                  Tema que aparece en el documento
                  <input
                    className="mt-1 w-full rounded-md border border-line px-3 py-2 text-xs text-ink"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    placeholder="Ej.: alcantarillado, parque"
                    maxLength={80}
                    required
                  />
                </label>
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger" role="alert">
              {error}
            </p>
          )}

          <Button
            className="w-full sm:w-auto"
            type="submit"
            disabled={
              !file ||
              file.size > MAX_FILE_SIZE ||
              loading ||
              (useOfficialData &&
                (!municipality.trim() || !department.trim() || !topic.trim()))
            }
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {loading ? "Analizando archivo…" : "Generar análisis"}
          </Button>
        </form>

        <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-[10px] leading-relaxed text-muted">
          <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
          El archivo y el resultado no se guardan en expedientes. En Vercel el
          procesamiento ocurre en la función del servidor; active la opción de
          IA solo si está autorizado a compartir ese contenido con el proveedor.
          Los PDF escaneados requieren OCR previo.
        </p>
      </section>

      {loading && (
        <div className="paper-card flex items-center gap-3 p-5 text-xs text-muted" role="status">
          <Loader2 className="h-4 w-4 animate-spin text-forest" />
          Analizando el archivo y preparando el informe. Si se seleccionaron fuentes
          oficiales, la consulta externa también puede tardar unos segundos.
        </div>
      )}

      {result && <AnalysisResults result={result} />}
    </div>
  );
}
