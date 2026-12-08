import {
  PLANTILLA_VACIA,
  conEjemplos,
  nombreMeta,
  nuevaPlantilla,
  problemaVariables,
  siguienteVariable,
} from './plantilla-datos';

describe('datos de una plantilla de WhatsApp', () => {
  it('arma el nombre como lo pide Meta', () => {
    expect(nombreMeta('  Aviso de Facturación #2 ')).toBe(
      'aviso_de_facturacion_2',
    );
  });

  it('revisa la numeración de las variables', () => {
    expect(problemaVariables('Hola {{1}}, debes {{2}} {{1}}')).toBeNull();
    expect(problemaVariables('Hola {{2}}')).toMatch('seguidas');
    expect(problemaVariables('Hola {{nombre}}')).toMatch('numeradas');
    expect(siguienteVariable('Hola {{1}}')).toBe('{{2}}');
    expect(conEjemplos('{{1}} y {{2}}', ['Ana', ''])).toBe('Ana y {{2}}');
  });

  it('envía solo las partes usadas y los ejemplos justos', () => {
    const body = nuevaPlantilla({
      ...PLANTILLA_VACIA,
      name: 'Aviso',
      cuerpo: 'Hola {{1}}',
      ejemplos: ['Ana', 'sobra'],
      botones: [{ type: 'PHONE_NUMBER', text: 'Llamar', valor: '+502 5555' }],
    });
    expect(body.components).toEqual([
      { type: 'BODY', text: 'Hola {{1}}', example: { body_text: [['Ana']] } },
      {
        type: 'BUTTONS',
        buttons: [
          { type: 'PHONE_NUMBER', text: 'Llamar', phone_number: '+5025555' },
        ],
      },
    ]);
  });
});
