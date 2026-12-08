import { type AppMenuItem, actionsColumn, appColumns, dateColumn, numberColumn } from '@nova/app';
import type { SolucionTicket } from '../data-access/categorias.models';

/** Los ids `nombre` y `creadoEn` son los `sortBy` que admite el servidor. */
export function solucionColumns(acciones: (solucion: SolucionTicket) => readonly AppMenuItem[]) {
  const col = appColumns<SolucionTicket>();
  return [
    col.accessor('nombre', { header: 'Solución', meta: { priority: 1 } }),
    // Sin enlace: la lista de tickets no filtra por solución.
    numberColumn<SolucionTicket>('tickets', 'Tickets', (s) => s.tickets, { sortable: false }),
    dateColumn<SolucionTicket>('creadoEn', 'Creada', (s) => s.creadoEn, { priority: 3 }),
    actionsColumn<SolucionTicket>(acciones),
  ];
}
