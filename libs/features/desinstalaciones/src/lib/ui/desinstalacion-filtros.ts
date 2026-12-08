import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { fromDayString, toDayString } from '@nova/shared/util';
import { MOTIVOS_DESINSTALACION, MOTIVO_DESINSTALACION, type MotivoDesinstalacion, TIPOS_DESINSTALACION, TIPO_DESINSTALACION, type TipoDesinstalacion } from '../data-access/desinstalaciones.models';

export interface DesinstalacionFiltro {
  tipo?: TipoDesinstalacion | null;
  motivo?: MotivoDesinstalacion | null;
  desde?: string | null;
  hasta?: string | null;
}

/** Por qué, de qué tipo y para cuándo está programada. */
@Component({
  selector: 'nv-desinstalacion-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox class="min-w-0" inputId="filtro-motivo" placeholder="Motivo" [options]="motivos" [value]="value().motivo ?? null" (valueChange)="changed.emit({ motivo: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-tipo" placeholder="Tipo" [options]="tipos" [value]="value().tipo ?? null" (valueChange)="changed.emit({ tipo: $event })" />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-programadas" placeholder="Fechas programadas" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().desde || value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class DesinstalacionFiltros {
  readonly value = input.required<DesinstalacionFiltro>();
  readonly changed = output<DesinstalacionFiltro>();

  protected readonly motivos = MOTIVOS_DESINSTALACION.map((m) => ({ value: m, label: MOTIVO_DESINSTALACION[m] }));
  protected readonly tipos = TIPOS_DESINSTALACION.map((t) => ({ value: t, label: TIPO_DESINSTALACION[t] }));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }
}
