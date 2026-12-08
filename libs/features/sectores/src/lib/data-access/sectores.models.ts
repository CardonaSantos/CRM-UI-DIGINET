import type { ListQuery, Referencia } from '@nova/shared/models';

interface SectorBase {
  id: number;
  nombre: string;
  descripcion: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

/** Fila del listado. */
export interface Sector extends SectorBase {
  municipio: Referencia;
  departamento: Referencia;
  /** Clientes no eliminados. */
  clientes: number;
  /**
   * `true` si no tiene ningún cliente, contando los eliminados. Es también la
   * condición para poder cambiarlo de municipio.
   */
  eliminable: boolean;
}

/** Respuesta de crear y editar. */
export interface SectorGuardado extends SectorBase {
  municipioId: number;
}

/** Cuerpo del alta. En la edición se envía solo lo que cambia. */
export interface SectorBody {
  nombre: string;
  descripcion?: string | null;
  municipioId: number;
}

export const SECTOR_ORDEN = ['nombre', 'creadoEn'] as const;
export type SectorOrden = (typeof SECTOR_ORDEN)[number];

export interface SectoresQuery extends ListQuery<SectorOrden> {
  departamentoId?: number | null;
  municipioId?: number | null;
}

export const SECTOR_ERROR = {
  NO_ENCONTRADO: 'SECTOR_NO_ENCONTRADO',
  ELIMINADO: 'SECTOR_ELIMINADO',
} as const;
