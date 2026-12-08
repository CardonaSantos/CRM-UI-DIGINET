import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { injectZonasOpciones } from '@nova/core/catalogs';
import { fromDayString, toDayString } from '@nova/shared/util';
import type { CasosFiltros } from '../data-access/cobranza.models';

export type CasoFiltro = Pick<CasosFiltros, 'zonaId' | 'simulados' | 'desde' | 'hasta'>;

type Tipo = 'real' | 'lista';

/** Zona, si el caso es real o de solo lista, y cuándo se abrió. */
@Component({
  selector: 'nv-caso-filtros',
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
    <app-combobox class="min-w-0" inputId="filtro-tipo" placeholder="Con aviso o solo lista" [options]="tipos" [value]="tipo()" (valueChange)="elegirTipo($event)" />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-abiertos" placeholder="Fechas de apertura" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().desde || value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class CasoFiltros {
  readonly value = input.required<CasoFiltro>();
  readonly changed = output<CasoFiltro>();

  protected readonly zonas = injectZonasOpciones();
  protected readonly zonaOpciones = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));
  protected readonly tipos: { value: Tipo; label: string }[] = [
    { value: 'real', label: 'Con aviso real' },
    { value: 'lista', label: 'Solo lista (simulados)' },
  ];
  protected readonly tipo = computed((): Tipo | null => {
    const simulados = this.value().simulados;
    return simulados === true ? 'lista' : simulados === false ? 'real' : null;
  });
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirTipo(tipo: Tipo | null): void {
    this.changed.emit({ simulados: tipo === null ? null : tipo === 'lista' });
  }

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }
}
