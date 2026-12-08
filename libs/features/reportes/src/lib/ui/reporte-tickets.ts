import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { AppCard, AppCombobox, AppComboboxMulti, AppDateRange, type AppDateRangeValue, AppField, AppGrid } from '@nova/app';
import { PRIORIDADES_TICKET, PRIORIDAD_TICKET, injectTicketsOpciones } from '@nova/core/tickets';
import { injectReporteTickets } from '../data-access/reportes.queries';
import { AGRUPACIONES_TICKET, ESTADOS_TICKET_REPORTE, MODOS_FECHA_TICKET, diasDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  dias: AppDateRangeValue;
  modoFecha: string | null;
  agrupacion: string | null;
  estados: string[];
  prioridades: string[];
  etiquetas: number[];
  tecnicos: number[];
}

const VACIO: Filtros = { dias: null, modoFecha: null, agrupacion: null, estados: [], prioridades: [], etiquetas: [], tecnicos: [] };

/** Tickets y su atención en el periodo. */
@Component({
  selector: 'nv-reporte-tickets',
  imports: [AppCard, AppGrid, AppField, AppCombobox, AppComboboxMulti, AppDateRange, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Tickets" description="Resumen de tickets con métricas, cumplimiento del tiempo de resolución por prioridad y el detalle de cada uno. Sin fechas, el mes en curso.">
      <app-grid [cols]="{ base: 1, md: 2, lg: 3 }">
        <app-field label="Días" for="rt-dias">
          <app-date-range inputId="rt-dias" placeholder="Cualquier día" [value]="f().dias" (valueChange)="poner({ dias: $event })" />
        </app-field>
        <app-field label="Qué día cuenta" for="rt-modo" hint="La hoja de periodos solo cuenta los abiertos en el rango">
          <app-combobox inputId="rt-modo" placeholder="Abiertos en esos días" [options]="modosFecha" [value]="f().modoFecha" (valueChange)="poner({ modoFecha: $event })" />
        </app-field>
        <app-field label="Agrupar" for="rt-agrupar">
          <app-combobox inputId="rt-agrupar" placeholder="Automática" [options]="agrupaciones" [value]="f().agrupacion" (valueChange)="poner({ agrupacion: $event })" />
        </app-field>
        <app-field label="Estado" for="rt-estados">
          <app-combobox-multi inputId="rt-estados" placeholder="Todos" [options]="estados" [value]="f().estados" (valueChange)="poner({ estados: $event })" />
        </app-field>
        <app-field label="Prioridad" for="rt-prioridades">
          <app-combobox-multi inputId="rt-prioridades" placeholder="Todas" [options]="prioridades" [value]="f().prioridades" (valueChange)="poner({ prioridades: $event })" />
        </app-field>
        <app-field label="Etiqueta" for="rt-etiquetas">
          <app-combobox-multi inputId="rt-etiquetas" placeholder="Todas" [options]="etiquetaOptions()" [loading]="opciones.isPending()" [value]="f().etiquetas" (valueChange)="poner({ etiquetas: $event })" />
        </app-field>
        <app-field label="Técnico" for="rt-tecnicos">
          <app-combobox-multi inputId="rt-tecnicos" placeholder="Todos" [options]="tecnicoOptions()" [loading]="opciones.isPending()" [value]="f().tecnicos" (valueChange)="poner({ tecnicos: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteTickets {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteTickets();

  protected readonly modosFecha = MODOS_FECHA_TICKET;
  protected readonly agrupaciones = AGRUPACIONES_TICKET;
  protected readonly estados = ESTADOS_TICKET_REPORTE;
  protected readonly prioridades = PRIORIDADES_TICKET.map((value) => ({ value: value as string, label: PRIORIDAD_TICKET[value].label }));
  protected readonly opciones = injectTicketsOpciones();
  protected readonly etiquetaOptions = computed(() => (this.opciones.data()?.etiquetas ?? []).map((e) => ({ value: e.id, label: e.nombre })));
  protected readonly tecnicoOptions = computed(() => (this.opciones.data()?.tecnicos ?? []).map((t) => ({ value: t.id, label: t.nombre })));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }

  protected descargar(): void {
    const v = this.f();
    const { desde, hasta } = diasDe(v.dias);
    this.descarga.mutate(
      sinVacios({
        fechaDesde: desde,
        fechaHasta: hasta,
        modoFecha: v.modoFecha ?? undefined,
        agrupacion: v.agrupacion ?? undefined,
        estados: v.estados,
        prioridades: v.prioridades,
        etiquetaIds: v.etiquetas,
        tecnicoIds: v.tecnicos,
      }),
    );
  }
}
