import type { RegistroAuditoria } from '../data-access/auditoria.models';
import { cambioDeEstado, datosRegistro } from './auditoria-datos';

describe('Bitácora PPPoE', () => {
  it('muestra el cambio de estado y omite lo que el registro no trae', () => {
    const registro = {
      creadoEn: '2026-12-04T15:00:00.000Z',
      origen: 'COBRANZA_AUTOMATICA',
      estadoCuentaAnterior: 'ACTIVA',
      estadoCuentaNuevo: 'SUSPENDIDA',
      operadorNombreSnapshot: null,
      operador: null,
      perfilHomologacion: null,
      operacion: null,
    } as unknown as RegistroAuditoria;

    expect(cambioDeEstado(registro)).toBe('Activa → Suspendida');
    expect(datosRegistro(registro).map((d) => d.label)).toEqual(['Cuándo', 'Quién', 'Estado de la cuenta']);
    expect(datosRegistro(registro)[1].value).toBe('Cobranza automática');
  });
});
