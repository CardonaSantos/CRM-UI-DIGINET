import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppDateRange, type AppDateRangeValue, AppField, type AppOption, AppSelect } from '@nova/app';
import { fromDayString, toDayString } from '@nova/shared/util';
import type { PresetActividad } from '../data-access/dashboard.models';

export const MESES = ['6', '12', '24', '36'] as const;
export type Meses = (typeof MESES)[number];

export interface DashboardFiltrosValue {
  meses: Meses;
  preset: PresetActividad;
  desde: string | null;
  hasta: string | null;
}

const OPCIONES_MESES: AppOption<Meses>[] = MESES.map((n) => ({ value: n, label: `Últimos ${n} meses` }));

const OPCIONES_PRESET: AppOption<PresetActividad>[] = [
  { value: '7D', label: 'Últimos 7 días' },
  { value: '30D', label: 'Últimos 30 días' },
  { value: '12M', label: 'Últimos 12 meses' },
  { value: 'HISTORICO', label: 'Histórico' },
  { value: 'CUSTOM', label: 'Rango personalizado' },
];

/** Filtros que afectan a toda la pestaña (guía de dashboards §3). */
@Component({
  selector: 'nv-dashboard-filtros',
  imports: [AppField, AppSelect, AppDateRange],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-wrap items-end gap-3' },
  template: `
    @if (modo() === 'meses') {
      <app-field class="w-52" label="Periodo" for="dashboard-meses">
        <app-select
          inputId="dashboard-meses"
          [options]="meses"
          [value]="value().meses"
          (valueChange)="$event && changed.emit({ meses: $event })"
        />
      </app-field>
    } @else {
      <app-field class="w-52" label="Tickets" for="dashboard-preset">
        <app-select
          inputId="dashboard-preset"
          [options]="presets"
          [value]="value().preset"
          (valueChange)="$event && changed.emit({ preset: $event })"
        />
      </app-field>
      @if (value().preset === 'CUSTOM') {
        <app-field class="w-64" label="Desde – hasta" for="dashboard-rango">
          <app-date-range inputId="dashboard-rango" [value]="rango()" [maxDate]="hoy" (valueChange)="elegir($event)" />
        </app-field>
      }
    }
  `,
})
export class DashboardFiltros {
  readonly modo = input.required<'meses' | 'tickets'>();
  readonly value = input.required<DashboardFiltrosValue>();
  readonly changed = output<Partial<DashboardFiltrosValue>>();

  protected readonly meses = OPCIONES_MESES;
  protected readonly presets = OPCIONES_PRESET;
  /** El servidor rechaza un `hasta` posterior a hoy. */
  protected readonly hoy = new Date();

  protected readonly rango = computed((): AppDateRangeValue => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegir(rango: AppDateRangeValue): void {
    this.changed.emit({
      desde: rango ? toDayString(rango[0]) : null,
      hasta: rango ? toDayString(rango[1]) : null,
    });
  }
}
