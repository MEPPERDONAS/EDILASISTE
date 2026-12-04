import * as React from "react";
import { cn } from "@/lib/utils";

function inline(text: string, keyPrefix: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key} className="font-semibold text-ink">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export function Markdown({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const lines = text.split("\n");
  return (
    <div className={cn("space-y-1.5 text-sm leading-relaxed", className)}>
      {lines.map((line, index) => {
        const key = `line-${index}`;
        if (!line.trim()) return <div key={key} className="h-1.5" />;
        if (line.startsWith("- ")) {
          return (
            <div key={key} className="flex gap-2 pl-0.5">
              <span className="mt-[0.35rem] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              <span>{inline(line.slice(2), key)}</span>
            </div>
          );
        }
        if (line.startsWith("> ")) {
          return (
            <blockquote
              key={key}
              className="my-1 border-l-2 border-gold/60 bg-gold-soft/40 px-3 py-1.5 text-[13px] text-[#6b5a2a]"
            >
              {inline(line.slice(2), key)}
            </blockquote>
          );
        }
        return <p key={key}>{inline(line, key)}</p>;
      })}
    </div>
  );
}
