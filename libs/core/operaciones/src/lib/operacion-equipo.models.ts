import type { RolTecnico } from './operacion.models';

export interface TecnicoNuevo {
  tecnicoId: number;
  rol: RolTecnico;
  esResponsable: boolean;
}

/** Lo que se elige en el formulario: el responsable y sus apoyos. */
export function equipoNuevo(responsableId: number | null, apoyoIds: readonly number[]): TecnicoNuevo[] {
  if (responsableId === null) return [];
  const apoyos = apoyoIds.filter((id) => id !== responsableId);
  return [{ tecnicoId: responsableId, rol: 'RESPONSABLE', esResponsable: true }, ...apoyos.map((tecnicoId): TecnicoNuevo => ({ tecnicoId, rol: 'APOYO', esResponsable: false }))];
}
