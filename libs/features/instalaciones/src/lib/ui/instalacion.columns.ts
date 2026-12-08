import { appColumns, dateColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_INSTALACION, type InstalacionFila, TIPO_INSTALACION } from '../data-access/instalaciones.models';
import { nombreCliente } from '@nova/core/operaciones';

export function instalacionColumns() {
  const col = appColumns<InstalacionFila>();
  return [
    col.accessor((i) => nombreCliente(i.cliente), { id: 'cliente', header: 'Cliente', meta: { priority: 1 } }),
    statusColumn<InstalacionFila>('estado', 'Estado', (i) => i.estado, ESTADO_INSTALACION, { priority: 1 }),
    dateColumn<InstalacionFila>('programada', 'Programada', (i) => i.fechaProgramada, { priority: 1, withTime: true }),
    col.accessor((i) => i.tecnicoResponsable?.nombre ?? '—', { id: 'tecnico', header: 'Responsable', meta: { priority: 2 } }),
    col.accessor((i) => TIPO_INSTALACION[i.tipo], { id: 'tipo', header: 'Tipo', meta: { priority: 2 } }),
    col.accessor((i) => i.servicioInternet?.nombre ?? '—', { id: 'plan', header: 'Plan', meta: { priority: 3 } }),
    numberColumn<InstalacionFila>('evidencias', 'Evidencias', (i) => i.conteos.evidencias, { priority: 3 }),
    dateColumn<InstalacionFila>('creada', 'Registrada', (i) => i.creadoEn, { priority: 3 }),
  ];
}
