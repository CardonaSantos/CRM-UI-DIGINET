import { rutaDeNotificacion, tiempoRelativo } from './notificacion-datos';

describe('notificaciones', () => {
  it('traduce la referencia a una ruta de esta interfaz', () => {
    expect(rutaDeNotificacion({ referencia: { tipo: 'LoteCorte', id: 4 } })).toBe('/cobranza/lotes/4');
    expect(rutaDeNotificacion({ referencia: { tipo: 'ClienteInternet', id: 9 } })).toBe('/clientes/9');
    expect(rutaDeNotificacion({ referencia: { tipo: 'TICKET_SOPORTE', id: 2 } })).toBe('/tickets/2');
  });

  it('un tipo que no conoce, o sin referencia, no lleva a ningún lado', () => {
    expect(rutaDeNotificacion({ referencia: { tipo: 'Marciano', id: 1 } })).toBeNull();
    expect(rutaDeNotificacion({ referencia: null })).toBeNull();
  });

  it('dice cuánto hace', () => {
    const ahora = Date.parse('2026-12-07T15:00:00Z');
    expect(tiempoRelativo('2026-12-07T14:59:40Z', ahora)).toBe('ahora');
    expect(tiempoRelativo('2026-12-07T14:50:00Z', ahora)).toBe('hace 10 min');
    expect(tiempoRelativo('2026-12-07T12:00:00Z', ahora)).toBe('hace 3 h');
  });
});
