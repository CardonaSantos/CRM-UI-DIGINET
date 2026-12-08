import { type AppMenuItem, actionsColumn, appColumns, dateColumn, numberColumn } from '@nova/app';
import type { EtiquetaTicket } from '../data-access/categorias.models';

/** Los ids `nombre` y `creadoEn` son los `sortBy` que admite el servidor. */
export function etiquetaColumns(acciones: (etiqueta: EtiquetaTicket) => readonly AppMenuItem[]) {
  const col = appColumns<EtiquetaTicket>();
  return [
    col.accessor('nombre', { header: 'Etiqueta', meta: { priority: 1 } }),
    numberColumn<EtiquetaTicket>('tickets', 'Tickets', (e) => e.tickets, {
      sortable: false,
      // `TODOS`: la lista de tickets muestra solo los activos si no se le pide.
      link: (e) => (e.tickets ? { path: '/tickets', queryParams: { etiquetaIds: e.id, bandeja: 'TODOS' } } : null),
    }),
    dateColumn<EtiquetaTicket>('creadoEn', 'Creada', (e) => e.creadoEn, { priority: 3 }),
    actionsColumn<EtiquetaTicket>(acciones),
  ];
}
