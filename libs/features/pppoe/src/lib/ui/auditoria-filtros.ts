import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { fromDayString, toDayString } from '@nova/shared/util';
import { ACCION_AUDITORIA, type AccionAuditoria, type AuditoriaFiltros as Filtros, ORIGEN_PPPOE, type OrigenPppoe } from '../data-access/auditoria.models';

export const ACCIONES = Object.keys(ACCION_AUDITORIA) as AccionAuditoria[];
export const ORIGENES = Object.keys(ORIGEN_PPPOE) as OrigenPppoe[];

/** Qué pasó, quién lo disparó, qué persona y entre qué días. */
@Component({
  selector: 'nv-auditoria-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4' },
  template: `
    <app-combobox class="min-w-0" inputId="filtro-accion" placeholder="Qué pasó" [options]="acciones" [value]="value().accion ?? null" (valueChange)="changed.emit({ accion: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-origen" placeholder="Origen" [options]="origenes" [value]="value().origen ?? null" (valueChange)="changed.emit({ origen: $event })" />
    <app-combobox class="min-w-0" inputId="filtro-operador" placeholder="Persona" [options]="personas()" [loading]="usuarios.isLoading()" [value]="value().operadorId ?? null" (valueChange)="changed.emit({ operadorId: $event })" />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-dias" placeholder="Entre qué días" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().fechaDesde || value().fechaHasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class AuditoriaFiltros {
  readonly value = input.required<Filtros>();
  readonly changed = output<Filtros>();

  protected readonly acciones = ACCIONES.map((value) => ({ value, label: ACCION_AUDITORIA[value].label ?? value }));
  protected readonly origenes = ORIGENES.map((value) => ({ value, label: ORIGEN_PPPOE[value] }));
  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly personas = computed(() => (this.usuarios.data() ?? []).map((u) => ({ value: u.id, label: u.nombre })));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().fechaDesde);
    const hasta = fromDayString(this.value().fechaHasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ fechaDesde: rango ? toDayString(rango[0]) : null, fechaHasta: rango ? toDayString(rango[1]) : null });
  }
}
