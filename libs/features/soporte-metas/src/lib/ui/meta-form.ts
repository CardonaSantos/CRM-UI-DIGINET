import { type FieldTree, type SchemaPathTree, max, maxLength, min, required, validate } from '@angular/forms/signals';
import { fromDayString, toApiError, toDayString } from '@nova/shared/util';
import type { CambiosMeta, CrearMeta, MetaTicket } from '../data-access/soporte-metas.models';

export interface MetaValue {
  tecnicoId: number | null;
  titulo: string;
  fechaInicio: Date | null;
  fechaFin: Date | null;
  objetivo: number | null;
}

export const META_VACIA: MetaValue = { tecnicoId: null, titulo: '', fechaInicio: null, fechaFin: null, objetivo: null };

export function metaValue(meta: MetaTicket): MetaValue {
  return {
    tecnicoId: meta.tecnico.id,
    titulo: meta.titulo ?? '',
    fechaInicio: fromDayString(meta.fechaInicio),
    fechaFin: fromDayString(meta.fechaFin),
    objetivo: meta.objetivo,
  };
}

export function metaRules(p: SchemaPathTree<MetaValue>): void {
  required(p.tecnicoId, { message: 'Elige el técnico' });
  required(p.fechaInicio, { message: 'Elige el primer día' });
  required(p.fechaFin, { message: 'Elige el último día' });
  validate(p.fechaFin, ({ value, valueOf }) => {
    const fin = value();
    const inicio = valueOf(p.fechaInicio);
    return fin && inicio && toDayString(fin) < toDayString(inicio) ? { kind: 'rango', message: 'No puede ser anterior al primer día' } : undefined;
  });
  required(p.objetivo, { message: 'Escribe cuántos tickets' });
  min(p.objetivo, 1, { message: 'Mínimo 1 ticket' });
  max(p.objetivo, 10_000, { message: 'Máximo 10 000 tickets' });
  maxLength(p.titulo, 150, { message: 'Máximo 150 caracteres' });
}

/** Solo con el formulario válido: técnico, fechas y objetivo ya existen. */
export function metaBody({ tecnicoId, titulo, fechaInicio, fechaFin, objetivo }: MetaValue): CrearMeta {
  const nombre = titulo.trim();
  return {
    tecnicoId: tecnicoId as number,
    fechaInicio: toDayString(fechaInicio as Date),
    fechaFin: toDayString(fechaFin as Date),
    objetivo: objetivo as number,
    ...(nombre && { titulo: nombre }),
  };
}

export function metaCambios(meta: MetaTicket, value: MetaValue): CambiosMeta {
  const nuevo = metaBody(value);
  const titulo = value.titulo.trim() || null;
  const cambios: CambiosMeta = {};
  if (titulo !== meta.titulo) cambios.titulo = titulo;
  if (nuevo.fechaInicio !== meta.fechaInicio) cambios.fechaInicio = nuevo.fechaInicio;
  if (nuevo.fechaFin !== meta.fechaFin) cambios.fechaFin = nuevo.fechaFin;
  if (nuevo.objetivo !== meta.objetivo) cambios.objetivo = nuevo.objetivo;
  return cambios;
}

/** Los rechazos del servidor que pertenecen a un campo; el aviso ya salió solo. */
export function errorDeMeta(error: unknown, f: FieldTree<MetaValue>) {
  const { codigo, message } = toApiError(error);
  const campo = codigo === 'META_TICKET_SOLAPADA' ? f.fechaInicio : codigo === 'META_TICKET_TECNICO_NO_DISPONIBLE' ? f.tecnicoId : null;
  return campo ? [{ kind: 'server', message, fieldTree: campo }] : null;
}
