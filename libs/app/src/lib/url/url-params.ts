import { fromDayString, fromMonthString } from '@nova/shared/util';

/** Cómo un valor va y vuelve de la URL. Lo que no se entienda cae al valor por defecto. */
export interface UrlParam<T> {
  readonly default: T;
  parse(values: string[]): T;
  /** null = no escribirlo en la URL. */
  format(value: T): string | string[] | null;
}

export type UrlSchema = Record<string, UrlParam<unknown>>;
export type UrlValues<S extends UrlSchema> = { [K in keyof S]: S[K] extends UrlParam<infer T> ? T : never };

const positiveInt = (text: string | undefined): number | null => {
  const n = Number(text);
  return Number.isInteger(n) && n > 0 ? n : null;
};

function param<T>(fallback: T, read: (values: string[]) => T | null, write: (value: T) => string | string[] | null): UrlParam<T> {
  return {
    default: fallback,
    parse: (values) => read(values) ?? fallback,
    format: (value) => (value === fallback ? null : write(value)),
  };
}

export const urlText = (): UrlParam<string> =>
  param('', (v) => v[0] ?? null, (value) => value || null);

/** Entero ≥ 1 con valor por defecto (`page`, `limit`). */
export const urlInt = (fallback: number, max = Number.MAX_SAFE_INTEGER): UrlParam<number> =>
  param(fallback, (v) => (positiveInt(v[0]) === null ? null : Math.min(Number(v[0]), max)), String);

/** Id opcional (`zonaId`, `clienteId`). */
export const urlId = (): UrlParam<number | null> =>
  param<number | null>(null, (v) => positiveInt(v[0]), (value) => (value === null ? null : String(value)));

/** Varios ids (`tecnicoIds`): parámetro repetido. */
export const urlIds = (): UrlParam<number[]> => {
  const empty: number[] = [];
  return param(
    empty,
    (v) => {
      const ids = v.map(positiveInt).filter((n): n is number => n !== null);
      return ids.length ? ids : null;
    },
    (value) => (value.length ? value.map(String) : null),
  );
};

export const urlBoolean = (): UrlParam<boolean | null> =>
  param<boolean | null>(
    null,
    (v) => (v[0] === 'true' ? true : v[0] === 'false' ? false : null),
    (value) => (value === null ? null : String(value)),
  );

/** Un valor de una lista cerrada (`estado`, `bandeja`). Sin `fallback`, null. */
export function urlEnum<T extends string>(allowed: readonly T[]): UrlParam<T | null>;
export function urlEnum<T extends string>(allowed: readonly T[], fallback: T): UrlParam<T>;
export function urlEnum<T extends string>(allowed: readonly T[], fallback: T | null = null): UrlParam<T | null> {
  return param<T | null>(fallback, (v) => allowed.find((a) => a === v[0]) ?? null, (value) => value);
}

/** Varios valores de una lista cerrada (`prioridades`). */
export const urlEnums = <T extends string>(allowed: readonly T[]): UrlParam<T[]> => {
  const empty: T[] = [];
  return param(
    empty,
    (v) => {
      const found = v.filter((x): x is T => (allowed as readonly string[]).includes(x));
      return found.length ? found : null;
    },
    (value) => (value.length ? value : null),
  );
};

/** Día `YYYY-MM-DD` (`desde`, `hasta`). Con date-picker: `fromDayString` / `toDayString`. */
export const urlDay = (): UrlParam<string | null> =>
  param<string | null>(null, (v) => (fromDayString(v[0]) ? v[0] : null), (value) => value);
/** Mes `YYYY-MM` (`mes`). Con month-picker: `fromMonthString` / `toMonthString`. */
export const urlMonth = (): UrlParam<string | null> =>
  param<string | null>(null, (v) => (fromMonthString(v[0]) ? v[0] : null), (value) => value);
