import { type AppMenuItem, actionsColumn, appColumns, dateColumn, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_SERVICIO, type ServicioAdicional } from '../data-access/servicios.models';

/** Los ids `nombre`, `precio` y `creadoEn` son los `sortBy` que admite el servidor. */
export function servicioColumns(acciones: (servicio: ServicioAdicional) => readonly AppMenuItem[]) {
  const col = appColumns<ServicioAdicional>();
  return [
    col.accessor('nombre', { header: 'Servicio', meta: { priority: 1 } }),
    col.accessor((s) => s.tipo?.nombre ?? '—', { id: 'tipo', header: 'Tipo', enableSorting: false }),
    moneyColumn<ServicioAdicional>('precio', 'Precio', (s) => s.precio),
    numberColumn<ServicioAdicional>('clientes', 'Clientes', (s) => s.clientes, { sortable: false }),
    statusColumn<ServicioAdicional>('estado', 'Estado', (s) => s.estado, ESTADO_SERVICIO, { sortable: false }),
    dateColumn<ServicioAdicional>('creadoEn', 'Creado', (s) => s.creadoEn, { priority: 3 }),
    actionsColumn<ServicioAdicional>(acciones),
  ];
}
