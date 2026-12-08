import type { InstalacionDetalle } from '../data-access/instalaciones.models';
import { queDe, quienDe } from './historial-datos';
import { datosTrabajo, totalCostos, vistas } from './instalacion-datos';

describe('datos de instalaciones', () => {
  it('las vistas traen sus conteos y el total', () => {
    const porEstado = { PROGRAMADA: 2, REPROGRAMADA: 0, EN_PROCESO: 1, COMPLETADA: 4, CANCELADA: 0, FALLIDA: 0 };
    const r = vistas({ porEstado, total: 7 });
    expect(r[0]).toMatchObject({ value: 'todas', badge: 7 });
    expect(r.find((v) => v.value === 'EN_PROCESO')?.badge).toBe(1);
  });

  it('suma los costos y omite los textos vacíos', () => {
    const costos = { costoInstalacion: 300, costoMateriales: 50.5, costoManoObra: 0, costoOtros: 10, montoCobradoCliente: 200, notas: null };
    expect(totalCostos({ costos } as InstalacionDetalle)).toBe(360.5);
    expect(datosTrabajo({ estado: 'CANCELADA', motivo: 'Se mudó', descripcion: null, observaciones: null, resultado: null } as InstalacionDetalle)).toEqual([{ label: 'Motivo de la cancelación', value: 'Se mudó', wide: true }]);
  });

  it('el historial dice qué pasó y quién', () => {
    const r = {
      tipoRegistro: 'OPERACION' as const,
      fecha: '2026-12-04T15:00:00.000Z',
      operacion: { id: 1, tipo: 'ACTIVAR_SECRET' as const, estado: 'FALLIDA' as const, numeroIntento: 2, errorMensaje: 'Sin respuesta' },
      actores: { iniciadoPor: null },
    };
    expect(queDe(r)).toBe('Activación del servicio (intento 2): Sin respuesta');
    expect(quienDe(r)).toBe('El sistema');
  });
});
