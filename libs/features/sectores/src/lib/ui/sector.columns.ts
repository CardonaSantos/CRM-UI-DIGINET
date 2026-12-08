import { type AppMenuItem, actionsColumn, appColumns, dateColumn, numberColumn } from '@nova/app';
import type { Sector } from '../data-access/sectores.models';

/** Los ids `nombre` y `creadoEn` son los `sortBy` que admite el servidor. */
export function sectorColumns(acciones: (sector: Sector) => readonly AppMenuItem[]) {
  const col = appColumns<Sector>();
  return [
    col.accessor('nombre', { header: 'Sector', meta: { priority: 1 } }),
    col.accessor((s) => s.municipio.nombre, { id: 'municipio', header: 'Municipio', enableSorting: false }),
    col.accessor((s) => s.departamento.nombre, { id: 'departamento', header: 'Departamento', enableSorting: false }),
    numberColumn<Sector>('clientes', 'Clientes', (s) => s.clientes, {
      sortable: false,
      link: (s) => (s.clientes ? { path: '/clientes', queryParams: { sectorId: s.id } } : null),
    }),
    dateColumn<Sector>('creadoEn', 'Creado', (s) => s.creadoEn, { priority: 3 }),
    actionsColumn<Sector>(acciones),
  ];
}
