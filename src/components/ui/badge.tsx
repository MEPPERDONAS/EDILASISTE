import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "green" | "gold" | "red" | "blue" | "muted";

const tones: Record<Tone, string> = {
  neutral: "bg-[#f0eee7] text-[#4d544e] border-[#e3ded1]",
  green: "bg-forest-soft text-forest border-[#cfe0d4]",
  gold: "bg-gold-soft text-[#7a5c12] border-[#eadfbd]",
  red: "bg-danger-soft text-danger border-[#f0d2cb]",
  blue: "bg-[#e8f0f5] text-[#1d5b79] border-[#d3e2ea]",
  muted: "bg-white/70 text-muted border-line",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Dot({ tone = "green" }: { tone?: "green" | "gold" | "red" | "blue" }) {
  const colors = {
    green: "bg-forest",
    gold: "bg-gold",
    red: "bg-danger",
    blue: "bg-[#1d5b79]",
  };
  return <span className={cn("inline-block h-1.5 w-1.5 rounded-full", colors[tone])} />;
}
