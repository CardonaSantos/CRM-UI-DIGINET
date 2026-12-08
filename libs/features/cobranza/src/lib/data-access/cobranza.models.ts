import type { AppStatusStyle } from '@nova/app';
import type { ListQuery, Paginated, Referencia } from '@nova/shared/models';

export const ESTADOS_CASO = ['ABIERTO', 'EN_COLA', 'SUSPENDIDO', 'RESUELTO', 'CANCELADO'] as const;
export type EstadoCasoMora = (typeof ESTADOS_CASO)[number];

export const ESTADO_CASO: Record<EstadoCasoMora, AppStatusStyle> = {
  ABIERTO: { label: 'Abierto', tone: 'warning' },
  EN_COLA: { label: 'En un lote', tone: 'info' },
  SUSPENDIDO: { label: 'Suspendido', tone: 'danger' },
  RESUELTO: { label: 'Resuelto', tone: 'success' },
  CANCELADO: { label: 'Cancelado', tone: 'neutral' },
};

export type EstadoAvisoMora = 'PENDIENTE' | 'ENVIADO' | 'NO_ENTREGABLE' | 'OMITIDO_SIMULACION';

export const AVISO_MORA: Record<EstadoAvisoMora, AppStatusStyle> = {
  PENDIENTE: { label: 'Aviso pendiente', tone: 'warning' },
  ENVIADO: { label: 'Avisado', tone: 'success' },
  NO_ENTREGABLE: { label: 'No se pudo avisar', tone: 'danger' },
  OMITIDO_SIMULACION: { label: 'Solo lista', tone: 'neutral' },
};

export type MotivoCierreCaso = 'PAGO' | 'REACTIVADO' | 'CLIENTE_NO_ELEGIBLE' | 'EXCLUIDO_MANUAL' | 'CANCELADO_MANUAL' | 'CAMBIO_MODO_ZONA';

export const MOTIVO_CIERRE: Record<MotivoCierreCaso, string> = {
  PAGO: 'Pagó',
  REACTIVADO: 'Se reactivó el servicio',
  CLIENTE_NO_ELEGIBLE: 'El cliente ya no aplica para corte',
  EXCLUIDO_MANUAL: 'Se excluyó del corte',
  CANCELADO_MANUAL: 'Cancelado a mano',
  CAMBIO_MODO_ZONA: 'La zona cambió de modo',
};

export type ModoLoteCorte = 'SIMULACION' | 'REAL';

export const MODO_LOTE: Record<ModoLoteCorte, AppStatusStyle> = {
  SIMULACION: { label: 'Simulación', tone: 'neutral' },
  REAL: { label: 'Corte real', tone: 'info' },
};

export type EstadoRenglonCorte =
  | 'PENDIENTE'
  | 'EN_PROCESO'
  | 'SUSPENDIDO'
  | 'FALLIDO'
  | 'BLOQUEADO_ROUTER'
  | 'EXCLUIDO'
  | 'OMITIDO_PAGADO'
  | 'OMITIDO_NO_APLICA'
  | 'SIN_CUENTA_PPPOE'
  | 'SIMULADO';

export const ESTADO_RENGLON: Record<EstadoRenglonCorte, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  EN_PROCESO: { label: 'En proceso', tone: 'info' },
  SUSPENDIDO: { label: 'Cortado', tone: 'danger' },
  FALLIDO: { label: 'Falló', tone: 'danger' },
  BLOQUEADO_ROUTER: { label: 'Router sin respuesta', tone: 'warning' },
  EXCLUIDO: { label: 'Excluido', tone: 'neutral' },
  OMITIDO_PAGADO: { label: 'Omitido: pagó', tone: 'success' },
  OMITIDO_NO_APLICA: { label: 'Omitido: no aplica', tone: 'neutral' },
  SIN_CUENTA_PPPOE: { label: 'Sin cuenta PPPoE', tone: 'warning' },
  SIMULADO: { label: 'Simulado', tone: 'neutral' },
};

export interface CasoMora {
  id: number;
  cliente: Referencia;
  zona: Referencia;
  estado: EstadoCasoMora;
  estadoAviso: EstadoAvisoMora;
  /** De una zona en solo lista: no se avisó ni se cortará. */
  simulado: boolean;
  facturasVencidas: number;
  montoVencido: number;
  umbralAplicado: number;
  diasGraciaAplicados: number;
  avisoEnviadoEn: string | null;
  avisoPrimerIntentoEn: string | null;
  /** Día `YYYY-MM-DD`. */
  cortarDesde: string | null;
  suspendidoEn: string | null;
  cerradoEn: string | null;
  motivoCierre: MotivoCierreCaso | null;
  creadoEn: string;
}

export interface RenglonDeCaso {
  id: number;
  loteCorteId: number;
  /** Día `YYYY-MM-DD`. */
  fechaLote: string;
  modoLote: ModoLoteCorte;
  estado: EstadoRenglonCorte;
  errorCodigo: string | null;
}

export interface CasoMoraDetalle extends CasoMora {
  facturaMasAntiguaId: number | null;
  cerradoPorId: number | null;
  /** Null cuando lo cerró la jornada. */
  cerradoPor: Referencia | null;
  comentarioCierre: string | null;
  renglones: RenglonDeCaso[];
}

export type OrdenCasos = 'creadoEn' | 'cortarDesde' | 'montoVencido';

export interface CasosFiltros {
  zonaId?: number | null;
  simulados?: boolean | null;
  desde?: string | null;
  hasta?: string | null;
  search?: string;
}

export interface CasosQuery extends ListQuery, CasosFiltros {
  estados?: readonly EstadoCasoMora[];
  sortBy?: OrdenCasos;
}

export type CasosPagina = Paginated<CasoMora>;

export interface CifraCasos {
  cantidad: number;
  montoVencido: number;
}

export interface CasosContadores {
  porEstado: Record<EstadoCasoMora, CifraCasos>;
  total: CifraCasos;
}
