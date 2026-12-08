import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  AppAlert,
  AppGrid,
  AppSpan,
  type AppStatItem,
  formatDate,
  formatDateRange,
  formatMoney,
  formatPeriodKey,
} from '@nova/app';
import {
  injectCobradoPorMetodo,
  injectDeudaAntiguedad,
  injectFacturacionMensual,
} from '../data-access/dashboard.queries';
import { DashboardChartCard } from './chart-card';
import { altoBarras, barras, columnas, facturadoYCobrado } from './dashboard.charts';

/**
 * Orden fijo de los métodos de pago: el color sigue al método y no cambia
 * aunque otro periodo traiga menos o los ordene distinto.
 */
const METODOS = ['EFECTIVO', 'DEPOSITO', 'TARJETA', 'PAYPAL', 'OTRO', 'PENDIENTE'];

const conEtiqueta = <T extends { mes: string }>(filas: readonly T[]) =>
  filas.map((fila) => ({ ...fila, etiqueta: formatPeriodKey(fila.mes) }));

@Component({
  selector: 'nv-dashboard-finanzas-tab',
  imports: [AppGrid, AppSpan, AppAlert, DashboardChartCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, xl: 4 }">
      <nv-dashboard-chart-card
        [appSpan]="{ xl: 4 }"
        title="Facturado y cobrado"
        [description]="periodo()"
        [footnote]="conteos()"
        [query]="facturacion"
        [empty]="facturacion.data()?.meses?.length === 0"
        [totals]="totales()"
        [options]="mensual()"
      />
      <nv-dashboard-chart-card
        [appSpan]="{ xl: 2 }"
        title="Cobrado por método"
        [description]="periodoMetodos()"
        [query]="metodos"
        [empty]="metodos.data()?.metodos?.length === 0"
        emptyTitle="Sin pagos en el periodo"
        [totals]="totalesMetodos()"
        [options]="porMetodo()"
        [height]="altoMetodos()"
      />
      <nv-dashboard-chart-card
        [appSpan]="{ xl: 2 }"
        title="Cobrado por método y mes"
        [description]="periodoMetodos()"
        [query]="metodos"
        [empty]="metodos.data()?.metodos?.length === 0"
        emptyTitle="Sin pagos en el periodo"
        [options]="porMetodoYMes()"
      />
      <nv-dashboard-chart-card
        [appSpan]="{ xl: 4 }"
        title="Antigüedad de la deuda"
        [description]="corte()"
        [query]="deuda"
        [empty]="deuda.data()?.totales?.facturas === 0"
        emptyTitle="No hay deuda pendiente"
        [totals]="totalesDeuda()"
        [options]="tramos()"
      >
        @if (desinstalados(); as aviso) {
          <app-alert nvChartExtra tone="info" title="Deuda de desinstalados, fuera de los tramos">
            {{ aviso }}
          </app-alert>
        }
      </nv-dashboard-chart-card>
    </app-grid>
  `,
})
export class DashboardFinanzasTab {
  readonly meses = input.required<number>();

  protected readonly facturacion = injectFacturacionMensual(() => this.meses());
  protected readonly metodos = injectCobradoPorMetodo(() => this.meses());
  protected readonly deuda = injectDeudaAntiguedad();

  protected readonly periodo = computed(() => this.rango(this.facturacion.data()?.periodo));
  protected readonly periodoMetodos = computed(() => this.rango(this.metodos.data()?.periodo));

  protected readonly totales = computed((): AppStatItem[] => {
    const t = this.facturacion.data()?.totales;
    return [
      { label: 'Facturado', value: t?.facturado, format: 'money' },
      { label: 'Pagado de lo facturado', value: t?.pagado, format: 'money' },
      { label: 'Pendiente', value: t?.pendiente, format: 'money' },
      { label: 'Cobrado en el periodo', value: t?.cobrado, format: 'money' },
    ];
  });

  protected readonly conteos = computed(() => {
    const t = this.facturacion.data()?.totales;
    return t ? `${t.facturas} facturas · ${t.pagos} pagos` : undefined;
  });

  protected readonly mensual = computed(() => {
    const data = this.facturacion.data();
    return data ? facturadoYCobrado(data, { pendiente: true }) : null;
  });

  protected readonly totalesMetodos = computed((): AppStatItem[] => {
    const t = this.metodos.data()?.totales;
    return [
      { label: 'Cobrado', value: t?.monto, format: 'money' },
      { label: 'Pagos', value: t?.pagos },
    ];
  });

  protected readonly porMetodo = computed(() => {
    const data = this.metodos.data();
    return data
      ? barras({
          source: data.metodos,
          categoria: 'nombre',
          money: true,
          series: [{ campo: 'monto', nombre: 'Cobrado' }],
        })
      : null;
  });

  protected readonly altoMetodos = computed(() => altoBarras(this.metodos.data()?.metodos.length ?? 0));

  protected readonly porMetodoYMes = computed(() => {
    const data = this.metodos.data();
    if (!data) return null;
    const nombres = new Map(data.metodos.map((m) => [m.metodo, m.nombre]));
    const orden = [...METODOS, ...[...nombres.keys()].filter((m) => !METODOS.includes(m))];
    const opciones = columnas({
      source: conEtiqueta(data.meses),
      categoria: 'etiqueta',
      money: true,
      // Los métodos sin pagos quedan como serie vacía para no correr los colores.
      series: orden.map((metodo) => ({ campo: metodo, nombre: nombres.get(metodo) ?? metodo, stack: 'total' })),
    });
    return { ...opciones, legend: { type: 'scroll', bottom: 0, data: orden.flatMap((m) => nombres.get(m) ?? []) } };
  });

  protected readonly corte = computed(() => {
    const corte = this.deuda.data()?.corte;
    return corte ? `Al ${formatDate(corte)}` : undefined;
  });

  protected readonly totalesDeuda = computed((): AppStatItem[] => {
    const t = this.deuda.data()?.totales;
    return [
      { label: 'Deuda', value: t?.monto, format: 'money' },
      { label: 'Vencida', value: t?.vencido, format: 'money', tone: t?.vencido ? 'danger' : undefined },
      { label: 'Facturas', value: t?.facturas },
      { label: 'Clientes', value: t?.clientes },
    ];
  });

  protected readonly tramos = computed(() => {
    const data = this.deuda.data();
    return data
      ? columnas({
          source: data.tramos,
          categoria: 'nombre',
          money: true,
          series: [{ campo: 'monto', nombre: 'Deuda' }],
        })
      : null;
  });

  protected readonly desinstalados = computed(() => {
    const d = this.deuda.data()?.desinstalados;
    return d && d.monto > 0 ? `${formatMoney(d.monto)} en ${d.facturas} facturas de ${d.clientes} clientes.` : null;
  });

  private rango(p?: { desde: string; hasta: string }): string | undefined {
    return p ? formatDateRange(p.desde, p.hasta) : undefined;
  }
}
