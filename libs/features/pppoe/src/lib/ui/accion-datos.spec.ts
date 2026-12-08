import { nuevaClave, pareceAtascada, rechazoDe } from './accion-datos';

describe('acciones sobre el router', () => {
  it('sin respuesta no se da por fallida', () => {
    expect(rechazoDe({ status: 0 }).mensaje).toContain('No supimos cómo terminó');
    expect(rechazoDe({ status: 403, error: { codigo: 'REAUTENTICACION_INVALIDA', message: 'Contraseña incorrecta' } })).toEqual({ contrasena: true, mensaje: 'Contraseña incorrecta' });
  });

  it('solo se ofrece cerrar una operación que lleva rato', () => {
    const ahora = Date.parse('2026-12-04T10:05:00.000Z');
    expect(pareceAtascada('2026-12-04T10:04:30.000Z', ahora)).toBe(false);
    expect(pareceAtascada('2026-12-04T10:00:00.000Z', ahora)).toBe(true);
  });

  it('cada intención tiene su clave', () => {
    expect(nuevaClave()).not.toBe(nuevaClave());
    expect(nuevaClave().length).toBeGreaterThanOrEqual(8);
  });
});
