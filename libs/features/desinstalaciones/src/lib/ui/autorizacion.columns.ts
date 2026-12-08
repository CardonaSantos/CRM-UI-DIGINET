import { actionsColumn, appColumns, dateColumn, statusColumn } from '@nova/app';
import { nombreCliente } from '@nova/core/operaciones';
import type { SolicitudBaja } from '../data-access/autorizaciones.models';
import { ESTADO_AUTORIZACION, MOTIVO_DESINSTALACION } from '../data-access/desinstalaciones.models';
import { porResponder } from './autorizacion-datos';

export interface AccionesBandeja {
  aprobar: (s: SolicitudBaja) => void;
  rechazar: (s: SolicitudBaja) => void;
  abrir: (s: SolicitudBaja) => void;
}

export function autorizacionColumns({ aprobar, rechazar, abrir }: AccionesBandeja) {
  const col = appColumns<SolicitudBaja>();
  return [
    col.accessor((s) => nombreCliente(s.desinstalacion.cliente), { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    statusColumn<SolicitudBaja>('estado', 'Autorización', (s) => s.autorizacion.estado, ESTADO_AUTORIZACION, { priority: 1 }),
    col.accessor((s) => (s.desinstalacion.motivo ? MOTIVO_DESINSTALACION[s.desinstalacion.motivo] : '—'), { id: 'motivo', header: 'Motivo', meta: { priority: 1 } }),
    col.accessor((s) => s.desinstalacion.servicioInternet?.nombre ?? '—', { id: 'plan', header: 'Plan', meta: { priority: 3 } }),
    dateColumn<SolicitudBaja>('programada', 'Programada', (s) => s.desinstalacion.fechaProgramada, { priority: 2, withTime: true }),
    col.accessor((s) => s.solicitadoPor?.nombre ?? '—', { id: 'solicitante', header: 'Pedida por', meta: { priority: 2 } }),
    dateColumn<SolicitudBaja>('pedida', 'Pedida el', (s) => s.autorizacion.fechaSolicitud, { priority: 3, withTime: true }),
    actionsColumn<SolicitudBaja>((s) => [
      { label: 'Aprobar', icon: 'lucideCheck', hidden: !porResponder(s), run: () => aprobar(s) },
      { label: 'Rechazar', icon: 'lucideCircleX', tone: 'danger', hidden: !porResponder(s), run: () => rechazar(s) },
      { label: 'Ver desinstalación', icon: 'lucideEye', run: () => abrir(s) },
    ]),
  ];
}
