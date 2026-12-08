import { injectUrlTab } from '@nova/app';

export const SECCIONES = [
  { value: 'casos', label: 'Casos' },
  { value: 'lotes', label: 'Lotes de corte' },
] as const;

/** Qué lista de cobranza se ve, en `?tab=`. */
export const injectSeccion = () => injectUrlTab(SECCIONES.map((s) => s.value));
