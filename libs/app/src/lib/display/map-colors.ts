/** Color de un token del tema (`--app-<token>`, tripleta HSL) listo para la API de Google Maps. */
export function tokenColor(doc: Document, token: string): string {
  const raw = getComputedStyle(doc.documentElement).getPropertyValue(`--app-${token}`).trim();
  const [h, s, l] = raw.split(/\s+/);
  return h && s && l ? `hsl(${h}, ${s}, ${l})` : 'currentColor';
}
