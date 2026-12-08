import { type SchemaPathTree, applyEach, max, maxLength, min, required, validate } from '@angular/forms/signals';
import { toDayString } from '@nova/shared/util';
import type { CreditoNuevo, FrecuenciaPago, InteresTipo, OrigenCredito } from '../data-access/creditos.models';

export const PLAZO_MAXIMO = 120;

export interface CuotaMedidaValor {
  fecha: Date | null;
  montoCapital: number | null;
  montoInteres: number | null;
}

export interface CreditoFormValor {
  clienteId: number | null;
  montoCapital: number | null;
  engancheMonto: number | null;
  engancheFecha: Date | null;
  interesPorcentaje: number | null;
  interesMoraPorcentaje: number | null;
  interesTipo: InteresTipo;
  frecuencia: FrecuenciaPago;
  plazoCuotas: number | null;
  fechaInicio: Date | null;
  origenCredito: OrigenCredito | null;
  observaciones: string;
  cuotas: CuotaMedidaValor[];
}

export const CUOTA_VACIA: CuotaMedidaValor = { fecha: null, montoCapital: null, montoInteres: null };

export const creditoInicial = (clienteId: number | null, hoy = new Date()): CreditoFormValor => ({
  clienteId,
  montoCapital: null,
  engancheMonto: null,
  engancheFecha: null,
  interesPorcentaje: null,
  interesMoraPorcentaje: null,
  interesTipo: 'FIJO',
  frecuencia: 'MENSUAL',
  plazoCuotas: null,
  fechaInicio: new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()),
  origenCredito: null,
  observaciones: '',
  cuotas: [],
});

export const creditoReglas = (p: SchemaPathTree<CreditoFormValor>) => {
  required(p.clienteId, { message: 'Elige al cliente' });
  validate(p.montoCapital, ({ value }) => ((value() ?? 0) > 0 ? null : { kind: 'monto', message: 'Escribe el monto del crédito' }));
  validate(p.engancheMonto, ({ value, valueOf }) => {
    const enganche = value();
    if (enganche === null) return null;
    if (enganche < 0) return { kind: 'enganche', message: 'No puede ser negativo' };
    return enganche >= (valueOf(p.montoCapital) ?? Infinity) ? { kind: 'enganche', message: 'Debe ser menor que el monto del crédito' } : null;
  });
  min(p.interesPorcentaje, 0, { message: 'Entre 0 y 100' });
  max(p.interesPorcentaje, 100, { message: 'Entre 0 y 100' });
  min(p.interesMoraPorcentaje, 0, { message: 'Entre 0 y 100' });
  max(p.interesMoraPorcentaje, 100, { message: 'Entre 0 y 100' });
  validate(p.plazoCuotas, ({ value, valueOf }) => {
    if (valueOf(p.frecuencia) === 'CUSTOM') return null;
    const n = value();
    return n !== null && Number.isInteger(n) && n >= 1 && n <= PLAZO_MAXIMO ? null : { kind: 'plazo', message: `Un número de cuotas de 1 a ${PLAZO_MAXIMO}` };
  });
  required(p.fechaInicio, { message: 'Elige la fecha de inicio' });
  maxLength(p.observaciones, 1000, { message: 'Máximo 1000 caracteres' });
  validate(p.cuotas, ({ value, valueOf }) => {
    if (valueOf(p.frecuencia) !== 'CUSTOM') return null;
    const n = value().length;
    return n < 1 || n > PLAZO_MAXIMO ? { kind: 'cuotas', message: `Agrega de 1 a ${PLAZO_MAXIMO} cuotas` } : null;
  });
  applyEach(p.cuotas, (c) => {
    required(c.fecha, { message: 'Elige el vencimiento' });
    validate(c.montoCapital, ({ value }) => ((value() ?? 0) > 0 ? null : { kind: 'monto', message: 'Escribe el capital' }));
    min(c.montoInteres, 0, { message: 'No puede ser negativo' });
  });
};

/** Lo vacío no viaja; plazo y cuotas dependen de la frecuencia. El servidor calcula el plan. */
export function creditoBody(v: CreditoFormValor): CreditoNuevo {
  const personalizado = v.frecuencia === 'CUSTOM';
  const enganche = v.engancheMonto && v.engancheMonto > 0 ? v.engancheMonto : undefined;
  return {
    clienteId: v.clienteId ?? 0,
    montoCapital: v.montoCapital ?? 0,
    engancheMonto: enganche,
    engancheFecha: enganche && v.engancheFecha ? toDayString(v.engancheFecha) : undefined,
    interesPorcentaje: v.interesPorcentaje ?? undefined,
    interesMoraPorcentaje: v.interesMoraPorcentaje ?? undefined,
    interesTipo: v.interesTipo,
    frecuencia: v.frecuencia,
    plazoCuotas: personalizado ? undefined : (v.plazoCuotas ?? undefined),
    fechaInicio: toDayString(v.fechaInicio ?? new Date()),
    origenCredito: v.origenCredito ?? undefined,
    observaciones: v.observaciones.trim() || undefined,
    cuotas: personalizado
      ? v.cuotas.map((c) => ({
          fechaVencimiento: toDayString(c.fecha ?? new Date()),
          montoCapital: c.montoCapital ?? 0,
          montoInteres: c.montoInteres ?? undefined,
        }))
      : undefined,
  };
}
