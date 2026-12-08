import { appColumns, dateColumn, statusColumn } from '@nova/app';
import { ACCION_AUDITORIA, type RegistroAuditoria } from '../data-access/auditoria.models';
import { clienteDe, quienDe } from './auditoria-datos';

export function auditoriaColumns() {
  const col = appColumns<RegistroAuditoria>();
  return [
    statusColumn<RegistroAuditoria>('accion', 'Qué pasó', (r) => r.accion, ACCION_AUDITORIA, { priority: 1, sortable: false }),
    col.accessor((r) => clienteDe(r) ?? '—', { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    dateColumn<RegistroAuditoria>('creadoEn', 'Cuándo', (r) => r.creadoEn, { priority: 2, withTime: true }),
    col.accessor((r) => r.usuarioPppoeSnapshot ?? '—', { id: 'usuario', header: 'Usuario PPPoE', meta: { priority: 2 } }),
    col.accessor(quienDe, { id: 'quien', header: 'Quién', meta: { priority: 2 } }),
    col.accessor('descripcion', { header: 'Detalle', meta: { priority: 3 } }),
  ];
}
