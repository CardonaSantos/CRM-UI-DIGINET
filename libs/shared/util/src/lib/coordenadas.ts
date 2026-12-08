const NUMERO = /^-?\d{1,3}(?:\.\d+)?$/;

/**
 * Lee las coordenadas tal como se copian de Google Maps («14.634915, -90.506882»), con coma, espacio,
 * punto y coma o paréntesis y grados de por medio. Devuelve `[latitud, longitud]` o `null` si no se entienden.
 */
export function leerCoordenadas(texto: string): [string, string] | null {
  const partes = texto
    .replace(/[°()]/g, ' ')
    .split(/[\s,;]+/)
    .filter(Boolean);
  if (partes.length !== 2 || !partes.every((p) => NUMERO.test(p))) return null;
  const [latitud, longitud] = partes;
  if (Math.abs(Number(latitud)) > 90 || Math.abs(Number(longitud)) > 180) return null;
  return [latitud, longitud];
}

/** El servidor guarda y devuelve `[latitud, longitud]`; el formulario muestra un solo texto. */
export function coordenadasTexto(coordenadas: readonly string[] | null | undefined): string {
  return coordenadas?.length === 2 ? `${coordenadas[0]}, ${coordenadas[1]}` : '';
}
