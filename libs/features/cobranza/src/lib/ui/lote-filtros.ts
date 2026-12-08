import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { injectZonasOpciones } from '@nova/core/catalogs';
import { fromDayString, toDayString } from '@nova/shared/util';
import { MODO_LOTE, type ModoLoteCorte } from '../data-access/cobranza.models';
import type { LotesFiltros } from '../data-access/lotes.models';

export const MODOS: readonly ModoLoteCorte[] = ['REAL', 'SIMULACION'];

/** Zona, corte real o simulación, y la jornada del lote. */
@Component({
  selector: 'nv-lote-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox
      class="min-w-0"
      inputId="filtro-zona"
      placeholder="Zona de facturación"
      [options]="zonaOpciones()"
      [loading]="zonas.isLoading()"
      [value]="value().zonaId ?? null"
      (valueChange)="changed.emit({ zonaId: $event })"
    />
    <app-combobox class="min-w-0" inputId="filtro-modo" placeholder="Real o simulación" [options]="modos" [value]="value().modo ?? null" (valueChange)="changed.emit({ modo: $event })" />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-jornada" placeholder="Fechas de jornada" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().desde || value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class LoteFiltros {
  readonly value = input.required<LotesFiltros>();
  readonly changed = output<LotesFiltros>();

  protected readonly zonas = injectZonasOpciones();
  protected readonly zonaOpciones = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));
  protected readonly modos = MODOS.map((value) => ({ value, label: MODO_LOTE[value].label ?? value }));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }
}
