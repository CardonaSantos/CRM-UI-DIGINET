import type { AppOption } from '@nova/app';
import { ESTADOS_SERVICIO, ESTADO_SERVICIO, type EstadoServicio } from '../data-access/servicios.models';

/** Para el campo "Estado" de la edición. */
export const OPCIONES_ESTADO: AppOption<EstadoServicio>[] = ESTADOS_SERVICIO.map((value) => ({
  value,
  label: ESTADO_SERVICIO[value].label ?? value,
}));

/** Para el filtro de las listas: `null` es "sin filtrar". */
export const OPCIONES_FILTRO_ESTADO: AppOption<EstadoServicio | null>[] = [
  { value: null, label: 'Todos los estados' },
  ...OPCIONES_ESTADO,
];
