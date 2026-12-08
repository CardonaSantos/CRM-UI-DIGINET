import { creditoBody, creditoInicial } from './credito-form';
import { expedienteBody, expedienteValor } from './expediente-form';

describe('alta de crédito y expediente', () => {
  const hoy = new Date(2026, 11, 7);

  it('lo vacío no viaja y el plazo solo va con frecuencia fija', () => {
    const v = { ...creditoInicial(5, hoy), montoCapital: 3000, plazoCuotas: 6, observaciones: '  ', engancheMonto: 0 };
    expect(creditoBody(v)).toEqual({
      clienteId: 5, montoCapital: 3000, engancheMonto: undefined, engancheFecha: undefined, interesPorcentaje: undefined, interesMoraPorcentaje: undefined,
      interesTipo: 'FIJO', frecuencia: 'MENSUAL', plazoCuotas: 6, fechaInicio: '2026-12-07', origenCredito: undefined, observaciones: undefined, cuotas: undefined,
    });
  });

  it('a medida envía las cuotas y no el plazo', () => {
    const v = { ...creditoInicial(5, hoy), montoCapital: 1000, frecuencia: 'CUSTOM' as const, plazoCuotas: 6, cuotas: [{ fecha: new Date(2027, 0, 15), montoCapital: 1000, montoInteres: null }] };
    const body = creditoBody(v);
    expect(body.plazoCuotas).toBeUndefined();
    expect(body.cuotas).toEqual([{ fechaVencimiento: '2027-01-15', montoCapital: 1000, montoInteres: undefined }]);
  });

  it('el expediente guarda tal como se ve: el detalle de deudas solo con «Sí»', () => {
    const v = { ...expedienteValor(null), fuenteIngresos: ' Tienda ', deudas: 'NO' as const, detalleDeudas: 'ya no aplica', referencias: [{ nombre: ' Ana ', telefono: '5555', relacion: 'Vecina' }] };
    expect(expedienteBody(v)).toEqual({ fuenteIngresos: 'Tienda', tieneDeudas: false, detalleDeudas: undefined, referencias: [{ nombre: 'Ana', telefono: '5555', relacion: 'Vecina' }] });
    expect(expedienteBody(expedienteValor(null)).tieneDeudas).toBeUndefined();
  });
});
