import type { Destinatario } from '../data-access/campanas.models';
import type { Plantilla } from '../data-access/whatsapp.models';
import {
  costoAproximado,
  motivoNoEnviable,
  resumenEnvio,
} from './campana-datos';

const plantilla = (text: string, category = 'MARKETING'): Plantilla => ({
  id: '1',
  name: 'p',
  status: 'APPROVED',
  category,
  language: 'es',
  components: [{ type: 'BODY', text }],
});
const cliente = (id: number, telefono: string | null) =>
  ({ id, telefono }) as Destinatario;

describe('datos de una campaña', () => {
  it('descarta lo que el servidor no envía', () => {
    expect(motivoNoEnviable(plantilla('Aviso'))).toBeNull();
    expect(motivoNoEnviable(plantilla('Hola {{1}}'))).toBe('lleva variables');
  });

  it('cuenta un mensaje por número distinto', () => {
    expect(
      resumenEnvio([
        cliente(1, '5555-0001, 5555 0002'),
        cliente(2, '+502 55550001'),
        cliente(3, 'sin número'),
        cliente(4, null),
      ]),
    ).toEqual({ clientes: 4, mensajes: 2, sinTelefono: 2 });
  });

  it('estima el costo solo si hay tarifa', () => {
    const tarifas = { moneda: 'USD', marketing: 0.05, servicio: null };
    expect(costoAproximado(plantilla('x'), 200, tarifas)).toContain('10.00');
    expect(costoAproximado(plantilla('x', 'UTILITY'), 200, tarifas)).toBeNull();
  });
});
