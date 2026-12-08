import type { AppStatusStyle } from '@nova/app';
import type { Paginated, Referencia } from '@nova/shared/models';

/** El profile de un router que corresponde a un plan de internet. */
export interface Homologacion {
  id: number;
  codigoPerfil: string;
  activo: boolean;
  mikrotikRouterId: number;
  servicioInternetId: number;
  mikrotikRouter: Referencia & { activo: boolean };
  servicioInternet: Referencia & { velocidad: string | null; estado: string };
  creadoPor: Referencia | null;
  conteos: { cuentas: number };
  creadoEn: string;
  actualizadoEn: string;
}

export type HomologacionesPagina = Paginated<Homologacion>;

export interface HomologacionesFiltros {
  mikrotikRouterId?: number | null;
  servicioInternetId?: number | null;
  activo?: boolean | null;
}

export interface HomologacionesQuery extends HomologacionesFiltros {
  page: number;
  limit: number;
  search?: string;
}

export interface NuevaHomologacion {
  mikrotikRouterId: number;
  servicioInternetId: number;
  codigoPerfil: string;
}

export const ESTADO_HOMOLOGACION: Record<'ACTIVA' | 'INACTIVA', AppStatusStyle> = {
  ACTIVA: { label: 'Activa', tone: 'success' },
  INACTIVA: { label: 'Inactiva', tone: 'neutral' },
};

/** Ya hay una para ese router y plan. */
export const HOMOLOGACION_DUPLICADA = 'PERFIL_HOMOLOGACION_DUPLICADO';
/** Ese profile ya corresponde a otro plan del router. */
export const CODIGO_DUPLICADO = 'PERFIL_HOMOLOGACION_CODIGO_DUPLICADO';
export const CODIGO_MAXIMO = 100;
