import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  AppAlert,
  AppGrid,
  type AppListItem,
  type AppOption,
  AppSelect,
  AppSpan,
  type AppStatItem,
  formatDate,
  formatDateRange,
  formatMoney,
  formatPeriodKey,
} from '@nova/app';
import type { AgrupacionUbicacion } from '../data-access/dashboard.models';
import {
  injectClientesPorPlan,
  injectClientesPorUbicacion,
  injectEvolucionCartera,
} from '../data-access/dashboard.queries';
import { DashboardChartCard } from './chart-card';
import { altoBarras, barras, columnas } from './dashboard.charts';
import { DashboardListCard } from './list-card';

const AGRUPAR: AppOption<AgrupacionUbicacion>[] = [
  { value: 'ZONA', label: 'Zona de facturación' },
  { value: 'SECTOR', label: 'Sector' },
  { value: 'MUNICIPIO', label: 'Municipio' },
];

@Component({
  selector: 'nv-dashboard-clientes-tab',
  imports: [AppGrid, AppSpan, AppAlert, AppSelect, DashboardChartCard, DashboardListCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, xl: 4 }">
      <nv-dashboard-chart-card
        [appSpan]="{ xl: 2 }"
        title="Clientes por plan"
        [query]="planes"
        [empty]="planes.data()?.planes?.length === 0"
        emptyTitle="No hay clientes con plan"
        [totals]="totalesPlan()"
        [options]="porPlan()"
        [height]="altoPlan()"
      >
        @if (sinFacturar(); as aviso) {
          <app-alert nvChartExtra tone="warning" title="Activos a los que no se les factura">{{ aviso }}</app-alert>
        }
      </nv-dashboard-chart-card>
      <nv-dashboard-list-card
        [appSpan]="{ xl: 2 }"
        title="Ingreso mensual esperado por plan"
        description="Con el precio actual"
        [query]="planes"
        [items]="ingresos()"
        emptyTitle="No hay clientes con plan"
      />

      <nv-dashboard-chart-card
        [appSpan]="{ xl: 4 }"
        title="Clientes por ubicación"
        [description]="corte()"
        [query]="ubicacion"
        [empty]="ubicacion.data()?.grupos?.length === 0"
        emptyTitle="No hay clientes"
        [totals]="totalesUbicacion()"
        [options]="porUbicacion()"
        [height]="altoUbicacion()"
      >
        <div appCardActions>
          <label class="sr-only" for="dashboard-agrupar">Agrupar por</label>
          <app-select
            inputId="dashboard-agrupar"
            [options]="opciones"
            [value]="agrupar()"
            (valueChange)="$event && agruparChange.emit($event)"
          />
        </div>
      </nv-dashboard-chart-card>

      <nv-dashboard-chart-card
        [appSpan]="{ xl: 2 }"
        title="Evolución de clientes"
        [description]="periodo()"
        [query]="evolucion"
        [empty]="sinFotos()"
        emptyTitle="Todavía no hay meses cerrados con datos"
        [options]="clientes()"
      />
      <nv-dashboard-chart-card
        [appSpan]="{ xl: 2 }"
        title="Evolución de la deuda"
        [description]="periodo()"
        [query]="evolucion"
        [empty]="sinFotos()"
        emptyTitle="Todavía no hay meses cerrados con datos"
        [options]="deuda()"
      />
    </app-grid>
  `,
})
export class DashboardClientesTab {
  readonly meses = input.required<number>();
  readonly agrupar = input.required<AgrupacionUbicacion>();
  readonly agruparChange = output<AgrupacionUbicacion>();

  protected readonly opciones = AGRUPAR;
  protected readonly planes = injectClientesPorPlan();
  protected readonly ubicacion = injectClientesPorUbicacion(() => this.agrupar());
  protected readonly evolucion = injectEvolucionCartera(() => this.meses());

  protected readonly totalesPlan = computed((): AppStatItem[] => {
    const t = this.planes.data()?.totales;
    return [
      { label: 'Facturables', value: t?.clientesFacturables },
      { label: 'Suspendidos', value: t?.clientesSuspendidos },
      { label: 'Ingreso esperado', value: t?.ingresoMensualEsperado, format: 'money' },
    ];
  });

  protected readonly porPlan = computed(() => {
    const data = this.planes.data();
    return data
      ? barras({
          source: data.planes,
          categoria: 'nombre',
          series: [
            { campo: 'clientesFacturables', nombre: 'Facturables', stack: 'plan' },
            { campo: 'clientesSuspendidos', nombre: 'Suspendidos', stack: 'plan' },
          ],
        })
      : null;
  });

  protected readonly altoPlan = computed(() => altoBarras(this.planes.data()?.planes.length ?? 0));

  protected readonly ingresos = computed((): AppListItem[] =>
    (this.planes.data()?.planes ?? []).map((p) => ({
      id: p.planId,
      title: p.nombre,
      subtitle: `${formatMoney(p.precio)} · ${p.clientesFacturables} clientes`,
      value: formatMoney(p.ingresoMensualEsperado),
    })),
  );

  protected readonly sinFacturar = computed(() => {
    const s = this.planes.data()?.activosSinFacturar;
    if (!s) return null;
    const partes = [
      [s.sinPlan, 'sin plan'],
      [s.sinZona, 'sin zona de facturación'],
      [s.conFechaDeDesinstalacion, 'con fecha de desinstalación'],
    ] as const;
    return (
      partes
        .filter(([n]) => n > 0)
        .map(([n, motivo]) => `${n} ${motivo}`)
        .join(' · ') || null
    );
  });

  protected readonly corte = computed(() => {
    const corte = this.ubicacion.data()?.corte;
    return corte ? `Al ${formatDate(corte)}` : undefined;
  });

  protected readonly totalesUbicacion = computed((): AppStatItem[] => {
    const t = this.ubicacion.data()?.totales;
    return [
      { label: 'Clientes', value: t?.clientes },
      { label: 'Con deuda vencida', value: t?.clientesConDeudaVencida },
      { label: 'Deuda', value: t?.deuda, format: 'money' },
      { label: 'Deuda vencida', value: t?.deudaVencida, format: 'money' },
    ];
  });

  protected readonly porUbicacion = computed(() => {
    const data = this.ubicacion.data();
    return data
      ? barras({
          source: data.grupos,
          categoria: 'nombre',
          series: [
            { campo: 'clientes', nombre: 'Clientes' },
            { campo: 'clientesConDeudaVencida', nombre: 'Con deuda vencida' },
          ],
        })
      : null;
  });

  protected readonly altoUbicacion = computed(() => altoBarras(this.ubicacion.data()?.grupos.length ?? 0, 2));

  protected readonly periodo = computed(() => {
    const p = this.evolucion.data()?.periodo;
    return p ? formatDateRange(p.desde, p.hasta) : undefined;
  });

  protected readonly sinFotos = computed(() => !!this.evolucion.data()?.meses.every((m) => m.tomadaEn === null));

  private readonly filas = computed(() =>
    this.evolucion.data()?.meses.map((m) => ({ ...m, etiqueta: formatPeriodKey(m.mes) })),
  );

  protected readonly clientes = computed(() => {
    const source = this.filas();
    return source
      ? columnas({
          source,
          categoria: 'etiqueta',
          series: [
            { campo: 'activos', nombre: 'Activos', type: 'line' },
            { campo: 'suspendidos', nombre: 'Suspendidos', type: 'line' },
            { campo: 'atrasados', nombre: 'Atrasados', type: 'line' },
            { campo: 'morosos', nombre: 'Morosos', type: 'line' },
            { campo: 'desinstalados', nombre: 'Desinstalados', type: 'line' },
          ],
        })
      : null;
  });

  protected readonly deuda = computed(() => {
    const source = this.filas();
    return source
      ? columnas({
          source,
          categoria: 'etiqueta',
          money: true,
          series: [
            { campo: 'deuda', nombre: 'Deuda', type: 'line' },
            { campo: 'deudaVencida', nombre: 'Vencida', type: 'line' },
            { campo: 'deudaDesinstalados', nombre: 'De desinstalados', type: 'line' },
          ],
        })
      : null;
  });
}
