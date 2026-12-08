/**
 * Cuentas del recorte de imágenes (`app-image-cropper`). Todo en píxeles: la imagen mide
 * `iw × ih`, el marco `vw × vh`, y el recorte es el punto de la imagen (`cx`, `cy`) que
 * queda en el centro del marco con una ampliación `scale` (píxeles de pantalla por píxel
 * de imagen).
 */

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;

export interface CropCenter {
  cx: number;
  cy: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** Escala con la que la imagen justo cubre el marco (zoom 1): nunca queda un borde vacío. */
export function coverScale(iw: number, ih: number, vw: number, vh: number): number {
  return Math.max(vw / iw, vh / ih);
}

export function clampZoom(zoom: number): number {
  return clamp(zoom, ZOOM_MIN, ZOOM_MAX);
}

/** Mantiene el centro de modo que el marco siga dentro de la imagen. */
export function clampCenter(center: CropCenter, iw: number, ih: number, vw: number, vh: number, scale: number): CropCenter {
  const halfW = vw / (2 * scale);
  const halfH = vh / (2 * scale);
  return { cx: clamp(center.cx, halfW, iw - halfW), cy: clamp(center.cy, halfH, ih - halfH) };
}

/** Parte de la imagen original que queda dentro del marco. */
export function sourceRect(center: CropCenter, vw: number, vh: number, scale: number): CropRect {
  const sw = vw / scale;
  const sh = vh / scale;
  return { sx: center.cx - sw / 2, sy: center.cy - sh / 2, sw, sh };
}

/** Nombre del archivo recortado: el original sin extensión, más la del tipo resultante. */
export function croppedName(original: string, mime: string): string {
  const ext = mime === 'image/png' ? 'png' : mime === 'image/jpeg' ? 'jpg' : 'webp';
  const base = original.replace(/\.[^./\\]+$/, '') || 'imagen';
  return `${base}.${ext}`;
}
