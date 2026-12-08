import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideX } from '@ng-icons/lucide';
import { AppCombobox, AppDateRange, type AppDateRangeValue, AppIconButton, AppMonthPicker } from '@nova/app';
import { injectDepartamentos, injectMunicipios, injectSectoresOpciones, injectUsuariosOpciones, injectZonasOpciones } from '@nova/core/catalogs';
import { ESTADO_FACTURA, ESTADOS_FACTURA } from '@nova/core/facturacion';
import { fromDayString, fromMonthString, toDayString, toMonthString } from '@nova/shared/util';
import type { FacturasQuery } from '../data-access/facturacion.models';

export type FacturaFiltro = Pick<
  FacturasQuery,
  'mes' | 'estado' | 'zonaId' | 'departamentoId' | 'municipioId' | 'sectorId' | 'cobradorId' | 'pagoDesde' | 'pagoHasta'
>;

const aOpciones = (lista: readonly { id: number; nombre: string }[] | undefined) =>
  (lista ?? []).map((x) => ({ value: x.id, label: x.nombre }));

/** De la factura (mes, estado, zona y ubicación) y de sus pagos (quién y cuándo). Al cambiar el departamento se limpia lo que depende de él. */
@Component({
  selector: 'nv-factura-filtros',
  imports: [AppCombobox, AppMonthPicker, AppDateRange, AppIconButton],
  providers: [provideIcons({ lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 flex-1 grid-cols-2 items-center gap-2 lg:grid-cols-3 xl:grid-cols-5' },
  template: `
    <div class="col-span-2 flex min-w-0 items-center gap-1 lg:col-span-1">
      <app-month-picker
        class="min-w-0 flex-1"
        inputId="filtro-mes"
        placeholder="Mes facturado"
        [value]="mes()"
        (valueChange)="elegirMes($event)"
      />
      @if (value().mes) {
        <app-icon-button icon="lucideX" label="Quitar el mes" (click)="elegirMes(null)" />
      }
    </div>
    <app-combobox
      class="min-w-0"
      inputId="filtro-estado"
      placeholder="Estado"
      [options]="estados"
      [value]="value().estado ?? null"
      (valueChange)="changed.emit({ estado: $event })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-zona"
      placeholder="Zona de facturación"
      [options]="zonaOptions()"
      [loading]="zonas.isLoading()"
      [value]="value().zonaId ?? null"
      (valueChange)="changed.emit({ zonaId: $event })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-departamento"
      placeholder="Departamento"
      [options]="departamentoOptions()"
      [loading]="departamentos.isLoading()"
      [value]="value().departamentoId ?? null"
      (valueChange)="changed.emit({ departamentoId: $event, municipioId: null, sectorId: null })"
    />
    <app-combobox
      class="min-w-0"
      inputId="filtro-municipio"
      placeholder="Municipio"
      [disabled]="!value().departamentoId"
      [options]="municipioOptions()"
      [loading]="municipios.isLoading()"
      [value]="value().municipioId ?? null"
      (valueChange)="changed.emit({ municipioId: $event, sectorId: null })"
    />
    <app-combobox
      class="col-span-2 min-w-0 lg:col-span-1"
      inputId="filtro-sector"
      placeholder="Sector"
      [options]="sectorOptions()"
      [loading]="sectores.isLoading()"
      [value]="value().sectorId ?? null"
      (valueChange)="changed.emit({ sectorId: $event })"
    />
    <app-combobox
      class="col-span-2 min-w-0 lg:col-span-1"
      inputId="filtro-cobrador"
      placeholder="Quién registró el pago"
      [options]="usuarioOptions()"
      [loading]="usuarios.isLoading()"
      [value]="value().cobradorId ?? null"
      (valueChange)="changed.emit({ cobradorId: $event })"
    />
    <div class="col-span-2 flex min-w-0 items-center gap-1">
      <app-date-range class="min-w-0 flex-1" inputId="filtro-pagos" placeholder="Fechas de pago" [value]="rango()" (valueChange)="elegirRango($event)" />
      @if (value().pagoDesde || value().pagoHasta) {
        <app-icon-button icon="lucideX" label="Quitar las fechas de pago" (click)="elegirRango(null)" />
      }
    </div>
  `,
})
export class FacturaFiltros {
  readonly value = input.required<FacturaFiltro>();
  readonly changed = output<FacturaFiltro>();

  protected readonly departamentos = injectDepartamentos();
  protected readonly municipios = injectMunicipios(() => this.value().departamentoId ?? null);
  protected readonly sectores = injectSectoresOpciones(() => this.value().municipioId ?? null);
  protected readonly zonas = injectZonasOpciones();
  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly usuarioOptions = computed(() => aOpciones(this.usuarios.data()));
  protected readonly rango = computed<AppDateRangeValue>(() => {
    const desde = fromDayString(this.value().pagoDesde);
    const hasta = fromDayString(this.value().pagoHasta);
    return desde && hasta ? [desde, hasta] : null;
  });

  protected readonly departamentoOptions = computed(() => aOpciones(this.departamentos.data()));
  protected readonly municipioOptions = computed(() => aOpciones(this.municipios.data()));
  protected readonly sectorOptions = computed(() => aOpciones(this.sectores.data()));
  protected readonly zonaOptions = computed(() => aOpciones(this.zonas.data()));
  protected readonly estados = ESTADOS_FACTURA.map((value) => ({ value, label: ESTADO_FACTURA[value].label ?? value }));
  protected readonly mes = computed(() => fromMonthString(this.value().mes));

  protected elegirRango(rango: AppDateRangeValue): void {
    this.changed.emit({ pagoDesde: rango ? toDayString(rango[0]) : null, pagoHasta: rango ? toDayString(rango[1]) : null });
  }

  protected elegirMes(fecha: Date | null): void {
    this.changed.emit({ mes: fecha ? toMonthString(fecha) : null });
  }
}
