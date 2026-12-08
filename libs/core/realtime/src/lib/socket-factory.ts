import { InjectionToken } from '@angular/core';

/** Lo que el servicio usa de un socket de Socket.IO. Permite sustituirlo en pruebas. */
export interface RealtimeSocket {
  /** `false` si el servidor rechazó o cortó: Socket.IO ya no reintenta solo. */
  readonly active: boolean;
  on(event: string, handler: (payload: never) => void): unknown;
  connect(): unknown;
  disconnect(): unknown;
}

export interface RealtimeSocketOptions {
  url: string;
  path: string;
  /** Se llama en cada intento, así siempre viaja el token vigente. */
  auth: (send: (data: { token: string }) => void) => void;
}

export type RealtimeSocketFactory = (options: RealtimeSocketOptions) => Promise<RealtimeSocket>;

/** `socket.io-client` se carga al primer uso, fuera del bundle inicial. */
export const REALTIME_SOCKET_FACTORY = new InjectionToken<RealtimeSocketFactory>('REALTIME_SOCKET_FACTORY', {
  providedIn: 'root',
  factory:
    () =>
    async ({ url, path, auth }) => {
      const { io } = await import('socket.io-client');
      return io(url, { path, transports: ['websocket'], auth });
    },
});

/**
 * Namespace y path del socket a partir de la URL de la API. El servidor usa
 * `/ws` sobre `/socket.io`; un prefijo del proxy (`/api`) va en el path.
 */
export function realtimeAddress(apiBaseUrl: string, origin: string): { url: string; path: string } {
  const base = new URL(apiBaseUrl || '/', origin);
  const prefix = base.pathname.replace(/\/+$/, '');
  return { url: `${base.origin}/ws`, path: `${prefix}/socket.io` };
}
