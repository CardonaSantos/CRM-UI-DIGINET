import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { AppButton, AppCheckbox, AppComboboxMulti, AppDateRange, type AppDateRangeValue, type AppOption, AppSelect } from '@nova/app';
import { type FechaTicket, PRIORIDAD_TICKET, PRIORIDADES_TICKET, injectTicketsOpciones } from '@nova/core/tickets';
import { fromDayString, toDayString } from '@nova/shared/util';
import type { TicketFiltro } from './ticket-lista';

const FECHA_OPCIONES: AppOption<FechaTicket>[] = [
  { value: 'APERTURA', label: 'Fecha de apertura' },
  { value: 'RESOLUCION', label: 'Fecha de cierre' },
];

/**
 * A la vista, lo que más se usa: técnico, prioridad y etiqueta. Sector, fechas y las
 * casillas están en «Más filtros». El técnico no filtra por personas: solo ve lo suyo.
 */
@Component({
  selector: 'nv-ticket-filtros',
  imports: [AppComboboxMulti, AppSelect, AppDateRange, AppCheckbox, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-1 flex-col gap-2' },
  template: `
    <div class="flex flex-wrap items-center gap-2">
      @if (!tecnico()) {
        <app-combobox-multi
          class="min-w-48 flex-1"
          inputId="filtro-tecnico"
          placeholder="Técnico"
          [options]="tecnicoOptions()"
          [loading]="opciones.isLoading()"
          [value]="value().tecnicoIds ?? []"
          (valueChange)="changed.emit({ tecnicoIds: $event })"
        />
      }
      <app-combobox-multi
        class="min-w-44 flex-1"
        inputId="filtro-prioridad"
        placeholder="Prioridad"
        [options]="prioridades"
        [value]="value().prioridades ?? []"
        (valueChange)="changed.emit({ prioridades: $event })"
      />
      <app-combobox-multi
        class="min-w-44 flex-1"
        inputId="filtro-etiqueta"
        placeholder="Etiqueta"
        [options]="etiquetaOptions()"
        [loading]="opciones.isLoading()"
        [value]="value().etiquetaIds ?? []"
        (valueChange)="changed.emit({ etiquetaIds: $event })"
      />
      <app-button variant="outline" leftIcon="lucideSlidersHorizontal" (click)="mas.set(!mas())">
        {{ mas() ? 'Menos filtros' : 'Más filtros' }}{{ extrasActivos() ? ' (' + extrasActivos() + ')' : '' }}
      </app-button>
    </div>
    @if (mas()) {
      <div class="flex flex-wrap items-center gap-2">
        <app-combobox-multi
          class="min-w-48 flex-1"
          inputId="filtro-sector"
          placeholder="Sector"
          [options]="sectorOptions()"
          [loading]="opciones.isLoading()"
          [value]="value().sectorIds ?? []"
          (valueChange)="changed.emit({ sectorIds: $event })"
        />
        <app-select
          class="w-full sm:w-48"
          inputId="filtro-fecha-de"
          [options]="fechas"
          [value]="value().fechaDe ?? 'APERTURA'"
          (valueChange)="changed.emit({ fechaDe: $event === 'RESOLUCION' ? $event : null })"
        />
        <app-date-range class="w-full sm:w-64" inputId="filtro-rango" placeholder="Desde – hasta" [value]="rango()" (valueChange)="elegirRango($event)" />
      </div>
      @if (!tecnico()) {
        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 px-1 py-1">
          <app-checkbox label="Sin técnico" [checked]="!!value().sinTecnico" (checkedChange)="changed.emit({ sinTecnico: $event || null })" />
          <app-checkbox label="Asignados a mí" [checked]="!!value().asignadosAMi" (checkedChange)="changed.emit({ asignadosAMi: $event || null })" />
          <app-checkbox label="Creados por mí" [checked]="!!value().creadoPorMi" (checkedChange)="changed.emit({ creadoPorMi: $event || null })" />
        </div>
      }
    }
  `,
})
export class TicketFiltros {
  readonly value = input.required<TicketFiltro>();
  readonly tecnico = input(false);
  readonly changed = output<TicketFiltro>();

  protected readonly opciones = injectTicketsOpciones();
  protected readonly fechas = FECHA_OPCIONES;
  protected readonly prioridades = PRIORIDADES_TICKET.map((value) => ({ value, label: PRIORIDAD_TICKET[value].label }));
  protected readonly tecnicoOptions = computed(() => (this.opciones.data()?.tecnicos ?? []).map((t) => ({ value: t.id, label: t.nombre })));
  protected readonly etiquetaOptions = computed(() => (this.opciones.data()?.etiquetas ?? []).map((e) => ({ value: e.id, label: e.nombre })));
  protected readonly sectorOptions = computed(() =>
    (this.opciones.data()?.sectores ?? []).map((s) => ({ value: s.id, label: s.nombre, description: s.municipio })),
  );

  protected readonly rango = computed((): AppDateRangeValue => {
    const desde = fromDayString(this.value().desde);
    const hasta = fromDayString(this.value().hasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected readonly extrasActivos = computed(() => {
    const v = this.value();
    return [v.sectorIds?.length, v.fechaDe, v.desde || v.hasta, v.sinTecnico, v.asignadosAMi, v.creadoPorMi].filter(Boolean).length;
  });
  /** Abierto si ya hay algo elegido ahí (al llegar desde un enlace); luego, a gusto del usuario. */
  protected readonly mas = linkedSignal<boolean, boolean>({
    source: () => this.extrasActivos() > 0,
    computation: (activos, anterior) => activos || !!anterior?.value,
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ desde: rango ? toDayString(rango[0]) : null, hasta: rango ? toDayString(rango[1]) : null });
  }
}
