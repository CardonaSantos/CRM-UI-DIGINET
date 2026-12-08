import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppComboboxMulti, AppField, AppSelect } from '@nova/app';
import { ESTADOS_CLIENTE, ESTADOS_COBRANZA, ESTADO_CLIENTE, ESTADO_COBRANZA, injectSectoresOpciones, injectZonasOpciones } from '@nova/core/catalogs';
import type { ClientesParaRutaQuery } from '../data-access/rutas-cobro.models';

export type RutaFiltro = Pick<ClientesParaRutaQuery, 'zonaIds' | 'sectorIds' | 'estado' | 'estadoCobranza'>;

export type Orden = 'nombre-asc' | 'nombre-desc' | 'saldo-desc' | 'saldo-asc';

const ORDENES: { value: Orden; label: string }[] = [
  { value: 'nombre-asc', label: 'Nombre, de la A a la Z' },
  { value: 'nombre-desc', label: 'Nombre, de la Z a la A' },
  { value: 'saldo-desc', label: 'Los que más deben' },
  { value: 'saldo-asc', label: 'Los que menos deben' },
];

/** Con qué se acota la búsqueda de clientes para la ruta, y en qué orden se ven. */
@Component({
  selector: 'nv-ruta-filtros',
  imports: [AppField, AppComboboxMulti, AppSelect],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-6' },
  template: `
    <app-field class="min-w-0 sm:col-span-3" label="Zonas de facturación" for="ruta-zonas">
      <app-combobox-multi
        inputId="ruta-zonas"
        placeholder="Todas"
        [options]="zonaOpciones()"
        [loading]="zonas.isLoading()"
        [value]="value().zonaIds ?? []"
        (valueChange)="changed.emit({ zonaIds: $event })"
      />
    </app-field>
    <app-field class="min-w-0 sm:col-span-3" label="Sectores" for="ruta-sectores">
      <app-combobox-multi
        inputId="ruta-sectores"
        placeholder="Todos"
        [options]="sectorOpciones()"
        [limit]="50"
        [loading]="sectores.isLoading()"
        [value]="value().sectorIds ?? []"
        (valueChange)="changed.emit({ sectorIds: $event })"
      />
    </app-field>
    <app-field class="min-w-0 sm:col-span-2" label="Cobranza" for="ruta-cobranza">
      <app-select inputId="ruta-cobranza" [options]="cobranzas" [value]="value().estadoCobranza ?? 'TODAS'" (valueChange)="cobranza($event)" />
    </app-field>
    <app-field class="min-w-0 sm:col-span-2" label="Estado del servicio" for="ruta-estado">
      <app-select inputId="ruta-estado" [options]="estados" [value]="value().estado ?? 'TODOS'" (valueChange)="estado($event)" />
    </app-field>
    <app-field class="min-w-0 sm:col-span-2" label="Orden" for="ruta-orden">
      <app-select inputId="ruta-orden" [options]="ordenes" [value]="orden()" (valueChange)="ordenar.emit($event ?? 'nombre-asc')" />
    </app-field>
  `,
})
export class RutaFiltros {
  readonly value = input.required<RutaFiltro>();
  readonly orden = input.required<Orden>();
  readonly changed = output<RutaFiltro>();
  readonly ordenar = output<Orden>();

  protected readonly zonas = injectZonasOpciones();
  protected readonly sectores = injectSectoresOpciones(() => null);
  protected readonly zonaOpciones = computed(() => (this.zonas.data() ?? []).map((z) => ({ value: z.id, label: `${z.nombre} (${z.clientesCount})` })));
  protected readonly sectorOpciones = computed(() => (this.sectores.data() ?? []).map((s) => ({ value: s.id, label: `${s.nombre} (${s.clientes})` })));

  protected readonly ordenes = ORDENES;
  protected readonly cobranzas = [{ value: 'TODAS' as const, label: 'Todas' }, ...ESTADOS_COBRANZA.map((value) => ({ value, label: ESTADO_COBRANZA[value].label ?? value }))];
  protected readonly estados = [{ value: 'TODOS' as const, label: 'Todos' }, ...ESTADOS_CLIENTE.map((value) => ({ value, label: ESTADO_CLIENTE[value].label ?? value }))];

  /** «Todas» y «Todos» no están en las listas del servidor: se leen como sin filtro. */
  protected cobranza(valor: string | null): void {
    this.changed.emit({ estadoCobranza: ESTADOS_COBRANZA.find((e) => e === valor) ?? null });
  }

  protected estado(valor: string | null): void {
    this.changed.emit({ estado: ESTADOS_CLIENTE.find((e) => e === valor) ?? null });
  }
}
