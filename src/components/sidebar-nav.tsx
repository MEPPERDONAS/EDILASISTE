"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderOpen,
  LayoutDashboard,
  Library,
  MessageSquarePlus,
  ShieldCheck,
  FileText,
  ChartNoAxesColumn,
  ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/app", label: "Panel", icon: LayoutDashboard, exact: true },
  { href: "/app/nuevo", label: "Nueva solicitud", icon: MessageSquarePlus },
  { href: "/app/expedientes", label: "Expedientes", icon: FolderOpen },
  { href: "/app/biblioteca", label: "Biblioteca normativa", icon: Library },
  { href: "/app/analisis", label: "Análisis de archivos", icon: ChartNoAxesColumn },
  { href: "/app/bitacora", label: "Bitácora", icon: ClipboardList },
  { href: "/app/plantillas", label: "Plantillas", icon: FileText },
  { href: "/app/admin", label: "Administración", icon: ShieldCheck },
];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const pathname = usePathname();

  if (variant === "mobile") {
    const mobileItems = items.filter((item) =>
      ["/app", "/app/nuevo", "/app/expedientes", "/app/biblioteca", "/app/analisis", "/app/bitacora"].includes(item.href),
    );
    return (
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-2xl grid-cols-6">
          {mobileItems.map((item) => {
            const active = isActive(pathname, item.href, item.exact);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[9px] font-medium transition-colors sm:text-[10px]",
                  active ? "text-forest" : "text-muted hover:text-ink",
                )}
              >
                <Icon className={cn("h-5 w-5", active && "stroke-[2.2]")} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }

  return (
    <nav className="mt-8 flex flex-col gap-1">
      <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
        Espacio de trabajo
      </p>
      {items.map((item) => {
        const active = isActive(pathname, item.href, item.exact);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
              active
                ? "bg-white/10 text-white"
                : "text-white/65 hover:bg-white/5 hover:text-white",
            )}
          >
            {active && (
              <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-gold" />
            )}
            <Icon
              className={cn(
                "h-[18px] w-[18px] transition-colors",
                active ? "text-gold-soft" : "text-white/45 group-hover:text-white/70",
              )}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
