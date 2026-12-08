import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { injectRoutersOpciones } from '@nova/core/catalogs';
import { TIPO_OPERACION, type TipoOperacion } from '@nova/core/operaciones';
import { fromDayString, toDayString } from '@nova/shared/util';
import { ORIGEN_PPPOE, type OrigenPppoe } from '../data-access/auditoria.models';
import { ORIGENES_OPERACION, TIPOS_OPERACION } from '../data-access/operaciones.models';

export interface OperacionFiltrosUrl {
  tipo?: TipoOperacion | null;
  origen?: OrigenPppoe | null;
  mikrotikRouterId?: number | null;
  fechaDesde?: string | null;
  fechaHasta?: string | null;
}

@Component({
  selector: 'nv-operacion-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4' },
  template: `
    <app-combobox class="min-w-0" inputId="filtro-tipo" placeholder="Operación" [options]="tipos" [value]="value().tipo ?? null" (valueChange)="changed.emit({ tipo: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-origen" placeholder="Origen" [options]="origenes" [value]="value().origen ?? null" (valueChange)="changed.emit({ origen: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-router" placeholder="Router" [options]="routerOpciones()" [loading]="routers.isLoading()" [value]="value().mikrotikRouterId ?? null" (valueChange)="changed.emit({ mikrotikRouterId: $event })" />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-dias" placeholder="Entre qué días" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().fechaDesde || value().fechaHasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class OperacionFiltros {
  readonly value = input.required<OperacionFiltrosUrl>();
  readonly changed = output<OperacionFiltrosUrl>();

  protected readonly tipos = TIPOS_OPERACION.map((value) => ({ value, label: TIPO_OPERACION[value] }));
  protected readonly origenes = ORIGENES_OPERACION.map((value) => ({ value, label: ORIGEN_PPPOE[value] }));
  protected readonly routers = injectRoutersOpciones();
  protected readonly routerOpciones = computed(() => (this.routers.data() ?? []).map((r) => ({ value: r.id, label: r.nombre })));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().fechaDesde);
    const hasta = fromDayString(this.value().fechaHasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ fechaDesde: rango ? toDayString(rango[0]) : null, fechaHasta: rango ? toDayString(rango[1]) : null });
  }
}
