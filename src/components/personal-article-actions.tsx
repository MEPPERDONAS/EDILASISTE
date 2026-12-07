"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function PersonalArticleActions({ articleId }: { articleId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function removeArticle() {
    if (!window.confirm("¿Eliminar este artículo de su corpus personal?")) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/norms/personal/${articleId}`, {
        method: "DELETE",
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(result.error ?? "No se pudo eliminar el artículo.");
      }
      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "No se pudo eliminar el artículo.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center justify-between gap-2">
      {error && (
        <p role="alert" className="text-[10px] text-red-700">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={removeArticle}
        className="ml-auto inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-[10px] text-muted hover:border-red-200 hover:text-red-700 disabled:opacity-60"
      >
        <Trash2 className="h-3 w-3" />
        {busy ? "Eliminando…" : "Quitar de mi corpus"}
      </button>
    </div>
  );
}
