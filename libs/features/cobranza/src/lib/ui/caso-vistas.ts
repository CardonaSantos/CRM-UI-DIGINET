import type { AppSegmentOption, AppStatItem } from '@nova/app';
import { type CasosContadores, type EstadoCasoMora, ESTADOS_CASO } from '../data-access/cobranza.models';

export type VistaCasos = 'curso' | 'abiertos' | 'lote' | 'suspendidos' | 'resueltos' | 'cancelados' | 'todos';

/** `curso` es la vista de entrada: lo que todavía hay que seguir. */
export const VISTAS_EN_URL = ['abiertos', 'lote', 'suspendidos', 'resueltos', 'cancelados', 'todos'] as const;

export const ESTADOS_DE_VISTA: Record<VistaCasos, readonly EstadoCasoMora[] | undefined> = {
  curso: ['ABIERTO', 'EN_COLA', 'SUSPENDIDO'],
  abiertos: ['ABIERTO'],
  lote: ['EN_COLA'],
  suspendidos: ['SUSPENDIDO'],
  resueltos: ['RESUELTO'],
  cancelados: ['CANCELADO'],
  todos: undefined,
};

const NOMBRES: Record<VistaCasos, string> = {
  curso: 'En curso',
  abiertos: 'Abiertos',
  lote: 'En un lote',
  suspendidos: 'Suspendidos',
  resueltos: 'Resueltos',
  cancelados: 'Cancelados',
  todos: 'Todos',
};

export function vistasCasos(contadores: CasosContadores | undefined): AppSegmentOption<VistaCasos>[] {
  return (Object.keys(NOMBRES) as VistaCasos[]).map((value) => ({
    value,
    label: NOMBRES[value],
    badge: contadores && (ESTADOS_DE_VISTA[value] ?? ESTADOS_CASO).reduce((n, e) => n + contadores.porEstado[e].cantidad, 0),
  }));
}

const VENCIDO = [
  ['ABIERTO', 'Vencido en abiertos'],
  ['EN_COLA', 'Vencido en lotes'],
  ['SUSPENDIDO', 'Vencido en suspendidos'],
] as const;

/** Lo vencido de los casos que siguen vivos, por etapa. */
export function montosEnCurso(contadores: CasosContadores | undefined): AppStatItem[] {
  return VENCIDO.map(([estado, label]) => ({ label, value: contadores?.porEstado[estado].montoVencido, format: 'money' }));
}
