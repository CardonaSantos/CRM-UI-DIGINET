import { type AppMenuItem, actionsColumn, appColumns, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_META, type MetaTicket } from '../data-access/soporte-metas.models';

/** Los ids `tecnico`, `fechaInicio` y `avance` son los `sortBy` que admite el servidor. */
export function metaColumns(acciones: (meta: MetaTicket) => readonly AppMenuItem[]) {
  const col = appColumns<MetaTicket>();
  return [
    col.accessor((m) => m.tecnico.nombre, { id: 'tecnico', header: 'Técnico', meta: { priority: 1 } }),
    col.accessor((m) => m.fechaInicio, { id: 'fechaInicio', header: 'Periodo' }),
    col.accessor((m) => m.porcentaje, { id: 'avance', header: 'Avance' }),
    numberColumn<MetaTicket>('faltantes', 'Faltan', (m) => m.faltantes, { sortable: false }),
    numberColumn<MetaTicket>('proyeccion', 'Proyección', (m) => m.proyeccion, { sortable: false, priority: 3 }),
    statusColumn<MetaTicket>('estado', 'Estado', (m) => m.estado, ESTADO_META, { sortable: false }),
    actionsColumn<MetaTicket>(acciones),
  ];
}
