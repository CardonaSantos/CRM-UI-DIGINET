import type { AppKeyValueItem, AppSegmentOption } from '@nova/app';
import {
  type CreditoDetalle,
  type CreditosContadores,
  ESTADOS_CREDITO,
  type EstadoCredito,
  FRECUENCIA_PAGO,
  INTERES_TIPO,
  ORIGEN_CREDITO,
} from '../data-access/creditos.models';

export type VistaCreditos = 'curso' | EstadoCredito | 'todos';

/** `curso` es la entrada: lo que todavía se cobra (activos y en mora). */
export const VISTAS_EN_URL = ['ACTIVO', 'EN_MORA', 'COMPLETADO', 'CANCELADO', 'todos'] as const;

export const ESTADOS_DE_VISTA: Record<VistaCreditos, readonly EstadoCredito[] | undefined> = {
  curso: ['ACTIVO', 'EN_MORA'],
  ACTIVO: ['ACTIVO'],
  EN_MORA: ['EN_MORA'],
  COMPLETADO: ['COMPLETADO'],
  CANCELADO: ['CANCELADO'],
  todos: undefined,
};

const NOMBRES: Record<VistaCreditos, string> = {
  curso: 'En curso',
  ACTIVO: 'Al día',
  EN_MORA: 'En mora',
  COMPLETADO: 'Completados',
  CANCELADO: 'Cancelados',
  todos: 'Todos',
};

export function vistasCreditos(c: CreditosContadores | undefined): AppSegmentOption<VistaCreditos>[] {
  return (Object.keys(NOMBRES) as VistaCreditos[]).map((value) => ({
    value,
    label: NOMBRES[value],
    badge: c && (ESTADOS_DE_VISTA[value] ?? ESTADOS_CREDITO).reduce((n, e) => n + (c.porEstado[e] ?? 0), 0),
  }));
}

/** Condiciones del crédito, tal como las guardó el servidor. */
export function condicionesCredito(c: CreditoDetalle): AppKeyValueItem[] {
  return [
    { label: 'Capital', value: c.montoCapital, kind: 'money' },
    { label: 'Total a pagar', value: c.montoTotal, kind: 'money' },
    { label: 'Enganche', value: c.engancheMonto, kind: 'money' },
    { label: 'Cuota', value: c.montoCuota, kind: 'money' },
    { label: 'Plazo', value: `${c.plazoCuotas} cuotas · ${FRECUENCIA_PAGO[c.frecuencia]}` },
    { label: 'Interés', value: `${c.interesPorcentaje} % · ${INTERES_TIPO[c.interesTipo]}` },
    { label: 'Interés por mora', value: `${c.interesMoraPorcentaje} %` },
    { label: 'Inicio', value: c.fechaInicio, kind: 'date' },
    { label: 'Fin estimado', value: c.fechaFinEstimada, kind: 'date' },
    { label: 'Origen', value: ORIGEN_CREDITO[c.origenCredito] },
    { label: 'Registrado por', value: c.creadoPor?.nombre ?? null },
    { label: 'Registrado el', value: c.creadoEn, kind: 'date' },
    { label: 'Observaciones', value: c.observaciones, wide: true },
  ];
}
