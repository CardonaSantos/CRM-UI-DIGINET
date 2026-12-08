import type { RouterMikrotik } from '../data-access/routers.models';
import {
  avisoRetiro,
  cambiaConexion,
  nombreVisible,
  routerCambios,
  routerValue,
} from './router-datos';

const ROUTER: RouterMikrotik = {
  id: 1,
  nombre: 'Centro',
  host: '10.0.0.1',
  sshPort: 22,
  usuario: 'nova',
  descripcion: null,
  activo: true,
  tieneCredencialSsh: true,
};

describe('routers', () => {
  it('sin tocar nada no hay cambios; renombrar no es cambiar la conexión', () => {
    expect(routerCambios(ROUTER, routerValue(ROUTER))).toEqual({});
    expect(
      cambiaConexion(
        routerCambios(ROUTER, { ...routerValue(ROUTER), nombre: 'Norte' }),
      ),
    ).toBe(false);
    expect(
      cambiaConexion(
        routerCambios(ROUTER, { ...routerValue(ROUTER), password: 'x' }),
      ),
    ).toBe(true);
  });

  it('avisa cuántas cuentas vigentes quedan sin control y oculta el correlativo', () => {
    expect(
      avisoRetiro('Centro', {
        total: 5,
        porEstado: { ACTIVA: 3, ELIMINADA: 2 },
      }),
    ).toContain('Tiene 3 cuentas PPPoE');
    expect(nombreVisible({ nombre: 'Centro [DESACTIVADO-02]' })).toBe('Centro');
  });
});
