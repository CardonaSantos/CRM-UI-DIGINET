import type { ListQuery, Referencia } from '@nova/shared/models';

/** Fila de `GET /ticket-etiqueta`. */
export interface EtiquetaTicket extends Referencia {
  /** Tickets que la tienen, en cualquier estado. */
  tickets: number;
  creadoEn: string | null;
}

/** Fila de `GET /ticket-solucion`. */
export interface SolucionTicket extends Referencia {
  descripcion: string | null;
  tickets: number;
  creadoEn: string;
}

/** Crear y editar una etiqueta responden solo `Referencia`. */
export interface SolucionGuardada extends Referencia {
  descripcion: string | null;
}

export interface EtiquetaBody {
  nombre: string;
}

/** En la edición se envía solo lo que cambia; `descripcion: null` la quita. */
export interface SolucionBody extends EtiquetaBody {
  descripcion?: string | null;
}

export const CATEGORIA_ORDEN = ['nombre', 'creadoEn'] as const;
export type CategoriaOrden = (typeof CATEGORIA_ORDEN)[number];
export type CategoriasQuery = ListQuery<CategoriaOrden>;

/** Ya no existe: no hay nada que corregir en el formulario. */
export const CATEGORIA_NO_ENCONTRADA: readonly string[] = ['ETIQUETA_TICKET_NO_ENCONTRADA', 'SOLUCION_TICKET_NO_ENCONTRADA'];

/** Llegan sin `campos`: se marcan en el nombre. */
export const NOMBRE_DUPLICADO: readonly string[] = ['ETIQUETA_TICKET_NOMBRE_DUPLICADO', 'SOLUCION_TICKET_NOMBRE_DUPLICADO'];
