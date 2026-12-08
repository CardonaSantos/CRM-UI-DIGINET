import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppCombobox, AppComboboxMulti, AppField, AppGrid, AppMonthPicker, AppNumberInput } from '@nova/app';
import { injectUsuariosOpciones, injectZonasOpciones } from '@nova/core/catalogs';
import { ESTADOS_FACTURA, ESTADO_FACTURA } from '@nova/core/facturacion';
import { injectReporteFacturacion } from '../data-access/reportes.queries';
import { METODOS_PAGO_REPORTE, ORIGENES_PAGO_REPORTE, periodoDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  desde: Date | null;
  hasta: Date | null;
  proyeccion: number | null;
  estados: string[];
  zonas: number[];
  metodos: string[];
  origenes: string[];
  cobradores: number[];
}

const VACIO: Filtros = { desde: null, hasta: null, proyeccion: null, estados: [], zonas: [], metodos: [], origenes: [], cobradores: [] };

/** Facturas, cobros y proyección de los meses que elijas. */
@Component({
  selector: 'nv-reporte-facturacion',
  imports: [AppCard, AppGrid, AppField, AppMonthPicker, AppNumberInput, AppComboboxMulti, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Facturación" description="Facturado, cobrado y deuda por periodo. Sin filtros, todo el historial.">
      <app-grid [cols]="{ base: 1, md: 2, lg: 3 }">
        <app-field label="Desde el periodo" for="rf-desde">
          <app-month-picker inputId="rf-desde" placeholder="Primer mes" [value]="f().desde" (valueChange)="poner({ desde: $event })" />
        </app-field>
        <app-field label="Hasta el periodo" for="rf-hasta">
          <app-month-picker inputId="rf-hasta" placeholder="Último mes" [value]="f().hasta" (valueChange)="poner({ hasta: $event })" />
        </app-field>
        <app-field label="Meses de proyección" for="rf-proy" hint="De 0 a 24">
          <app-number-input inputId="rf-proy" [min]="0" [max]="24" [value]="f().proyeccion" (valueChange)="poner({ proyeccion: $event })" />
        </app-field>
        <app-field label="Estado de la factura" for="rf-estados">
          <app-combobox-multi inputId="rf-estados" placeholder="Todos" [options]="estados" [value]="f().estados" (valueChange)="poner({ estados: $event })" />
        </app-field>
        <app-field label="Zona de facturación" for="rf-zonas">
          <app-combobox-multi inputId="rf-zonas" placeholder="Todas" [options]="zonaOptions()" [loading]="zonas.isPending()" [value]="f().zonas" (valueChange)="poner({ zonas: $event })" />
        </app-field>
        <app-field label="Método de pago" for="rf-metodos">
          <app-combobox-multi inputId="rf-metodos" placeholder="Todos" [options]="metodos" [value]="f().metodos" (valueChange)="poner({ metodos: $event })" />
        </app-field>
        <app-field label="Dónde se cobró" for="rf-origenes">
          <app-combobox-multi inputId="rf-origenes" placeholder="Todos" [options]="origenes" [value]="f().origenes" (valueChange)="poner({ origenes: $event })" />
        </app-field>
        <app-field label="Cobrador" for="rf-cobradores">
          <app-combobox-multi inputId="rf-cobradores" placeholder="Todos" [options]="cobradorOptions()" [loading]="usuarios.isPending()" [value]="f().cobradores" (valueChange)="poner({ cobradores: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteFacturacion {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteFacturacion();

  protected readonly estados = ESTADOS_FACTURA.map((value) => ({ value: value as string, label: ESTADO_FACTURA[value].label ?? value }));
  protected readonly metodos = METODOS_PAGO_REPORTE;
  protected readonly origenes = ORIGENES_PAGO_REPORTE;
  protected readonly zonas = injectZonasOpciones();
  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));
  protected readonly cobradorOptions = computed(() => (this.usuarios.data() ?? []).filter((u) => u.rol === 'COBRADOR').map((u) => ({ value: u.id, label: u.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    this.descarga.mutate(
      sinVacios({
        periodoDesde: periodoDe(v.desde),
        periodoHasta: periodoDe(v.hasta),
        mesesProyeccion: v.proyeccion ?? undefined,
        estadosFactura: v.estados,
        zonaIds: v.zonas,
        metodosPago: v.metodos,
        origenesPago: v.origenes,
        cobradorIds: v.cobradores,
      }),
    );
  }
}
