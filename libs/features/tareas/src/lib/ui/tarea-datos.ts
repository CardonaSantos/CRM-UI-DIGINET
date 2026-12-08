import type { AppStatusStyle } from '@nova/app';
import type { EstadoEjecucion, Ejecucion, OrigenEjecucion, ResultadoEjecutar } from '../data-access/tareas.models';

export const ESTADO_EJECUCION: Record<EstadoEjecucion, AppStatusStyle> = {
  EJECUTANDO: { label: 'En curso', tone: 'info' },
  COMPLETADA: { label: 'Completada', tone: 'success' },
  COMPLETADA_CON_ERRORES: { label: 'Con errores', tone: 'warning' },
  FALLIDA: { label: 'Fallida', tone: 'danger' },
};

export const ORIGEN_EJECUCION: Record<OrigenEjecucion, string> = {
  PROGRAMADA: 'Programada',
  MANUAL: 'Manual',
};

/** Una ejecución abandonada ya no avanza: se dice aparte del estado que dejó escrito. */
export const ABANDONADA: AppStatusStyle = { label: 'Abandonada', tone: 'danger' };

export function estadoDe(e: Pick<Ejecucion, 'estado' | 'abandonada'>): string {
  return e.abandonada ? 'ABANDONADA' : e.estado;
}

/** `LIMPIEZA_SESIONES` → «Limpieza sesiones». Los nombres los manda el servidor. */
export function nombreTarea(tarea: string): string {
  const texto = tarea.toLowerCase().replaceAll('_', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** `intentosFallidos` o `intentos_fallidos` → «Intentos fallidos». */
export function nombreDato(clave: string): string {
  const texto = clave.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replaceAll('_', ' ').toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

const MOTIVO_OMITIDA: Record<string, string> = {
  COMPLETADA: 'Ya se hizo hoy.',
  APAGADO: 'El interruptor de la tarea está apagado.',
};

/** Qué decirle a quien la lanzó. */
export function avisoDeResultado(r: ResultadoEjecutar): { tono: 'success' | 'info' | 'warning'; texto: string } {
  if (r.resultado === 'OMITIDA') {
    return { tono: 'info', texto: `No se ejecutó. ${r.motivo ? (MOTIVO_OMITIDA[r.motivo] ?? r.motivo) : ''}`.trim() };
  }
  if (r.estado === 'FALLIDA') return { tono: 'warning', texto: 'La tarea falló. Revisa el registro.' };
  if (r.estado === 'COMPLETADA_CON_ERRORES') return { tono: 'warning', texto: 'La tarea terminó con errores. Revisa el registro.' };
  return { tono: 'success', texto: 'Tarea ejecutada' };
}

export function valorDato(v: string | number | boolean | null): string | number {
  if (v === null) return '—';
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  return v;
}
