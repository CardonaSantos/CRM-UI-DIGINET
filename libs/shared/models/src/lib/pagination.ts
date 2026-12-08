/** Contrato de todo listado paginado de SERVER_CRM_NOVA. */
export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export type SortDirection = 'asc' | 'desc';

/**
 * Parámetros comunes de un listado. Cada módulo la extiende con sus filtros.
 * El servidor rechaza parámetros no declarados: si la ruta no admite `sortBy`
 * (ver docs/api), usa `Omit<ListQuery, 'sortBy'>`.
 */
export interface ListQuery<TSortBy extends string = string> {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: TSortBy;
  sortDir?: SortDirection;
}
