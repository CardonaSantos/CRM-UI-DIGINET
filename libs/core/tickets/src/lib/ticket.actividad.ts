import type { AppActivityItem, AppTone } from '@nova/app';
import {
  lucideCircleX,
  lucideFlag,
  lucidePencil,
  lucidePin,
  lucidePinOff,
  lucidePlus,
  lucideRefreshCw,
  lucideRotateCcw,
  lucideUserCog,
} from '@ng-icons/lucide';
import type { ActividadTicket } from './ticket.models';

/** Tipos de evento de la vida de un ticket, como los nombra el servidor, con cómo se cuentan. */
export const EVENTO_TICKET: Record<string, { label: string; icon: string; tone: AppTone }> = {
  CREADO: { label: 'Creó el ticket', icon: 'lucidePlus', tone: 'info' },
  ACTUALIZADO: { label: 'Editó el ticket', icon: 'lucidePencil', tone: 'neutral' },
  ESTADO_CAMBIADO: { label: 'Cambió el estado', icon: 'lucideRefreshCw', tone: 'info' },
  PRIORIDAD_CAMBIADA: { label: 'Cambió la prioridad', icon: 'lucideFlag', tone: 'warning' },
  ASIGNACION_CAMBIADA: { label: 'Cambió la asignación', icon: 'lucideUserCog', tone: 'neutral' },
  CANCELADO: { label: 'Canceló el ticket', icon: 'lucideCircleX', tone: 'danger' },
  REABIERTO: { label: 'Reabrió el ticket', icon: 'lucideRotateCcw', tone: 'warning' },
  FIJADO: { label: 'Fijó el ticket', icon: 'lucidePin', tone: 'neutral' },
  DESFIJADO: { label: 'Quitó el fijado', icon: 'lucidePinOff', tone: 'neutral' },
};

/** Los iconos de `EVENTO_TICKET`, para `provideIcons` de quien pinte la actividad. */
export const ICONOS_ACTIVIDAD = {
  lucideCircleX,
  lucideFlag,
  lucidePencil,
  lucidePin,
  lucidePinOff,
  lucidePlus,
  lucideRefreshCw,
  lucideRotateCcw,
  lucideUserCog,
};

const OTRO = { label: 'Cambio en el ticket', icon: 'lucidePencil', tone: 'neutral' } as const;

/** La actividad con la forma de `app-activity-feed`. El id de eventos y comentarios puede repetirse: por eso el prefijo. */
export function lineasActividad(actividad: readonly ActividadTicket[]): AppActivityItem[] {
  return actividad.map((a) => {
    if (a.tipo === 'EVENTO') {
      const meta = EVENTO_TICKET[a.evento] ?? OTRO;
      return { kind: 'event', key: 'e' + a.id, author: a.autor.nombre, date: a.fecha, title: meta.label, text: a.texto, icon: meta.icon, tone: meta.tone };
    }
    return {
      kind: 'comment',
      key: 'c' + a.id,
      id: a.id,
      author: a.autor.nombre,
      avatar: a.autor.avatarUrl,
      date: a.fecha,
      text: a.texto,
      edited: !!a.editadoEn,
      deleted: !!a.eliminado,
      images: a.imagenes.map((i, n) => ({ id: i.id, src: i.url, title: `Imagen ${n + 1} de ${a.autor.nombre}` })),
      canEdit: a.puedeEditar,
      canDelete: a.puedeEliminar,
    };
  });
}
