/**
 * Formato único del CRM (guía §10): moneda en GTQ y fechas dd/MM/yyyy, igual
 * que la UI React (dayjs 'DD/MM/YYYY'). Úsalos también fuera de tablas.
 */
import { fromDayString, isDayString } from '@nova/shared/util';

const LOCALE = 'es-GT';

const money = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'GTQ',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const number = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: '2-digit', year: 'numeric' });
const dateTime = new Intl.DateTimeFormat(LOCALE, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});
const time = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit', hour12: true });
const monthYear = new Intl.DateTimeFormat(LOCALE, { month: 'long', year: 'numeric' });
const monthShort = new Intl.DateTimeFormat(LOCALE, { month: 'short', year: 'numeric' });
const dayMonth = new Intl.DateTimeFormat(LOCALE, { day: '2-digit', month: '2-digit' });

/** `YYYY-MM`: un mes local. */
const MONTH_KEY = /^(\d{4})-(0[1-9]|1[0-2])$/;

export const EMPTY_VALUE = '—';

export type DateInput = Date | string | number | null | undefined;

/** Convierte a Date; null si no es válida. `YYYY-MM-DD` y `YYYY-MM` son locales, no medianoche UTC. */
export function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null;
  if (isDayString(value)) return fromDayString(value);
  const month = typeof value === 'string' ? MONTH_KEY.exec(value) : null;
  if (month) return new Date(Number(month[1]), Number(month[2]) - 1, 1);
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatMoney(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === '') return EMPTY_VALUE;
  const n = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(n) ? money.format(n) : EMPTY_VALUE;
}

export function formatNumber(value: number | null | undefined): string {
  return value === null || value === undefined || !Number.isFinite(value) ? EMPTY_VALUE : number.format(value);
}

/** "12 mil", "1.5 M": para ejes de gráficas, nunca para cifras que se leen. */
export function formatCompactNumber(value: number): string {
  return compact.format(value);
}

export function formatDate(value: DateInput): string {
  const d = toDate(value);
  return d ? date.format(d) : EMPTY_VALUE;
}

export function formatDateTime(value: DateInput): string {
  const d = toDate(value);
  return d ? dateTime.format(d) : EMPTY_VALUE;
}

/** Solo la hora, para ir bajo la fecha. */
export function formatTime(value: DateInput): string {
  const d = toDate(value);
  return d ? time.format(d) : EMPTY_VALUE;
}

export function formatMonthYear(value: DateInput): string {
  const d = toDate(value);
  if (!d) return EMPTY_VALUE;
  const text = monthYear.format(d);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "01/11/2026 – 30/11/2026": el periodo que manda el servidor. */
export function formatDateRange(from: DateInput, to: DateInput): string {
  return `${formatDate(from)} – ${formatDate(to)}`;
}

/**
 * Clave de un punto de serie tal como la manda el servidor, para el eje:
 * `YYYY-MM-DD` → "30/11", `YYYY-MM` → "nov 2026", `YYYY-Q4` → "T4 2026", `YYYY` igual.
 */
export function formatPeriodKey(key: string): string {
  const quarter = /^(\d{4})-Q([1-4])$/.exec(key);
  if (quarter) return `T${quarter[2]} ${quarter[1]}`;
  if (MONTH_KEY.test(key)) return monthShort.format(toDate(key) as Date);
  const day = isDayString(key) ? fromDayString(key) : null;
  return day ? dayMonth.format(day) : key;
}

/** Minutos → "45 min", "2 h 15 min", "3 d 4 h". Sin dato es `—`, no cero. */
export function formatDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || !Number.isFinite(minutes)) return EMPTY_VALUE;
  const total = Math.max(0, Math.round(minutes));
  const join = (a: number, ua: string, b: number, ub: string) => (b ? `${a} ${ua} ${b} ${ub}` : `${a} ${ua}`);
  if (total < 60) return `${total} min`;
  if (total < 1440) return join(Math.floor(total / 60), 'h', total % 60, 'min');
  return join(Math.floor(total / 1440), 'd', Math.floor((total % 1440) / 60), 'h');
}

/** Cómo se muestra una cifra de tarjeta o de grupo. */
export type AppStatFormat = 'number' | 'money' | 'percent' | 'duration' | 'text';

export function formatStat(value: number | string | null | undefined, format: AppStatFormat = 'number'): string {
  if (value === null || value === undefined) return EMPTY_VALUE;
  if (typeof value === 'string' || format === 'text') return String(value);
  if (format === 'money') return formatMoney(value);
  if (format === 'duration') return formatDuration(value);
  if (format === 'percent') return `${formatNumber(value)}%`;
  return formatNumber(value);
}

/** Parsea dd/MM/yyyy (lo que escribe un usuario en GT). */
export function parseDate(text: string): Date | null {
  const m = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text.trim());
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return d.getDate() === Number(m[1]) && d.getMonth() === Number(m[2]) - 1 ? d : null;
}

/** Iniciales para avatares: "Ana López" → "AL". */
export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : (parts[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}
