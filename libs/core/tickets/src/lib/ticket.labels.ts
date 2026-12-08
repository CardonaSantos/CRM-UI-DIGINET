import type { AppTone } from '@nova/app';
import type { EstadoTicket, PrioridadTicket } from '@nova/shared/models';

export interface EnumLabel {
  label: string;
  tone: AppTone;
}

export const PRIORIDAD_TICKET: Record<PrioridadTicket, EnumLabel> = {
  BAJA: { label: 'Baja', tone: 'neutral' },
  MEDIA: { label: 'Media', tone: 'info' },
  ALTA: { label: 'Alta', tone: 'warning' },
  URGENTE: { label: 'Urgente', tone: 'danger' },
};

/** «2 h 15 min», «45 min»; sin dato, nada. */
export function duracionTexto(minutos: number | null | undefined): string | null {
  if (minutos === null || minutos === undefined) return null;
  const total = Math.max(0, Math.round(minutos));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export const ESTADO_TICKET: Record<EstadoTicket, EnumLabel> = {
  ABIERTA: { label: 'Abierto', tone: 'warning' },
  EN_PROCESO: { label: 'En proceso', tone: 'info' },
  EN_REVISION: { label: 'En revisión', tone: 'info' },
  RESUELTA: { label: 'Resuelto', tone: 'success' },
  CANCELADA: { label: 'Cancelado', tone: 'neutral' },
};
