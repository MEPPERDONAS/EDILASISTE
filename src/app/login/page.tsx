import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Gavel,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { listUsers } from "@/lib/db";
import { Wordmark } from "@/components/logo";
import { Badge } from "@/components/ui/badge";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const roleLabel: Record<string, string> = {
  edil: "Edil",
  revisor: "Revisor jurídico",
  admin: "Administrador",
};

export default async function LoginPage(props: PageProps<"/login">) {
  const session = await getSession();
  if (session) redirect("/app");
  const users = listUsers();
  const searchParams = await props.searchParams;
  const hasError = searchParams.error === "1";
  const hasConfigurationError = searchParams.error === "config";
  const demoUsers = users.filter((user) => user.id !== "u-anyelasol");

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-forest-dark px-10 py-10 text-white lg:flex">
        <div className="absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
        <div className="absolute -right-16 bottom-10 h-56 w-56 rounded-full bg-forest/40 blur-3xl" />
        <Link href="/" className="relative">
          <Wordmark light />
        </Link>
        <div className="relative max-w-md">
          <Badge tone="gold" className="mb-4 border-white/15 bg-white/10 text-gold-soft">
            Piloto Popayán · Cauca
          </Badge>
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight">
            Un plan jurídico claro para cada necesidad de su comuna.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Converse con el agente, revise las fuentes, genere el borrador y
            controle el término. Todo queda en un expediente trazable.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { icon: Scale, text: "Normativa vigente citada por artículo" },
              { icon: Gavel, text: "Rutas de petición, información y control político" },
              { icon: Users, text: "Diseñado para el trabajo territorial de la JAL" },
              { icon: ShieldCheck, text: "Revisión humana antes de radicar" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.text} className="flex items-center gap-3 text-sm text-white/75">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-gold-soft">
                    <Icon className="h-4 w-4" />
                  </span>
                  {item.text}
                </div>
              );
            })}
          </div>
        </div>
        <p className="relative max-w-sm text-[10px] leading-relaxed text-white/40">
          Herramienta de apoyo. Los documentos son borradores y requieren
          revisión jurídica y firma del edil. No sustituye la asesoría legal.
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-lg">
          <div className="mb-8 lg:hidden">
            <Link href="/">
              <Wordmark />
            </Link>
          </div>
          <div className="mb-6">
            <Badge tone="green">
              <Sparkles className="h-3 w-3" /> Inicio de sesión
            </Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">
              Ingrese a EdilAsiste
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Inicie sesión con sus credenciales o use uno de los perfiles de
              demostración.
            </p>
          </div>

          {(hasError || hasConfigurationError) && (
            <p className="mb-4 rounded-xl border border-[#f0d2cb] bg-danger-soft px-3 py-2 text-xs text-danger">
              {hasConfigurationError
                ? "La cuenta ANYELASOL aún no está habilitada. Configure ANYELASOL_PASSWORD en las variables de entorno."
                : "Usuario o contraseña incorrectos. Intente de nuevo."}
            </p>
          )}

          <form
            action="/api/auth/login"
            method="post"
            className="space-y-3 rounded-xl border border-line bg-white p-4"
          >
            <label className="block text-xs font-medium text-ink">
              Usuario
              <input
                name="username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                defaultValue="ANYELASOL"
                required
                className="mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
              />
            </label>
            <label className="block text-xs font-medium text-ink">
              Contraseña
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-1.5 w-full rounded-lg border border-line px-3 py-2.5 text-sm"
              />
            </label>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-forest px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-forest-dark"
            >
              Iniciar sesión <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[10px] uppercase tracking-wide text-muted">
            <span className="h-px flex-1 bg-line" />
            Acceso de demostración sin contraseña
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="space-y-2.5">
            {demoUsers.map((user) => (
              <form key={user.id} action="/api/auth/login" method="post">
                <input type="hidden" name="userId" value={user.id} />
                <button
                  type="submit"
                  className="group flex w-full items-center gap-3.5 rounded-xl border border-line bg-white px-4 py-3.5 text-left transition-all hover:border-forest/35 hover:bg-forest-soft/30 hover:shadow-sm"
                >
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: user.avatar_color }}
                  >
                    {initials(user.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold text-ink">
                        {user.name}
                      </span>
                      <span className="shrink-0 rounded-full bg-[#f0eee7] px-2 py-0.5 text-[9px] font-medium uppercase tracking-wide text-muted">
                        {roleLabel[user.role] ?? user.role}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted">
                      {user.position} · {user.jal}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted/50 transition-all group-hover:translate-x-0.5 group-hover:text-forest" />
                </button>
              </form>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-line bg-white/60 p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">
              <CheckCircle2 className="h-3 w-3 text-forest" /> Qué incluye la demo
            </p>
            <ul className="mt-2 grid gap-1.5 text-[11px] leading-relaxed text-muted sm:grid-cols-2">
              <li>· Agente jurídico guiado</li>
              <li>· Corpus de Popayán</li>
              <li>· Expediente y términos</li>
              <li>· Exportación DOCX/PDF</li>
            </ul>
          </div>

          <p className="mt-6 text-center text-[10px] leading-relaxed text-muted">
            Al entrar acepta que esta es una herramienta de apoyo y que la
            decisión y la firma del documento son responsabilidad del edil.
          </p>
        </div>
      </section>
    </div>
  );
}
