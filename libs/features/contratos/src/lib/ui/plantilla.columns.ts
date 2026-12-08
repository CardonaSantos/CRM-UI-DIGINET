import {
  type AppMenuItem,
  actionsColumn,
  appColumns,
  dateColumn,
} from '@nova/app';
import type { PlantillaResumen } from '../data-access/contratos.models';

/** Los `id` de las columnas son los `sortBy` del servidor. */
export function plantillaColumns(
  acciones: ((p: PlantillaResumen) => readonly AppMenuItem[]) | null,
) {
  const col = appColumns<PlantillaResumen>();
  return [
    col.accessor('nombre', { header: 'Plantilla', meta: { priority: 1 } }),
    dateColumn<PlantillaResumen>(
      'actualizadoEn',
      'Actualizada',
      (p) => p.actualizadaEn,
    ),
    dateColumn<PlantillaResumen>('creadoEn', 'Creada', (p) => p.creadoEn, {
      priority: 3,
    }),
    ...(acciones ? [actionsColumn<PlantillaResumen>(acciones)] : []),
  ];
}
