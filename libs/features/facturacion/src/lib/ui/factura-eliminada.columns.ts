import { appColumns, dateColumn, formatMonthYear, moneyColumn } from '@nova/app';
import { periodoFecha } from '@nova/core/facturacion';
import type { FacturaEliminada } from '../data-access/facturacion.models';

/** Bitácora: nada se ordena (el servidor la entrega de la más reciente a la más antigua). */
export function facturaEliminadaColumns() {
  const col = appColumns<FacturaEliminada>();
  const sin = { sortable: false };
  const texto = (id: string, header: string, valor: (f: FacturaEliminada) => string | null, priority: 1 | 2 | 3) =>
    col.accessor(valor, { id, header, enableSorting: false, meta: { priority } });
  return [
    texto('cliente', 'Cliente', (f) => f.cliente?.nombre ?? `Cliente ${f.clienteId} (ya no existe)`, 1),
    texto('periodo', 'Periodo', (f) => {
      const fecha = periodoFecha(f.periodo);
      return fecha ? formatMonthYear(fecha) : f.periodo || null;
    }, 2),
    moneyColumn<FacturaEliminada>('monto', 'Monto', (f) => f.montoPago, { ...sin, priority: 2 }),
    dateColumn<FacturaEliminada>('eliminada', 'Eliminada', (f) => f.fechaEliminacion, { ...sin, priority: 2, withTime: true }),
    texto('usuario', 'Eliminada por', (f) => f.usuario?.nombre ?? null, 2),
    texto('motivo', 'Motivo', (f) => f.motivo, 2),
    dateColumn<FacturaEliminada>('vencia', 'Vencía', (f) => f.fechaPagoEsperada, { ...sin, priority: 3 }),
    texto('factura', 'N.º de factura', (f) => (f.facturaId === null ? null : String(f.facturaId)), 3),
  ];
}
