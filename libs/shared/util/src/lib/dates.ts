/**
 * Días de calendario `YYYY-MM-DD` (filtros, metas, contratos). Son un día, no
 * un instante: `new Date('2026-11-30')` es medianoche UTC y en Guatemala cae
 * el 29. Se arman y se leen siempre con la hora local.
 */
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

export const isDayString = (value: unknown): value is string => typeof value === 'string' && DAY.test(value);

/** `Date` → `YYYY-MM-DD` con los componentes locales (nunca `toISOString`). */
export function toDayString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** `YYYY-MM-DD` → `Date` a medianoche local; null si no es un día real. */
export function fromDayString(value: string | null | undefined): Date | null {
  const match = value ? DAY.exec(value) : null;
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 && date.getDate() === d ? date : null;
}
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** `Date` → mes `YYYY-MM` con los componentes locales. */
export const toMonthString = (date: Date): string => toDayString(date).slice(0, 7);

/** `YYYY-MM` → el día 1 de ese mes a medianoche local; null si no es un mes. */
export const fromMonthString = (value: string | null | undefined): Date | null =>
  value && MONTH.test(value) ? fromDayString(`${value}-01`) : null;
