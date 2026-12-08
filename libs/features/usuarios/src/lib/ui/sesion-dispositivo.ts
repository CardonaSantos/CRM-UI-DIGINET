import type { SesionAbierta } from '../data-access/usuarios.models';

const NAVEGADORES: readonly [RegExp, string][] = [
  [/edg(e|a|ios)?\//i, 'Edge'],
  [/opr\/|opera/i, 'Opera'],
  [/firefox|fxios/i, 'Firefox'],
  [/chrome|crios|chromium/i, 'Chrome'],
  [/safari/i, 'Safari'],
];

const SISTEMAS: readonly [RegExp, string][] = [
  [/android/i, 'Android'],
  [/iphone|ipad|ipod/i, 'iOS'],
  [/windows/i, 'Windows'],
  [/mac os x|macintosh/i, 'macOS'],
  [/linux|x11/i, 'Linux'],
];

const primero = (reglas: readonly [RegExp, string][], texto: string) => reglas.find(([r]) => r.test(texto))?.[1];

/**
 * Nombre legible de una sesión. La app Android no manda navegador: es "App Android". En la web se
 * lee del `userAgent` (Chrome en Windows); si no se reconoce, "Navegador".
 */
export function nombreDispositivo(sesion: Pick<SesionAbierta, 'plataforma' | 'userAgent'>): string {
  if (sesion.plataforma === 'ANDROID') return 'App Android';
  const ua = sesion.userAgent ?? '';
  const navegador = primero(NAVEGADORES, ua);
  const sistema = primero(SISTEMAS, ua);
  if (navegador && sistema) return `${navegador} en ${sistema}`;
  return navegador ?? sistema ?? 'Navegador';
}
