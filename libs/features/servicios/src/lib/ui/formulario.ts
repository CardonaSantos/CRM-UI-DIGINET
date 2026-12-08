import { type SchemaPath, maxLength, min, required, validate } from '@angular/forms/signals';
import { toApiError } from '@nova/shared/util';
import { NOMBRE_DUPLICADO } from '../data-access/servicios.models';

export function nombreRules(path: SchemaPath<string>): void {
  required(path, { message: 'El nombre es obligatorio' });
  validate(path, ({ value }) =>
    value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
  );
  maxLength(path, 100, { message: 'Máximo 100 caracteres' });
}

/** Cero es válido (hay planes sin costo). Los decimales los limita `app-number-input`. */
export function precioRules(path: SchemaPath<number | null>): void {
  required(path, { message: 'El precio es obligatorio' });
  min(path, 0, { message: 'No puede ser negativo' });
}

export function descripcionRules(path: SchemaPath<string>): void {
  maxLength(path, 500, { message: 'Máximo 500 caracteres' });
}

/** Mensaje para marcar en el nombre, o null si el error es de otra cosa. */
export function nombreDuplicado(error: unknown): string | null {
  const { codigo, message } = toApiError(error);
  return NOMBRE_DUPLICADO.includes(codigo) ? message : null;
}
