import { type AppChartOptions, formatDate } from '@nova/app';
import type { ResueltosPorDia } from '@nova/core/tickets';

/** El globo de ECharts es HTML: un nombre no puede colar etiquetas. */
const escapar = (texto: string) => texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const tickets = (n: number) => `${n} ${n === 1 ? 'ticket' : 'tickets'}`;

/** Lo que dice el globo de un día: el total real y cuántos resolvió cada quien. */
export function detalleDelDia(datos: ResueltosPorDia, indice: number): string {
  const dia = datos.dias[indice];
  if (!dia) return '';
  const nombres = new Map(datos.tecnicos.map((t) => [t.id, t.nombre]));
  const reparto = [...dia.porTecnico]
    .sort((a, b) => b.resueltos - a.resueltos)
    .map((p) => `${escapar(nombres.get(p.tecnicoId) ?? 'Sin nombre')}: ${p.resueltos}`);
  return [`<strong>${formatDate(dia.fecha)}</strong>`, tickets(dia.total), ...reparto].join('<br>');
}

export function resueltosDe(datos: ResueltosPorDia, tecnicoId: number | null): number[] {
  return datos.dias.map((d) => (tecnicoId === null ? d.total : (d.porTecnico.find((p) => p.tecnicoId === tecnicoId)?.resueltos ?? 0)));
}

/**
 * Una barra por día con el total real. No se apila por técnico: un ticket compartido
 * contaría dos veces. Con un técnico elegido, las barras son solo las suyas.
 */
export function graficaDiaria(datos: ResueltosPorDia, tecnicoId: number | null): AppChartOptions {
  const elegido = datos.tecnicos.find((t) => t.id === tecnicoId);
  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (puntos: { dataIndex: number }[]) => detalleDelDia(datos, puntos[0]?.dataIndex ?? -1),
    },
    grid: { left: 8, right: 16, top: 12, bottom: 8 },
    xAxis: { type: 'category', data: datos.dias.map((d) => String(Number(d.fecha.slice(8)))) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{ name: elegido?.nombre ?? 'Resueltos', type: 'bar', barMaxWidth: 28, data: resueltosDe(datos, elegido?.id ?? null) }],
  };
}
