import Link from "next/link";
import { FolderOpen } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DossierList } from "@/components/dossier-list";
import { requireSession } from "@/lib/auth";
import { listDossiers } from "@/lib/db";
import type { DossierStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: { value: "todos" | DossierStatus; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "borrador", label: "Borradores" },
  { value: "radicado", label: "Radicados" },
  { value: "respondido", label: "Respondidos" },
  { value: "cerrado", label: "Cerrados" },
];

export default async function ExpedientesPage(props: PageProps<"/app/expedientes">) {
  const user = await requireSession();
  const searchParams = await props.searchParams;
  const raw = Array.isArray(searchParams.estado)
    ? searchParams.estado[0]
    : searchParams.estado;
  const status = FILTERS.some((filter) => filter.value === raw)
    ? (raw as "todos" | DossierStatus)
    : "todos";
  const all = listDossiers(user.role === "edil" ? user.id : undefined);
  const dossiers = status === "todos" ? all : all.filter((d) => d.status === status);

  return (
    <AppShell
      title="Expedientes"
      subtitle={`${all.length} solicitudes en su espacio de trabajo`}
    >
      <div className="mx-auto max-w-6xl">
        <div className="paper-card p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <FolderOpen className="h-4 w-4 text-forest" />
                Todos los expedientes
              </h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Consulte el plan, el documento y el estado del término.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((filter) => {
                const active = filter.value === status;
                const href =
                  filter.value === "todos"
                    ? "/app/expedientes"
                    : `/app/expedientes?estado=${filter.value}`;
                return (
                  <Link
                    key={filter.value}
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
          </div>
          <div className="mt-5">
            <DossierList dossiers={dossiers} />
          </div>
          {dossiers.length === 0 && all.length > 0 && (
            <p className="mt-4 text-center text-[11px] text-muted">
              No hay expedientes con el estado «{STATUS_LABELS[status as DossierStatus] ?? status}».
            </p>
          )}
        </div>
      </div>
    </AppShell>
  );
}
