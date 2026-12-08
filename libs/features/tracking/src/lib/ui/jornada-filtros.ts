import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import {
  AppCombobox,
  AppDateRange,
  type AppDateRangeValue,
  AppIconButton,
} from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { fromDayString, toDayString } from '@nova/shared/util';
import {
  ESTADOS_SESION,
  ESTADO_SESION,
  type JornadasQuery,
} from '../data-access/tracking.models';

export type JornadaFiltros = Pick<
  JornadasQuery,
  'tecnicoId' | 'fechaDesde' | 'fechaHasta' | 'estadoSesion'
>;

/** Quién, qué días y en qué estado quedó alguna de sus sesiones. */
@Component({
  selector: 'nv-jornada-filtros',
  imports: [AppCombobox, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-3' },
  template: `
    <app-combobox
      class="min-w-0"
      inputId="filtro-tecnico"
      placeholder="Técnico"
      [options]="tecnicoOpciones()"
      [loading]="usuarios.isLoading()"
      [value]="value().tecnicoId ?? null"
      (valueChange)="changed.emit({ tecnicoId: $event ?? undefined })"
    />
    <div class="flex min-w-0 items-center gap-1">
      <app-date-range
        class="min-w-0 flex-1"
        inputId="filtro-dias"
        placeholder="Días de la jornada"
        [value]="rango()"
        (valueChange)="elegirRango($event)"
      />
      @if (value().fechaDesde || value().fechaHasta) {
        <app-icon-button
          icon="lucideX"
          label="Quitar las fechas"
          (click)="elegirRango(null)"
        />
      }
    </div>
    <app-combobox
      class="min-w-0"
      inputId="filtro-sesion"
      placeholder="Estado de alguna sesión"
      [options]="estados"
      [value]="value().estadoSesion ?? null"
      (valueChange)="changed.emit({ estadoSesion: $event ?? undefined })"
    />
  `,
})
export class JornadaFiltrosForm {
  readonly value = input.required<JornadaFiltros>();
  readonly changed = output<JornadaFiltros>();

  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly tecnicoOpciones = computed(() =>
    (this.usuarios.data() ?? []).map((u) => ({ value: u.id, label: u.nombre })),
  );
  protected readonly estados = ESTADOS_SESION.map((value) => ({
    value,
    label: ESTADO_SESION[value].label ?? value,
  }));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().fechaDesde);
    const hasta = fromDayString(this.value().fechaHasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({
      fechaDesde: rango ? toDayString(rango[0]) : undefined,
      fechaHasta: rango ? toDayString(rango[1]) : undefined,
    });
  }
}
