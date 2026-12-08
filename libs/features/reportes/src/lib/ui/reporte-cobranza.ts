import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppComboboxMulti, AppDateRange, type AppDateRangeValue, AppField, AppGrid } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { injectReporteCobranza } from '../data-access/reportes.queries';
import { METODOS_PAGO_REPORTE, ORIGENES_PAGO_REPORTE, diasDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  dias: AppDateRangeValue;
  metodos: string[];
  origenes: string[];
  cobradores: number[];
}

const VACIO: Filtros = { dias: null, metodos: [], origenes: [], cobradores: [] };

/** Cuadre de caja: lo cobrado por día y cobrador, cada pago y las facturas a las que pertenecen. */
@Component({
  selector: 'nv-reporte-cobranza',
  imports: [AppCard, AppGrid, AppField, AppComboboxMulti, AppDateRange, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Cobranza" description="Pagos por día de cobro, con el cuadre por cobrador y método. Sin fechas, el mes en curso hasta hoy (máximo 366 días).">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Pagos entre" for="rcb-dias">
          <app-date-range inputId="rcb-dias" placeholder="Este mes" [value]="f().dias" (valueChange)="poner({ dias: $event })" />
        </app-field>
        <app-field label="Cobrador" for="rcb-cobradores">
          <app-combobox-multi inputId="rcb-cobradores" placeholder="Todos" [options]="cobradorOptions()" [loading]="usuarios.isPending()" [value]="f().cobradores" (valueChange)="poner({ cobradores: $event })" />
        </app-field>
        <app-field label="Método de pago" for="rcb-metodos">
          <app-combobox-multi inputId="rcb-metodos" placeholder="Todos" [options]="metodos" [value]="f().metodos" (valueChange)="poner({ metodos: $event })" />
        </app-field>
        <app-field label="Dónde se cobró" for="rcb-origenes">
          <app-combobox-multi inputId="rcb-origenes" placeholder="Todos" [options]="origenes" [value]="f().origenes" (valueChange)="poner({ origenes: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteCobranza {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteCobranza();

  protected readonly metodos = METODOS_PAGO_REPORTE;
  protected readonly origenes = ORIGENES_PAGO_REPORTE;
  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly cobradorOptions = computed(() => (this.usuarios.data() ?? []).filter((u) => u.rol === 'COBRADOR').map((u) => ({ value: u.id, label: u.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    const dias = diasDe(v.dias);
    this.descarga.mutate(
      sinVacios({
        fechaDesde: dias.desde,
        fechaHasta: dias.hasta,
        metodosPago: v.metodos,
        origenesPago: v.origenes,
        cobradorIds: v.cobradores,
      }),
    );
  }
}
