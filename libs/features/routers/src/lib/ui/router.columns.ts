import {
  type AppMenuItem,
  actionsColumn,
  appColumns,
  statusColumn,
} from '@nova/app';
import type { RouterMikrotik } from '../data-access/routers.models';
import { ESTADO_ROUTER, nombreVisible } from './router-datos';

export function routerColumns(
  acciones: (router: RouterMikrotik) => readonly AppMenuItem[],
) {
  const col = appColumns<RouterMikrotik>();
  return [
    col.accessor((r) => nombreVisible(r), {
      id: 'nombre',
      header: 'Router',
      meta: { priority: 1 },
    }),
    col.accessor((r) => `${r.host}:${r.sshPort}`, {
      id: 'conexion',
      header: 'Conexión',
    }),
    col.accessor('usuario', { header: 'Usuario' }),
    col.accessor((r) => r.descripcion ?? '—', {
      id: 'descripcion',
      header: 'Descripción',
      meta: { priority: 3 },
    }),
    statusColumn<RouterMikrotik>(
      'estado',
      'Estado',
      (r) => (r.activo ? 'activo' : 'retirado'),
      ESTADO_ROUTER,
    ),
    actionsColumn<RouterMikrotik>(acciones),
  ];
}
