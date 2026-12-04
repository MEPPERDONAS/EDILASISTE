import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("h-9 w-9", className)}
      role="img"
      aria-label="EdilAsiste Cauca"
    >
      <rect width="48" height="48" rx="12" fill="#0f5132" />
      <path d="M24 11v25" stroke="#d8b64a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15 18h18" stroke="#d8b64a" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15 18l-4.5 8.5h9L15 18Z" fill="#f7f3e6" opacity="0.95" />
      <path d="M33 18l-4.5 8.5h9L33 18Z" fill="#f7f3e6" opacity="0.95" />
      <path d="M19 38h10" stroke="#d8b64a" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="24" cy="11" r="2" fill="#f7f3e6" />
    </svg>
  );
}

export function Wordmark({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className={compact ? "h-8 w-8" : "h-9 w-9"} />
      <div className="leading-none">
        <div
          className={cn(
            "font-display text-[1.05rem] font-semibold tracking-tight",
            light ? "text-white" : "text-ink",
          )}
        >
          EdilAsiste
        </div>
        <div
          className={cn(
            "mt-1 text-[9px] font-semibold uppercase tracking-[0.22em]",
            light ? "text-gold-soft/80" : "text-gold",
          )}
        >
          Cauca · Piloto Popayán
        </div>
      </div>
    </div>
  );
}
