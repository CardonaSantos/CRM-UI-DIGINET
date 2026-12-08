import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { fromDayString, toDayString } from '@nova/shared/util';
import { TIPOS_INSTALACION, TIPO_INSTALACION, type TipoInstalacion } from '../data-access/instalaciones.models';

export interface InstalacionFiltro {
  tipo?: TipoInstalacion | null;
  tecnicoId?: number | null;
  desde?: string | null;
  hasta?: string | null;
}

/** Técnico, tipo de trabajo y para cuándo está programada. */
@Component({
  selector: 'nv-instalacion-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox class="min-w-0" inputId="filtro-tecnico" placeholder="Técnico" [options]="tecnicos()" [loading]="usuarios.isLoading()" [value]="value().tecnicoId ?? null" (valueChange)="changed.emit({ tecnicoId: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-tipo" placeholder="Tipo de trabajo" [options]="tipos" [value]="value().tipo ?? null" (valueChange)="changed.emit({ tipo: $event })" />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-programadas" placeholder="Fechas programadas" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().desde || value().hasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class InstalacionFiltros {
  readonly value = input.required<InstalacionFiltro>();
  readonly changed = output<InstalacionFiltro>();

  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly tecnicos = computed(() => (this.usuarios.data() ?? []).filter((u) => u.rol === 'TECNICO').map((u) => ({ value: u.id, label: u.nombre })));
  protected readonly tipos = TIPOS_INSTALACION.map((t) => ({ value: t, label: TIPO_INSTALACION[t] }));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }
}
