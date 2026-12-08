import { consecuencia, sigueAbierto } from './autorizacion-datos';

describe('aprobación de una baja', () => {
  it('el diálogo sigue abierto solo si se puede corregir ahí', () => {
    const error = (status: number, codigo: string) => ({ status, error: { codigo, message: 'x' } });

    expect(sigueAbierto(error(403, 'REAUTENTICACION_INVALIDA'))).toBe(true);
    expect(sigueAbierto(error(409, 'CLIENTE_DESINSTALACION_PPPOE_CONFLICTO'))).toBe(false);
    expect(sigueAbierto(error(502, 'ROUTER_SIN_RESPUESTA'))).toBe(false);
  });

  it('avisa que corta ahora y qué queda pendiente', () => {
    const aviso = consecuencia({ autorizacionId: 1, cliente: 'Ana', requiereRetiroEquipo: true });

    expect(aviso).toContain('se corta ahora mismo');
    expect(aviso).toContain('equipo');
  });
});
