import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { AppCombobox, AppSearchInput } from '@nova/app';
import {
  ESTADOS_CLIENTE,
  ESTADOS_COBRANZA,
  ESTADO_CLIENTE,
  ESTADO_COBRANZA,
  injectDepartamentos,
  injectMunicipios,
  injectSectoresOpciones,
  injectZonasOpciones,
} from '@nova/core/catalogs';
import type { DestinatariosQuery } from '../data-access/campanas.models';

const aOpciones = (
  lista: readonly { id: number; nombre: string }[] | undefined,
) => (lista ?? []).map((x) => ({ value: x.id, label: x.nombre }));

const MAS_FACTURAS = 12;

/** Al cambiar el departamento se limpia el municipio, y al cambiar éste, el sector. */
@Component({
  selector: 'nv-destinatario-filtros',
  imports: [AppCombobox, AppSearchInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'grid min-w-0 grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4',
  },
  template: `
    <app-search-input
      class="min-w-0"
      placeholder="Nombre o apellidos…"
      ariaLabel="Buscar por nombre"
      [value]="nombre()"
      (valueChange)="nombre.set($event)"
      (searched)="changed.emit({ nombre: $event || undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-zona"
      placeholder="Zona de facturación"
      [options]="zonaOpciones()"
      [loading]="zonas.isLoading()"
      [value]="value().zonaId ?? null"
      (valueChange)="changed.emit({ zonaId: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-departamento"
      placeholder="Departamento"
      [options]="departamentoOpciones()"
      [loading]="departamentos.isLoading()"
      [value]="value().departamentoId ?? null"
      (valueChange)="
        changed.emit({
          departamentoId: $event ?? undefined,
          municipioId: undefined,
          sectorId: undefined,
        })
      "
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-municipio"
      placeholder="Municipio"
      [disabled]="!value().departamentoId"
      [options]="municipioOpciones()"
      [loading]="municipios.isLoading()"
      [value]="value().municipioId ?? null"
      (valueChange)="
        changed.emit({ municipioId: $event ?? undefined, sectorId: undefined })
      "
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-sector"
      placeholder="Sector"
      [options]="sectorOpciones()"
      [loading]="sectores.isLoading()"
      [value]="value().sectorId ?? null"
      (valueChange)="changed.emit({ sectorId: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-estado"
      placeholder="Estado del cliente"
      [options]="estados"
      [value]="value().estado ?? null"
      (valueChange)="changed.emit({ estado: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-cobranza"
      placeholder="Cobranza"
      [options]="cobranzas"
      [value]="value().estadoCobranza ?? null"
      (valueChange)="changed.emit({ estadoCobranza: $event ?? undefined })"
    />
    <app-combobox
      class="min-w-0"
      inputId="destino-facturas"
      placeholder="Facturas pendientes"
      [options]="facturas"
      [value]="value().facturasPendientes ?? null"
      (valueChange)="changed.emit({ facturasPendientes: $event ?? undefined })"
    />
  `,
})
export class DestinatarioFiltros {
  readonly value = input.required<DestinatariosQuery>();
  readonly changed = output<DestinatariosQuery>();

  protected readonly nombre = linkedSignal(() => this.value().nombre ?? '');

  protected readonly zonas = injectZonasOpciones();
  protected readonly departamentos = injectDepartamentos();
  protected readonly municipios = injectMunicipios(
    () => this.value().departamentoId ?? null,
  );
  protected readonly sectores = injectSectoresOpciones(
    () => this.value().municipioId ?? null,
  );
  protected readonly zonaOpciones = computed(() =>
    aOpciones(this.zonas.data()),
  );
  protected readonly departamentoOpciones = computed(() =>
    aOpciones(this.departamentos.data()),
  );
  protected readonly municipioOpciones = computed(() =>
    aOpciones(this.municipios.data()),
  );
  protected readonly sectorOpciones = computed(() =>
    aOpciones(this.sectores.data()),
  );

  protected readonly estados = ESTADOS_CLIENTE.map((value) => ({
    value,
    label: ESTADO_CLIENTE[value].label ?? value,
  }));
  protected readonly cobranzas = ESTADOS_COBRANZA.map((value) => ({
    value,
    label: ESTADO_COBRANZA[value].label ?? value,
  }));
  /** El servidor filtra la cantidad exacta. */
  protected readonly facturas = Array.from(
    { length: MAS_FACTURAS + 1 },
    (_, n) => ({
      value: n,
      label: n === 1 ? '1 factura pendiente' : `${n} facturas pendientes`,
    }),
  );
}
