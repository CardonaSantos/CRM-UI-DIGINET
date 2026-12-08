import { type Signal, computed } from '@angular/core';
import { MAX_PAGE_SIZE } from '@nova/shared/util';
import type { PaginationState, SortingState } from '@tanstack/angular-table';
import { type UrlSchema, type UrlValues, urlEnum, urlInt, urlText } from './url-params';
import { injectUrlState } from './url-state';

export interface UrlListValues {
  page: number;
  limit: number;
  search: string;
  sortBy: string;
  sortDir: 'asc' | 'desc' | null;
}

export interface UrlList<S extends UrlSchema> {
  /** Filtros + página, búsqueda y orden. Pásalo por `toHttpParams` en el `api`. */
  query: Signal<UrlValues<S> & UrlListValues>;
  /** Cambia filtros y vuelve a la página 1. */
  patch(changes: Partial<UrlValues<S>>): void;
  /** Quita filtros, búsqueda y orden. */
  reset(): void;
  /** Cuántos filtros no están en su valor por defecto (contador de `app-page`). */
  activeFilters: Signal<number>;
  pagination: Signal<PaginationState>;
  setPagination(next: PaginationState): void;
  search: Signal<string>;
  setSearch(text: string): void;
  /** El `id` de la columna debe ser el `sortBy` que admite el servidor. */
  sorting: Signal<SortingState>;
  setSorting(next: SortingState): void;
}

/**
 * Estado de un listado paginado en el servidor, completo en la URL:
 *
 * ```
 * readonly list = injectUrlList({ zonaId: urlId(), estado: urlEnum(ESTADOS) });
 * readonly clientes = injectClientesList(() => this.list.query());
 * ```
 */
export function injectUrlList<S extends UrlSchema>(filters: S, options: { pageSize?: number } = {}): UrlList<S> {
  const schema = {
    ...filters,
    page: urlInt(1),
    limit: urlInt(options.pageSize ?? 10, MAX_PAGE_SIZE),
    search: urlText(),
    sortBy: urlText(),
    sortDir: urlEnum(['asc', 'desc']),
  };
  const state = injectUrlState(schema);
  const query = state.value as unknown as Signal<UrlValues<S> & UrlListValues>;
  const write = (changes: object) => state.patch(changes as Parameters<typeof state.patch>[0]);
  const filterKeys = Object.keys(filters);

  return {
    query,
    patch: (changes) => write({ page: 1, ...changes }),
    reset: () => state.reset([...filterKeys, 'search', 'sortBy', 'sortDir', 'page']),
    activeFilters: computed(() => {
      const values = query() as unknown as Record<string, unknown>;
      return filterKeys.filter((key) => filters[key].format(values[key]) !== null).length;
    }),
    pagination: computed(() => ({ pageIndex: query().page - 1, pageSize: query().limit }), {
      equal: (a, b) => a.pageIndex === b.pageIndex && a.pageSize === b.pageSize,
    }),
    setPagination: ({ pageIndex, pageSize }) =>
      write({ page: pageSize === query().limit ? pageIndex + 1 : 1, limit: pageSize }),
    search: computed(() => query().search),
    setSearch: (text) => {
      if (text !== query().search) write({ search: text, page: 1 });
    },
    sorting: computed(() => {
      const { sortBy, sortDir } = query();
      return sortBy ? [{ id: sortBy, desc: sortDir === 'desc' }] : [];
    }),
    setSorting: ([first]) =>
      write({ sortBy: first?.id ?? '', sortDir: first ? (first.desc ? 'desc' : 'asc') : null, page: 1 }),
  };
}
