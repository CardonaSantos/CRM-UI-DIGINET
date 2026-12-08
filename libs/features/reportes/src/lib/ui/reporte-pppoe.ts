import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppComboboxMulti, AppField, AppGrid } from '@nova/app';
import { ESTADO_CLIENTE, injectZonasOpciones } from '@nova/core/catalogs';
import { injectReportePppoe } from '../data-access/reportes.queries';
import { sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  zonas: number[];
  estados: string[];
}

const VACIO: Filtros = { zonas: [], estados: [] };

/** Los estados con los que un cliente puede tener o esperar una cuenta; los desinstalados no se revisan. */
const ESTADOS = (['ACTIVO', 'SUSPENDIDO', 'EN_INSTALACION', 'PENDIENTE_ACTIVO'] as const).map((value) => ({ value: value as string, label: ESTADO_CLIENTE[value].label ?? value }));

/** Quién no tiene cuenta PPPoE y qué cuentas no cuadran con su cliente. Es una foto de hoy. */
@Component({
  selector: 'nv-reporte-pppoe',
  imports: [AppCard, AppGrid, AppField, AppComboboxMulti, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Clientes y PPPoE" description="Clientes sin cuenta PPPoE y cuentas que no cuadran: activas sin servicio, suspendidas con cliente activo, con error o atascadas. Es una foto de hoy.">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Zona de facturación" for="rpp-zonas">
          <app-combobox-multi inputId="rpp-zonas" placeholder="Todas" [options]="zonaOptions()" [loading]="zonas.isPending()" [value]="f().zonas" (valueChange)="poner({ zonas: $event })" />
        </app-field>
        <app-field label="Estado del cliente" for="rpp-estados" hint="Para la lista de clientes sin cuenta">
          <app-combobox-multi inputId="rpp-estados" placeholder="Todos" [options]="estados" [value]="f().estados" (valueChange)="poner({ estados: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReportePppoe {
  protected readonly VACIO = VACIO;
  protected readonly estados = ESTADOS;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReportePppoe();
  protected readonly zonas = injectZonasOpciones();
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    this.descarga.mutate(sinVacios({ zonaIds: v.zonas, estadosCliente: v.estados }));
  }
}
