import { inject } from '@angular/core';
import { Router } from '@angular/router';

export const SECCIONES_TRACKING = [
  { value: 'jornadas', label: 'Jornadas' },
  { value: 'en-vivo', label: 'En vivo' },
] as const;
export type SeccionTracking = (typeof SECCIONES_TRACKING)[number]['value'];

/** Cambia entre las dos listas de la sección (cada una es su ruta). */
export function injectIrASeccion() {
  const router = inject(Router);
  return (seccion: SeccionTracking | null) => {
    if (seccion) void router.navigate(seccion === 'en-vivo' ? ['/tracking/en-vivo'] : ['/tracking']);
  };
}
