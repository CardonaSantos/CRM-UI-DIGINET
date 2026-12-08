import type { AppKeyValueItem, AppStatItem, AppStatusStyle } from '@nova/app';
import { formatDateTime, formatNumber } from '@nova/app';
import { ROL_USUARIO_LABEL, type RolUsuario } from '@nova/core/auth';
import type {
  Jornada,
  JornadaDetalle,
  PuntoRecorrido,
} from '../data-access/tracking.models';

/** La jornada llega como instante a medianoche UTC: el día es lo que va antes de la `T`. */
export const diaDe = (fecha: string) => fecha.slice(0, 10);

export function formatMinutos(minutos: number | null | undefined): string {
  if (minutos === null || minutos === undefined) return '—';
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  if (!horas) return `${resto} min`;
  return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

export const nombreRol = (rol: string) =>
  ROL_USUARIO_LABEL[rol as RolUsuario] ?? rol;

export type EstadoJornada =
  'EN_CURSO' | 'COMPLETA' | 'CON_CORTES' | 'SIN_SEGUIMIENTO';

/** Cómo quedó el seguimiento del día, con lo que dice el servidor. */
export const ESTADO_JORNADA: Record<EstadoJornada, AppStatusStyle> = {
  EN_CURSO: { label: 'En curso', tone: 'info' },
  COMPLETA: { label: 'Completa', tone: 'success' },
  CON_CORTES: { label: 'Con cortes', tone: 'warning' },
  SIN_SEGUIMIENTO: { label: 'Sin seguimiento', tone: 'neutral' },
};

export function estadoJornada({ tracking: t }: Jornada): EstadoJornada {
  if (t.haySesionActiva) return 'EN_CURSO';
  if (!t.sesionesTotal) return 'SIN_SEGUIMIENTO';
  return t.sesionesExpiradas ? 'CON_CORTES' : 'COMPLETA';
}

export function cifrasJornada({ resumen: r }: JornadaDetalle): AppStatItem[] {
  return [
    {
      label: 'En la jornada',
      value: formatMinutos(r.minutosJornada),
    },
    { label: 'Con seguimiento', value: formatMinutos(r.minutosTracking) },
    {
      label: 'Sin seguimiento',
      value: formatMinutos(r.minutosSinTracking),
      tone: r.minutosSinTracking ? 'warning' : undefined,
    },
    {
      label: 'Sesiones',
      value: `${formatNumber(r.sesionesTotal)}${r.sesionesExpiradas ? ` (${r.sesionesExpiradas} expirada${r.sesionesExpiradas === 1 ? '' : 's'})` : ''}`,
    },
  ];
}

export function datosJornada({
  asistencia: a,
}: JornadaDetalle): AppKeyValueItem[] {
  return [
    { label: 'Entrada', value: formatDateTime(a.horaEntrada) },
    {
      label: 'Salida',
      value: a.horaSalida ? formatDateTime(a.horaSalida) : '—',
    },
    {
      label: 'Llegó tarde',
      value: a.minutosTarde ? formatMinutos(a.minutosTarde) : 'No',
    },
    { label: 'Trabajo completo', value: a.trabajoCompleto ? 'Sí' : 'No' },
  ];
}

/** Los puntos en el orden en que el teléfono los capturó (el servidor no promete un orden). */
export const ordenarPuntos = (puntos: readonly PuntoRecorrido[]) =>
  [...puntos].sort((a, b) =>
    (a.capturadoEn ?? a.recibidoEn).localeCompare(b.capturadoEn ?? b.recibidoEn),
  );
