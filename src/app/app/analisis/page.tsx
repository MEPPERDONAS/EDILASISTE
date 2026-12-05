import { AppShell } from "@/components/app-shell";
import { FileAnalysisWorkspace } from "@/components/file-analysis-workspace";
import { requireSession } from "@/lib/auth";

export default async function AnalysisPage() {
  await requireSession();

  return (
    <AppShell
      title="Análisis de archivos"
      subtitle="Resúmenes e informes a partir de Excel y PDF"
    >
      <div className="mx-auto max-w-6xl">
        <FileAnalysisWorkspace />
      </div>
    </AppShell>
  );
}
