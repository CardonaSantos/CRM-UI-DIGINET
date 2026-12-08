import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { fromDayString, toDayString } from '@nova/shared/util';
import { ESTADOS_EJECUCION, type EstadoEjecucion } from '../data-access/tareas.models';
import { ESTADO_EJECUCION } from './tarea-datos';

export interface EjecucionFiltros {
  estado?: EstadoEjecucion;
  zonaId?: number;
  desde?: string;
  hasta?: string;
}

/** Cómo terminó, de qué zona y de qué días. */
@Component({
  selector: 'nv-ejecucion-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox
      class="min-w-0"
      inputId="filtro-estado"
      placeholder="Estado"
      [options]="estados"
      [value]="value().estado ?? null"
      (valueChange)="changed.emit({ estado: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-zona"
      placeholder="Zona de facturación"
      [options]="zonas()"
      [loading]="cargandoZonas()"
      [value]="value().zonaId ?? null"
      (valueChange)="changed.emit({ zonaId: $event ?? undefined })"
    />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-dias" placeholder="Días" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().desde || value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class EjecucionFiltrosForm {
  readonly value = input.required<EjecucionFiltros>();
  readonly zonas = input<{ value: number; label: string }[]>([]);
  readonly cargandoZonas = input(false);
  readonly changed = output<EjecucionFiltros>();

  protected readonly estados = ESTADOS_EJECUCION.map((value) => ({ value, label: ESTADO_EJECUCION[value].label ?? value }));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : undefined, hasta: rango ? toDayString(rango[1]) : undefined });
  }
}
