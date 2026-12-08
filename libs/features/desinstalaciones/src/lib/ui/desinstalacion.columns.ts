import { appColumns, dateColumn, statusColumn } from '@nova/app';
import { nombreCliente } from '@nova/core/operaciones';
import { type DesinstalacionFila, ESTADO_AUTORIZACION, ESTADO_DESINSTALACION, MOTIVO_DESINSTALACION, TIPO_DESINSTALACION } from '../data-access/desinstalaciones.models';

export function desinstalacionColumns() {
  const col = appColumns<DesinstalacionFila>();
  return [
    col.accessor((d) => nombreCliente(d.cliente), { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    statusColumn<DesinstalacionFila>('estado', 'Estado', (d) => d.estado, ESTADO_DESINSTALACION, { priority: 1 }),
    dateColumn<DesinstalacionFila>('programada', 'Programada', (d) => d.fechaProgramada, { priority: 1, withTime: true }),
    col.accessor((d) => (d.motivo ? MOTIVO_DESINSTALACION[d.motivo] : '—'), { id: 'motivo', header: 'Motivo', meta: { priority: 2 } }),
    statusColumn<DesinstalacionFila>('autorizacion', 'Autorización', (d) => d.ultimaAutorizacion?.estado, ESTADO_AUTORIZACION, { priority: 2 }),
    col.accessor((d) => d.tecnicoResponsable?.nombre ?? '—', { id: 'tecnico', header: 'Responsable', meta: { priority: 3 } }),
    col.accessor((d) => TIPO_DESINSTALACION[d.tipo], { id: 'tipo', header: 'Tipo', meta: { priority: 3 } }),
    dateColumn<DesinstalacionFila>('creada', 'Registrada', (d) => d.creadoEn, { priority: 3 }),
  ];
}
