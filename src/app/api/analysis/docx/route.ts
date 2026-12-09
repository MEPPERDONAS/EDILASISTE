import { getSession } from "@/lib/auth";
import { generateAnalysisDocx } from "@/lib/file-analysis-docx";

export const runtime = "nodejs";

const MAX_REQUEST_SIZE = 512 * 1024;
const MAX_REPORT_LENGTH = 100_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function reportFileName(value: string) {
  const name = value
    .replace(/\.[^.]+$/, "")
    .replace(/[\\/:*?"<>|]/g, "-")
    .trim()
    .slice(0, 100);
  return `${name || "informe"}-informe.docx`;
}

export async function POST(request: Request) {
  const user = await getSession();
  if (!user) return Response.json({ error: "No autenticado" }, { status: 401 });

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_SIZE) {
    return Response.json({ error: "El informe supera el tamaño permitido." }, { status: 413 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "No se pudo leer el informe enviado." }, { status: 400 });
  }
  if (
    !isRecord(payload) ||
    typeof payload.fileName !== "string" ||
    payload.fileName.length > 200 ||
    typeof payload.report !== "string" ||
    payload.report.trim().length === 0 ||
    payload.report.length > MAX_REPORT_LENGTH
  ) {
    return Response.json({ error: "El contenido del informe no es válido." }, { status: 400 });
  }

  try {
    const buffer = await generateAnalysisDocx(payload.report);
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(reportFileName(payload.fileName))}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[edilasiste] analysis report DOCX generation failed", error);
    return Response.json(
      { error: "No se pudo generar el archivo de Word. Inténtelo de nuevo." },
      { status: 500 },
    );
  }
}
