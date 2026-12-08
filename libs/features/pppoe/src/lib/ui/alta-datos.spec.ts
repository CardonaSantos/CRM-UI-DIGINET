import { comprobaciones, perfilDe, resultadoDe } from './alta-datos';

describe('alta y adopción PPPoE', () => {
  it('el perfil sale del plan y el router', () => {
    const opciones = [{ id: 9, codigoPerfil: 'A', servicioInternetId: 1, mikrotikRouterId: 2, mikrotikRouter: { id: 2, nombre: 'R' } }];
    expect(perfilDe(opciones, 1, 2)).toBe(9);
    expect(perfilDe(opciones, 1, 3)).toBeNull();
  });

  it('una activación que no se completó nunca cuenta como correcta', () => {
    const orden = { operacionId: 1, cuentaPppoeId: 1, tipo: 'CREAR_SECRET' as const, estadoOperacion: 'FALLIDA' as const, errorMensaje: 'x' };
    expect(resultadoDe({ cuentaPppoeId: 1, completada: false, creacionSecret: orden, activacion: null })?.estadoOperacion).toBe('FALLIDA');
  });

  it('si el usuario no está, no se opina de lo demás', () => {
    expect(comprobaciones({ encontrado: false } as never)).toHaveLength(1);
  });
});
