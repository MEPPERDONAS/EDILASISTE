"use client";

import * as React from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowUpRight,
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  Clock3,
  FileImage,
  Filter,
  ImagePlus,
  MapPin,
  Plus,
  Search,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Status = "Completada" | "En seguimiento" | "Pendiente";
type Priority = "Alta" | "Media" | "Baja";
const STATUSES: Status[] = ["Completada", "En seguimiento", "Pendiente"];

function isStatus(value: string): value is Status {
  return value === "Completada" || value === "En seguimiento" || value === "Pendiente";
}

type Photo = {
  id: string;
  name: string;
  src: string;
  example?: boolean;
  size?: number;
};

type StoredPhoto =
  | Photo
  | (Omit<Photo, "src"> & { dataUrl: string; illustration?: boolean });

type LogEntry = {
  id: string;
  date: string;
  category: string;
  title: string;
  entity: string;
  location: string;
  description: string;
  status: Status;
  priority: Priority;
  photos: Photo[];
  demo?: boolean;
};

type StoredLogEntry = Omit<LogEntry, "photos"> & { photos: StoredPhoto[] };

const MAX_PHOTOS = 3;
const MAX_PHOTO_BYTES = 800 * 1024;
const MAX_TOTAL_PHOTO_BYTES = 2 * 1024 * 1024;

function examplePhoto(filename: string): Photo {
  return {
    id: `example-${filename}`,
    name: filename,
    src: `/api/bitacora/fotos/${encodeURIComponent(filename)}`,
    example: true,
  };
}

const DEMO_ENTRIES: LogEntry[] = [
  {
    id: "demo-01",
    date: "2026-12-09",
    category: "Visita territorial",
    title: "Recorrido de verificación de alumbrado público",
    entity: "Secretaría de Infraestructura",
    location: "Barrio El Sendero · Comuna 6",
    description:
      "Se identificaron cuatro luminarias fuera de servicio en el corredor peatonal. Se recopilaron ubicaciones para remitir el reporte técnico.",
    status: "En seguimiento",
    priority: "Alta",
    photos: [
      examplePhoto("obras.jpeg"),
      examplePhoto("obras1.jpeg"),
    ],
    demo: true,
  },
  {
    id: "demo-02",
    date: "2026-12-08",
    category: "Gestión comunitaria",
    title: "Mesa de trabajo sobre manejo de residuos",
    entity: "Emas Popayán",
    location: "Salón comunal · El Sendero",
    description:
      "Reunión con representantes vecinales y operador para revisar horarios de recolección y puntos críticos reportados.",
    status: "Completada",
    priority: "Media",
    photos: [
      examplePhoto("WhatsApp Image 2026-12-10 at 13.47.53.jpeg"),
      examplePhoto("WhatsApp Image 2026-12-10 at 13.47.53 (2).jpeg"),
    ],
    demo: true,
  },
  {
    id: "demo-03",
    date: "2026-12-06",
    category: "Control y seguimiento",
    title: "Seguimiento a solicitud de mantenimiento vial",
    entity: "Secretaría de Infraestructura",
    location: "Vía El Sendero – La Paz",
    description:
      "Consulta del estado de la solicitud radicada. La dependencia informó que el punto está pendiente de visita de cuadrilla.",
    status: "Pendiente",
    priority: "Alta",
    photos: [],
    demo: true,
  },
  {
    id: "demo-04",
    date: "2026-12-04",
    category: "Reunión institucional",
    title: "Socialización de priorización de proyectos barriales",
    entity: "Alcaldía de Popayán",
    location: "Casa de la Cultura · Popayán",
    description:
      "Espacio de articulación para presentar necesidades priorizadas por la comunidad y conocer la ruta de evaluación.",
    status: "Completada",
    priority: "Media",
    photos: [examplePhoto("WhatsApp Image 2026-12-10 at 13.47.53 (3).jpeg")],
    demo: true,
  },
  {
    id: "demo-05",
    date: "2026-12-03",
    category: "Visita territorial",
    title: "Verificación de zona de riesgo por escorrentía",
    entity: "Oficina Asesora de Gestión del Riesgo",
    location: "Sector La Esperanza · Comuna 6",
    description:
      "Inspección visual del canal y registro de afectaciones informadas por residentes para solicitar valoración preventiva.",
    status: "En seguimiento",
    priority: "Alta",
    photos: [
      examplePhoto("WhatsApp Image 2026-12-10 at 13.47.53 (4).jpeg"),
      examplePhoto("WhatsApp Image 2026-12-10 at 13.51.34.jpeg"),
    ],
    demo: true,
  },
  {
    id: "demo-06",
    date: "2026-12-01",
    category: "Gestión comunitaria",
    title: "Recepción de inquietudes sobre espacio público",
    entity: "Comunidad del sector",
    location: "Parque El Sendero",
    description:
      "Registro de observaciones vecinales sobre mobiliario y accesibilidad. Se organizaron los temas para la próxima mesa barrial.",
    status: "Completada",
    priority: "Baja",
    photos: [],
    demo: true,
  },
  {
    id: "demo-07",
    date: "2026-11-28",
    category: "Control y seguimiento",
    title: "Preparación de requerimiento sobre señalización",
    entity: "Secretaría de Tránsito",
    location: "Carrera 21 · El Sendero",
    description:
      "Consolidación de reportes de cruces peatonales con baja visibilidad y preparación de solicitud de revisión.",
    status: "Pendiente",
    priority: "Media",
    photos: [],
    demo: true,
  },
];

