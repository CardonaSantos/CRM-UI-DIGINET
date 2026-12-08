import { toDayString } from './dates';

/** Compatible con `params` de HttpClient sin depender de Angular. */
export type HttpQueryParams = Record<string, string | string[]>;

/** Máximo que admite `limit` en el servidor. */
export const MAX_PAGE_SIZE = 100;

function serialize(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (value instanceof Date) return toDayString(value);
  const text = String(value).trim();
  return text === '' ? null : text;
}

/**
 * Filtros → query string. La validación del servidor es estricta: se omiten
 * vacíos y los arreglos se envían como parámetro repetido. Un `Date` viaja
 * como día; si la ruta espera un instante, pasa el ISO como texto.
 */
export function toHttpParams(query: object): HttpQueryParams {
  const params: HttpQueryParams = {};
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      const list = value.map(serialize).filter((v): v is string => v !== null);
      if (list.length) params[key] = list;
    } else {
      const single = serialize(value);
      if (single !== null) params[key] = single;
    }
  }
  return params;
}

/** Paginación de la tabla (`pageIndex` desde 0) → `page` y `limit` del servidor. */
export function toPageQuery(pagination: { pageIndex: number; pageSize: number }) {
  return { page: pagination.pageIndex + 1, limit: Math.min(pagination.pageSize, MAX_PAGE_SIZE) };
}
