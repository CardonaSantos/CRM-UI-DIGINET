import { type AppStatusStyle, appColumns, dateColumn, statusColumn } from '@nova/app';
import type { Ejecucion } from '../data-access/tareas.models';
import { ABANDONADA, ESTADO_EJECUCION, ORIGEN_EJECUCION, estadoDe, nombreTarea } from './tarea-datos';

const sin = { sortable: false };
const ESTADOS: Record<string, AppStatusStyle> = { ...ESTADO_EJECUCION, ABANDONADA };

export function ejecucionColumns(zona: (id: number) => string) {
  const col = appColumns<Ejecucion>();
  return [
    col.accessor((e) => nombreTarea(e.tarea), { id: 'tarea', header: 'Tarea', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<Ejecucion>('estado', 'Estado', estadoDe, ESTADOS, { ...sin, priority: 1 }),
    col.accessor((e) => ORIGEN_EJECUCION[e.origen], { id: 'origen', header: 'Origen', enableSorting: false, meta: { priority: 3 } }),
    col.accessor((e) => (e.facturacionZonaId ? zona(e.facturacionZonaId) : '—'), { id: 'zona', header: 'Zona', enableSorting: false, meta: { priority: 3 } }),
    col.accessor((e) => e.procesados, { id: 'procesados', header: 'Procesados', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((e) => e.errores, { id: 'errores', header: 'Errores', enableSorting: false, meta: { priority: 2 } }),
    dateColumn<Ejecucion>('iniciada', 'Inició', (e) => e.iniciadaEn, { ...sin, priority: 1, withTime: true }),
  ];
}
