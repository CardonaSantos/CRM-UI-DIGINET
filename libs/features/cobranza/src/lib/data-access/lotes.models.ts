import type { AppStatusStyle } from '@nova/app';
import type { ListQuery, Paginated, Referencia } from '@nova/shared/models';
import type { EstadoRenglonCorte, ModoLoteCorte } from './cobranza.models';

export const ESTADOS_LOTE = ['PENDIENTE_APROBACION', 'APROBADO', 'EN_EJECUCION', 'COMPLETADO', 'COMPLETADO_CON_PENDIENTES', 'CANCELADO'] as const;
export type EstadoLoteCorte = (typeof ESTADOS_LOTE)[number];

export const ESTADO_LOTE: Record<EstadoLoteCorte, AppStatusStyle> = {
  PENDIENTE_APROBACION: { label: 'Por aprobar', tone: 'warning' },
  APROBADO: { label: 'Aprobado', tone: 'info' },
  EN_EJECUCION: { label: 'Cortando', tone: 'info' },
  COMPLETADO: { label: 'Completado', tone: 'success' },
  COMPLETADO_CON_PENDIENTES: { label: 'Con pendientes', tone: 'danger' },
  CANCELADO: { label: 'Cancelado', tone: 'neutral' },
};

export type OrigenLoteCorte = 'CRON' | 'MANUAL';

export type TipoEventoLote =
  | 'CREADO'
  | 'APROBADO'
  | 'CANCELADO'
  | 'EJECUCION_INICIADA'
  | 'EJECUCION_TERMINADA'
  | 'RENGLON_EXCLUIDO'
  | 'RENGLON_REINTENTADO';

export interface ConteoRenglones {
  total: number;
  porEstado: Record<EstadoRenglonCorte, number>;
  /** Sin los excluidos ni los omitidos. */
  montoVencido: number;
}

export interface LoteCorte {
  id: number;
  zona: Referencia;
  /** Día `YYYY-MM-DD`. */
  fechaOperativa: string;
  origen: OrigenLoteCorte;
  modo: ModoLoteCorte;
  estado: EstadoLoteCorte;
  renglones: ConteoRenglones;
  creadoPor: Referencia | null;
  aprobadoPor: Referencia | null;
  aprobadoEn: string | null;
  ejecucionIniciadaEn: string | null;
  ejecucionTerminadaEn: string | null;
  canceladoEn: string | null;
  creadoEn: string;
}

export interface RenglonCorte {
  id: number;
  casoMoraId: number;
  cliente: Referencia;
  router: Referencia | null;
  estado: EstadoRenglonCorte;
  facturasVencidas: number;
  montoVencido: number;
  /** El aviso de mora no le llegó. */
  sinAviso: boolean;
  intentos: number;
  errorCodigo: string | null;
  errorMensaje: string | null;
  excluidoPor: Referencia | null;
  excluidoEn: string | null;
  motivoExclusion: string | null;
}

export interface EventoLote {
  id: number;
  tipo: TipoEventoLote;
  renglonCorteId: number | null;
  /** Null: lo hizo el sistema. */
  usuario: Referencia | null;
  detalle: Record<string, unknown> | null;
  creadoEn: string;
}

export interface LoteCorteDetalle extends LoteCorte {
  ejecutadoPor: Referencia | null;
  canceladoPor: Referencia | null;
  motivoCancelacion: string | null;
  detalleRenglones: RenglonCorte[];
  /** Del más antiguo al más nuevo. */
  eventos: EventoLote[];
}

export type OrdenLotes = 'fechaOperativa' | 'creadoEn';

export interface LotesFiltros {
  modo?: ModoLoteCorte | null;
  zonaId?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

/** El servidor ignora `search`: no se envía. */
export interface LotesQuery extends Omit<ListQuery, 'search'>, LotesFiltros {
  estados?: readonly EstadoLoteCorte[];
  sortBy?: OrdenLotes;
}

export type LotesPagina = Paginated<LoteCorte>;

export interface LotesContadores {
  porEstado: Record<EstadoLoteCorte, number>;
  total: number;
  /** Apagado, aprobar no corta a nadie. */
  corteActivo: boolean;
}
