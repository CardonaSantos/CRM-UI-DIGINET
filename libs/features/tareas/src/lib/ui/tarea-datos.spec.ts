import { avisoDeResultado, estadoDe, nombreDato, nombreTarea, valorDato } from './tarea-datos';

describe('tarea-datos', () => {
  it('da nombre legible a las tareas y a los datos del resumen', () => {
    expect(nombreTarea('LIMPIEZA_SESIONES')).toBe('Limpieza sesiones');
    expect(nombreDato('intentosFallidos')).toBe('Intentos fallidos');
  });

  it('una ejecución abandonada se dice abandonada', () => {
    expect(estadoDe({ estado: 'EJECUTANDO', abandonada: true })).toBe('ABANDONADA');
    expect(estadoDe({ estado: 'COMPLETADA', abandonada: false })).toBe('COMPLETADA');
  });

  it('explica una tarea omitida y una con errores', () => {
    const base = { motivo: null, ejecucionId: 1, estado: null, errorCodigo: null } as const;
    expect(avisoDeResultado({ ...base, resultado: 'OMITIDA', motivo: 'COMPLETADA' }).texto).toContain('Ya se hizo hoy');
    expect(avisoDeResultado({ ...base, resultado: 'EJECUTADA', estado: 'COMPLETADA_CON_ERRORES' }).tono).toBe('warning');
    expect(avisoDeResultado({ ...base, resultado: 'EJECUTADA', estado: 'COMPLETADA' }).tono).toBe('success');
  });

  it('no confunde null con cero', () => {
    expect(valorDato(null)).toBe('—');
    expect(valorDato(0)).toBe(0);
  });
});
