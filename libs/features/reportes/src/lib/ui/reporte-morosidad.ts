import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppComboboxMulti, AppField, AppGrid, AppNumberInput } from '@nova/app';
import { ESTADO_COBRANZA, injectZonasOpciones } from '@nova/core/catalogs';
import { injectReporteMorosidad } from '../data-access/reportes.queries';
import { sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  zonas: number[];
  estados: string[];
  dias: number | null;
}

const VACIO: Filtros = { zonas: [], estados: [], dias: null };

/** Quién debe, cuánto y desde cuándo, con el estado del aviso y del corte. Es una foto de hoy. */
@Component({
  selector: 'nv-reporte-morosidad',
  imports: [AppCard, AppGrid, AppField, AppComboboxMulti, AppNumberInput, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Morosidad y corte" description="Clientes con facturas vencidas hoy, su antigüedad, el aviso y el día de corte. Es una foto de hoy: no lleva fechas.">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Zona de facturación" for="rm-zonas">
          <app-combobox-multi inputId="rm-zonas" placeholder="Todas" [options]="zonaOptions()" [loading]="zonas.isPending()" [value]="f().zonas" (valueChange)="poner({ zonas: $event })" />
        </app-field>
        <app-field label="Estado de cobranza" for="rm-estados">
          <app-combobox-multi inputId="rm-estados" placeholder="Todos" [options]="estados" [value]="f().estados" (valueChange)="poner({ estados: $event })" />
        </app-field>
        <app-field label="Atraso mínimo (días)" for="rm-dias" hint="De la factura más antigua. Vacío: todos los morosos">
          <app-number-input inputId="rm-dias" [min]="0" [max]="3650" [value]="f().dias" (valueChange)="poner({ dias: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteMorosidad {
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly VACIO = VACIO;
  protected readonly descarga = injectReporteMorosidad();
  protected readonly zonas = injectZonasOpciones();
  protected readonly zonaOptions = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: z.nombre })));
  /** Al día no es moroso: solo los estados que implican una deuda. */
  protected readonly estados = (['PAGO_PENDIENTE', 'ATRASADO', 'MOROSO'] as const).map((value) => ({ value: value as string, label: ESTADO_COBRANZA[value].label ?? value }));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    this.descarga.mutate(sinVacios({ zonaIds: v.zonas, estadosCobranza: v.estados, diasAtrasoMinimo: v.dias ?? undefined }));
  }
}
