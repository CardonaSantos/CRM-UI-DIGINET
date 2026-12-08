import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  AppCard,
  AppCheckbox,
  AppCombobox,
  AppDateRange,
  type AppDateRangeValue,
  AppField,
  AppGrid,
  AppInput,
} from '@nova/app';
import {
  ESTADOS_CLIENTE,
  ESTADOS_COBRANZA,
  ESTADO_CLIENTE,
  ESTADO_COBRANZA,
  injectDepartamentos,
  injectMunicipios,
  injectPlanesOpciones,
  injectSectoresOpciones,
} from '@nova/core/catalogs';
import { injectReporteClientes } from '../data-access/reportes.queries';
import type { ReporteClientesQuery } from '../data-access/reportes.models';
import { diasDe, sinVacios } from './reporte-datos';
import { ReportePie } from './reporte-pie';

interface Filtros {
  search: string;
  estado: string | null;
  estadoCobranza: string | null;
  planId: number | null;
  departamentoId: number | null;
  municipioId: number | null;
  sectorId: number | null;
  alta: AppDateRangeValue;
  eliminados: boolean;
}

const VACIO: Filtros = { search: '', estado: null, estadoCobranza: null, planId: null, departamentoId: null, municipioId: null, sectorId: null, alta: null, eliminados: false };
const aOpciones = (lista: readonly { id: number; nombre: string }[] | undefined) => (lista ?? []).map((x) => ({ value: x.id, label: x.nombre }));

/** Los clientes con los filtros de la lista, sin paginar. */
@Component({
  selector: 'nv-reporte-clientes',
  imports: [AppCard, AppGrid, AppField, AppInput, AppCombobox, AppDateRange, AppCheckbox, ReportePie],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card title="Clientes" description="Un renglón por cliente, con los filtros que elijas. Sin filtros, todos.">
      <app-grid [cols]="{ base: 1, md: 2, lg: 3 }">
        <app-field label="Buscar" for="rc-buscar">
          <app-input inputId="rc-buscar" placeholder="Nombre, teléfono, IP…" [value]="f().search" (valueChange)="poner({ search: $event })" />
        </app-field>
        <app-field label="Estado" for="rc-estado">
          <app-combobox inputId="rc-estado" placeholder="Todos" [options]="estados" [value]="f().estado" (valueChange)="poner({ estado: $event })" />
        </app-field>
        <app-field label="Cobranza" for="rc-cobranza">
          <app-combobox inputId="rc-cobranza" placeholder="Todas" [options]="cobranzas" [value]="f().estadoCobranza" (valueChange)="poner({ estadoCobranza: $event })" />
        </app-field>
        <app-field label="Plan de internet" for="rc-plan">
          <app-combobox inputId="rc-plan" placeholder="Todos" [options]="planOptions()" [loading]="planes.isPending()" [value]="f().planId" (valueChange)="poner({ planId: $event })" />
        </app-field>
        <app-field label="Departamento" for="rc-depto">
          <app-combobox inputId="rc-depto" placeholder="Todos" [options]="deptoOptions()" [loading]="departamentos.isPending()" [value]="f().departamentoId" (valueChange)="cambiarDepto($event)" />
        </app-field>
        <app-field label="Municipio" for="rc-muni" [hint]="f().departamentoId ? '' : 'Elige primero el departamento'">
          <app-combobox inputId="rc-muni" placeholder="Todos" [options]="muniOptions()" [disabled]="!f().departamentoId" [value]="f().municipioId" (valueChange)="cambiarMuni($event)" />
        </app-field>
        <app-field label="Sector" for="rc-sector">
          <app-combobox inputId="rc-sector" placeholder="Todos" [options]="sectorOptions()" [loading]="sectores.isPending()" [value]="f().sectorId" (valueChange)="poner({ sectorId: $event })" />
        </app-field>
        <app-field label="Dados de alta" for="rc-alta">
          <app-date-range inputId="rc-alta" placeholder="Cualquier día" [value]="f().alta" (valueChange)="poner({ alta: $event })" />
        </app-field>
        <app-field label="Eliminados">
          <app-checkbox label="Incluir clientes eliminados" [checked]="f().eliminados" (checkedChange)="poner({ eliminados: $event })" />
        </app-field>
      </app-grid>
      <nv-reporte-pie [loading]="descarga.isPending()" (descargar)="descargar()" (limpiar)="f.set(VACIO)" />
    </app-card>
  `,
})
export class ReporteClientes {
  protected readonly VACIO = VACIO;
  protected readonly f = signal<Filtros>(VACIO);
  protected readonly descarga = injectReporteClientes();

  protected readonly estados = ESTADOS_CLIENTE.map((value) => ({ value: value as string, label: ESTADO_CLIENTE[value].label ?? value }));
  protected readonly cobranzas = ESTADOS_COBRANZA.map((value) => ({ value: value as string, label: ESTADO_COBRANZA[value].label ?? value }));
  protected readonly planes = injectPlanesOpciones();
  protected readonly departamentos = injectDepartamentos();
  private readonly municipios = injectMunicipios(() => this.f().departamentoId);
  protected readonly sectores = injectSectoresOpciones(() => this.f().municipioId);
  protected readonly planOptions = computed(() => aOpciones(this.planes.data()));
  protected readonly deptoOptions = computed(() => aOpciones(this.departamentos.data()));
  protected readonly muniOptions = computed(() => aOpciones(this.municipios.data()));
  protected readonly sectorOptions = computed(() => aOpciones(this.sectores.data()));

  protected poner(cambios: Partial<Filtros>): void {
    this.f.update((v) => ({ ...v, ...cambios }));
  }
  protected cambiarDepto(id: number | null): void {
    this.poner({ departamentoId: id, municipioId: null, sectorId: null });
  }
  protected cambiarMuni(id: number | null): void {
    this.poner({ municipioId: id, sectorId: null });
  }

  protected descargar(): void {
    const v = this.f();
    const { desde, hasta } = diasDe(v.alta);
    const query: ReporteClientesQuery = sinVacios({
      search: v.search.trim(),
      estado: v.estado ?? undefined,
      estadoCobranza: v.estadoCobranza ?? undefined,
      servicioInternetId: v.planId ?? undefined,
      departamentoId: v.departamentoId ?? undefined,
      municipioId: v.municipioId ?? undefined,
      sectorId: v.sectorId ?? undefined,
      fechaCreadoDesde: desde,
      fechaCreadoHasta: hasta,
      incluirEliminados: v.eliminados,
    });
    this.descarga.mutate(query);
  }
}