const statusStyles: Record<Status, string> = {
  Completada: "border-forest/15 bg-forest-soft text-forest",
  "En seguimiento": "border-[#ead9a9] bg-gold-soft text-[#80611d]",
  Pendiente: "border-[#e8d1cc] bg-danger-soft text-danger",
};

const priorityStyles: Record<Priority, string> = {
  Alta: "text-danger",
  Media: "text-[#97711e]",
  Baja: "text-muted",
};

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-CO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

function isStoredPhoto(value: unknown): value is StoredPhoto {
  if (!value || typeof value !== "object") return false;
  const photo = value as Record<string, unknown>;
  const validSource =
    (typeof photo.src === "string" &&
      (photo.src.startsWith("data:image/") ||
        photo.src.startsWith("/api/bitacora/fotos/"))) ||
    (typeof photo.src === "undefined" &&
      typeof photo.dataUrl === "string" &&
      photo.dataUrl.startsWith("data:image/"));
  return (
    typeof photo.id === "string" &&
    typeof photo.name === "string" &&
    validSource &&
    (photo.size === undefined ||
      (typeof photo.size === "number" &&
        Number.isFinite(photo.size) &&
        photo.size >= 0)) &&
    (photo.example === undefined || typeof photo.example === "boolean") &&
    (photo.illustration === undefined || typeof photo.illustration === "boolean")
  );
}

function isLogEntry(value: unknown): value is StoredLogEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    typeof entry.date === "string" &&
    typeof entry.category === "string" &&
    typeof entry.title === "string" &&
    typeof entry.entity === "string" &&
    typeof entry.location === "string" &&
    typeof entry.description === "string" &&
    (entry.status === "Completada" ||
      entry.status === "En seguimiento" ||
      entry.status === "Pendiente") &&
    (entry.priority === "Alta" ||
      entry.priority === "Media" ||
      entry.priority === "Baja") &&
    Array.isArray(entry.photos) &&
    entry.photos.every(isStoredPhoto)
  );
}

function normalizePhoto(photo: StoredPhoto): Photo {
  if ("src" in photo) return photo;
  const { dataUrl, illustration, ...rest } = photo;
  return { ...rest, src: dataUrl, ...(illustration ? { example: true } : {}) };
}

function normalizeEntry(entry: StoredLogEntry): LogEntry {
  return { ...entry, photos: entry.photos.map(normalizePhoto) };
}

