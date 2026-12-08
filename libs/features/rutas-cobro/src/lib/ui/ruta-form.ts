/** Datos de la ruta: los comparten el alta y la edición. Los clientes elegidos van aparte (`ruta-seleccion`). */
import { signal } from '@angular/core';
import { form, maxLength, required, validate } from '@angular/forms/signals';
import type { RutaBody, RutaCambios, RutaDetalle } from '../data-access/rutas-cobro.models';

export interface RutaValue {
  nombre: string;
  cobradorId: number | null;
  observaciones: string;
}

export function rutaValue(ruta: RutaDetalle | null): RutaValue {
  return { nombre: ruta?.nombre ?? '', cobradorId: ruta?.cobrador?.id ?? null, observaciones: ruta?.observaciones ?? '' };
}

export function rutaForm() {
  const model = signal<RutaValue>(rutaValue(null));
  const f = form(model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) => (value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null));
    maxLength(p.nombre, 200, { message: 'Máximo 200 caracteres' });
    maxLength(p.observaciones, 2000, { message: 'Máximo 2000 caracteres' });
  });
  return { model, f };
}

export type RutaFormulario = ReturnType<typeof rutaForm>;

/** Sin cobrador ni notas no se envían. */
export function rutaBody(value: RutaValue, clienteIds: number[]): RutaBody {
  const observaciones = value.observaciones.trim();
  return {
    nombre: value.nombre.trim(),
    ...(value.cobradorId !== null && { cobradorId: value.cobradorId }),
    ...(observaciones && { observaciones }),
    clienteIds,
  };
}

/** Solo lo cambiado; `clienteIds` va entero y únicamente si se agregó o quitó alguien. */
export function rutaCambios(original: RutaDetalle, value: RutaValue, clientes: { cambiados: boolean; ids: number[] }): RutaCambios {
  const antes = rutaValue(original);
  const nombre = value.nombre.trim();
  const observaciones = value.observaciones.trim();
  return {
    ...(nombre !== antes.nombre && { nombre }),
    ...(value.cobradorId !== antes.cobradorId && { cobradorId: value.cobradorId }),
    ...(observaciones !== antes.observaciones.trim() && { observaciones: observaciones || null }),
    ...(clientes.cambiados && { clienteIds: clientes.ids }),
  };
}
