import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton, AppCard, AppDataTable, AppPage, AppPageFilters, AppPageTabs, AppSegmented, AppStatGroup, injectUrlList, urlBoolean, urlDay, urlEnum, urlId } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import type { CasoMora, CasosFiltros, CasosQuery, OrdenCasos } from '../data-access/cobranza.models';
import { cobranzaKeys, injectCasosContadores, injectCasosList } from '../data-access/cobranza.queries';
import { CasoFiltros } from '../ui/caso-filtros';
import { ESTADOS_DE_VISTA, VISTAS_EN_URL, type VistaCasos, montosEnCurso, vistasCasos } from '../ui/caso-vistas';
import { casoColumns } from '../ui/caso.columns';
import { SECCIONES, injectSeccion } from '../ui/cobranza-secciones';

const ORDENES: readonly OrdenCasos[] = ['creadoEn', 'cortarDesde', 'montoVencido'];

/** Los clientes en mora que se están siguiendo, por etapa. */
@Component({
  selector: 'nv-caso-list-page',
  imports: [AppPage, AppPageFilters, AppPageTabs, AppSegmented, AppCard, AppStatGroup, AppDataTable, AppButton, CasoFiltros],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Cobranza" backLink="/" [breadcrumbs]="[{ label: 'Cobranza' }]" [activeFilters]="filtrosActivos()">
      <app-segmented appPageTabs ariaLabel="Sección de cobranza" [options]="secciones" [value]="seccion.value()" (valueChange)="seccion.set($event)" />
      <nv-caso-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      <app-card>
        <app-stat-group [items]="montos()" [loading]="contadores.isPending()" />
      </app-card>
      <app-segmented ariaLabel="Etapa de los casos" [options]="vistas()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="casos.data()?.data ?? []"
        [columns]="columns"
        [query]="casos"
        [getRowId]="rowId"
        tableId="cobranza-casos"
        paginationMode="server"
        [totalRows]="casos.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por nombre del cliente…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        sortingMode="server"
        [sorting]="list.sorting()"
        (sortingChange)="list.setSorting($event)"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Casos de mora"
        [emptyTitle]="vacio()"
      >
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class CasoListPage {
  private readonly router = inject(Router);
  protected readonly secciones = SECCIONES;
  protected readonly seccion = injectSeccion();

  /** Sin `vista` en la URL se ven los casos en curso. */
  protected readonly list = injectUrlList({ vista: urlEnum(VISTAS_EN_URL), zonaId: urlId(), simulados: urlBoolean(), desde: urlDay(), hasta: urlDay() });
  protected readonly vista = computed((): VistaCasos => this.list.query().vista ?? 'curso');

  private readonly filtros = computed((): CasosFiltros => {
    const { zonaId, simulados, desde, hasta, search } = this.list.query();
    return { zonaId, simulados, desde, hasta, search: search || undefined };
  });
  private readonly consulta = computed((): CasosQuery => {
    const { page, limit, sortBy, sortDir } = this.list.query();
    return { ...this.filtros(), page, limit, estados: ESTADOS_DE_VISTA[this.vista()], sortBy: ORDENES.find((o) => o === sortBy), sortDir: sortDir ?? undefined };
  });

  protected readonly casos = injectCasosList(() => this.consulta());
  protected readonly contadores = injectCasosContadores(() => this.filtros());
  protected readonly vistas = computed(() => vistasCasos(this.contadores.data()));
  protected readonly montos = computed(() => montosEnCurso(this.contadores.data()));

  protected readonly filtrosActivos = computed(() => {
    const { zonaId, simulados, desde, hasta } = this.list.query();
    return [zonaId, simulados, desde ?? hasta].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());
  protected readonly vacio = computed(() => {
    if (this.filtrando()) return 'Nada coincide con la búsqueda';
    return this.vista() === 'curso' ? 'No hay casos de mora en curso' : 'No hay casos en esta etapa';
  });

  protected readonly columns = casoColumns();
  protected readonly rowId = (c: CasoMora) => String(c.id);

  constructor() {
    injectInvalidateOn(['cobranza:caso-cambiado', 'cobranza:lote-cambiado', 'facturacion:cambiada'], [cobranzaKeys.all]);
  }

  protected cambiarVista(vista: VistaCasos): void {
    this.list.patch({ vista: vista === 'curso' ? null : vista });
  }

  protected limpiar(): void {
    this.list.patch({ zonaId: null, simulados: null, desde: null, hasta: null });
    this.list.setSearch('');
  }

  protected abrir(caso: CasoMora): void {
    void this.router.navigate(['/cobranza', 'casos', caso.id]);
  }
}
