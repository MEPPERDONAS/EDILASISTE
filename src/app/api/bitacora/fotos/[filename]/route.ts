import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSession } from "@/lib/auth";

const EXAMPLE_PHOTOS = new Set([
  "obras.jpeg",
  "obras1.jpeg",
  "WhatsApp Image 2026-12-10 at 13.47.53.jpeg",
  "WhatsApp Image 2026-12-10 at 13.47.53 (2).jpeg",
  "WhatsApp Image 2026-12-10 at 13.47.53 (3).jpeg",
  "WhatsApp Image 2026-12-10 at 13.47.53 (4).jpeg",
  "WhatsApp Image 2026-12-10 at 13.51.34.jpeg",
]);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const user = await getSession();
  if (!user) return new Response(null, { status: 401 });

  const { filename } = await params;
  if (!EXAMPLE_PHOTOS.has(filename)) return new Response(null, { status: 404 });

  try {
    const image = await readFile(
      path.join(process.cwd(), "docs", "Examples", "fotos", filename),
    );
    return new Response(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("[edilasiste] example photo read error", error);
    return new Response("No se pudo cargar la fotografía de ejemplo.", {
      status: 500,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
}
