import { type SchemaPathTree, applyEach, maxLength, required } from '@angular/forms/signals';
import { type Expediente, type ExpedienteGuardar, LIMITES_EXPEDIENTE } from '../data-access/creditos.models';

export interface ReferenciaValor {
  nombre: string;
  telefono: string;
  relacion: string;
}

export interface ExpedienteFormValor {
  fuenteIngresos: string;
  /** `''` = sin indicar. */
  deudas: 'SI' | 'NO' | '';
  detalleDeudas: string;
  referencias: ReferenciaValor[];
}

export const REFERENCIA_VACIA: ReferenciaValor = { nombre: '', telefono: '', relacion: '' };

export const EXPEDIENTE_VACIO: ExpedienteFormValor = { fuenteIngresos: '', deudas: '', detalleDeudas: '', referencias: [] };

export const expedienteValor = (e: Expediente | null | undefined): ExpedienteFormValor =>
  e
    ? {
        fuenteIngresos: e.fuenteIngresos ?? '',
        deudas: e.tieneDeudas === null ? '' : e.tieneDeudas ? 'SI' : 'NO',
        detalleDeudas: e.detalleDeudas ?? '',
        referencias: e.referencias.map(({ nombre, telefono, relacion }) => ({ nombre, telefono, relacion })),
      }
    : { ...EXPEDIENTE_VACIO, referencias: [] };

export const expedienteReglas = (p: SchemaPathTree<ExpedienteFormValor>) => {
  maxLength(p.fuenteIngresos, 500, { message: 'Máximo 500 caracteres' });
  maxLength(p.detalleDeudas, 1000, { message: 'Máximo 1000 caracteres' });
  applyEach(p.referencias, (r) => {
    required(r.nombre, { message: 'Escribe el nombre' });
    maxLength(r.nombre, 120, { message: 'Máximo 120 caracteres' });
    required(r.telefono, { message: 'Escribe el teléfono' });
    maxLength(r.telefono, 30, { message: 'Máximo 30 caracteres' });
    required(r.relacion, { message: 'Escribe la relación' });
    maxLength(r.relacion, 60, { message: 'Máximo 60 caracteres' });
  });
};

export const MAX_REFERENCIAS = LIMITES_EXPEDIENTE.referencias;

/** El PUT reemplaza todo: se envía lo que la pantalla muestra, sin vacíos. */
export function expedienteBody(v: ExpedienteFormValor): ExpedienteGuardar {
  return {
    fuenteIngresos: v.fuenteIngresos.trim() || undefined,
    tieneDeudas: v.deudas === '' ? undefined : v.deudas === 'SI',
    detalleDeudas: v.deudas === 'SI' ? v.detalleDeudas.trim() || undefined : undefined,
    referencias: v.referencias.map((r) => ({ nombre: r.nombre.trim(), telefono: r.telefono.trim(), relacion: r.relacion.trim() })),
  };
}
