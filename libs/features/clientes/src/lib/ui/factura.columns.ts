import { appColumns, dateColumn, moneyColumn, statusColumn } from '@nova/app';
import { ESTADO_FACTURA, METODO_PAGO, periodoFecha } from '@nova/core/facturacion';
import type { FacturaCliente } from '../data-access/clientes.models';

/** Una factura con lo que se calcula a partir de sus pagos. */
export interface FilaFactura {
  id: number;
  factura: FacturaCliente;
  /** `YYYY-MM` para ordenar y mostrar como «11/2026». */
  periodo: string;
  pagado: number;
  /** Lo que aún se debe de esa factura; `null` si está anulada. */
  saldo: number | null;
  metodos: string;
  cobradores: string;
}

const redondear = (n: number): number => Math.round(n * 100) / 100;

export function filaFactura(factura: FacturaCliente): FilaFactura {
  const pagado = redondear(factura.pagos.reduce((suma, p) => suma + p.montoPagado, 0));
  const fecha = periodoFecha(factura.periodo);
  const unicos = (valores: (string | undefined)[]) => [...new Set(valores.filter(Boolean))].join(', ');
  return {
    id: factura.id,
    factura,
    periodo: fecha ? `${String(fecha.getMonth() + 1).padStart(2, '0')}/${fecha.getFullYear()}` : (factura.periodo ?? ''),
    pagado,
    saldo: factura.estado === 'ANULADA' ? null : Math.max(0, redondear(factura.monto - pagado)),
    metodos: unicos(factura.pagos.map((p) => METODO_PAGO[p.metodoPago] ?? p.metodoPago)),
    cobradores: unicos(factura.pagos.map((p) => p.cobrador?.nombreCobrador)),
  };
}

/** Columnas de la tabla de facturas del cliente: lo importante a la vista y el resto en «Columnas». */
export function facturaColumns() {
  const col = appColumns<FilaFactura>();
  const sin = { sortable: false };
  return [
    dateColumn<FilaFactura>('emision', 'Emisión', (f) => f.factura.fechaEmision, { priority: 2 }),
    col.accessor((f) => f.periodo, { id: 'periodo', header: 'Periodo', meta: { priority: 1 } }),
    statusColumn<FilaFactura>('estado', 'Estado', (f) => f.factura.estado, ESTADO_FACTURA, { ...sin, priority: 1 }),
    dateColumn<FilaFactura>('vence', 'Vence', (f) => f.factura.fechaVencimiento, { priority: 3 }),
    dateColumn<FilaFactura>('pagada', 'Pagada el', (f) => f.factura.fechaPagada, { priority: 3, hidden: true }),
    moneyColumn<FilaFactura>('cobro', 'Cobro', (f) => f.factura.monto, { priority: 1 }),
    moneyColumn<FilaFactura>('pagado', 'Pagado', (f) => f.pagado, { priority: 2 }),
    moneyColumn<FilaFactura>('saldo', 'Saldo', (f) => f.saldo, { priority: 1 }),
    col.accessor((f) => f.metodos || null, { id: 'metodo', header: 'Tipo de pago', enableSorting: false, meta: { priority: 3 } }),
    col.accessor((f) => f.cobradores || null, { id: 'cobrador', header: 'Cobrador', enableSorting: false, meta: { priority: 3, hiddenByDefault: true } }),
    col.accessor((f) => String(f.id), { id: 'id', header: 'ID', enableSorting: false, meta: { priority: 3, hiddenByDefault: true } }),
  ];
}
