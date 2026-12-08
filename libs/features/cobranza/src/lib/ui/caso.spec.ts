import type { CasoMoraDetalle, CasosContadores } from '../data-access/cobranza.models';
import { sePuedeCancelar } from './caso-datos';
import { vistasCasos } from './caso-vistas';

describe('Casos de mora', () => {
  it('solo ofrece cancelar lo abierto o lo listado en solo lista, y suma las etapas en curso', () => {
    const caso = (estado: string, simulado: boolean) => ({ estado, simulado }) as CasoMoraDetalle;
    expect(sePuedeCancelar(caso('ABIERTO', false))).toBe(true);
    expect(sePuedeCancelar(caso('EN_COLA', true))).toBe(true);
    expect(sePuedeCancelar(caso('EN_COLA', false))).toBe(false);

    const cifra = (cantidad: number) => ({ cantidad, montoVencido: 0 });
    const porEstado = { ABIERTO: cifra(3), EN_COLA: cifra(2), SUSPENDIDO: cifra(1), RESUELTO: cifra(4), CANCELADO: cifra(0) };
    const vistas = vistasCasos({ porEstado, total: cifra(10) } as CasosContadores);
    expect(vistas.map((v) => v.badge)).toEqual([6, 3, 2, 1, 4, 0, 10]);
  });
});
