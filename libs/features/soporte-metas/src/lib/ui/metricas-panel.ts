import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import {
  AppCard,
  AppChart,
  AppCombobox,
  AppDataReady,
  AppDataState,
  AppSkeleton,
  AppStatGroup,
  type AppStatItem,
  formatDateRange,
  injectUrlState,
  urlId,
} from '@nova/app';
import { injectResueltosPorDia, injectResumenMetricasTickets } from '@nova/core/tickets';
import { graficaDiaria } from './metricas.charts';
import { RendimientoTabla } from './rendimiento-tabla';

/** Situación de hoy, resueltos por día y rendimiento de cada técnico en el mes. */
@Component({
  selector: 'nv-metricas-panel',
  imports: [AppCard, AppStatGroup, AppCombobox, AppDataState, AppDataReady, AppChart, AppSkeleton, RendimientoTabla],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <app-card title="Hoy" description="Cómo están los tickets ahora, sin importar el mes">
      @if (resumen.isError() && !resumen.data()) {
        <app-data-state [query]="resumen" />
      } @else {
        <app-stat-group [items]="hoy()" [loading]="resumen.isPending()" />
      }
    </app-card>

    <app-card title="Resueltos por día" [description]="periodo()" [footnote]="aviso()">
      <app-combobox
        class="w-full sm:w-56 sm:self-end"
        inputId="grafica-tecnico"
        placeholder="Todos los técnicos"
        [options]="tecnicos()"
        [value]="filtro.value().tecnico"
        (valueChange)="filtro.patch({ tecnico: $event })"
      />
      <app-data-state [query]="porDia" loadingShape="block" [empty]="sinResueltos()" emptyTitle="Sin tickets resueltos en el mes">
        <ng-template appDataReady>
          @if (grafica(); as opciones) {
            @defer (on viewport) {
              <app-chart [options]="opciones" ariaLabel="Tickets resueltos por día" height="16rem" />
            } @placeholder {
              <app-skeleton shape="block" />
            }
          }
        </ng-template>
      </app-data-state>
    </app-card>

    <nv-rendimiento-tabla [filas]="resumen.data()?.tecnicos ?? []" [query]="resumen" />
  `,
})
export class MetricasPanel {
  /** `YYYY-MM`; `null`: el mes en curso. */
  readonly mes = input<string | null>(null);

  protected readonly filtro = injectUrlState({ tecnico: urlId() });
  protected readonly resumen = injectResumenMetricasTickets(() => this.mes() ?? undefined);
  protected readonly porDia = injectResueltosPorDia(() => this.mes() ?? undefined);

  protected readonly hoy = computed((): AppStatItem[] => {
    const a = this.resumen.data()?.ahora;
    return [
      { label: 'Activos', value: a?.activos, link: '/tickets' },
      { label: 'En proceso', value: a?.enProceso, link: '/tickets', queryParams: { bandeja: 'EN_PROCESO' } },
      { label: 'Asignados hoy', value: a?.asignadosHoy },
      { label: 'Resueltos hoy', value: a?.resueltosHoy },
    ];
  });

  protected readonly periodo = computed(() => {
    const r = this.resumen.data();
    return r ? `${formatDateRange(r.desde, r.hasta)} · ${r.resueltosDelMes} resueltos en el mes` : undefined;
  });

  protected readonly aviso = computed(() => {
    const r = this.resumen.data();
    return r && r.diasTranscurridos > 0 && r.diasTranscurridos < r.diasTotales
      ? `El mes va a medias: día ${r.diasTranscurridos} de ${r.diasTotales}.`
      : undefined;
  });

  protected readonly tecnicos = computed(() => (this.porDia.data()?.tecnicos ?? []).map((t) => ({ value: t.id, label: t.nombre })));
  protected readonly sinResueltos = computed(() => !!this.porDia.data() && this.porDia.data()?.dias.every((d) => !d.total));
  protected readonly grafica = computed(() => {
    const datos = this.porDia.data();
    return datos ? graficaDiaria(datos, this.filtro.value().tecnico) : null;
  });
}
