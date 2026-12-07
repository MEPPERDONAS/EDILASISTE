import { ExternalLink, Scale } from "lucide-react";
import type { Citation } from "@/lib/types";
import { cn, truncate } from "@/lib/utils";

export function CitationCard({
  citation,
  compact = false,
}: {
  citation: Citation;
  compact?: boolean;
}) {
  return (
    <a
      href={citation.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "group flex items-start gap-2 rounded-lg border border-line bg-[#fbfaf6] transition-colors hover:border-forest/30 hover:bg-forest-soft/40",
        compact ? "px-2.5 py-2" : "px-3 py-2.5",
      )}
    >
      <Scale
        className={cn(
          "mt-0.5 shrink-0 text-forest/70",
          compact ? "h-3.5 w-3.5" : "h-4 w-4",
        )}
      />
      <span className="min-w-0">
        <span
          className={cn(
            "flex items-center gap-1 font-semibold uppercase tracking-wide text-forest",
            compact ? "text-[10px]" : "text-[11px]",
          )}
        >
          {citation.normCode}
          <span className="font-normal normal-case text-muted">· {citation.article}</span>
          {citation.isPersonal && (
            <span className="rounded-full bg-gold-soft px-1.5 py-0.5 text-[8px] font-medium normal-case text-[#8a6417]">
              Mi corpus · por verificar
            </span>
          )}
          <ExternalLink className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover:opacity-60" />
        </span>
        {!compact && (
          <span className="mt-0.5 block text-[11px] font-medium text-[#4d544e]">
            {citation.articleTitle}
          </span>
        )}
        <span
          className={cn(
            "mt-0.5 block leading-snug text-[#5b625c]",
            compact ? "line-clamp-2 text-[11px]" : "text-[11px]",
          )}
        >
          {compact ? citation.text : truncate(citation.text, 260)}
        </span>
      </span>
    </a>
  );
}
