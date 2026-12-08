import { appColumns, dateColumn, moneyColumn, statusColumn } from '@nova/app';
import { ESTADO_FACTURA } from '@nova/core/facturacion';
import type { Factura } from '../data-access/facturacion.models';

/** El servidor solo ordena por emisión: las demás columnas no ofrecen orden. */
export function facturaColumns() {
  const col = appColumns<Factura>();
  const sin = { sortable: false };
  return [
    col.accessor((f) => f.cliente.nombre, { id: 'cliente', header: 'Cliente', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<Factura>('estado', 'Estado', (f) => f.estadoFacturaInternet, ESTADO_FACTURA, { ...sin, priority: 1 }),
    moneyColumn<Factura>('monto', 'Monto', (f) => f.montoPago, { ...sin, priority: 2 }),
    moneyColumn<Factura>('saldo', 'Saldo', (f) => f.saldoPendiente, { ...sin, priority: 2 }),
    dateColumn<Factura>('creadoEn', 'Emitida', (f) => f.creadoEn, { priority: 2 }),
    dateColumn<Factura>('vence', 'Vence', (f) => f.fechaPagoEsperada, { ...sin, priority: 2 }),
    col.accessor((f) => f.sector?.nombre ?? null, { id: 'sector', header: 'Sector', enableSorting: false, meta: { priority: 3 } }),
    col.accessor((f) => f.cobradores.join(', ') || null, { id: 'cobrador', header: 'Cobrador', enableSorting: false, meta: { priority: 3 } }),
    col.accessor((f) => String(f.id), { id: 'id', header: 'N.º', enableSorting: false, meta: { priority: 3, hiddenByDefault: true } }),
  ];
}
