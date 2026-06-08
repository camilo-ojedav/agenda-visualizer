import { addDays } from "date-fns";

export const TIME_ZONE = "America/Santiago";
const WEEKDAY_COUNT_FULL = 7;
const WEEKDAY_COUNT_WORK = 5;

/** Fecha de hoy (YYYY-MM-DD) según la zona horaria de Chile. */
export function todayIso(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Convierte un ISO a Date anclado a mediodía UTC (evita corrimientos de día). */
export function parseIso(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

export function isoFromDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysIso(iso: string, days: number): string {
  return isoFromDate(addDays(parseIso(iso), days));
}

/** Lunes de la semana que contiene la fecha dada. */
export function weekStartIso(iso: string): string {
  const day = parseIso(iso).getUTCDay(); // 0 = domingo ... 6 = sábado
  const diff = day === 0 ? -6 : 1 - day;
  return addDaysIso(iso, diff);
}

export function isValidIso(iso: string | null | undefined): iso is string {
  return Boolean(iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(parseIso(iso).getTime()));
}

/** Fechas ISO de la semana (lunes→domingo o lunes→viernes). */
export function weekDays(startIso: string, includeWeekend = true): string[] {
  const count = includeWeekend ? WEEKDAY_COUNT_FULL : WEEKDAY_COUNT_WORK;
  return Array.from({ length: count }, (_, index) => addDaysIso(startIso, index));
}

export function isToday(iso: string): boolean {
  return iso === todayIso();
}

export function formatWeekday(
  iso: string,
  length: "short" | "long" = "short",
): string {
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    weekday: length,
  }).format(parseIso(iso));
}

export function formatDayNumber(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    day: "numeric",
  }).format(parseIso(iso));
}

export function formatDayMonth(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(parseIso(iso));
}

export function formatLongDate(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parseIso(iso));
}

/** Rango legible de una semana, p. ej. "9 – 15 de junio de 2026". */
export function formatWeekRange(startIso: string): string {
  const endIso = addDaysIso(startIso, 6);
  const start = parseIso(startIso);
  const end = parseIso(endIso);
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  const startLabel = new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    day: "numeric",
    ...(sameMonth ? {} : { month: "short" }),
  }).format(start);
  const endLabel = new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(end);
  return `${startLabel} – ${endLabel}`;
}
