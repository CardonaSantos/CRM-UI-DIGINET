import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  model,
  signal,
  untracked,
} from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideListPlus } from '@ng-icons/lucide';
import {
  AppButton,
  AppCellDef,
  AppDataTable,
  AppSection,
  type PaginationState,
  type RowSelectionState,
  formatNumber,
  injectUrlState,
  urlEnum,
  urlId,
  urlText,
} from '@nova/app';
import { ESTADOS_CLIENTE, ESTADOS_COBRANZA } from '@nova/core/catalogs';
import type {
  Destinatario,
  DestinatariosQuery,
} from '../data-access/campanas.models';
import { injectDestinatarios } from '../data-access/campanas.queries';
import { nombreDestinatario, telefonosValidos } from './campana-datos';
import { DestinatarioFiltros } from './destinatario-filtros';
import { DESTINATARIO_COLUMNAS } from './destinatario.columns';

/** A quiénes: filtros en la URL y selección que se conserva al cambiarlos. */
@Component({
  selector: 'nv-destinatario-selector',
  imports: [
    AppSection,
    AppDataTable,
    AppCellDef,
    AppButton,
    DestinatarioFiltros,
  ],
  providers: [provideIcons({ lucideListPlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-section title="Destinatarios">
      <nv-destinatario-filtros
        [value]="filtros()"
        (changed)="filtrar($event)"
      />
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-muted-foreground text-sm" aria-live="polite">
          {{ cuantos() }}
        </p>
        <div class="flex flex-wrap gap-2">
          @if (filtrando()) {
            <app-button variant="ghost" size="sm" (click)="url.reset()"
              >Limpiar filtros</app-button
            >
          }
          @if (elegidos().length) {
            <app-button variant="ghost" size="sm" (click)="marcas.set({})"
              >Quitar selección</app-button
            >
          }
          <app-button
            variant="outline"
            size="sm"
            leftIcon="lucideListPlus"
            [disabled]="!lista().length"
            (click)="elegirTodos()"
            >Elegir los {{ numero(lista().length) }} de la lista</app-button
          >
        </div>
      </div>
      <app-data-table
        [data]="lista()"
        [columns]="columnas"
        [query]="destinatarios"
        [getRowId]="rowId"
        tableId="campana-destinatarios"
        [pagination]="pagina()"
        (paginationChange)="pagina.set($event)"
        [sortable]="false"
        [selectable]="true"
        [bulkBar]="false"
        [rowLabel]="etiqueta"
        [rowSelection]="marcas()"
        (rowSelectionChange)="marcas.set($event)"
        [clickableRows]="true"
        (rowClick)="alternar($event)"
        [exportable]="false"
        ariaLabel="Clientes que pueden recibir la campaña"
        [emptyTitle]="
          filtrando()
            ? 'Nada coincide con la búsqueda'
            : 'Todavía no hay clientes'
        "
      >
        <ng-template appCell="cliente" let-d>
          <span class="flex min-w-0 flex-col">
            <span class="wrap-break-word font-medium">{{ etiqueta(d) }}</span>
            @if (sinTelefono(d)) {
              <span class="text-danger text-xs">Sin teléfono válido</span>
            } @else {
              <span
                class="text-muted-foreground wrap-anywhere text-xs font-normal"
                >{{ d.telefono }}</span
              >
            }
          </span>
        </ng-template>
      </app-data-table>
    </app-section>
  `,
})
export class DestinatarioSelector {
  /** Lo elegido, con sus datos, aunque ya no esté a la vista. */
  readonly elegidos = model<readonly Destinatario[]>([]);

  protected readonly url = injectUrlState({
    nombre: urlText(),
    zonaId: urlId(),
    departamentoId: urlId(),
    municipioId: urlId(),
    sectorId: urlId(),
    estado: urlEnum(ESTADOS_CLIENTE),
    estadoCobranza: urlEnum(ESTADOS_COBRANZA),
    facturas: urlText(),
  });
  protected readonly filtros = computed<DestinatariosQuery>(() => {
    const v = this.url.value();
    return {
      nombre: v.nombre || undefined,
      zonaId: v.zonaId ?? undefined,
      departamentoId: v.departamentoId ?? undefined,
      municipioId: v.municipioId ?? undefined,
      sectorId: v.sectorId ?? undefined,
      estado: v.estado ?? undefined,
      estadoCobranza: v.estadoCobranza ?? undefined,
      facturasPendientes: /^\d+$/.test(v.facturas)
        ? Number(v.facturas)
        : undefined,
    };
  });
  protected readonly filtrando = computed(() =>
    Object.values(this.filtros()).some((v) => v !== undefined),
  );
  protected readonly destinatarios = injectDestinatarios(() => this.filtros());
  protected readonly lista = computed(() => this.destinatarios.data() ?? []);
  protected readonly cuantos = computed(() => {
    if (!this.destinatarios.data()) return 'Buscando clientes…';
    const total = this.lista().length;
    return `${formatNumber(total)} ${total === 1 ? 'cliente' : 'clientes'}${this.filtrando() ? ' con estos filtros' : ''}`;
  });

  protected readonly marcas = signal<RowSelectionState>({});
  protected readonly pagina = signal<PaginationState>({
    pageIndex: 0,
    pageSize: 25,
  });
  /** Cada cliente visto, para saber de los marcados que el filtro ya no muestra. */
  private readonly vistos = new Map<string, Destinatario>();

  protected readonly columnas = DESTINATARIO_COLUMNAS;
  protected readonly numero = formatNumber;
  protected readonly rowId = (d: Destinatario) => String(d.id);
  protected readonly etiqueta = nombreDestinatario;
  protected readonly sinTelefono = (d: Destinatario) =>
    !telefonosValidos(d.telefono).length;

  constructor() {
    effect(() => {
      for (const d of this.lista()) this.vistos.set(String(d.id), d);
      const marcas = this.marcas();
      untracked(() =>
        this.elegidos.set(
          Object.keys(marcas)
            .filter((id) => marcas[id])
            .flatMap((id) => this.vistos.get(id) ?? []),
        ),
      );
    });
  }

  protected filtrar(cambios: DestinatariosQuery): void {
    const { facturasPendientes, nombre, ...resto } = cambios;
    this.url.patch({
      ...Object.fromEntries(
        Object.entries(resto).map(([clave, v]) => [clave, v ?? null]),
      ),
      ...('nombre' in cambios && { nombre: nombre ?? '' }),
      ...('facturasPendientes' in cambios && {
        facturas: facturasPendientes?.toString() ?? '',
      }),
    });
    this.pagina.update((p) => ({ ...p, pageIndex: 0 }));
  }

  protected alternar(d: Destinatario): void {
    this.marcas.update((marcas) => {
      const { [String(d.id)]: marcado, ...resto } = marcas;
      return marcado ? resto : { ...resto, [String(d.id)]: true };
    });
  }

  protected elegirTodos(): void {
    this.marcas.update((marcas) => ({
      ...marcas,
      ...Object.fromEntries(this.lista().map((d) => [String(d.id), true])),
    }));
  }
}
