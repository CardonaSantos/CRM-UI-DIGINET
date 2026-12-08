import type { WritableSignal } from '@angular/core';
import { form, maxLength, pattern, required } from '@angular/forms/signals';
import { NOMBRE_MAXIMO, TEXTO_MAXIMO } from '../data-access/contratos.models';
import type { PlantillaValue } from './plantilla-datos';

export function plantillaForm(model: WritableSignal<PlantillaValue>) {
  return form(model, (p) => {
    required(p.nombre, { message: 'Escribe el nombre' });
    pattern(p.nombre, /\S/, { message: 'Escribe el nombre' });
    maxLength(p.nombre, NOMBRE_MAXIMO, {
      message: `Máximo ${NOMBRE_MAXIMO} caracteres`,
    });
    required(p.body, { message: 'Escribe el texto del contrato' });
    pattern(p.body, /\S/, { message: 'Escribe el texto del contrato' });
    maxLength(p.body, TEXTO_MAXIMO, {
      message: `Máximo ${TEXTO_MAXIMO} caracteres`,
    });
  });
}
