import { appColumns, dateColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_TICKET, PRIORIDAD_TICKET, type Ticket } from '@nova/core/tickets';

const nombres = (lista: readonly { nombre: string }[]) => lista.map((x) => x.nombre).join(', ') || null;

/** El principal y cuántos le apoyan: «Ana López +2». */
export const equipo = (t: Ticket): string | null => {
  const [primero, ...resto] = [t.tecnico, ...t.apoyos].filter((p) => !!p);
  return primero ? `${primero.nombre}${resto.length ? ` +${resto.length}` : ''}` : null;
};

/**
 * Columnas de la lista. En la vista del técnico (pensada para el teléfono) salen la dirección
 * y el teléfono del cliente, y se esconde quién está asignado. Solo se ordena por lo que el
 * servidor admite en `sortBy`: el `id` de esas columnas es su nombre.
 */
export function ticketColumns(tecnico: boolean) {
  const col = appColumns<Ticket>();
  const texto = (id: string, header: string, valor: (t: Ticket) => string | null, o: { hidden?: boolean; priority?: 1 | 2 | 3 } = {}) =>
    col.accessor(valor, { id, header, enableSorting: false, meta: { priority: o.priority ?? 2, hiddenByDefault: o.hidden } });
  const sin = { sortable: false };

  return [
    texto('titulo', 'Ticket', (t) => t.titulo ?? 'Sin título', { priority: 1 }),
    texto('cliente', 'Cliente', (t) => t.cliente?.nombre ?? null),
    statusColumn<Ticket>('estado', 'Estado', (t) => t.estado, ESTADO_TICKET, sin),
    statusColumn<Ticket>('prioridad', 'Prioridad', (t) => t.prioridad, PRIORIDAD_TICKET),
    texto('direccion', 'Dirección', (t) => t.cliente?.direccion ?? null, { hidden: !tecnico, priority: tecnico ? 2 : 3 }),
    texto('telefono', 'Teléfono', (t) => t.cliente?.telefono ?? null, { hidden: !tecnico, priority: tecnico ? 2 : 3 }),
    texto('sector', 'Sector', (t) => t.cliente?.sector?.nombre ?? null, { hidden: true, priority: 3 }),
    texto('tecnico', 'Técnico', equipo, { hidden: tecnico, priority: tecnico ? 3 : 2 }),
    texto('etiquetas', 'Etiquetas', (t) => nombres(t.etiquetas), { hidden: true, priority: 3 }),
    dateColumn<Ticket>('apertura', 'Abierto', (t) => t.abiertoEn),
    dateColumn<Ticket>('actividad', 'Última actividad', (t) => t.ultimaActividadEn, { withTime: true, hidden: tecnico, priority: 3 }),
    dateColumn<Ticket>('resolucion', 'Cerrado', (t) => t.cerradoEn, { hidden: true, priority: 3 }),
    numberColumn<Ticket>('comentarios', 'Comentarios', (t) => t.totalComentarios, { ...sin, hidden: true, priority: 3 }),
    texto('creadoPor', 'Creado por', (t) => t.creadoPor?.nombre ?? 'Bot', { hidden: true, priority: 3 }),
  ];
}
