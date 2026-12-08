import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import {
  CATEGORIAS_NOTIFICACION,
  CATEGORIA_NOTIFICACION,
  type CategoriaNotificacion,
  SEVERIDADES_NOTIFICACION,
  SEVERIDAD_NOTIFICACION,
  type SeveridadNotificacion,
} from '@nova/core/notificaciones';
import { fromDayString, toDayString } from '@nova/shared/util';

export interface NotificacionFiltros {
  categoria?: CategoriaNotificacion;
  severidad?: SeveridadNotificacion;
  desde?: string;
  hasta?: string;
}

/** Qué tipo, qué tan grave y de qué días. */
@Component({
  selector: 'nv-notificacion-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox
      class="min-w-0"
      inputId="filtro-categoria"
      placeholder="Categoría"
      [options]="categorias"
      [value]="value().categoria ?? null"
      (valueChange)="changed.emit({ categoria: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-severidad"
      placeholder="Severidad"
      [options]="severidades"
      [value]="value().severidad ?? null"
      (valueChange)="changed.emit({ severidad: $event ?? undefined })"
    />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-dias" placeholder="Días" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().desde || value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class NotificacionFiltrosForm {
  readonly value = input.required<NotificacionFiltros>();
  readonly changed = output<NotificacionFiltros>();

  protected readonly categorias = CATEGORIAS_NOTIFICACION.map((value) => ({ value, label: CATEGORIA_NOTIFICACION[value] }));
  protected readonly severidades = SEVERIDADES_NOTIFICACION.map((value) => ({ value, label: SEVERIDAD_NOTIFICACION[value].label }));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : undefined, hasta: rango ? toDayString(rango[1]) : undefined });
  }
}
