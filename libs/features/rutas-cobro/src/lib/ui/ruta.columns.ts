import { type AppMenuItem, actionsColumn, appColumns, moneyColumn, statusColumn } from '@nova/app';
import { ESTADO_RUTA, type Ruta } from '../data-access/rutas-cobro.models';

/** El id `nombre` es el `sortBy` del servidor; las cifras calculadas no se ordenan. */
export function rutaColumns(acciones: (ruta: Ruta) => readonly AppMenuItem[]) {
  const col = appColumns<Ruta>();
  const sin = { sortable: false };
  return [
    col.accessor((r) => r.nombre, { id: 'nombre', header: 'Ruta', meta: { priority: 1 } }),
    statusColumn<Ruta>('estado', 'Estado', (r) => r.estado, ESTADO_RUTA, { ...sin, priority: 1 }),
    col.accessor((r) => r.cobrador?.nombre ?? null, { id: 'cobrador', header: 'Cobrador', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((r) => r.totales.clientesCobrados, { id: 'avance', header: 'Clientes cobrados', enableSorting: false, meta: { priority: 2 } }),
    moneyColumn<Ruta>('porCobrar', 'Por cobrar', (r) => r.totales.porCobrar, { ...sin, priority: 2 }),
    moneyColumn<Ruta>('cobrado', 'Cobrado', (r) => r.totales.cobrado, { ...sin, priority: 2 }),
    actionsColumn<Ruta>(acciones),
  ];
}
