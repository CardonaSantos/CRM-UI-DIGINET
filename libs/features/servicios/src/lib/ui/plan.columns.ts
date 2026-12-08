import { type AppMenuItem, actionsColumn, appColumns, dateColumn, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_SERVICIO, type PlanInternet } from '../data-access/servicios.models';

/** Los ids `nombre`, `precio` y `creadoEn` son los `sortBy` que admite el servidor. */
export function planColumns(acciones: (plan: PlanInternet) => readonly AppMenuItem[]) {
  const col = appColumns<PlanInternet>();
  return [
    col.accessor('nombre', { header: 'Plan', meta: { priority: 1 } }),
    col.accessor((p) => p.velocidad ?? '—', { id: 'velocidad', header: 'Velocidad', enableSorting: false }),
    moneyColumn<PlanInternet>('precio', 'Precio', (p) => p.precio),
    // Sin enlace: la lista de clientes no filtra por plan.
    numberColumn<PlanInternet>('clientes', 'Clientes', (p) => p.clientes, { sortable: false }),
    statusColumn<PlanInternet>('estado', 'Estado', (p) => p.estado, ESTADO_SERVICIO, { sortable: false }),
    dateColumn<PlanInternet>('creadoEn', 'Creado', (p) => p.creadoEn, { priority: 3 }),
    actionsColumn<PlanInternet>(acciones),
  ];
}
