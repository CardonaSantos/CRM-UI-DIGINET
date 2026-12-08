import type { AppSegmentOption } from '@nova/app';
import { ESTADOS_LOTE, type EstadoLoteCorte, type LotesContadores } from '../data-access/lotes.models';

export type VistaLotes = 'todos' | 'aprobar' | 'aprobados' | 'pendientes' | 'completados' | 'cancelados';

export const LOTES_EN_URL = ['aprobar', 'aprobados', 'pendientes', 'completados', 'cancelados'] as const;

export const ESTADOS_DE_LOTES: Record<VistaLotes, readonly EstadoLoteCorte[] | undefined> = {
  todos: undefined,
  aprobar: ['PENDIENTE_APROBACION'],
  aprobados: ['APROBADO', 'EN_EJECUCION'],
  pendientes: ['COMPLETADO_CON_PENDIENTES'],
  completados: ['COMPLETADO'],
  cancelados: ['CANCELADO'],
};

const NOMBRES: Record<VistaLotes, string> = {
  todos: 'Todos',
  aprobar: 'Por aprobar',
  aprobados: 'Aprobados',
  pendientes: 'Con pendientes',
  completados: 'Completados',
  cancelados: 'Cancelados',
};

export function vistasLotes(contadores: LotesContadores | undefined): AppSegmentOption<VistaLotes>[] {
  return (Object.keys(NOMBRES) as VistaLotes[]).map((value) => ({
    value,
    label: NOMBRES[value],
    badge: contadores && (ESTADOS_DE_LOTES[value] ?? ESTADOS_LOTE).reduce((n, e) => n + contadores.porEstado[e], 0),
  }));
}
