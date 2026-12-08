/**
 * Único lector del contrato de error de SERVER_CRM_NOVA:
 * `{ statusCode, codigo, message, campos?, requestId }`.
 * La UI decide con `codigo` y muestra `message` tal como llega.
 */

export interface ApiFieldError {
  /** Ruta del campo: `nombre`, `costos.costoManoObra`, `items.0.cantidad`. */
  campo: string;
  mensajes: string[];
}

export interface ApiError {
  /** 0 = sin respuesta HTTP. */
  status: number;
  codigo: string;
  message: string;
  campos: ApiFieldError[];
  requestId: string | null;
  /** Solo en 500 con `EXPONER_DETALLE_ERRORES` (servidor local): el mensaje interno. */
  detalle: string | null;
}

/** Códigos transversales. Los de cada módulo viven en su `data-access`. */
export const API_ERROR_CODE = {
  VALIDACION: 'VALIDACION',
  NO_AUTENTICADO: 'NO_AUTENTICADO',
  PROHIBIDO: 'PROHIBIDO',
  DEMASIADOS_INTENTOS: 'DEMASIADOS_INTENTOS',
  ERROR_INTERNO: 'ERROR_INTERNO',
  /** Propios de la UI: no llegó respuesta del servidor. */
  SIN_CONEXION: 'SIN_CONEXION',
  DESCONOCIDO: 'ERROR_DESCONOCIDO',
} as const;

const NO_CONNECTION = 'No se pudo conectar con el servidor';
const UNEXPECTED = 'Ocurrió un error inesperado';

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object';
const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);

function fieldErrors(value: unknown): ApiFieldError[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) =>
    isObject(item) && typeof item['campo'] === 'string' && Array.isArray(item['mensajes'])
      ? [{ campo: item['campo'], mensajes: item['mensajes'].filter((m): m is string => typeof m === 'string') }]
      : [],
  );
}

/** Convierte cualquier error (HttpErrorResponse u otro) a `ApiError`. */
export function toApiError(error: unknown): ApiError {
  const source = isObject(error) ? error : {};
  const status = typeof source['status'] === 'number' ? source['status'] : 0;
  const body = isObject(source['error']) ? source['error'] : {};
  const noConnection = source['status'] === 0;
  const message = Array.isArray(body['message']) ? body['message'].join('. ') : body['message'];

  return {
    status,
    codigo: text(body['codigo']) ?? (noConnection ? API_ERROR_CODE.SIN_CONEXION : API_ERROR_CODE.DESCONOCIDO),
    message: (noConnection ? NO_CONNECTION : text(message)) ?? UNEXPECTED,
    campos: fieldErrors(body['campos']),
    requestId: text(body['requestId']),
    detalle: isObject(body['detalle']) ? text(body['detalle']['mensaje']) : text(body['detalle']),
  };
}

export type ErrorLevel = 'error' | 'warning';

export interface ErrorView {
  /** `warning`: el usuario puede corregirlo. `error`: no depende de lo que escribió. */
  level: ErrorLevel;
  /** El `message` del servidor, sin cambios. */
  title: string;
  /** Detalle por campo, o código de soporte en los 500. */
  description?: string;
}

/** Cómo se presenta un error (toast, alerta de tabla). Única fuente del criterio. */
export function describeError(error: ApiError): ErrorView {
  const { status, message, campos, requestId, detalle } = error;
  const level: ErrorLevel =
    status === 0 || status === 401 || status === 403 || status >= 500 ? 'error' : 'warning';

  let description: string | undefined;
  if (campos.length) description = campos.map((c) => `${c.campo}: ${c.mensajes.join(', ')}`).join('\n');
  else if (status >= 500) {
    description = [detalle, requestId ? `Código de soporte: ${requestId}` : null].filter(Boolean).join('\n') || undefined;
  }

  return { level, title: message, description };
}
