import { appColumns, dateColumn, statusColumn } from '@nova/app';
import { ESTADO_RENGLON, MODO_LOTE, type RenglonDeCaso } from '../data-access/cobranza.models';

export function renglonDeCasoColumns() {
  const col = appColumns<RenglonDeCaso>();
  return [
    dateColumn<RenglonDeCaso>('fechaLote', 'Jornada', (r) => r.fechaLote, { priority: 1 }),
    statusColumn<RenglonDeCaso>('estado', 'Resultado', (r) => r.estado, ESTADO_RENGLON, { priority: 1 }),
    statusColumn<RenglonDeCaso>('modo', 'Tipo de lote', (r) => r.modoLote, MODO_LOTE, { priority: 2 }),
    col.accessor((r) => r.errorCodigo, { id: 'error', header: 'Código del fallo', meta: { priority: 3 } }),
  ];
}
