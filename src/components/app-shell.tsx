import * as React from "react";
import Link from "next/link";
import { LogOut, Sparkles } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { llmMode } from "@/lib/ai/provider";
import { Wordmark } from "@/components/logo";
import { SidebarNav } from "@/components/sidebar-nav";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export async function AppShell({
  children,
  title,
  subtitle,
  actions,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  const user = await requireSession();
  const mode = llmMode();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-forest-dark px-4 py-6 lg:flex">
        <Link href="/app" className="px-2">
          <Wordmark light />
        </Link>
        <SidebarNav />
        <div className="mt-auto">
          <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-soft/80">
              <Sparkles className="h-3 w-3" />
              {mode === "ia" ? "Agente conectado" : "Modo demostración"}
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-white/55">
              {mode === "ia"
                ? "El agente usa un modelo de lenguaje con el corpus validado."
                : "Sin clave de IA: el agente usa el motor jurídico determinista y el corpus local."}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
              style={{ backgroundColor: user.avatar_color }}
            >
              {initials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{user.name}</p>
              <p className="truncate text-[10px] text-white/50">{user.jal}</p>
            </div>
          </div>
          <form action="/api/auth/logout" method="post">
            <button
              type="submit"
              className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[11px] text-white/50 transition-colors hover:bg-white/5 hover:text-white/80"
            >
              <LogOut className="h-3.5 w-3.5" />
              Cerrar sesión
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="lg:hidden">
                <Wordmark compact />
              </div>
              <div className="hidden min-w-0 lg:block">
                <h1 className="truncate font-display text-xl font-semibold tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="truncate text-xs text-muted">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={mode === "ia" ? "green" : "gold"}>
                {mode === "ia" ? "IA conectada" : "Demo"}
              </Badge>
              {actions}
              <Link
                href="/app/nuevo"
                className={buttonClasses("primary", "sm", "hidden sm:inline-flex")}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Nueva solicitud
              </Link>
            </div>
          </div>
          <div className="px-4 pb-3 lg:hidden">
            <h1 className="font-display text-lg font-semibold tracking-tight">{title}</h1>
            {subtitle && <p className="text-[11px] text-muted">{subtitle}</p>}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>

        <footer className="border-t border-line px-4 py-4 text-center text-[10px] leading-relaxed text-muted lg:px-8">
          EdilAsiste Cauca · Piloto Popayán · Los documentos son borradores y
          requieren revisión jurídica y firma del edil antes de su radicación.
        </footer>
      </div>

      <SidebarNav variant="mobile" />
    </div>
  );
}
