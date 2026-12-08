import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton, AppDataTable, AppPage, AppPageTabs, AppSegmented, injectUrlList, urlEnum } from '@nova/app';
import type { Credito, CreditosQuery } from '../data-access/creditos.models';
import { injectCreditosContadores, injectCreditosList } from '../data-access/creditos.queries';
import { ESTADOS_DE_VISTA, VISTAS_EN_URL, type VistaCreditos, vistasCreditos } from '../ui/credito-datos';
import { creditoColumns } from '../ui/credito.columns';

/** Los créditos de la empresa, por etapa. Lo que falta, lo pagado y la mora los calcula el servidor. */
@Component({
  selector: 'nv-credito-list-page',
  imports: [AppPage, AppPageTabs, AppSegmented, AppDataTable, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Créditos" backLink="/" [breadcrumbs]="[{ label: 'Créditos' }]">
      <app-segmented appPageTabs ariaLabel="Etapa del crédito" [options]="vistas()" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-table
        [data]="creditos.data()?.data ?? []"
        [columns]="columns"
        [query]="creditos"
        [getRowId]="rowId"
        tableId="creditos"
        paginationMode="server"
        [totalRows]="creditos.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por nombre del cliente…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Créditos"
        [emptyTitle]="vacio()"
      >
        @if (list.search()) {
          <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar búsqueda</app-button>
        }
      </app-data-table>
    </app-page>
  `,
})
export class CreditoListPage {
  private readonly router = inject(Router);

  /** Sin `vista` en la URL se ven los créditos en curso. */
  protected readonly list = injectUrlList({ vista: urlEnum(VISTAS_EN_URL) });
  protected readonly vista = computed((): VistaCreditos => this.list.query().vista ?? 'curso');

  private readonly consulta = computed((): CreditosQuery => {
    const { page, limit, search, sortDir } = this.list.query();
    return { page, limit, search: search || undefined, sortDir: sortDir ?? undefined, estados: ESTADOS_DE_VISTA[this.vista()] };
  });
  protected readonly creditos = injectCreditosList(() => this.consulta());
  protected readonly contadores = injectCreditosContadores(() => ({ search: this.list.search() || undefined }));
  protected readonly vistas = computed(() => vistasCreditos(this.contadores.data()));

  protected readonly columns = creditoColumns();
  protected readonly rowId = (c: Credito) => String(c.id);
  protected readonly vacio = computed(() => {
    if (this.list.search()) return 'Nada coincide con la búsqueda';
    return this.vista() === 'curso' ? 'No hay créditos en curso' : 'No hay créditos en esta etapa';
  });

  protected cambiarVista(vista: VistaCreditos): void {
    this.list.patch({ vista: vista === 'curso' ? null : vista });
  }

  protected abrir(credito: Credito): void {
    void this.router.navigate(['/creditos', credito.id]);
  }
}
