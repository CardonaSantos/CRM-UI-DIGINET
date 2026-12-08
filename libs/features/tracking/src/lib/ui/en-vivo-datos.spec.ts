import type { TecnicoEnVivo } from '../data-access/tracking.models';
import { aplicarUbicacion, haceCuanto, iniciales, senalDe } from './en-vivo-datos';

const AHORA = Date.parse('2026-12-07T15:00:00Z');
const tecnico = (id: number, recibidoEn: string, estado: 'ACTIVA' | 'FINALIZADA' = 'ACTIVA', telefono?: string | null) =>
  ({
    tecnico: { id, nombre: `Técnico ${id}`, telefono, rol: 'TECNICO', avatarUrl: null },
    tracking: { estado, ultimoHeartbeatEn: recibidoEn },
    ubicacion: { latitud: 15.6, longitud: -91.7, recibidoEn },
  }) as unknown as TecnicoEnVivo;

describe('vista en vivo', () => {
  it('clasifica la señal por minutos sin recibir un punto', () => {
    expect(senalDe(tecnico(1, '2026-12-07T14:58:00Z'), AHORA)).toBe('EN_LINEA');
    expect(senalDe(tecnico(1, '2026-12-07T14:54:00Z'), AHORA)).toBe('DEMORADA');
    expect(senalDe(tecnico(1, '2026-12-07T14:40:00Z'), AHORA)).toBe('SIN_SENAL');
    expect(senalDe(tecnico(1, '2026-12-07T14:59:00Z', 'FINALIZADA'), AHORA)).toBe('CERRADA');
    expect(senalDe({ ...tecnico(1, '2026-12-07T14:59:00Z'), ubicacion: null }, AHORA)).toBe('SIN_PUNTO');
  });

  it('un punto por socket reemplaza la fila y conserva el teléfono', () => {
    const lista = [tecnico(1, '2026-12-07T14:00:00Z', 'ACTIVA', '5555'), tecnico(2, '2026-12-07T14:00:00Z')];
    const nueva = aplicarUbicacion(lista, tecnico(1, '2026-12-07T14:59:00Z'));
    expect(nueva).toHaveLength(2);
    expect(nueva[0].ubicacion?.recibidoEn).toBe('2026-12-07T14:59:00Z');
    expect(nueva[0].tecnico.telefono).toBe('5555');
    expect(aplicarUbicacion(lista, tecnico(3, '2026-12-07T14:59:00Z'))).toHaveLength(3);
  });

  it('da iniciales y tiempos legibles', () => {
    expect(iniciales('SANTOS MIGUEL-2')).toBe('SM');
    expect(iniciales('usuario')).toBe('U');
    expect(haceCuanto(0)).toBe('ahora');
    expect(haceCuanto(125)).toBe('hace 2 h 5 min');
  });
});
