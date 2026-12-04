import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  FileText,
  FolderOpen,
  Library,
  MessageSquarePlus,
  Scale,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DossierList } from "@/components/dossier-list";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { requireSession } from "@/lib/auth";
import { dashboardStats, getCorpusStats } from "@/lib/db";
import { businessDaysUntil, upcomingHolidays } from "@/lib/legal/deadline";
import { formatDate } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await requireSession();
  const stats = dashboardStats(user.id);
  const corpus = getCorpusStats();
  const holidays = upcomingHolidays(2);
  const firstName = user.name.split(" ")[0];

  const statCards = [
    {
      label: "Expedientes activos",
      value: stats.active.length,
      hint: "Borradores y radicados",
      icon: FolderOpen,
      tone: "bg-forest-soft text-forest",
    },
    {
      label: "Vencen pronto",
      value: stats.upcoming.length,
      hint: "Términos por atender",
      icon: CalendarClock,
      tone: "bg-gold-soft text-[#8a6417]",
    },
    {
      label: "Documentos generados",
      value: stats.docs,
      hint: "Borradores en DOCX/PDF",
      icon: FileText,
      tone: "bg-[#e8f0f5] text-[#1d5b79]",
    },
    {
      label: "Normas en el corpus",
      value: corpus.norms,
      hint: `${corpus.articles} artículos indexados`,
      icon: Scale,
      tone: "bg-[#f0eee7] text-[#5b625c]",
    },
  ];

  return (
    <AppShell
      title={`Hola, ${firstName}`}
      subtitle={`${user.position} · ${user.jal}`}
    >
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="paper-card p-4">
                <div className="flex items-start justify-between">
                  <span className={`grid h-9 w-9 place-items-center rounded-xl ${card.tone}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <TrendingUp className="h-3.5 w-3.5 text-muted/40" />
                </div>
                <p className="mt-3 font-display text-2xl font-semibold leading-none">
                  {card.value}
                </p>
                <p className="mt-1.5 text-xs font-medium text-ink">{card.label}</p>
                <p className="text-[10px] text-muted">{card.hint}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.55fr_1fr]">
          <section className="paper-card p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Expedientes recientes</h2>
                <p className="text-[11px] text-muted">
                  Solicitudes creadas por usted en el piloto
                </p>
              </div>
              <Link
                href="/app/expedientes"
                className="flex items-center gap-1 text-[11px] font-medium text-forest hover:underline"
              >
                Ver todos <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <DossierList dossiers={stats.dossiers.slice(0, 5)} />
          </section>

          <div className="space-y-5">
            <section className="paper-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                  <CalendarClock className="h-4 w-4 text-gold" />
                  Alertas de término
                </h2>
                <Badge tone={stats.upcoming.length > 0 ? "gold" : "green"}>
                  {stats.upcoming.length > 0 ? "Atención" : "Al día"}
                </Badge>
              </div>
              {stats.upcoming.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-muted">
                  No hay términos próximos a vencer. Cuando radique una
                  solicitud, el sistema calculará la fecha límite en días
                  hábiles.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {stats.upcoming.map((dossier) => {
                    const days = dossier.deadline_date
                      ? businessDaysUntil(dossier.deadline_date)
                      : null;
                    return (
                      <Link
                        key={dossier.id}
                        href={`/app/expediente/${dossier.id}`}
                        className="block rounded-lg border border-line bg-[#fbfaf6] px-3 py-2 transition-colors hover:border-gold/40"
                      >
                        <p className="truncate text-[11px] font-medium text-ink">
                          {dossier.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#8a6417]">
                          <CalendarClock className="h-3 w-3" />
                          {days !== null && days >= 0
                            ? `Vence en ${days} días hábiles`
                            : "Término vencido"}
                          {dossier.deadline_date
                            ? ` · ${formatDate(dossier.deadline_date)}`
                            : ""}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-gold" />
                Acciones rápidas
              </h2>
              <div className="mt-3 space-y-2">
                <Link
                  href="/app/nuevo"
                  className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2.5 transition-colors hover:border-forest/30 hover:bg-forest-soft/30"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-forest text-white">
                    <MessageSquarePlus className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">Nueva solicitud</span>
                    <span className="block text-[10px] text-muted">
                      Diagnóstico con el agente
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted/50" />
                </Link>
                <Link
                  href="/app/biblioteca"
                  className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2.5 transition-colors hover:border-forest/30 hover:bg-forest-soft/30"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-gold-soft text-[#8a6417]">
                    <Library className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">Biblioteca normativa</span>
                    <span className="block text-[10px] text-muted">
                      {corpus.norms} normas · {corpus.articles} artículos
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted/50" />
                </Link>
                <Link
                  href="/app/plantillas"
                  className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2.5 transition-colors hover:border-forest/30 hover:bg-forest-soft/30"
                >
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#e8f0f5] text-[#1d5b79]">
                    <FileText className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold">Plantillas</span>
                    <span className="block text-[10px] text-muted">
                      Cinco rutas de solicitud
                    </span>
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted/50" />
                </Link>
              </div>
            </section>

            <section className="paper-card p-5">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <CalendarDays className="h-4 w-4 text-forest" />
                Calendario de términos
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Los plazos se cuentan en días hábiles y excluyen festivos
                colombianos.
              </p>
              <div className="mt-3 space-y-2">
                {holidays.map((holiday) => (
                  <div
                    key={holiday.date}
                    className="flex items-center justify-between rounded-lg border border-line bg-[#fbfaf6] px-3 py-2"
                  >
                    <span className="text-[11px] text-ink">{holiday.name}</span>
                    <span className="text-[10px] text-muted">
                      {formatDate(holiday.date, { year: undefined })}
                    </span>
                  </div>
                ))}
              </div>
              <Link
                href="/app/nuevo"
                className={buttonClasses("secondary", "sm", "mt-3 w-full")}
              >
                Iniciar una solicitud
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
