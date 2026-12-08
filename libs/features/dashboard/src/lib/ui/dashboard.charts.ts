/**
 * Opciones de ECharts del dashboard (guía de dashboards §5). Las filas del
 * servidor van como `dataset.source`; aquí solo se dice cómo pintarlas.
 */
import {
  type AppChartOptions,
  formatCompactNumber,
  formatMoney,
  formatNumber,
  formatPeriodKey,
} from '@nova/app';
import type { ActividadTickets, FacturacionMensual } from '../data-access/dashboard.models';

export interface Serie {
  /** Campo de la fila. */
  campo: string;
  nombre: string;
  type?: 'bar' | 'line';
  stack?: string;
}

interface ChartInput {
  source: readonly object[];
  /** Campo con el texto de cada categoría. */
  categoria: string;
  series: readonly Serie[];
  money?: boolean;
}

const valueText = (money: boolean) => (value: unknown) =>
  typeof value !== 'number' ? '—' : money ? formatMoney(value) : formatNumber(value);

function base({ source, series, money = false }: ChartInput, trigger: 'axis' | 'item' = 'axis') {
  const legend = series.length > 1;
  return {
    dataset: { source },
    tooltip: { trigger, valueFormatter: valueText(money), axisPointer: { type: 'shadow' } },
    // Leyenda solo desde 2 series, desplazable para que no pise el eje en móvil.
    ...(legend ? { legend: { type: 'scroll', bottom: 0 } } : {}),
    grid: { left: 8, right: 16, top: 12, bottom: legend ? 56 : 8 },
  };
}

const valueAxis = (money: boolean) => ({
  type: 'value',
  minInterval: money ? undefined : 1,
  axisLabel: { formatter: (v: number) => formatCompactNumber(v) },
});

/** Barras o líneas sobre un eje de tiempo o de categorías ordenadas. */
export function columnas(input: ChartInput): AppChartOptions {
  return {
    ...base(input),
    xAxis: { type: 'category' },
    yAxis: valueAxis(!!input.money),
    series: input.series.map(({ campo, nombre, type = 'bar', stack }) => ({
      name: nombre,
      type,
      stack,
      barMaxWidth: 28,
      // Un mes sin dato es un hueco, no un cero.
      connectNulls: false,
      encode: { x: input.categoria, y: campo },
    })),
  };
}

/** Barras horizontales: partes de un total, en el orden que manda el servidor. */
export function barras(input: ChartInput): AppChartOptions {
  return {
    ...base(input),
    xAxis: valueAxis(!!input.money),
    yAxis: { type: 'category', inverse: true, axisLabel: { width: 130, overflow: 'truncate' } },
    series: input.series.map(({ campo, nombre, stack }) => ({
      name: nombre,
      type: 'bar',
      stack,
      barMaxWidth: 22,
      encode: { x: campo, y: input.categoria },
    })),
  };
}

/** Alto de unas barras horizontales según cuántas filas llegan. */
export function altoBarras(filas: number, series = 1): string {
  return `${Math.max(14, filas * (series > 1 ? 2.75 : 2) + 4)}rem`;
}

/** Facturado frente a cobrado por mes; `pendiente` agrega su línea. */
export function facturadoYCobrado(data: FacturacionMensual, { pendiente = false } = {}): AppChartOptions {
  const series: Serie[] = [
    { campo: 'facturado', nombre: 'Facturado' },
    { campo: 'cobrado', nombre: 'Cobrado' },
  ];
  if (pendiente) series.push({ campo: 'pendiente', nombre: 'Pendiente', type: 'line' });
  return columnas({
    source: data.meses.map((m) => ({ ...m, etiqueta: formatPeriodKey(m.mes) })),
    categoria: 'etiqueta',
    money: true,
    series,
  });
}

export function creadosYResueltos(data: ActividadTickets): AppChartOptions {
  return columnas({
    source: data.actividad.map((p) => ({ ...p, etiqueta: formatPeriodKey(p.periodo) })),
    categoria: 'etiqueta',
    series: [
      { campo: 'creados', nombre: 'Creados', type: 'line' },
      { campo: 'resueltos', nombre: 'Resueltos', type: 'line' },
    ],
  });
}
