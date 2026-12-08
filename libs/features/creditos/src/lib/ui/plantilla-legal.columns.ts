import { type AppMenuItem, actionsColumn, appColumns, dateColumn, statusColumn } from '@nova/app';
import { type PlantillaLegalResumen, TIPO_PLANTILLA } from '../data-access/creditos.models';

const ACTIVA = { SI: { label: 'Activa', tone: 'success' }, NO: { label: 'Inactiva', tone: 'neutral' } } as const;

/** Sin `acciones` (quien no administra) la tabla solo se consulta. */
export function plantillaLegalColumns(acciones: ((p: PlantillaLegalResumen) => readonly AppMenuItem[]) | null) {
  const col = appColumns<PlantillaLegalResumen>();
  const sin = { sortable: false };
  return [
    col.accessor((p) => p.nombre, { id: 'nombre', header: 'Plantilla', enableSorting: false, meta: { priority: 1 } }),
    col.accessor((p) => TIPO_PLANTILLA[p.tipo] ?? p.tipo, { id: 'tipo', header: 'Tipo', enableSorting: false, meta: { priority: 2 } }),
    col.accessor((p) => p.version, { id: 'version', header: 'Versión', enableSorting: false, meta: { priority: 2 } }),
    statusColumn<PlantillaLegalResumen>('estado', 'Estado', (p) => (p.activa ? 'SI' : 'NO'), ACTIVA, { ...sin, priority: 1 }),
    dateColumn<PlantillaLegalResumen>('actualizada', 'Actualizada', (p) => p.actualizadoEn, { ...sin, priority: 3 }),
    ...(acciones ? [actionsColumn<PlantillaLegalResumen>(acciones)] : []),
  ];
}
