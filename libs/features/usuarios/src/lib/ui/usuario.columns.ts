import { type AppMenuItem, actionsColumn, appColumns, dateColumn, statusColumn } from '@nova/app';
import { ESTADO_USUARIO, ROL_USUARIO, type Usuario } from '../data-access/usuarios.models';

/** Los ids `nombre`, `correo`, `rol` y `creadoEn` son los `sortBy` del servidor. */
export function usuarioColumns(acciones: (usuario: Usuario) => readonly AppMenuItem[]) {
  const col = appColumns<Usuario>();
  return [
    // La celda la pinta la página: nombre con avatar y correo debajo.
    col.accessor('nombre', { header: 'Usuario', meta: { priority: 1 } }),
    statusColumn<Usuario>('rol', 'Rol', (u) => u.rol, ROL_USUARIO),
    statusColumn<Usuario>('estado', 'Estado', (u) => u.estado, ESTADO_USUARIO, { sortable: false }),
    col.accessor('telefono', { header: 'Teléfono', enableSorting: false, meta: { priority: 3 } }),
    dateColumn<Usuario>('creadoEn', 'Creado', (u) => u.creadoEn, { priority: 3 }),
    actionsColumn<Usuario>(acciones),
  ];
}
