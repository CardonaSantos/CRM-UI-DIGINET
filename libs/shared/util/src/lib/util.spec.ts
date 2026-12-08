import { describeError, toApiError } from './api-error';
import { fromDayString, fromMonthString, toDayString, toMonthString } from './dates';
import { toHttpParams, toPageQuery } from './http-params';

const http = (status: number, error: unknown) => ({ status, error });

describe('toApiError / describeError', () => {
  it('lee el contrato del servidor y muestra su message sin cambios', () => {
    const e = toApiError(
      http(409, { codigo: 'PAGO_BOLETA_DUPLICADA', message: 'La boleta ya existe.', requestId: 'r-1' }),
    );
    expect(e).toMatchObject({ status: 409, codigo: 'PAGO_BOLETA_DUPLICADA', requestId: 'r-1' });
    expect(describeError(e)).toEqual({ level: 'warning', title: 'La boleta ya existe.', description: undefined });
  });

  it('detalla los campos en un error de validación', () => {
    const e = toApiError(
      http(400, {
        codigo: 'VALIDACION',
        message: 'Hay datos inválidos en la solicitud.',
        campos: [{ campo: 'nombre', mensajes: ['Requerido'] }],
      }),
    );
    expect(describeError(e).description).toBe('nombre: Requerido');
  });

  it('en un 500 es error y muestra el código de soporte', () => {
    const view = describeError(toApiError(http(500, { message: 'Error interno', requestId: 'abc-123' })));
    expect(view).toEqual({ level: 'error', title: 'Error interno', description: 'Código de soporte: abc-123' });
  });

  it('sin respuesta o sin cuerpo útil usa un texto propio', () => {
    expect(toApiError(http(0, null)).message).toBe('No se pudo conectar con el servidor');
    expect(toApiError(http(502, '<html>')).message).toBe('Ocurrió un error inesperado');
    expect(toApiError(new Error('interno de JS')).message).toBe('Ocurrió un error inesperado');
  });
});

describe('días de calendario', () => {
  it('no se corren de día al ir y volver', () => {
    const date = fromDayString('2026-11-30');
    expect(date?.getDate()).toBe(30);
    expect(date && toDayString(date)).toBe('2026-11-30');
  });

  it('rechaza días imposibles y otros formatos', () => {
    expect(fromDayString('2026-02-31')).toBeNull();
    expect(fromDayString('30/11/2026')).toBeNull();
  });
});

describe('toHttpParams', () => {
  it('omite vacíos, repite arreglos y manda fechas como día', () => {
    expect(
      toHttpParams({
        search: '  ',
        estado: undefined,
        clienteId: null,
        sinTecnico: false,
        tecnicoIds: [1, 2],
        sectorIds: [],
        desde: new Date(2026, 10, 3),
        page: 1,
      }),
    ).toEqual({ sinTecnico: 'false', tecnicoIds: ['1', '2'], desde: '2026-11-03', page: '1' });
  });

  it('traduce la paginación de la tabla y respeta el máximo', () => {
    expect(toPageQuery({ pageIndex: 2, pageSize: 500 })).toEqual({ page: 3, limit: 100 });
  });
});
describe('meses', () => {
  it('van y vuelven como YYYY-MM, sin saltar de mes', () => {
    expect(toMonthString(new Date(2026, 11, 31, 23, 59))).toBe('2026-12');
    expect(fromMonthString('2026-03')).toEqual(new Date(2026, 2, 1));
    expect(fromMonthString('2026-13')).toBeNull();
    expect(fromMonthString('2026-03-05')).toBeNull();
  });
});
