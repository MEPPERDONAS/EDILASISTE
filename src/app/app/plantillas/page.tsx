import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  FileSignature,
  FileText,
  Gavel,
  Info,
  Search,
  Send,
  type LucideIcon,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { requireSession } from "@/lib/auth";
import type { DocType } from "@/lib/types";
import { DOC_TYPE_DESCRIPTIONS, DOC_TYPE_LABELS } from "@/lib/types";

const TEMPLATES: {
  type: DocType;
  icon: LucideIcon;
  term: string;
  basis: string;
}[] = [
  {
    type: "peticion",
    icon: Send,
    term: "15 días hábiles",
    basis: "CP art. 23 · Ley 1755 de 2015, arts. 14 y 16",
  },
  {
    type: "informacion",
    icon: Search,
    term: "10 días hábiles",
    basis: "Ley 1712 de 2014, arts. 25-26 · Ley 1755 de 2015, art. 14.1",
  },
  {
    type: "control",
    icon: Gavel,
    term: "Según reglamento",
    basis: "CP art. 318 · Ley 136 de 1994, arts. 131-132",
  },
  {
    type: "proyecto",
    icon: FileSignature,
    term: "Trámite corporativo",
    basis: "Ley 136 de 1994, arts. 120 y 131",
  },
  {
    type: "seguimiento",
    icon: Clock3,
    term: "15 días hábiles",
    basis: "Ley 1755 de 2015, art. 14 · CPACA arts. 83 y ss.",
  },
];

export default async function PlantillasPage() {
  await requireSession();

  return (
    <AppShell
      title="Plantillas de solicitud"
      subtitle="Cinco rutas jurídicas para el trabajo de la JAL"
    >
      <div className="mx-auto max-w-6xl space-y-5">
        <section className="paper-card p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold">Elija una ruta para empezar</h2>
              <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-muted">
                La plantilla precarga el tipo de solicitud. El agente hará el
                diagnóstico, ajustará la entidad competente y citará las normas
                aplicables al caso concreto.
              </p>
            </div>
            <Badge tone="green">Documentos en DOCX y PDF</Badge>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TEMPLATES.map((template) => {
            const Icon = template.icon;
            return (
              <div key={template.type} className="paper-card flex flex-col p-5">
                <div className="flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-soft text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <Badge tone="gold">
                    <Clock3 className="h-2.5 w-2.5" /> {template.term}
                  </Badge>
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold leading-snug">
                  {DOC_TYPE_LABELS[template.type]}
                </h3>
                <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-muted">
                  {DOC_TYPE_DESCRIPTIONS[template.type]}
                </p>
                <div className="mt-4 rounded-lg border border-line bg-[#fbfaf6] px-3 py-2">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-muted">
                    Fundamento
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-[#4d544e]">
                    {template.basis}
                  </p>
                </div>
                <Link
                  href={`/app/nuevo?type=${template.type}`}
                  className={buttonClasses("outline", "sm", "mt-4 w-full")}
                >
                  Usar esta plantilla
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}

          <div className="flex flex-col justify-between rounded-2xl border border-dashed border-line bg-white/40 p-5">
            <div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-soft text-[#8a6417]">
                <Info className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold leading-snug">
                ¿No sabe qué ruta elegir?
              </h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                Empiece por la conversación. El agente identifica si corresponde
                a una petición, una solicitud de información, una proposición de
                control político o un proyecto normativo.
              </p>
            </div>
            <Link
              href="/app/nuevo"
              className={buttonClasses("primary", "sm", "mt-4 w-full")}
            >
              <FileText className="h-3.5 w-3.5" />
              Diagnóstico libre
            </Link>
          </div>
        </div>

        <section className="rounded-xl border border-line bg-white/60 p-4 text-[10px] leading-relaxed text-muted">
          <strong className="text-ink">Antes de radicar:</strong> revise el
          borrador, confirme la entidad competente, adjunte los anexos y firme el
          documento. La plantilla no sustituye la revisión jurídica.
        </section>
      </div>
    </AppShell>
  );
}
