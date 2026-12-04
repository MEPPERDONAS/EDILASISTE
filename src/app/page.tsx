import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Building2,
  CheckCircle2,
  Clock3,
  FileText,
  Gavel,
  Library,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { LogoMark, Wordmark } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { CORPUS_STATS } from "@/lib/corpus";

const features = [
  {
    icon: Sparkles,
    title: "Diagnóstico guiado",
    text: "El agente pregunta lo que falta y distingue entre petición, información, control político y proyecto normativo.",
  },
  {
    icon: Scale,
    title: "Citas verificables",
    text: "Cada afirmación jurídica se acompaña de norma, artículo, vigencia y enlace a la fuente oficial.",
  },
  {
    icon: FileText,
    title: "Documentos listos",
    text: "Borradores con hechos, fundamentos, peticiones y anexos, exportables en DOCX y PDF.",
  },
  {
    icon: Clock3,
    title: "Términos y alertas",
    text: "Cálculo en días hábiles con festivos de Colombia y seguimiento del silencio administrativo.",
  },
];

const steps = [
  {
    n: "01",
    title: "Cuente el caso",
    text: "Describa la situación con sus palabras. No necesita conocer la norma ni el nombre exacto de la entidad.",
  },
  {
    n: "02",
    title: "Reciba el plan",
    text: "El agente identifica la ruta, la entidad competente, los fundamentos y los riesgos.",
  },
  {
    n: "03",
    title: "Genere el borrador",
    text: "Revise y ajuste el documento. EdilAsiste conserva las fuentes y el plan en el expediente.",
  },
  {
    n: "04",
    title: "Radique y siga",
    text: "Registre el radicado, controle el término y documente la respuesta o el silencio.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 lg:px-8">
        <Wordmark />
        <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
          <a href="#como-funciona" className="transition-colors hover:text-ink">
            Cómo funciona
          </a>
          <a href="#modulos" className="transition-colors hover:text-ink">
            Módulos
          </a>
          <a href="#normativa" className="transition-colors hover:text-ink">
            Normativa
          </a>
        </nav>
        <Link href="/login" className={buttonClasses("primary", "sm")}>
          Entrar al piloto
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8 lg:pb-24 lg:pt-14">
          <div>
            <Badge tone="gold" className="mb-5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              Piloto Popayán · Cauca
            </Badge>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.4rem]">
              Planifique sus solicitudes legales con{" "}
              <span className="text-forest">respaldo normativo</span>.
            </h1>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#5b625c]">
              EdilAsiste es un espacio de trabajo con un agente de IA para
              ediles de Popayán. Convierte una necesidad de la comuna en un plan
              jurídico claro, un documento bien fundamentado y un expediente con
              términos y seguimiento.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/login" className={buttonClasses("primary", "lg")}>
                Entrar al piloto
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#como-funciona" className={buttonClasses("outline", "lg")}>
                Ver cómo funciona
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-muted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-forest" /> Sin costo para
                el piloto
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-forest" /> Documentos en
                DOCX y PDF
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-forest" /> Fuentes
                oficiales enlazadas
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-forest/10 via-gold/10 to-transparent blur-2xl" />
            <div className="paper-card relative overflow-hidden">
              <div className="flex items-center justify-between border-b border-line bg-forest px-4 py-3 text-white">
                <div className="flex items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-white/10">
                    <Scale className="h-3.5 w-3.5 text-gold-soft" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold">Agente jurídico</p>
                    <p className="text-[9px] text-white/55">JAL Comuna 5 · Popayán</p>
                  </div>
                </div>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] text-gold-soft">
                  En línea
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-forest px-3 py-2 text-[11px] leading-relaxed text-white">
                  En la comuna 5 llevamos meses sin respuesta sobre el estado del
                  alcantarillado.
                </div>
                <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-line bg-[#fbfaf6] px-3 py-2.5">
                  <p className="text-[11px] leading-relaxed text-[#4d544e]">
                    Entendí el caso. La ruta recomendada es{" "}
                    <strong>derecho de petición</strong> ante la empresa de
                    acueducto y alcantarillado.
                  </p>
                  <div className="mt-2 space-y-1">
                    <div className="flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-[9px] text-forest">
                      <Scale className="h-2.5 w-2.5" /> Ley 142 de 1994 · art. 158
                    </div>
                    <div className="flex items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1 text-[9px] text-forest">
                      <Scale className="h-2.5 w-2.5" /> Ley 1755 de 2015 · art. 14
                    </div>
                  </div>
                </div>
                <div className="rounded-xl border border-gold/30 bg-gold-soft/60 p-2.5">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-[#7a5c12]">
                    Plan generado
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#6b5a2a]">
                    <span>Término: 15 días hábiles</span>
                    <span className="font-semibold">85%</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/70">
                    <div className="h-full w-[85%] rounded-full bg-gold" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-white/60">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-line px-5 py-6 sm:grid-cols-4 lg:px-8">
            {[
              { value: "5", label: "tipos de solicitud" },
              { value: `${CORPUS_STATS.norms}`, label: "normas en el corpus" },
              { value: `${CORPUS_STATS.articles}+`, label: "artículos indexados" },
              { value: "100%", label: "citas trazables" },
            ].map((stat) => (
              <div key={stat.label} className="px-4 text-center first:pl-0 last:pr-0">
                <p className="font-display text-2xl font-semibold text-forest">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-wide text-muted">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="modulos" className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <Badge tone="green">Un solo lugar</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Del problema de la comuna al expediente completo
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              No es un chatbot que escribe oficios. Es un espacio de trabajo que
              ordena el caso, verifica la competencia y conserva la trazabilidad
              de cada decisión.
            </p>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="paper-card p-5">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest-soft text-forest">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {feature.text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="como-funciona" className="border-y border-line bg-forest-dark text-white">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-soft/80">
                  Cómo funciona
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                  Cuatro pasos, con revisión humana
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-white/60">
                El agente propone; el edil decide, revisa y firma. La IA no
                radica documentos ni sustituye la asesoría jurídica.
              </p>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div key={step.n} className="border-t border-white/15 pt-4">
                  <p className="font-display text-2xl text-gold-soft/80">{step.n}</p>
                  <h3 className="mt-2 text-sm font-semibold">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                    {step.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <Badge tone="gold">Hecho para el trabajo del edil</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                La JAL tiene funciones, la comunidad tiene necesidades
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                EdilAsiste traduce las funciones legales de la JAL en acciones
                concretas: proyectos de acuerdo, control político, audiencias
                públicas, cabildos abiertos y solicitudes de información.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Building2, text: "Verificación de competencia" },
                  { icon: Gavel, text: "Control político y proposiciones" },
                  { icon: Library, text: "Plan de desarrollo y POT" },
                  { icon: Users, text: "Participación y veeduría" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.text}
                      className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-xs text-[#4d544e]"
                    >
                      <Icon className="h-4 w-4 text-forest" />
                      {item.text}
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="paper-card p-6">
              <div className="flex items-center gap-2 text-forest">
                <BookOpenCheck className="h-4 w-4" />
                <h3 className="text-sm font-semibold">Corpus del piloto</h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Normativa nacional y documentos municipales de Popayán,
                organizados por artículo y estado de vigencia.
              </p>
              <div className="mt-4 space-y-2">
                {[
                  ["Constitución Política", "art. 23 y 318"],
                  ["Ley 136 de 1994", "régimen municipal y JAL"],
                  ["Ley 1755 de 2015", "derecho de petición y términos"],
                  ["Ley 1712 de 2014", "acceso a la información pública"],
                  ["Ley 142 de 1994", "servicios públicos"],
                  ["Acuerdo 06 de 2024", "Plan de Desarrollo de Popayán"],
                ].map(([norm, detail]) => (
                  <div
                    key={norm}
                    className="flex items-center justify-between gap-3 rounded-lg border border-line bg-[#fbfaf6] px-3 py-2"
                  >
                    <span className="text-[11px] font-medium text-ink">{norm}</span>
                    <span className="text-[10px] text-muted">{detail}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/login"
                className={buttonClasses("secondary", "sm", "mt-4 w-full")}
              >
                Explorar la biblioteca
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>

        <section id="normativa" className="mx-auto max-w-6xl px-5 pb-16 lg:px-8 lg:pb-24">
          <div className="relative overflow-hidden rounded-2xl bg-forest px-6 py-10 text-white sm:px-10">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gold/20 blur-3xl" />
            <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-gold-soft">
                  <ShieldCheck className="h-4 w-4" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                    Piloto con revisión jurídica
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">
                  Empiece con un caso real de su comuna
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/65">
                  El acceso es por invitación para el piloto de Popayán. Los
                  documentos generados son borradores sujetos a revisión y firma.
                </p>
              </div>
              <Link href="/login" className={buttonClasses("gold", "lg", "shrink-0")}>
                Entrar al piloto
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-7 w-7" />
            <span>
              <strong className="text-ink">EdilAsiste Cauca</strong> · Piloto
              Popayán 2026
            </span>
          </div>
          <p className="max-w-xl leading-relaxed">
            Herramienta de apoyo. No sustituye la asesoría jurídica ni la
            decisión del edil. Verifique siempre la vigencia en la fuente
            oficial.
          </p>
        </div>
      </footer>
    </div>
  );
}
