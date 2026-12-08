import { appColumns, dateColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_TICKET, PRIORIDAD_TICKET, type TicketCliente } from '../data-access/clientes.models';

/** Columnas de la tabla de tickets del cliente; al pulsar una fila se abre su detalle. */
export function ticketColumns() {
  const col = appColumns<TicketCliente>();
  return [
    col.accessor((t) => `#${t.id}`, { id: 'id', header: 'ID', meta: { priority: 1 } }),
    col.accessor((t) => t.titulo ?? 'Sin título', { id: 'titulo', header: 'Título', meta: { priority: 1 } }),
    statusColumn<TicketCliente>('estado', 'Estado', (t) => t.estado, ESTADO_TICKET, { sortable: false, priority: 1 }),
    statusColumn<TicketCliente>('prioridad', 'Prioridad', (t) => t.prioridad, PRIORIDAD_TICKET, { sortable: false, priority: 2 }),
    dateColumn<TicketCliente>('apertura', 'Apertura', (t) => t.fechaApertura, { priority: 2, withTime: true }),
    dateColumn<TicketCliente>('cierre', 'Cierre', (t) => t.fechaCierre, { priority: 3, withTime: true }),
    col.accessor((t) => t.tecnico?.nombre ?? null, { id: 'tecnico', header: 'Técnico', meta: { priority: 2 } }),
    numberColumn<TicketCliente>('comentarios', 'Comentarios', (t) => t.seguimientos.length, { sortable: false, hidden: true, priority: 3 }),
  ];
}
