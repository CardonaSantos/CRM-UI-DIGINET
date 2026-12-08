import type { AppStatusStyle } from '@nova/app';
import type { TrackingTecnicoEnVivo } from '@nova/core/realtime';
import type { ListQuery } from '@nova/shared/models';

export const ESTADOS_SESION = ['ACTIVA', 'FINALIZADA', 'EXPIRADA'] as const;
export type EstadoSesion = (typeof ESTADOS_SESION)[number];

/** Expirada: la app dejó de reportar y el servidor cerró el recorrido. */
export const ESTADO_SESION: Record<EstadoSesion, AppStatusStyle> = {
  ACTIVA: { label: 'Activa', tone: 'info' },
  FINALIZADA: { label: 'Finalizada', tone: 'success' },
  EXPIRADA: { label: 'Expirada', tone: 'warning' },
};

export interface TecnicoTracking {
  activo: boolean;
  id: number;
  nombre: string;
  telefono: string | null;
  rol: string;
  avatarUrl: string | null;
}

export interface ResumenTracking {
  sesionesTotal: number;
  sesionesFinalizadas: number;
  sesionesExpiradas: number;
  haySesionActiva: boolean;
  primeraActivacion: string | null;
  ultimaFinalizacion: string | null;
  ultimoHeartbeatEn: string | null;
  /** Solo tiempo confirmado. */
  minutosTracking: number;
}

/** Una jornada por técnico y día. */
export interface Jornada {
  asistenciaId: number;
  /** Día de la jornada, llega como instante a medianoche UTC: se lee con `diaDe`. */
  fecha: string;
  horaEntrada: string;
  horaSalida: string | null;
  tecnico: TecnicoTracking;
  asistencia: { minutosTarde: number | null; trabajoCompleto: boolean };
  tracking: ResumenTracking;
}

export interface JornadasQuery extends Omit<ListQuery, 'sortBy'> {
  tecnicoId?: number;
  /** Días `YYYY-MM-DD`. */
  fechaDesde?: string;
  fechaHasta?: string;
  /** Jornadas con al menos una sesión en este estado. */
  estadoSesion?: EstadoSesion;
}

export interface SesionTracking {
  id: number;
  estado: EstadoSesion;
  iniciadoEn: string;
  finalizadoEn: string | null;
  ultimoHeartbeatEn: string;
  duracionMinutos: number;
  puntosRegistrados: number;
  bateriaInicial: number | null;
  bateriaFinal: number | null;
  primeraUbicacion: PuntoResumen | null;
  ultimaUbicacion: PuntoResumen | null;
}

export interface PuntoResumen {
  latitud: number;
  longitud: number;
  capturadoEn: string | null;
}

export interface JornadaDetalle {
  asistencia: {
    id: number;
    fecha: string;
    horaEntrada: string;
    horaSalida: string | null;
    minutosTarde: number | null;
    trabajoCompleto: boolean;
  };
  tecnico: TecnicoTracking;
  resumen: ResumenTracking & {
    minutosJornada: number | null;
    minutosSinTracking: number | null;
  };
  sesiones: SesionTracking[];
}

export interface PuntoRecorrido {
  id: number;
  sesionTrackingId: number | null;
  latitud: number;
  longitud: number;
  precision: number | null;
  velocidad: number | null;
  bateria: number | null;
  capturadoEn: string | null;
  recibidoEn: string;
}

/** `limit` hasta 1000 (250 por omisión). */
export interface PuntosQuery {
  sesionTrackingId?: number;
  page?: number;
  limit?: number;
}

/** Un técnico con su posición más reciente. */
export type TecnicoEnVivo = TrackingTecnicoEnVivo;
