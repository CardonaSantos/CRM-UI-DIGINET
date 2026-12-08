import { appColumns, dateColumn, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import { MODO_LOTE } from '../data-access/cobranza.models';
import { ESTADO_LOTE, type LoteCorte } from '../data-access/lotes.models';
import { cuentas } from './lote-datos';

/** Los ids `fechaOperativa` y `creadoEn` son el `sortBy` del servidor. */
export function loteColumns() {
  const col = appColumns<LoteCorte>();
  const sin = { sortable: false };
  return [
    dateColumn<LoteCorte>('fechaOperativa', 'Jornada', (l) => l.fechaOperativa, { priority: 1 }),
    col.accessor((l) => l.zona.nombre, { id: 'zona', header: 'Zona', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<LoteCorte>('estado', 'Estado', (l) => l.estado, ESTADO_LOTE, { ...sin, priority: 1 }),
    statusColumn<LoteCorte>('modo', 'Tipo', (l) => l.modo, MODO_LOTE, { ...sin, priority: 2 }),
    numberColumn<LoteCorte>('clientes', 'Clientes', (l) => l.renglones.total, { ...sin, priority: 2 }),
    numberColumn<LoteCorte>('cortados', 'Cortados', (l) => cuentas(l.renglones).cortados, { ...sin, priority: 2 }),
    numberColumn<LoteCorte>('problemas', 'Con problema', (l) => cuentas(l.renglones).problemas, { ...sin, priority: 2 }),
    moneyColumn<LoteCorte>('montoVencido', 'Monto vencido', (l) => l.renglones.montoVencido, { ...sin, priority: 2 }),
    dateColumn<LoteCorte>('creadoEn', 'Armado', (l) => l.creadoEn, { priority: 3, withTime: true, hidden: true }),
  ];
}
