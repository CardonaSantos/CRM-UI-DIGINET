import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppCheckbox, AppComboboxMulti, AppField, AppGrid, AppMonthPicker } from '@nova/app';
import { injectZonasOpciones } from '@nova/core/catalogs';
import { injectReporteMatrizPagos } from '../data-access/reportes.queries';
import { periodoDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  desde: Date | null;
  hasta: Date | null;
  zonas: number[];
  soloConDeuda: boolean;
}

const VACIO: Filtros = { desde: null, hasta: null, zonas: [], soloConDeuda: false };

/** Un cliente por fila y un mes por columna: qué se cobró y qué sigue debiendo. */
@Component({
  selector: 'nv-reporte-matriz-pagos',
  imports: [AppCard, AppGrid, AppField, AppMonthPicker, AppComboboxMulti, AppCheckbox, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Matriz de pagos" description="Cada cliente con lo cobrado y el estado de su factura en cada mes (máximo 24). Sin meses, los últimos 6.">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Desde el mes" for="rmp-desde">
          <app-month-picker inputId="rmp-desde" placeholder="Hace 5 meses" [value]="f().desde" (valueChange)="poner({ desde: $event })" />
        </app-field>
        <app-field label="Hasta el mes" for="rmp-hasta">
          <app-month-picker inputId="rmp-hasta" placeholder="Este mes" [value]="f().hasta" (valueChange)="poner({ hasta: $event })" />
        </app-field>
        <app-field label="Zona de facturación" for="rmp-zonas">
          <app-combobox-multi inputId="rmp-zonas" placeholder="Todas" [options]="zonaOptions()" [loading]="zonas.isPending()" [value]="f().zonas" (valueChange)="poner({ zonas: $event })" />
        </app-field>
        <app-field label="Quiénes">
          <app-checkbox label="Solo clientes con deuda en esos meses" [checked]="f().soloConDeuda" (checkedChange)="poner({ soloConDeuda: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteMatrizPagos {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteMatrizPagos();
  protected readonly zonas = injectZonasOpciones();
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    this.descarga.mutate(sinVacios({ periodoDesde: periodoDe(v.desde), periodoHasta: periodoDe(v.hasta), zonaIds: v.zonas, soloConDeuda: v.soloConDeuda }));
  }
}
