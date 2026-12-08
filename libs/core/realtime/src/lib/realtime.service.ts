import { DestroyRef, Injectable, computed, effect, inject, untracked } from '@angular/core';
import { AuthStore } from '@nova/core/auth';
import { API_BASE_URL, SessionService } from '@nova/core/http';
import type { ServerEventName, ServerEvents } from './server-events';
import { REALTIME_SOCKET_FACTORY, type RealtimeSocket, realtimeAddress } from './socket-factory';

type Handler = (payload: never) => void;

/** Espera antes de reintentar cuando falla el servidor al validar. */
export const REALTIME_RETRY_MS = 5_000;

/**
 * Única conexión Socket.IO. Se abre con el primer interesado y con sesión, y se
 * cierra al salir. El servidor solo emite.
 */
@Injectable({ providedIn: 'root' })
export class RealtimeService {
  private readonly store = inject(AuthStore);
  private readonly session = inject(SessionService);
  private readonly createSocket = inject(REALTIME_SOCKET_FACTORY);
  private readonly address = realtimeAddress(inject(API_BASE_URL), window.location.origin);

  private readonly handlers = new Map<string, Set<Handler>>();
  private readonly reconnectHandlers = new Set<() => void>();
  private socket: RealtimeSocket | null = null;
  private opening = false;
  private connectedBefore = false;
  private retry?: ReturnType<typeof setTimeout>;

  constructor() {
    // Solo el id: cada renovación del token cambia el objeto `user`, no la persona.
    const userId = computed(() => this.store.user()?.id ?? null);
    effect(() => {
      const id = userId();
      untracked(() => {
        // Otro usuario o sin sesión: la conexión anterior no sirve.
        this.close();
        if (id !== null) this.open();
      });
    });
    inject(DestroyRef).onDestroy(() => this.close());
  }

  /** Escucha un evento. Devuelve la función para dejar de escuchar. */
  on<E extends ServerEventName>(event: E, handler: (payload: ServerEvents[E]) => void): () => void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
      this.bind(event);
    }
    set.add(handler as Handler);
    this.open();
    return () => set.delete(handler as Handler);
  }

  /** Tras reconectar pudo perderse algún evento: hay que volver a pedir. */
  onReconnect(handler: () => void): () => void {
    this.reconnectHandlers.add(handler);
    return () => this.reconnectHandlers.delete(handler);
  }

  private open(): void {
    const userId = this.store.user()?.id;
    if (this.socket || this.opening || !userId || !this.handlers.size) return;
    this.opening = true;
    void this.createSocket({ ...this.address, auth: (send) => void this.authenticate(send) })
      .then((socket) => {
        // La sesión pudo cambiar mientras se cargaba la librería.
        if (this.store.user()?.id !== userId) {
          socket.disconnect();
          return;
        }
        this.socket = socket;
        this.listen(socket);
      })
      .finally(() => (this.opening = false));
  }

  private async authenticate(send: (data: { token: string }) => void): Promise<void> {
    if (this.store.isExpiring()) await this.session.refresh().catch(() => undefined);
    send({ token: `Bearer ${this.store.token()}` });
  }

  private listen(socket: RealtimeSocket): void {
    for (const event of this.handlers.keys()) this.bind(event);
    socket.on('connect', () => {
      if (this.connectedBefore) this.reconnectHandlers.forEach((handler) => handler());
      this.connectedBefore = true;
    });
    // Rechazo del handshake: los datos del servidor llegan en `data`.
    socket.on('connect_error', (error: { data?: { codigo?: string } }) => this.recover(error.data?.codigo));
    // Corte de una conexión abierta: el servidor avisa y luego desconecta.
    let lastCode: string | undefined;
    socket.on('error', (error: { codigo?: string }) => (lastCode = error.codigo));
    socket.on('disconnect', (reason: string) => {
      if (reason === 'io server disconnect') this.recover(lastCode);
      lastCode = undefined;
    });
  }

  private bind(event: string): void {
    this.socket?.on(event, (payload: never) => this.handlers.get(event)?.forEach((handler) => handler(payload)));
  }

  /** Cuando el servidor rechaza o corta, Socket.IO no reconecta solo. */
  private recover(codigo: string | undefined): void {
    const socket = this.socket;
    // `active`: falló la red y la librería ya está reintentando.
    if (!socket || (codigo === undefined && socket.active)) return;
    if (codigo === 'TOKEN_EXPIRADO') {
      void this.session
        .refresh()
        .then(() => this.socket === socket && socket.connect())
        .catch(() => this.scheduleRetry(socket));
    } else if (codigo === 'SESION_REVOCADA' || codigo === 'NO_AUTENTICADO') {
      this.session.end();
    } else {
      this.scheduleRetry(socket);
    }
  }

  private scheduleRetry(socket: RealtimeSocket): void {
    clearTimeout(this.retry);
    this.retry = setTimeout(() => this.socket === socket && socket.connect(), REALTIME_RETRY_MS);
  }

  private close(): void {
    clearTimeout(this.retry);
    this.socket?.disconnect();
    this.socket = null;
    this.connectedBefore = false;
  }
}
