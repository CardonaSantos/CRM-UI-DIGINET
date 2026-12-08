import { type AppMenuItem, actionsColumn, appColumns, dateColumn, numberColumn, statusColumn } from '@nova/app';
import { ESTADO_HOMOLOGACION, type Homologacion } from '../data-access/homologaciones.models';
import { planTexto } from './homologacion-datos';

export function homologacionColumns(acciones: (h: Homologacion) => readonly AppMenuItem[]) {
  const col = appColumns<Homologacion>();
  return [
    col.accessor('codigoPerfil', { header: 'Profile', meta: { priority: 1 } }),
    col.accessor((h) => planTexto(h.servicioInternet), { id: 'plan', header: 'Plan', meta: { priority: 2 } }),
    col.accessor((h) => h.mikrotikRouter.nombre, { id: 'router', header: 'Router', meta: { priority: 2 } }),
    statusColumn<Homologacion>('estado', 'Estado', (h) => (h.activo ? 'ACTIVA' : 'INACTIVA'), ESTADO_HOMOLOGACION, { priority: 1 }),
    numberColumn<Homologacion>('cuentas', 'Cuentas', (h) => h.conteos.cuentas, { priority: 2 }),
    dateColumn<Homologacion>('actualizadoEn', 'Actualizada', (h) => h.actualizadoEn, { priority: 3 }),
    actionsColumn<Homologacion>(acciones),
  ];
}
