import type { Sector, SectorBody } from '../data-access/sectores.models';

export interface SectorFormValue {
  /** No se envía: solo acota los municipios. */
  departamentoId: number | null;
  municipioId: number | null;
  nombre: string;
  descripcion: string;
}

export function sectorFormValue(sector: Sector | null): SectorFormValue {
  return {
    departamentoId: sector?.departamento.id ?? null,
    municipioId: sector?.municipio.id ?? null,
    nombre: sector?.nombre ?? '',
    descripcion: sector?.descripcion ?? '',
  };
}

export function sectorBody({ nombre, descripcion, municipioId }: SectorFormValue): SectorBody {
  const texto = descripcion.trim();
  return { nombre: nombre.trim(), municipioId: municipioId as number, ...(texto && { descripcion: texto }) };
}

/** Solo lo que cambió; `descripcion: null` la quita. */
export function sectorCambios(sector: Sector, value: SectorFormValue): Partial<SectorBody> {
  const nombre = value.nombre.trim();
  const descripcion = value.descripcion.trim() || null;
  const cambios: Partial<SectorBody> = {};
  if (nombre !== sector.nombre) cambios.nombre = nombre;
  if (descripcion !== sector.descripcion) cambios.descripcion = descripcion;
  if (value.municipioId !== null && value.municipioId !== sector.municipio.id) cambios.municipioId = value.municipioId;
  return cambios;
}
