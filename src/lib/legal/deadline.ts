/**
 * Cálculo de términos en días hábiles con calendario colombiano.
 *
 * Fuentes: Ley 51 de 1983 (traslado de festivos al lunes), Ley 4 de 1913
 * (cómputo de términos) y calendario oficial de festivos religiosos.
 * El día de radicación no se cuenta: el término empieza a correr el día
 * hábil siguiente.
 */

function atNoon(year: number, month: number, day: number) {
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function iso(date: Date) {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function nextMonday(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay();
  const delta = day === 1 ? 0 : day === 0 ? 1 : 8 - day;
  copy.setDate(copy.getDate() + delta);
  return copy;
}

/** Domingo de Pascua (algoritmo gregoriano anónimo). */
export function easterSunday(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 252);
  const n = Math.floor((h + l - 7 * m + 114) / 31);
  const p = (h + l - 7 * m + 114) % 31;
  return atNoon(year, n, p + 1);
}

export type Holiday = { date: string; name: string };

export function colombianHolidays(year: number): Holiday[] {
  const easter = easterSunday(year);
  const list: Holiday[] = [
    { date: iso(atNoon(year, 1, 1)), name: "Año Nuevo" },
    { date: iso(atNoon(year, 5, 1)), name: "Día del Trabajo" },
    { date: iso(atNoon(year, 7, 20)), name: "Día de la Independencia" },
    { date: iso(atNoon(year, 8, 7)), name: "Batalla de Boyacá" },
    { date: iso(atNoon(year, 12, 8)), name: "Inmaculada Concepción" },
    { date: iso(atNoon(year, 12, 25)), name: "Navidad" },
    { date: iso(addDays(easter, -3)), name: "Jueves Santo" },
    { date: iso(addDays(easter, -2)), name: "Viernes Santo" },
    { date: iso(nextMonday(atNoon(year, 1, 6))), name: "Día de los Reyes Magos" },
    { date: iso(nextMonday(atNoon(year, 3, 19))), name: "Día de San José" },
    { date: iso(nextMonday(atNoon(year, 6, 29))), name: "San Pedro y San Pablo" },
    { date: iso(nextMonday(atNoon(year, 8, 15))), name: "Asunción de la Virgen" },
    { date: iso(nextMonday(atNoon(year, 10, 12))), name: "Día de la Raza" },
    { date: iso(nextMonday(atNoon(year, 11, 1))), name: "Todos los Santos" },
    { date: iso(nextMonday(atNoon(year, 11, 11))), name: "Independencia de Cartagena" },
    { date: iso(nextMonday(addDays(easter, 39))), name: "Ascensión del Señor" },
    { date: iso(nextMonday(addDays(easter, 60))), name: "Corpus Christi" },
    { date: iso(nextMonday(addDays(easter, 68))), name: "Sagrado Corazón" },
  ];
  return list.sort((a, b) => a.date.localeCompare(b.date));
}

const holidayCache = new Map<number, Set<string>>();

export function holidaySet(year: number) {
  const cached = holidayCache.get(year);
  if (cached) return cached;
  const set = new Set(colombianHolidays(year).map((h) => h.date));
  holidayCache.set(year, set);
  return set;
}

export function isHoliday(dateISO: string) {
  const year = Number(dateISO.slice(0, 4));
  return holidaySet(year).has(dateISO);
}

export function isBusinessDay(dateISO: string) {
  const date = new Date(`${dateISO}T12:00:00`);
  const day = date.getDay();
  return day !== 0 && day !== 6 && !isHoliday(dateISO);
}

export function nextBusinessDay(dateISO: string) {
  let cursor = dateISO;
  let guard = 0;
  do {
    const date = new Date(`${cursor}T12:00:00`);
    date.setDate(date.getDate() + 1);
    cursor = iso(date);
    guard += 1;
  } while (!isBusinessDay(cursor) && guard < 400);
  return cursor;
}

/** Suma días hábiles a partir del día siguiente a la fecha de radicación. */
export function addBusinessDays(startISO: string, days: number) {
  let cursor = startISO;
  let remaining = days;
  let guard = 0;
  while (remaining > 0 && guard < 2000) {
    const date = new Date(`${cursor}T12:00:00`);
    date.setDate(date.getDate() + 1);
    cursor = iso(date);
    if (isBusinessDay(cursor)) remaining -= 1;
    guard += 1;
  }
  return cursor;
}

/** Días hábiles que faltan entre hoy y una fecha límite. Negativo si venció. */
export function businessDaysUntil(targetISO: string, fromISO?: string) {
  const from = fromISO ?? iso(new Date());
  if (targetISO === from) return 0;
  const sign = targetISO > from ? 1 : -1;
  let cursor = from;
  let count = 0;
  let guard = 0;
  while (cursor !== targetISO && guard < 3000) {
    const date = new Date(`${cursor}T12:00:00`);
    date.setDate(date.getDate() + sign);
    cursor = iso(date);
    if (isBusinessDay(cursor)) count += sign;
    guard += 1;
  }
  return count;
}

export function calendarDaysUntil(targetISO: string, fromISO?: string) {
  const from = new Date(`${fromISO ?? iso(new Date())}T12:00:00`);
  const target = new Date(`${targetISO}T12:00:00`);
  return Math.round((target.getTime() - from.getTime()) / 86_400_000);
}

export function deadlineFor(filedAtISO: string, businessDays: number) {
  return addBusinessDays(filedAtISO, businessDays);
}

export function deadlineState(deadlineISO: string | null, status: string) {
  if (!deadlineISO) {
    return { label: "Sin radicar", tone: "neutral" as const, days: null };
  }
  if (status === "respondido" || status === "cerrado") {
    return { label: "Atendido", tone: "ok" as const, days: null };
  }
  const days = businessDaysUntil(deadlineISO);
  if (days < 0) {
    return { label: `Vencido hace ${Math.abs(days)} días hábiles`, tone: "danger" as const, days };
  }
  if (days === 0) {
    return { label: "Vence hoy", tone: "danger" as const, days };
  }
  if (days <= 3) {
    return { label: `Vence en ${days} días hábiles`, tone: "warn" as const, days };
  }
  return { label: `Vence en ${days} días hábiles`, tone: "ok" as const, days };
}

export function upcomingHolidays(limit = 4) {
  const year = new Date().getFullYear();
  const today = iso(new Date());
  return [...colombianHolidays(year), ...colombianHolidays(year + 1)]
    .filter((h) => h.date >= today)
    .slice(0, limit);
}
