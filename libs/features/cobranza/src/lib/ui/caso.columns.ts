import { appColumns, dateColumn, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import { AVISO_MORA, type CasoMora, ESTADO_CASO } from '../data-access/cobranza.models';

/** Los ids `montoVencido`, `cortarDesde` y `creadoEn` son el `sortBy` del servidor. */
export function casoColumns() {
  const col = appColumns<CasoMora>();
  const sin = { sortable: false };
  return [
    col.accessor((c) => c.cliente.nombre, { id: 'cliente', header: 'Cliente', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<CasoMora>('estado', 'Estado', (c) => c.estado, ESTADO_CASO, { ...sin, priority: 1 }),
    moneyColumn<CasoMora>('montoVencido', 'Monto vencido', (c) => c.montoVencido, { priority: 1 }),
    numberColumn<CasoMora>('facturas', 'Facturas', (c) => c.facturasVencidas, { ...sin, priority: 2 }),
    statusColumn<CasoMora>('aviso', 'Aviso', (c) => c.estadoAviso, AVISO_MORA, { ...sin, priority: 2 }),
    dateColumn<CasoMora>('cortarDesde', 'Cortar desde', (c) => c.cortarDesde, { priority: 2 }),
    col.accessor((c) => c.zona.nombre, { id: 'zona', header: 'Zona', enableSorting: false, meta: { priority: 3 } }),
    dateColumn<CasoMora>('creadoEn', 'Abierto', (c) => c.creadoEn, { priority: 3 }),
  ];
}
