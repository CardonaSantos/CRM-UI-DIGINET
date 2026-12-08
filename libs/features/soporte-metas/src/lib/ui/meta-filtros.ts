import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppCombobox, AppDateRange, type AppDateRangeValue } from '@nova/app';
import { fromDayString, toDayString } from '@nova/shared/util';
import { injectTecnicosDeMeta } from './tecnicos';

export interface MetaFiltro {
  tecnicoId?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

@Component({
  selector: 'nv-meta-filtros',
  imports: [AppCombobox, AppDateRange],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <app-combobox
      class="md:w-52"
      inputId="filtro-tecnico"
      placeholder="Técnico"
      [options]="tecnicos.opciones()"
      [loading]="tecnicos.isLoading()"
      [value]="value().tecnicoId ?? null"
      (valueChange)="changed.emit({ tecnicoId: $event })"
    />
    <app-date-range class="md:w-64" inputId="filtro-rango" placeholder="Entre fechas" [value]="rango()" (valueChange)="elegirRango($event)" />
  `,
})
export class MetaFiltros {
  readonly value = input.required<MetaFiltro>();
  readonly changed = output<MetaFiltro>();

  protected readonly tecnicos = injectTecnicosDeMeta();

  protected readonly rango = computed((): AppDateRangeValue => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }
}
