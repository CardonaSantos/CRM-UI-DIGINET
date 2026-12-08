import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthStore } from '@nova/core/auth';
import { API_BASE_URL, SessionService } from '@nova/core/http';
import { RealtimeService } from './realtime.service';
import { REALTIME_SOCKET_FACTORY, type RealtimeSocket, realtimeAddress } from './socket-factory';

class FakeSocket implements RealtimeSocket {
  active = false;
  connects = 0;
  disconnected = false;
  private readonly handlers = new Map<string, ((payload: never) => void)[]>();

  on(event: string, handler: (payload: never) => void) {
    this.handlers.set(event, [...(this.handlers.get(event) ?? []), handler]);
  }
  connect() {
    this.connects++;
  }
  disconnect() {
    this.disconnected = true;
  }
  fire(event: string, payload?: unknown) {
    this.handlers.get(event)?.forEach((handler) => handler(payload as never));
  }
}

function setup() {
  const socket = new FakeSocket();
  const user = signal<{ id: number } | null>({ id: 7 });
  const session = { refresh: vi.fn(() => Promise.resolve()), end: vi.fn() };
  const factory = vi.fn(() => Promise.resolve(socket));
  TestBed.configureTestingModule({
    providers: [
      { provide: AuthStore, useValue: { user, token: () => 'abc', isExpiring: () => false } },
      { provide: SessionService, useValue: session },
      { provide: API_BASE_URL, useValue: '/api' },
      { provide: REALTIME_SOCKET_FACTORY, useValue: factory },
    ],
  });
  const service = TestBed.inject(RealtimeService);
  const settle = async () => {
    TestBed.tick();
    await Promise.resolve();
    await Promise.resolve();
  };
  return { service, socket, user, session, factory, settle };
}

describe('RealtimeService', () => {
  it('separa el namespace /ws del prefijo del proxy', () => {
    expect(realtimeAddress('/api', 'http://localhost:4200')).toEqual({ url: 'http://localhost:4200/ws', path: '/api/socket.io' });
    expect(realtimeAddress('https://api.nova.gt', 'http://x')).toEqual({ url: 'https://api.nova.gt/ws', path: '/socket.io' });
  });

  it('no conecta sin interesados y reparte cada evento a quien escucha', async () => {
    const { service, socket, factory, settle } = setup();
    await settle();
    expect(factory).not.toHaveBeenCalled();

    const received: number[] = [];
    const off = service.on('ruta-cobro:cambiada', ({ rutaId }) => received.push(rutaId));
    await settle();
    socket.fire('ruta-cobro:cambiada', { rutaId: 3 });
    off();
    socket.fire('ruta-cobro:cambiada', { rutaId: 4 });
    expect(received).toEqual([3]);
    expect(factory).toHaveBeenCalledTimes(1);
  });

  it('con token vencido renueva y reconecta', async () => {
    const { service, socket, session, settle } = setup();
    service.on('facturacion:cambiada', () => undefined);
    await settle();
    socket.fire('connect_error', { data: { codigo: 'TOKEN_EXPIRADO' } });
    await settle();
    expect(session.refresh).toHaveBeenCalled();
    expect(socket.connects).toBe(1);
  });

  it('con sesión revocada cierra la sesión', async () => {
    const { service, socket, session, settle } = setup();
    service.on('facturacion:cambiada', () => undefined);
    await settle();
    socket.fire('error', { codigo: 'SESION_REVOCADA' });
    socket.fire('disconnect', 'io server disconnect');
    expect(session.end).toHaveBeenCalled();
  });

  it('al reconectar avisa para volver a pedir, y al salir desconecta', async () => {
    const { service, socket, user, settle } = setup();
    const reconnected = vi.fn();
    service.on('facturacion:cambiada', () => undefined);
    service.onReconnect(reconnected);
    await settle();
    socket.fire('connect');
    expect(reconnected).not.toHaveBeenCalled();
    socket.fire('connect');
    expect(reconnected).toHaveBeenCalledTimes(1);

    // Renovar el token cambia el objeto, no la persona: no se reabre.
    user.set({ id: 7 });
    await settle();
    expect(socket.disconnected).toBe(false);

    user.set(null);
    await settle();
    expect(socket.disconnected).toBe(true);
  });
});
