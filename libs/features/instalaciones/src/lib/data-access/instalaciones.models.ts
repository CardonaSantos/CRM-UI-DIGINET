import type { AppStatusStyle } from '@nova/app';
import type { Accion, ClienteOperacion, Evidencia, PlanOperacion, TecnicoAsignado, UsuarioOperacion } from '@nova/core/operaciones';
import type { ListQuery, Paginated } from '@nova/shared/models';

export const ESTADOS_INSTALACION = ['PROGRAMADA', 'REPROGRAMADA', 'EN_PROCESO', 'COMPLETADA', 'CANCELADA', 'FALLIDA'] as const;
export type EstadoInstalacion = (typeof ESTADOS_INSTALACION)[number];

export const ESTADO_INSTALACION: Record<EstadoInstalacion, AppStatusStyle> = {
  PROGRAMADA: { label: 'Programada', tone: 'warning' },
  REPROGRAMADA: { label: 'Reprogramada', tone: 'warning' },
  EN_PROCESO: { label: 'En proceso', tone: 'info' },
  COMPLETADA: { label: 'Completada', tone: 'success' },
  CANCELADA: { label: 'Cancelada', tone: 'neutral' },
  FALLIDA: { label: 'Fallida', tone: 'danger' },
};

export const TIPOS_INSTALACION = ['NUEVA', 'REINSTALACION', 'TRASLADO', 'CAMBIO_EQUIPO', 'MIGRACION_PLAN', 'MIGRACION_TECNOLOGIA', 'OTRO'] as const;
export type TipoInstalacion = (typeof TIPOS_INSTALACION)[number];

export const TIPO_INSTALACION: Record<TipoInstalacion, string> = {
  NUEVA: 'Nueva',
  REINSTALACION: 'Reinstalación',
  TRASLADO: 'Traslado',
  CAMBIO_EQUIPO: 'Cambio de equipo',
  MIGRACION_PLAN: 'Cambio de plan',
  MIGRACION_TECNOLOGIA: 'Cambio de tecnología',
  OTRO: 'Otro',
};

export interface CostosInstalacion {
  costoInstalacion: number;
  costoMateriales: number;
  costoManoObra: number;
  costoOtros: number;
  montoCobradoCliente: number;
  notas: string | null;
}

export interface Instalacion {
  id: number;
  tipo: TipoInstalacion;
  estado: EstadoInstalacion;
  fechaProgramada: string | null;
  fechaInicio: string | null;
  fechaFinalizacion: string | null;
  fechaCancelacion: string | null;
  fechaActivacionServicio: string | null;
  motivo: string | null;
  descripcion: string | null;
  observaciones: string | null;
  resultado: string | null;
  ubicacion: { direccion: string | null; referencia: string | null; latitud: number | null; longitud: number | null };
  costos: CostosInstalacion;
  creadoEn: string;
  cliente: ClienteOperacion;
  servicioInternet: PlanOperacion | null;
}

export interface InstalacionFila extends Instalacion {
  tecnicoResponsable: { tecnicoId: number | null; nombre: string } | null;
  conteos: { tecnicos: number; evidencias: number; equipos: number };
}

export type AccionesInstalacion = Record<'editar' | 'reprogramar' | 'completar' | 'cancelar' | 'anular' | 'eliminar' | 'subirEvidencia' | 'revelarCredenciales' | 'reintentarPrealta', Accion>;

/** Qué pasó con la cuenta PPPoE al cancelar, anular o eliminar. */
export interface Descarte {
  pppoe: 'LIBERADA' | 'EN_ROUTER' | 'NO_APLICA';
}

export interface InstalacionDetalle extends Instalacion {
  participantes: { asesor: UsuarioOperacion | null; creadoPor: UsuarioOperacion | null; completadoPor: UsuarioOperacion | null };
  tecnicos: TecnicoAsignado[];
  evidencias: Evidencia[];
  ticket: { id: number; titulo: string | null; estado: string } | null;
  cuentaPppoe: { id: number } | null;
  acceso: { accesoInternetId: number; tecnologia: string; metodoAutenticacion: string; estado: string } | null;
  acciones: AccionesInstalacion;
}

export interface InstalacionesFiltros {
  tipo?: TipoInstalacion | null;
  tecnicoId?: number | null;
  /** Días `YYYY-MM-DD`: el servidor los toma completos, en Guatemala. */
  fechaProgramadaDesde?: string | null;
  fechaProgramadaHasta?: string | null;
  search?: string;
}

/** La lista no admite orden: siempre llega la más nueva primero. */
export interface InstalacionesQuery extends ListQuery, InstalacionesFiltros {
  estado?: EstadoInstalacion | null;
}

export type InstalacionesPagina = Paginated<InstalacionFila>;

export interface InstalacionesContadores {
  porEstado: Record<EstadoInstalacion, number>;
  total: number;
}

export interface Reprogramacion {
  /** Instante ISO. */
  fechaProgramada: string;
  motivo?: string;
}

export interface Cierre {
  resultado?: string;
  observaciones?: string;
}
