import type { AppStatusStyle } from '@nova/app';
import type { TecnicoMetrica } from '@nova/core/tickets';
import type { ListQuery } from '@nova/shared/models';

export const ESTADOS_META = ['PROGRAMADA', 'EN_CURSO', 'CUMPLIDA', 'NO_CUMPLIDA', 'CANCELADA'] as const;
export type EstadoMeta = (typeof ESTADOS_META)[number];

export const ESTADO_META: Record<EstadoMeta, Required<AppStatusStyle>> = {
  PROGRAMADA: { label: 'Programada', tone: 'neutral' },
  EN_CURSO: { label: 'En curso', tone: 'info' },
  CUMPLIDA: { label: 'Cumplida', tone: 'success' },
  NO_CUMPLIDA: { label: 'No cumplida', tone: 'danger' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
};

/** `GET /ticket-meta` y `GET /ticket-meta/:metaId`. Todo lo del avance viene calculado. */
export interface MetaTicket {
  id: number;
  titulo: string | null;
  tecnico: TecnicoMetrica;
  /** Días `YYYY-MM-DD`, ambos incluidos. */
  fechaInicio: string;
  fechaFin: string;
  objetivo: number;
  avance: number;
  faltantes: number;
  /** Puede pasar de 100. */
  porcentaje: number;
  estado: EstadoMeta;
  diasTotales: number;
  diasTranscurridos: number;
  proyeccion: number;
  creadaEn: string;
  actualizadaEn: string;
}

export type OrdenMeta = 'fechaInicio' | 'fechaFin' | 'tecnico' | 'avance';

export interface MetasQuery extends ListQuery<OrdenMeta> {
  tecnicoId?: number | null;
  estados?: EstadoMeta[];
  desde?: string | null;
  hasta?: string | null;
}

/** `GET /ticket-meta/contadores`: cuántas hay en cada estado con los mismos filtros. */
export interface ContadoresMeta {
  programadas: number;
  enCurso: number;
  cumplidas: number;
  noCumplidas: number;
  canceladas: number;
  todas: number;
}

export interface CrearMeta {
  tecnicoId: number;
  fechaInicio: string;
  fechaFin: string;
  objetivo: number;
  titulo?: string;
}

/** Solo lo cambiado. El técnico no se cambia; `titulo: null` quita el nombre. */
export interface CambiosMeta {
  titulo?: string | null;
  fechaInicio?: string;
  fechaFin?: string;
  objetivo?: number;
}
