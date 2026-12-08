import {
  type AppMenuItem,
  type AppStatusStyle,
  actionsColumn,
  appColumns,
  dateColumn,
  statusColumn,
} from '@nova/app';
import {
  CATEGORIA_NOTIFICACION,
  type Notificacion,
  SEVERIDAD_NOTIFICACION,
  rutaDeNotificacion,
} from '@nova/core/notificaciones';

const sin = { sortable: false };

const ESTADO: Record<string, AppStatusStyle> = {
  NO_LEIDA: { label: 'Sin leer', tone: 'info' },
  LEIDA: { label: 'Leída', tone: 'neutral' },
};

const SEVERIDAD: Record<string, AppStatusStyle> = Object.fromEntries(
  Object.entries(SEVERIDAD_NOTIFICACION).map(([k, v]) => [k, { label: v.label, tone: v.tone }]),
);

export interface AccionesNotificacion {
  abrir(n: Notificacion): void;
  leer(n: Notificacion): void;
  descartar(n: Notificacion): void;
}

export function notificacionColumns(acciones: AccionesNotificacion) {
  const col = appColumns<Notificacion>();
  return [
    statusColumn<Notificacion>('estado', 'Estado', (n) => (n.leida ? 'LEIDA' : 'NO_LEIDA'), ESTADO, { ...sin, priority: 1 }),
    col.accessor((n) => n.titulo ?? CATEGORIA_NOTIFICACION[n.categoria], { id: 'titulo', header: 'Título', enableSorting: false, meta: { priority: 1 } }),
    col.accessor((n) => n.mensaje, { id: 'mensaje', header: 'Mensaje', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((n) => CATEGORIA_NOTIFICACION[n.categoria], { id: 'categoria', header: 'Categoría', enableSorting: false, meta: { priority: 2 } }),
    statusColumn<Notificacion>('severidad', 'Severidad', (n) => n.severidad, SEVERIDAD, { ...sin, priority: 2 }),
    dateColumn<Notificacion>('creada', 'Recibida', (n) => n.creadaEn, { ...sin, priority: 1, withTime: true }),
    actionsColumn<Notificacion>((n): AppMenuItem[] => [
      { label: 'Abrir', icon: 'lucideExternalLink', hidden: !rutaDeNotificacion(n), run: () => acciones.abrir(n) },
      { label: 'Marcar como leída', icon: 'lucideCheck', hidden: n.leida, run: () => acciones.leer(n) },
      { label: 'Descartar', icon: 'lucideTrash2', tone: 'danger', separatorBefore: true, run: () => acciones.descartar(n) },
    ]),
  ];
}
