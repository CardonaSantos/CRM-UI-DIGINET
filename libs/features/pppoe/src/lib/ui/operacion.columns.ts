import { appColumns, dateColumn, statusColumn } from '@nova/app';
import { ESTADO_OPERACION } from '@nova/core/operaciones';
import type { OperacionFila } from '../data-access/operaciones.models';
import { clienteDeOperacion, quienPidio, tituloOperacion } from './operacion-datos';

export function operacionColumns() {
  const col = appColumns<OperacionFila>();
  return [
    col.accessor(clienteDeOperacion, { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    statusColumn<OperacionFila>('estado', 'Estado', (o) => o.estado, ESTADO_OPERACION, { priority: 1, sortable: false }),
    col.accessor(tituloOperacion, { id: 'tipo', header: 'Operación', meta: { priority: 2 } }),
    dateColumn<OperacionFila>('creadoEn', 'Cuándo', (o) => o.creadoEn, { priority: 2, withTime: true }),
    col.accessor('usuarioPppoeSnapshot', { header: 'Usuario PPPoE', meta: { priority: 2 } }),
    col.accessor(quienPidio, { id: 'quien', header: 'Quién', meta: { priority: 3 } }),
    col.accessor((o) => o.errorMensaje ?? '—', { id: 'error', header: 'Error', meta: { priority: 3 } }),
  ];
}