function downloadCsv(entries: LogEntry[]) {
  const rows = [
    ["Fecha", "Gestión", "Categoría", "Entidad", "Ubicación", "Estado", "Prioridad"],
    ...entries.map((entry) => [
      entry.date,
      entry.title,
      entry.category,
      entry.entity,
      entry.location,
      entry.status,
      entry.priority,
    ]),
  ];
  const csv = rows
    .map((row) =>
      row.map((field) => `"${field.replaceAll('"', '""')}"`).join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "bitacora-de-gestion.csv";
  anchor.click();
  URL.revokeObjectURL(url);
}

function PhotoTile({
  photo,
  onClick,
  className = "",
}: {
  photo: Photo;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver fotografía ${photo.name}`}
      className={`group relative overflow-hidden rounded-xl bg-forest-soft text-left ${className}`}
      style={{ backgroundImage: `url("${photo.src}")`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <span className="absolute inset-0 bg-forest-dark/0 transition-colors group-hover:bg-forest-dark/25" />
      {photo.example && (
        <span className="absolute bottom-1 left-1 rounded bg-forest-dark/70 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-white">
          Foto ejemplo
        </span>
      )}
    </button>
  );
}

export function BitacoraWorkspace({ ownerId }: { ownerId: string }) {
  const storageKey = `edilasiste-bitacora-v1-${ownerId}`;
  const [entries, setEntries] = React.useState(DEMO_ENTRIES);
  const [filter, setFilter] = React.useState<"Todas" | Status>("Todas");
  const [search, setSearch] = React.useState("");
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [date, setDate] = React.useState(localDate);
  const [newPhotos, setNewPhotos] = React.useState<Photo[]>([]);
  const [photoError, setPhotoError] = React.useState("");
  const [storageError, setStorageError] = React.useState("");
  const [selectedPhoto, setSelectedPhoto] = React.useState<Photo | null>(null);
  const [formError, setFormError] = React.useState("");

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (!saved) return;
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every(isLogEntry)) {
          setStorageError("Los registros locales tienen un formato inválido; se muestran los datos de demostración.");
          return;
        }
        const normalized = parsed.map(normalizeEntry);
        const savedById = new Map(normalized.map((entry) => [entry.id, entry]));
        setEntries([
          ...normalized.filter((entry) => !entry.demo),
          ...DEMO_ENTRIES.map((entry) => {
            const savedEntry = savedById.get(entry.id);
            return savedEntry ? { ...entry, status: savedEntry.status } : entry;
          }),
        ]);
      } catch {
        setStorageError("No se pudieron leer los registros guardados en este navegador.");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  const filteredEntries = React.useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es");
    return entries
      .filter((entry) => filter === "Todas" || entry.status === filter)
      .filter((entry) =>
        !query ||
        [entry.title, entry.category, entry.entity, entry.location]
          .join(" ")
          .toLocaleLowerCase("es")
          .includes(query),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [entries, filter, search]);

  const completedCount = entries.filter((entry) => entry.status === "Completada").length;
  const followUpCount = entries.filter((entry) => entry.status === "En seguimiento").length;
  const pendingCount = entries.filter((entry) => entry.status === "Pendiente").length;
  const photoCount = entries.reduce((count, entry) => count + entry.photos.length, 0);

  async function handlePhotoSelection(files: FileList | null) {
    if (!files?.length) return;
    setPhotoError("");
    const selected = Array.from(files);
    if (newPhotos.length + selected.length > MAX_PHOTOS) {
      setPhotoError(`Puedes adjuntar hasta ${MAX_PHOTOS} fotografías por gestión.`);
      return;
    }
    if (selected.some((file) => !file.type.startsWith("image/"))) {
      setPhotoError("Solo se permiten archivos de imagen.");
      return;
    }
    if (selected.some((file) => file.size > MAX_PHOTO_BYTES)) {
      setPhotoError("Cada fotografía debe pesar máximo 800 KB para guardarse localmente.");
      return;
    }
    if (
      [...newPhotos, ...selected].reduce(
        (total, item) => total + ("size" in item ? item.size ?? 0 : 0),
        0,
      ) >
      MAX_TOTAL_PHOTO_BYTES
    ) {
      setPhotoError("El tamaño total de las fotografías no puede superar 2 MB.");
      return;
    }

    try {
      const photos = await Promise.all(
        selected.map(
          (file) =>
            new Promise<Photo>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result !== "string") {
                  reject(new Error("No se pudo leer la imagen."));
                  return;
                }
                resolve({
                  id: crypto.randomUUID(),
                  name: file.name,
                  src: reader.result,
                  size: file.size,
                });
              };
              reader.onerror = () => reject(new Error(`No se pudo leer ${file.name}.`));
              reader.readAsDataURL(file);
            }),
        ),
      );
      setNewPhotos((current) => [...current, ...photos]);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "No se pudieron procesar las fotografías.");
    }
  }

  function saveEntry(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    const formData = new FormData(event.currentTarget);
    const entry: LogEntry = {
      id: crypto.randomUUID(),
      date: String(formData.get("date") ?? ""),
      category: String(formData.get("category") ?? ""),
      title: String(formData.get("title") ?? "").trim(),
      entity: String(formData.get("entity") ?? "").trim(),
      location: String(formData.get("location") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim(),
      status: String(formData.get("status") ?? "Pendiente") as Status,
      priority: String(formData.get("priority") ?? "Media") as Priority,
      photos: newPhotos,
    };

    const nextEntries = [entry, ...entries];
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify(nextEntries),
      );
      setEntries(nextEntries);
      setSearch("");
      setFilter("Todas");
      setNewPhotos([]);
      setIsFormOpen(false);
      event.currentTarget.reset();
    } catch {
      setFormError("No fue posible guardar. Libera espacio del almacenamiento local e inténtalo de nuevo.");
    }
  }

  function changeStatus(id: string, value: string) {
    if (!isStatus(value)) return;
    const nextEntries = entries.map((entry) =>
      entry.id === id ? { ...entry, status: value } : entry,
    );
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextEntries));
      setEntries(nextEntries);
      setStorageError("");
    } catch {
      setStorageError("No fue posible actualizar el estado. Libera espacio del almacenamiento local e inténtalo de nuevo.");
    }
  }

  const stats = [
    { label: "Gestiones registradas", value: entries.length, icon: Activity, note: "Bitácora del perfil" },
    { label: "Completadas", value: completedCount, icon: CheckCircle2, note: "Acciones realizadas" },
    { label: "En seguimiento", value: followUpCount, icon: Clock3, note: "Compromisos activos" },
    { label: "Evidencias adjuntas", value: photoCount, icon: Camera, note: "Fotos en la bitácora" },
  ];

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-2xl bg-forest-dark p-5 text-white shadow-[0_12px_36px_rgba(10,58,43,.16)] sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-2 -top-14 h-52 w-52 rounded-full border border-white/10" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-gold-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-[#a7d8b5]" />
              Seguimiento de gestión · JAL 26
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Cada gestión, en el mapa.
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-white/65 sm:text-sm">
              Documenta recorridos, compromisos y acciones adicionales. Mantén su avance y evidencia fotográfica en un solo lugar.
            </p>
            <p className="mt-3 text-[10px] text-white/40">
              Los registros precargados son ficticios y se identifican como demostración.
            </p>
          </div>
          <Button
            onClick={() => {
              setIsFormOpen(true);
              setFormError("");
            }}
            className="shrink-0 bg-gold text-white hover:bg-[#a37e20]"
          >
            <Plus className="h-4 w-4" />
            Nueva gestión
          </Button>
        </div>
        <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-[10px] text-white/60">
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-gold-soft" /> Popayán, Cauca</span>
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-gold-soft" /> Evidencia con fecha y responsable</span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-white/45"><span className="h-1.5 w-1.5 rounded-full bg-[#a7d8b5]" /> Almacenamiento local</span>
        </div>
      </section>

      {storageError && (
        <div role="status" className="rounded-xl border border-[#ead9a9] bg-gold-soft px-4 py-3 text-xs text-[#72571d]">
          {storageError}
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <article key={stat.label} className="paper-card flex items-center gap-3.5 p-4">
              <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${index === 1 ? "bg-forest-soft text-forest" : index === 2 ? "bg-gold-soft text-[#8a6417]" : index === 3 ? "bg-[#e9eff2] text-[#426475]" : "bg-[#f0eee7] text-[#5b625c]"}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-2xl font-semibold leading-none">{stat.value}</p>
                <p className="mt-1.5 text-xs font-semibold">{stat.label}</p>
                <p className="text-[10px] text-muted">{stat.note}</p>
              </div>
              {index === 2 && pendingCount > 0 && (
                <span className="ml-auto rounded-full bg-danger-soft px-2 py-1 text-[9px] font-semibold text-danger">{pendingCount} pendientes</span>
              )}
            </article>
          );
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="paper-card overflow-hidden">
          <div className="flex flex-col justify-between gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-sm font-semibold">Actividad reciente</h2>
              <p className="mt-0.5 text-[11px] text-muted">Historial de gestiones y acciones territoriales</p>
            </div>
            <button
              type="button"
              onClick={() => downloadCsv(filteredEntries)}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-line bg-white px-3 py-2 text-[10px] font-medium text-ink transition-colors hover:border-forest/30 hover:bg-forest-soft/30 sm:self-auto"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" /> Exportar CSV
            </button>
          </div>
          <div className="flex flex-col gap-3 border-b border-line px-5 py-3 sm:flex-row sm:items-center">
            <label className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted/70" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar gestión, entidad o sector..."
                aria-label="Buscar gestiones"
                className="h-9 w-full rounded-lg border border-line bg-[#fbfaf6] pl-9 pr-3 text-xs outline-none transition focus:border-forest/40 focus:ring-2 focus:ring-forest/10"
              />
            </label>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <Filter className="mr-1 h-3.5 w-3.5 shrink-0 text-muted/70" />
              {(["Todas", "En seguimiento", "Pendiente", "Completada"] as const).map((value) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`shrink-0 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition-colors ${filter === value ? "bg-forest text-white" : "bg-[#f5f3ed] text-muted hover:bg-forest-soft hover:text-forest"}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-line">
            {filteredEntries.length ? filteredEntries.map((entry) => (
              <article key={entry.id} className="flex gap-3 px-5 py-4 transition-colors hover:bg-[#fbfaf6]">
                {entry.photos[0] ? (
                  <PhotoTile
                    photo={entry.photos[0]}
                    onClick={() => setSelectedPhoto(entry.photos[0])}
                    className="h-12 w-12 shrink-0"
                  />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#f0eee7] text-muted/50">
                    <MapPin className="h-4 w-4" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[9px] font-medium uppercase tracking-wide text-muted">{entry.category}</span>
                    {entry.demo && <span className="rounded bg-[#f0eee7] px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-muted">Demo</span>}
                    <select
                      aria-label={`Cambiar estado: ${entry.title}`}
                      value={entry.status}
                      onChange={(event) => changeStatus(entry.id, event.currentTarget.value)}
                      className={`ml-auto max-w-36 cursor-pointer rounded-full border px-2 py-1 text-[9px] font-medium outline-none ${statusStyles[entry.status]}`}
                    >
                      {STATUSES.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </div>
                  <h3 className="mt-1 truncate text-xs font-semibold text-ink">{entry.title}</h3>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
                    <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{formatDate(entry.date)}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{entry.location}</span>
                  </p>
                </div>
                <div className="hidden shrink-0 items-end gap-1 text-right sm:flex sm:flex-col">
                  <span className={`text-[9px] font-semibold ${priorityStyles[entry.priority]}`}>{entry.priority} prioridad</span>
                  {entry.photos.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedPhoto(entry.photos[0])}
                      className="inline-flex items-center gap-1 text-[9px] text-muted hover:text-forest"
                    >
                      <FileImage className="h-3 w-3" /> {entry.photos.length} {entry.photos.length === 1 ? "foto" : "fotos"}
                    </button>
                  )}
                  <span className="max-w-32 truncate text-[9px] text-muted/80">{entry.entity}</span>
                </div>
              </article>
            )) : (
              <div className="px-5 py-12 text-center">
                <Search className="mx-auto h-5 w-5 text-muted/40" />
                <p className="mt-2 text-xs font-medium">No encontramos gestiones</p>
                <p className="mt-1 text-[10px] text-muted">Prueba con otros términos o cambia el filtro.</p>
              </div>
            )}
          </div>
          <div className="border-t border-line bg-[#fbfaf6] px-5 py-2.5 text-[10px] text-muted">
            Mostrando {filteredEntries.length} de {entries.length} registros
          </div>
        </section>

        <div className="space-y-5">
          <section className="paper-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Pulso de gestión</h2>
                <p className="mt-0.5 text-[10px] text-muted">Estado de los compromisos registrados</p>
              </div>
              <span className="rounded-md border border-line bg-[#fbfaf6] px-2 py-1 text-[9px] font-medium text-muted">RESUMEN</span>
            </div>
            <div className="mt-5 space-y-4">
              {[
                { label: "Completadas", count: completedCount, color: "bg-forest" },
                { label: "En seguimiento", count: followUpCount, color: "bg-gold" },
                { label: "Pendientes", count: pendingCount, color: "bg-danger/70" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-1.5 flex items-center justify-between text-[10px]">
                    <span className="text-muted">{item.label}</span>
                    <span className="font-semibold text-ink">{item.count} <span className="font-normal text-muted">/ {entries.length}</span></span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#f0eee7]">
                    <div className={`h-full rounded-full ${item.color} transition-all`} style={{ width: `${entries.length ? (item.count / entries.length) * 100 : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-forest/10 bg-forest-soft/50 p-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-forest"><Check className="h-4 w-4" /></span>
              <p className="text-[10px] leading-relaxed text-muted">
                <span className="font-semibold text-forest">{completedCount} acciones completadas.</span> Mantén los pendientes actualizados para facilitar el control.
              </p>
            </div>
          </section>

          <section className="paper-card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold">Evidencia fotográfica</h2>
                <p className="mt-0.5 text-[10px] text-muted">Registro visual vinculado a las gestiones</p>
              </div>
              <Camera className="h-4 w-4 text-muted/50" />
            </div>
            {entries.some((entry) => entry.photos.length) ? (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {entries.flatMap((entry) => entry.photos.map((photo) => ({ photo, title: entry.title }))).map(({ photo, title }) => (
                  <div key={photo.id} className="min-w-0">
                    <PhotoTile photo={photo} onClick={() => setSelectedPhoto(photo)} className="aspect-[1.35] w-full" />
                    <p className="mt-1 truncate text-[9px] text-muted" title={title}>{title}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-line bg-[#fbfaf6] px-4 py-6 text-center">
                <Camera className="mx-auto h-5 w-5 text-muted/40" />
                <p className="mt-2 text-[10px] text-muted">Aún no hay fotos en tus gestiones.</p>
              </div>
            )}
            <p className="mt-3 text-[9px] leading-relaxed text-muted/80">
              Los registros son ficticios; las fotos de ejemplo provienen de docs/Examples/fotos.
            </p>
          </section>

          <section className="rounded-2xl border border-[#e5ddc8] bg-[#f9f5e9] p-4">
            <div className="flex items-start gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white text-[#8a6417]"><ArrowUpRight className="h-4 w-4" /></span>
              <div>
                <h2 className="text-xs font-semibold text-ink">Seguimiento con trazabilidad</h2>
                <p className="mt-1 text-[10px] leading-relaxed text-muted">
                  Registra el lugar, la entidad y el estado de cada gestión. Las fotografías se guardan en este navegador y no se envían a un servidor.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-forest-dark/55 p-3 backdrop-blur-sm sm:p-6">
          <section role="dialog" aria-modal="true" aria-labelledby="new-log-title" className="my-auto w-full max-w-2xl rounded-2xl bg-[#fbfaf6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 id="new-log-title" className="text-base font-semibold">Registrar gestión</h2>
                <p className="mt-0.5 text-[10px] text-muted">Agrega los datos del seguimiento y la evidencia.</p>
              </div>
              <button type="button" onClick={() => setIsFormOpen(false)} aria-label="Cerrar formulario" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-black/5 hover:text-ink"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={saveEntry} className="space-y-4 px-5 py-5 sm:px-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-[10px] font-semibold text-ink">Fecha de gestión
                  <input required name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-forest/10" />
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink">Tipo de gestión
                  <select name="category" required defaultValue="Visita territorial" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-forest/10">
                    <option>Visita territorial</option><option>Gestión comunitaria</option><option>Reunión institucional</option><option>Control y seguimiento</option><option>Otra gestión adicional</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink sm:col-span-2">Nombre de la gestión
                  <input required name="title" maxLength={120} placeholder="Ej. Verificación de luminarias en el sector" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none placeholder:text-muted/50 focus:border-forest/40 focus:ring-2 focus:ring-forest/10" />
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink">Entidad o responsable
                  <input required name="entity" maxLength={100} placeholder="Ej. Secretaría de Infraestructura" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none placeholder:text-muted/50 focus:border-forest/40 focus:ring-2 focus:ring-forest/10" />
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink">Sector o ubicación
                  <input required name="location" maxLength={100} placeholder="Barrio, comuna o punto de referencia" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none placeholder:text-muted/50 focus:border-forest/40 focus:ring-2 focus:ring-forest/10" />
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink">Estado
                  <select name="status" defaultValue="En seguimiento" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-forest/10">
                    <option>En seguimiento</option><option>Pendiente</option><option>Completada</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink">Prioridad
                  <select name="priority" defaultValue="Media" className="h-10 w-full rounded-lg border border-line bg-white px-3 text-xs font-normal outline-none focus:border-forest/40 focus:ring-2 focus:ring-forest/10">
                    <option>Alta</option><option>Media</option><option>Baja</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-[10px] font-semibold text-ink sm:col-span-2">Notas de seguimiento
                  <textarea name="description" rows={3} maxLength={600} placeholder="Describe brevemente el resultado, acuerdos o próximo paso..." className="w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-xs font-normal outline-none placeholder:text-muted/50 focus:border-forest/40 focus:ring-2 focus:ring-forest/10" />
                </label>
              </div>

              <div className="rounded-xl border border-dashed border-line bg-white p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-lg bg-forest-soft text-forest"><ImagePlus className="h-4 w-4" /></span>
                    <div>
                      <p className="text-[10px] font-semibold">Fotografías de evidencia</p>
                      <p className="text-[9px] text-muted">Hasta 3 imágenes · máximo 800 KB cada una</p>
                    </div>
                  </div>
                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[10px] font-medium text-ink transition-colors hover:border-forest/30 hover:bg-forest-soft/30">
                    <Plus className="h-3.5 w-3.5" /> Adjuntar fotos
                    <input type="file" accept="image/*" multiple className="sr-only" onChange={(event) => void handlePhotoSelection(event.target.files)} />
                  </label>
                </div>
                {newPhotos.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {newPhotos.map((photo) => (
                      <div key={photo.id} className="relative">
                        <PhotoTile photo={photo} onClick={() => setSelectedPhoto(photo)} className="h-16 w-20" />
                        <button type="button" aria-label={`Quitar ${photo.name}`} onClick={() => setNewPhotos((current) => current.filter((item) => item.id !== photo.id))} className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-danger text-white shadow"><X className="h-3 w-3" /></button>
                        <span className="block max-w-20 truncate pt-1 text-[8px] text-muted">{photo.name}</span>
                      </div>
                    ))}
                  </div>
                )}
                {photoError && <p role="alert" className="mt-2 text-[10px] font-medium text-danger">{photoError}</p>}
              </div>
              {formError && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-[10px] text-danger">{formError}</p>}
              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <Button variant="ghost" onClick={() => setIsFormOpen(false)}>Cancelar</Button>
                <Button type="submit"><Check className="h-3.5 w-3.5" /> Guardar gestión</Button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedPhoto && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-forest-dark/80 p-4 backdrop-blur-sm" onClick={() => setSelectedPhoto(null)}>
          <div role="dialog" aria-modal="true" aria-label={`Fotografía ${selectedPhoto.name}`} className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <Camera className="h-4 w-4 shrink-0 text-forest" />
                <p className="truncate text-xs font-medium">{selectedPhoto.name}</p>
                {selectedPhoto.example && <Badge tone="gold">Foto de ejemplo</Badge>}
              </div>
              <button type="button" onClick={() => setSelectedPhoto(null)} aria-label="Cerrar fotografía" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-black/5"><X className="h-4 w-4" /></button>
            </div>
            <div className="max-h-[75vh] overflow-hidden bg-[#f0eee7]">
              <div role="img" aria-label={selectedPhoto.name} className="aspect-[3/2] w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${selectedPhoto.src}")` }} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
