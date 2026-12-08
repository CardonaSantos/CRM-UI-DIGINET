import { type AppMenuItem, actionsColumn, appColumns, moneyColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_RENGLON } from '../data-access/cobranza.models';
import type { RenglonCorte } from '../data-access/lotes.models';

export function renglonColumns(acciones: (r: RenglonCorte) => readonly AppMenuItem[]) {
  const col = appColumns<RenglonCorte>();
  return [
    col.accessor((r) => r.cliente.nombre, { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    statusColumn<RenglonCorte>('estado', 'Resultado', (r) => r.estado, ESTADO_RENGLON, { priority: 1 }),
    moneyColumn<RenglonCorte>('monto', 'Monto vencido', (r) => r.montoVencido, { priority: 2 }),
    numberColumn<RenglonCorte>('facturas', 'Facturas', (r) => r.facturasVencidas, { priority: 3 }),
    col.accessor((r) => r.router?.nombre ?? null, { id: 'router', header: 'Router', meta: { priority: 3 } }),
    col.accessor((r) => nota(r), { id: 'nota', header: 'Observación', enableSorting: false, meta: { priority: 2 } }),
    actionsColumn<RenglonCorte>(acciones),
  ];
}

/** Por qué no se cortó, quién lo sacó o si no le llegó el aviso. */
export function nota(r: RenglonCorte): string | null {
  const partes = [
    r.motivoExclusion && `${r.excluidoPor?.nombre ?? 'El sistema'}: ${r.motivoExclusion}`,
    r.errorMensaje,
    r.errorMensaje && r.intentos ? `${r.intentos} ${r.intentos === 1 ? 'intento' : 'intentos'}` : null,
    r.sinAviso ? 'El aviso no le llegó' : null,
  ];
  return partes.filter(Boolean).join(' · ') || null;
}
