import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppComboboxMulti, AppField, AppGrid, AppMonthPicker } from '@nova/app';
import { injectPlanesOpciones, injectZonasOpciones } from '@nova/core/catalogs';
import { injectReporteIngresosPlan } from '../data-access/reportes.queries';
import { periodoDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  desde: Date | null;
  hasta: Date | null;
  planes: number[];
  zonas: number[];
}

const VACIO: Filtros = { desde: null, hasta: null, planes: [], zonas: [] };

/** Cuánto deja cada plan: la cartera de hoy y lo facturado y cobrado en los meses que elijas. */
@Component({
  selector: 'nv-reporte-ingresos-plan',
  imports: [AppCard, AppGrid, AppField, AppMonthPicker, AppComboboxMulti, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Ingresos por plan" description="Clientes e ingreso mensual esperado de cada plan hoy, más lo facturado y cobrado en los meses elegidos (máximo 24). Sin meses, el mes en curso.">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Desde el mes" for="rip-desde">
          <app-month-picker inputId="rip-desde" placeholder="Este mes" [value]="f().desde" (valueChange)="poner({ desde: $event })" />
        </app-field>
        <app-field label="Hasta el mes" for="rip-hasta">
          <app-month-picker inputId="rip-hasta" placeholder="Este mes" [value]="f().hasta" (valueChange)="poner({ hasta: $event })" />
        </app-field>
        <app-field label="Plan de internet" for="rip-planes">
          <app-combobox-multi inputId="rip-planes" placeholder="Todos" [options]="planOptions()" [loading]="planes.isPending()" [value]="f().planes" (valueChange)="poner({ planes: $event })" />
        </app-field>
        <app-field label="Zona de facturación" for="rip-zonas">
          <app-combobox-multi inputId="rip-zonas" placeholder="Todas" [options]="zonaOptions()" [loading]="zonas.isPending()" [value]="f().zonas" (valueChange)="poner({ zonas: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteIngresosPlan {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteIngresosPlan();
  protected readonly planes = injectPlanesOpciones();
  protected readonly zonas = injectZonasOpciones();
  protected readonly planOptions = computed(() => (this.planes.data() ?? []).map((p) => ({ value: p.id, label: p.nombre })));
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    this.descarga.mutate(sinVacios({ periodoDesde: periodoDe(v.desde), periodoHasta: periodoDe(v.hasta), planIds: v.planes, zonaIds: v.zonas }));
  }
}
