import { type SchemaPath, maxLength, required, validate } from '@angular/forms/signals';
import { toApiError } from '@nova/shared/util';
import { NOMBRE_DUPLICADO, type SolucionBody, type SolucionTicket } from '../data-access/categorias.models';

export interface SolucionFormValue {
  nombre: string;
  descripcion: string;
}

export function nombreRules(path: SchemaPath<string>, max: number): void {
  required(path, { message: 'El nombre es obligatorio' });
  validate(path, ({ value }) =>
    value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
  );
  maxLength(path, max, { message: `Máximo ${max} caracteres` });
}

/** Mensaje para marcar en el nombre, o null si el error es de otra cosa. */
export function nombreDuplicado(error: unknown): string | null {
  const { codigo, message } = toApiError(error);
  return NOMBRE_DUPLICADO.includes(codigo) ? message : null;
}

export function solucionFormValue(solucion: SolucionTicket | null): SolucionFormValue {
  return { nombre: solucion?.nombre ?? '', descripcion: solucion?.descripcion ?? '' };
}

export function solucionBody({ nombre, descripcion }: SolucionFormValue): SolucionBody {
  const texto = descripcion.trim();
  return { nombre: nombre.trim(), ...(texto && { descripcion: texto }) };
}

/** Solo lo que cambió; `descripcion: null` la quita. */
export function solucionCambios(solucion: SolucionTicket, value: SolucionFormValue): Partial<SolucionBody> {
  const nombre = value.nombre.trim();
  const descripcion = value.descripcion.trim() || null;
  const cambios: Partial<SolucionBody> = {};
  if (nombre !== solucion.nombre) cambios.nombre = nombre;
  if (descripcion !== solucion.descripcion) cambios.descripcion = descripcion;
  return cambios;
}
