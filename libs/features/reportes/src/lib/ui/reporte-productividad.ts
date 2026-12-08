import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppComboboxMulti, AppDateRange, type AppDateRangeValue, AppField, AppGrid } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { injectReporteProductividad } from '../data-access/reportes.queries';
import { diasDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  dias: AppDateRangeValue;
  tecnicos: number[];
}

const VACIO: Filtros = { dias: null, tecnicos: [] };

/** Qué terminó cada técnico: tickets resueltos, instalaciones y desinstalaciones. */
@Component({
  selector: 'nv-reporte-productividad',
  imports: [AppCard, AppGrid, AppField, AppComboboxMulti, AppDateRange, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Productividad técnica" description="Trabajos terminados por técnico: tickets resueltos, instalaciones y desinstalaciones, con sus tiempos. Sin fechas, el mes en curso hasta hoy (máximo 366 días).">
      <app-grid [cols]="{ base: 1, md: 2 }">
        <app-field label="Terminados entre" for="rpt-dias">
          <app-date-range inputId="rpt-dias" placeholder="Este mes" [value]="f().dias" (valueChange)="poner({ dias: $event })" />
        </app-field>
        <app-field label="Técnico" for="rpt-tecnicos">
          <app-combobox-multi inputId="rpt-tecnicos" placeholder="Todos" [options]="tecnicoOptions()" [loading]="usuarios.isPending()" [value]="f().tecnicos" (valueChange)="poner({ tecnicos: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteProductividad {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteProductividad();
  protected readonly usuarios = injectUsuariosOpciones();
  protected readonly tecnicoOptions = computed(() => (this.usuarios.data() ?? []).filter((u) => u.rol === 'TECNICO').map((u) => ({ value: u.id, label: u.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    const dias = diasDe(v.dias);
    this.descarga.mutate(sinVacios({ fechaDesde: dias.desde, fechaHasta: dias.hasta, tecnicoIds: v.tecnicos }));
  }
}
