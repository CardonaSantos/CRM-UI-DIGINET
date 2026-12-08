import {
  type Destinatario,
  LIMITES_CAMPANIA,
  type TarifasCampania,
} from '../data-access/campanas.models';
import type { Plantilla } from '../data-access/whatsapp.models';

const VARIABLE = /\{\{[^}]+\}\}/;

/**
 * Por qué una plantilla aprobada no sirve en campañas, que mandan lo mismo a
 * todos con la imagen como único dato. `null`: sirve. El servidor lo revisa igual.
 */
export function motivoNoEnviable(p: Plantilla): string | null {
  if (p.category === 'AUTHENTICATION') return 'es de autenticación';
  for (const c of p.components) {
    if (c.type === 'CAROUSEL') return 'lleva carrusel';
    if (c.type === 'HEADER' && !['TEXT', 'IMAGE'].includes(c.format ?? '')) {
      return 'lleva video o documento';
    }
    const textos = [c.text, ...(c.buttons ?? []).map((b) => b.url)];
    if (textos.some((t) => VARIABLE.test(t ?? ''))) return 'lleva variables';
  }
  return null;
}

export function pideImagen(p: Plantilla | null): boolean {
  return !!p?.components.some(
    (c) => c.type === 'HEADER' && c.format === 'IMAGE',
  );
}

export function problemaImagen(url: string): string | null {
  const limpia = url.trim();
  if (!limpia) return 'Pega la dirección de la imagen';
  if (!/^https?:\/\/\S+\.\S+$/.test(limpia)) {
    return 'Escribe la dirección completa, con https://';
  }
  return limpia.length > LIMITES_CAMPANIA.imagenUrl
    ? 'La dirección es demasiado larga'
    : null;
}

/**
 * Números a los que se escribiría, como los arma el servidor: varios separados
 * por coma, ocho dígitos son de Guatemala y más de 15 no es un teléfono.
 */
export function telefonosValidos(crudo: string | null): string[] {
  const numeros = (crudo ?? '')
    .split(',')
    .map((parte) => parte.replace(/\D/g, ''))
    .map((d) => (d.length === 8 ? `502${d}` : d))
    .filter((d) => d.length >= 10 && d.length <= 15);
  return [...new Set(numeros)];
}

/** Un número recibe la campaña una sola vez, aunque lo compartan varios. */
export function resumenEnvio(elegidos: readonly Destinatario[]) {
  const numeros = new Set<string>();
  let sinTelefono = 0;
  for (const d of elegidos) {
    const validos = telefonosValidos(d.telefono);
    if (!validos.length) sinTelefono++;
    for (const n of validos) numeros.add(n);
  }
  return { clientes: elegidos.length, mensajes: numeros.size, sinTelefono };
}

/** `null` si no hay plantilla o el servidor no tiene esa tarifa. */
export function costoAproximado(
  plantilla: Plantilla | null,
  mensajes: number,
  tarifas: TarifasCampania | undefined,
): string | null {
  if (!plantilla || !tarifas || !mensajes) return null;
  const tarifa =
    plantilla.category === 'MARKETING' ? tarifas.marketing : tarifas.servicio;
  if (tarifa === null) return null;
  return new Intl.NumberFormat('es-GT', {
    style: 'currency',
    currency: tarifas.moneda,
    maximumFractionDigits: 2,
  }).format(tarifa * mensajes);
}

export function nombreDestinatario(d: Destinatario): string {
  return [d.nombre, d.apellidos].filter(Boolean).join(' ');
}
