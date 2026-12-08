import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppAlert, AppButton, AppDataTable, AppPage, AppPageFilters, AppPageTabs, AppSegmented, injectUrlList, urlDay, urlEnum, urlId } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { cobranzaKeys, injectLotesContadores, injectLotesList } from '../data-access/cobranza.queries';
import type { LoteCorte, LotesFiltros, LotesQuery, OrdenLotes } from '../data-access/lotes.models';
import { SECCIONES, injectSeccion } from '../ui/cobranza-secciones';
import { LoteFiltros, MODOS } from '../ui/lote-filtros';
import { ESTADOS_DE_LOTES, LOTES_EN_URL, type VistaLotes, vistasLotes } from '../ui/lote-vistas';
import { loteColumns } from '../ui/lote.columns';

const ORDENES: readonly OrdenLotes[] = ['fechaOperativa', 'creadoEn'];

/** Las listas de clientes a cortar de cada jornada. */
@Component({
  selector: 'nv-lote-list-page',
  imports: [AppPage, AppPageFilters, AppPageTabs, AppSegmented, AppAlert, AppDataTable, AppButton, LoteFiltros],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Lotes de corte" backLink="/" [breadcrumbs]="[{ label: 'Cobranza' }]" [activeFilters]="filtrosActivos()">
      <app-segmented appPageTabs ariaLabel="Sección de cobranza" [options]="secciones" [value]="seccion.value()" (valueChange)="seccion.set($event)" />
      <nv-lote-filtros appPageFilters [value]="list.query()" (changed)="list.patch($event)" />
      @if (contadores.data()?.corteActivo === false) {
        <app-alert tone="warning">El corte está apagado en el servidor: aunque se apruebe un lote, no se corta a nadie.</app-alert>
      }
      <app-segmented ariaLabel="Estado de los lotes" [options]="vistas()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="lotes.data()?.data ?? []"
        [columns]="columns"
        [query]="lotes"
        [getRowId]="rowId"
        tableId="cobranza-lotes"
        paginationMode="server"
        [totalRows]="lotes.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        sortingMode="server"
        [sorting]="list.sorting()"
        (sortingChange)="list.setSorting($event)"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Lotes de corte"
        [emptyTitle]="vacio()"
      >
        @if (filtrosActivos()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class LoteListPage {
  private readonly router = inject(Router);
  protected readonly secciones = SECCIONES;
  protected readonly seccion = injectSeccion();

  /** Sin `lotes` en la URL se ven todos, la jornada más reciente primero. */
  protected readonly list = injectUrlList({ lotes: urlEnum(LOTES_EN_URL), zonaId: urlId(), modo: urlEnum(MODOS), desde: urlDay(), hasta: urlDay() });
  protected readonly vista = computed((): VistaLotes => this.list.query().lotes ?? 'todos');

  private readonly filtros = computed((): LotesFiltros => {
    const { zonaId, modo, desde, hasta } = this.list.query();
    return { zonaId, modo, desde, hasta };
  });
  private readonly consulta = computed((): LotesQuery => {
    const { page, limit, sortBy, sortDir } = this.list.query();
    return { ...this.filtros(), page, limit, estados: ESTADOS_DE_LOTES[this.vista()], sortBy: ORDENES.find((o) => o === sortBy), sortDir: sortDir ?? undefined };
  });

  protected readonly lotes = injectLotesList(() => this.consulta());
  protected readonly contadores = injectLotesContadores(() => this.filtros());
  protected readonly vistas = computed(() => vistasLotes(this.contadores.data()));

  protected readonly filtrosActivos = computed(() => {
    const { zonaId, modo, desde, hasta } = this.list.query();
    return [zonaId, modo, desde ?? hasta].filter((v) => v !== null && v !== undefined).length;
  });
  protected readonly vacio = computed(() => {
    if (this.filtrosActivos()) return 'Nada coincide con los filtros';
    return this.vista() === 'todos' ? 'Todavía no hay lotes de corte' : 'No hay lotes en este estado';
  });

  protected readonly columns = loteColumns();
  protected readonly rowId = (l: LoteCorte) => String(l.id);

  constructor() {
    injectInvalidateOn(['cobranza:lote-cambiado'], [cobranzaKeys.all]);
  }

  protected cambiarVista(vista: VistaLotes): void {
    this.list.patch({ lotes: vista === 'todos' ? null : vista });
  }

  protected limpiar(): void {
    this.list.patch({ zonaId: null, modo: null, desde: null, hasta: null });
  }

  protected abrir(lote: LoteCorte): void {
    void this.router.navigate(['/cobranza', 'lotes', lote.id]);
  }
}
