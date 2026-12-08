import { Injector, runInInjectionContext, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, submit } from '@angular/forms/signals';
import { serverFieldErrors } from './server-errors';

const apiError = {
  status: 400,
  error: {
    codigo: 'VALIDACION',
    message: 'Hay datos inválidos en la solicitud.',
    campos: [
      { campo: 'nombre', mensajes: ['Requerido'] },
      { campo: 'costos.manoObra', mensajes: ['Debe ser 0 o mayor'] },
      { campo: 'zonaFacturacionId', mensajes: ['No existe'] },
      { campo: 'noEstaEnElFormulario', mensajes: ['x'] },
    ],
  },
};

const inContext = <T>(fn: () => T) => runInInjectionContext(TestBed.inject(Injector), fn);

describe('serverFieldErrors', () => {
  it('marca cada input con el mensaje del servidor, con rutas y alias', async () => {
    const f = inContext(() => form(signal({ nombre: '', zona: 0, costos: { manoObra: -1 } })));

    await submit(f, async () => serverFieldErrors(f, apiError, { zonaFacturacionId: 'zona' }));

    expect(f.nombre().errors()[0].message).toBe('Requerido');
    expect(f.costos.manoObra().errors()[0].message).toBe('Debe ser 0 o mayor');
    expect(f.zona().errors()[0].message).toBe('No existe');
    expect(f().errors()).toEqual([]);
  });

  it('sin campos no devuelve errores', () => {
    const f = inContext(() => form(signal({ nombre: '' })));
    expect(serverFieldErrors(f, { status: 409, error: { message: 'x' } })).toBeUndefined();
  });
});
