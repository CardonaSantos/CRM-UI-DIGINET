import { type AppMenuItem, actionsColumn, appColumns, dateColumn, moneyColumn } from '@nova/app';
import { METODO_PAGO } from '@nova/core/facturacion';
import type { Pago } from '../data-access/facturacion.models';

/** Sin `acciones` (cobrador) la tabla solo se consulta. */
export function pagoColumns(acciones?: (pago: Pago) => readonly AppMenuItem[]) {
  const col = appColumns<Pago>();
  const sin = { sortable: false };
  const columnas = [
    dateColumn<Pago>('fecha', 'Fecha', (p) => p.fechaPago, { ...sin, priority: 1, withTime: true }),
    moneyColumn<Pago>('monto', 'Monto', (p) => p.montoPagado, { ...sin, priority: 2 }),
    col.accessor((p) => METODO_PAGO[p.metodoPago] ?? p.metodoPago, { id: 'metodo', header: 'Método', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((p) => p.numeroBoleta, { id: 'boleta', header: 'N.º de boleta', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((p) => p.cobrador?.nombre ?? null, { id: 'cobrador', header: 'Cobró', enableSorting: false, meta: { priority: 2 } }),
  ];
  return acciones ? [...columnas, actionsColumn<Pago>(acciones)] : columnas;
}
