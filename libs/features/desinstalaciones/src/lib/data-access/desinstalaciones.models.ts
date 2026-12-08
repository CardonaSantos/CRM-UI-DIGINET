import type { AppStatusStyle } from '@nova/app';
import type { Accion, ClienteOperacion, EstadoOperacion, Evidencia, PlanOperacion, TecnicoAsignado, TipoOperacion, UsuarioOperacion } from '@nova/core/operaciones';
import type { ListQuery, Paginated } from '@nova/shared/models';

export const ESTADOS_DESINSTALACION = ['PROGRAMADA', 'EN_PROCESO', 'COMPLETADA', 'CANCELADA', 'FALLIDA'] as const;
export type EstadoDesinstalacion = (typeof ESTADOS_DESINSTALACION)[number];

export const ESTADO_DESINSTALACION: Record<EstadoDesinstalacion, AppStatusStyle> = {
  PROGRAMADA: { label: 'Programada', tone: 'warning' },
  EN_PROCESO: { label: 'En proceso', tone: 'info' },
  COMPLETADA: { label: 'Completada', tone: 'success' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
  FALLIDA: { label: 'Fallida', tone: 'danger' },
};

export const TIPOS_DESINSTALACION = ['COMPLETA', 'PARCIAL', 'RETIRO_EQUIPO', 'CAMBIO_DOMICILIO', 'CANCELACION_SERVICIO', 'OTRO'] as const;
export type TipoDesinstalacion = (typeof TIPOS_DESINSTALACION)[number];

export const TIPO_DESINSTALACION: Record<TipoDesinstalacion, string> = {
  COMPLETA: 'Completa',
  PARCIAL: 'Parcial',
  RETIRO_EQUIPO: 'Retiro de equipo',
  CAMBIO_DOMICILIO: 'Cambio de domicilio',
  CANCELACION_SERVICIO: 'Cancelación del servicio',
  OTRO: 'Otro',
};

export const MOTIVOS_DESINSTALACION = ['VOLUNTARIA', 'MORA', 'CAMBIO_DOMICILIO', 'MAL_SERVICIO', 'FRAUDE', 'FALLA_TECNICA', 'CAMBIO_PROVEEDOR', 'CLIENTE_NO_LOCALIZADO', 'OTRO'] as const;
export type MotivoDesinstalacion = (typeof MOTIVOS_DESINSTALACION)[number];

export const MOTIVO_DESINSTALACION: Record<MotivoDesinstalacion, string> = {
  VOLUNTARIA: 'Decisión del cliente',
  MORA: 'Mora',
  CAMBIO_DOMICILIO: 'Cambio de domicilio',
  MAL_SERVICIO: 'Mal servicio',
  FRAUDE: 'Fraude',
  FALLA_TECNICA: 'Falla técnica',
  CAMBIO_PROVEEDOR: 'Cambio de proveedor',
  CLIENTE_NO_LOCALIZADO: 'Cliente no localizado',
  OTRO: 'Otro',
};

export type EstadoAutorizacion = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA' | 'ANULADA';

export const ESTADO_AUTORIZACION: Record<EstadoAutorizacion, AppStatusStyle> = {
  PENDIENTE: { label: 'Pendiente', tone: 'warning' },
  APROBADA: { label: 'Aprobada', tone: 'success' },
  RECHAZADA: { label: 'Rechazada', tone: 'danger' },
  ANULADA: { label: 'Anulada', tone: 'neutral' },
};

export interface CostosDesinstalacion {
  saldoClienteAlMomento: number;
  costoDesinstalacion: number;
  costoTransporte: number;
  costoManoObra: number;
  costoOtros: number;
}

export interface AccesoRetirado {
  id: number;
  tecnologia: string;
  metodoAutenticacion: string;
  estado: string;
  cuentaPppoe: { id: number; usuario: string; estado: string; ultimoError: string | null } | null;
}

export interface Autorizacion {
  id: number;
  estado: EstadoAutorizacion;
  motivoSolicitud: string | null;
  comentarioAutorizador: string | null;
  fechaSolicitud: string;
  fechaRespuesta: string | null;
  solicitadoPor: UsuarioOperacion | null;
  autorizadoPor: UsuarioOperacion | null;
}

export interface Desinstalacion {
  id: number;
  tipo: TipoDesinstalacion;
  motivo: MotivoDesinstalacion | null;
  estado: EstadoDesinstalacion;
  fechaSolicitud: string | null;
  fechaProgramada: string | null;
  fechaInicio: string | null;
  fechaFinalizacion: string | null;
  fechaCancelacion: string | null;
  requiereRetiroEquipo: boolean;
  equipoRecuperado: boolean;
  costos: CostosDesinstalacion;
  direccionServicio: string | null;
  referenciaUbicacion: string | null;
  observaciones: string | null;
  resultado: string | null;
  creadoEn: string;
  cliente: ClienteOperacion;
  servicioInternet: PlanOperacion | null;
  ticket: { id: number; titulo: string | null; estado: string } | null;
  creadoPor: UsuarioOperacion | null;
  ejecutadoPor: UsuarioOperacion | null;
  accesoInternet: AccesoRetirado | null;
  ultimaAutorizacion: Autorizacion | null;
}

export interface DesinstalacionFila extends Desinstalacion {
  tecnicoResponsable: { tecnicoId: number | null; nombre: string } | null;
}

export interface OperacionRetiro {
  id: number;
  tipo: TipoOperacion;
  estado: EstadoOperacion;
  errorMensaje: string | null;
  creadoEn: string;
  iniciadoPor: UsuarioOperacion | null;
}

export interface HechoPppoe {
  id: number;
  /** Con operación, el hecho ya está contado por ella. */
  operacionId: number | null;
  descripcion: string;
  creadoEn: string;
  operador: UsuarioOperacion | null;
}

export type AccionesDesinstalacion = Record<
  'editar' | 'editarCostos' | 'gestionarTecnicos' | 'reprogramar' | 'solicitarAutorizacion' | 'aprobar' | 'rechazar' | 'completar' | 'cancelar' | 'fallar' | 'subirEvidencia',
  Accion
>;

export interface DesinstalacionDetalle extends Desinstalacion {
  /** El servicio ya se cortó. */
  bajaConfirmada: boolean;
  acciones: AccionesDesinstalacion;
  tecnicos: TecnicoAsignado[];
  evidencias: Evidencia[];
  autorizaciones: Autorizacion[];
  operacionesPppoe: OperacionRetiro[];
  auditoriasPppoe: HechoPppoe[];
}

export interface DesinstalacionesFiltros {
  tipo?: TipoDesinstalacion | null;
  motivo?: MotivoDesinstalacion | null;
  /** Días `YYYY-MM-DD`: el servidor los toma completos, en Guatemala. */
  fechaProgramadaDesde?: string | null;
  fechaProgramadaHasta?: string | null;
  search?: string;
}

/** La lista no admite orden: siempre llega la más nueva primero. */
export interface DesinstalacionesQuery extends ListQuery, DesinstalacionesFiltros {
  estado?: EstadoDesinstalacion | null;
}

export type DesinstalacionesPagina = Paginated<DesinstalacionFila>;

export interface DesinstalacionesContadores {
  porEstado: Record<EstadoDesinstalacion, number>;
  total: number;
}

export interface CierreDesinstalacion {
  equipoRecuperado?: boolean;
  resultado?: string;
}
