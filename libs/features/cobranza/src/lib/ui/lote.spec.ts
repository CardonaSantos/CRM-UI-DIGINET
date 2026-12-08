import type { LoteCorte, RenglonCorte } from '../data-access/lotes.models';
import { sePuedeAprobar, sePuedeCancelarLote, sePuedeExcluir, sePuedeReintentar } from './lote-datos';

const lote = (estado: string) => ({ estado }) as LoteCorte;
const renglon = (estado: string) => ({ estado }) as RenglonCorte;

describe('Lotes de corte', () => {
  it('ofrece cada acción solo en los estados que admite el servidor', () => {
    expect(sePuedeAprobar(lote('PENDIENTE_APROBACION'))).toBe(true);
    expect(sePuedeAprobar(lote('APROBADO'))).toBe(false);
    expect(sePuedeCancelarLote(lote('EN_EJECUCION'))).toBe(false);
    expect(sePuedeExcluir(lote('PENDIENTE_APROBACION'), renglon('PENDIENTE'))).toBe(true);
    expect(sePuedeExcluir(lote('APROBADO'), renglon('SUSPENDIDO'))).toBe(false);
    expect(sePuedeReintentar(lote('COMPLETADO_CON_PENDIENTES'), renglon('BLOQUEADO_ROUTER'))).toBe(true);
    expect(sePuedeReintentar(lote('PENDIENTE_APROBACION'), renglon('FALLIDO'))).toBe(false);
  });
});
