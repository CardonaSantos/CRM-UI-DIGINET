import type { AppTone } from '@nova/app';
import type { TecnicoEnVivo } from '../data-access/tracking.models';

/** Minutos sin recibir un punto para dejar de verse «en línea» y para verse «sin señal». Criterio de la UI. */
export const MIN_EN_LINEA = 3;
export const MIN_SIN_SENAL = 10;

export type Senal = 'EN_LINEA' | 'DEMORADA' | 'SIN_SENAL' | 'SIN_PUNTO' | 'CERRADA';

export const SENAL: Record<Senal, { label: string; tone: AppTone }> = {
  EN_LINEA: { label: 'En línea', tone: 'success' },
  DEMORADA: { label: 'Demorado', tone: 'warning' },
  SIN_SENAL: { label: 'Sin señal', tone: 'danger' },
  SIN_PUNTO: { label: 'Sin punto aún', tone: 'info' },
  CERRADA: { label: 'Sesión cerrada', tone: 'neutral' },
};

/** Minutos desde el último punto recibido (o desde el último latido si aún no hay punto). */
export function minutosSinPunto(t: TecnicoEnVivo, ahora: number): number {
  const ultimo = Date.parse(t.ubicacion?.recibidoEn ?? t.tracking.ultimoHeartbeatEn);
  return Math.max(0, Math.floor((ahora - ultimo) / 60_000));
}

export function senalDe(t: TecnicoEnVivo, ahora: number): Senal {
  if (t.tracking.estado !== 'ACTIVA') return 'CERRADA';
  if (!t.ubicacion) return 'SIN_PUNTO';
  const min = minutosSinPunto(t, ahora);
  return min < MIN_EN_LINEA ? 'EN_LINEA' : min < MIN_SIN_SENAL ? 'DEMORADA' : 'SIN_SENAL';
}

export const haceCuanto = (min: number) =>
  min < 1 ? 'ahora' : min < 60 ? `hace ${min} min` : `hace ${Math.floor(min / 60)} h ${min % 60} min`;

export function iniciales(nombre: string): string {
  const letras = nombre.split(/\s+/).filter(Boolean);
  return ((letras[0]?.[0] ?? '?') + (letras.length > 1 ? (letras[letras.length - 1][0] ?? '') : '')).toUpperCase();
}

/**
 * Aplica un punto que llegó por socket: reemplaza la fila del técnico (o la agrega) y conserva el teléfono, que el
 * evento no trae.
 */
export function aplicarUbicacion(lista: readonly TecnicoEnVivo[], nuevo: TecnicoEnVivo): TecnicoEnVivo[] {
  const id = nuevo.tecnico.id;
  const actual = lista.find((t) => t.tecnico.id === id);
  const fila: TecnicoEnVivo = {
    ...nuevo,
    tecnico: { ...nuevo.tecnico, telefono: nuevo.tecnico.telefono ?? actual?.tecnico.telefono ?? null },
  };
  return actual ? lista.map((t) => (t.tecnico.id === id ? fila : t)) : [...lista, fila];
}

/** Una fila de la lista en vivo, ya con la señal calculada. */
export interface FilaVivo {
  id: number;
  nombre: string;
  rol: string;
  senal: Senal;
  hace: string;
  bateria: number | null;
  origen: TecnicoEnVivo;
}
