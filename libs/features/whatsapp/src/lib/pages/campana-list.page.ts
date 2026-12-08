import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import {
  AppButton,
  AppCellDef,
  AppDataTable,
  AppPage,
  type AppPageAction,
  injectUrlList,
} from '@nova/app';
import type { Campania } from '../data-access/campanas.models';
import { injectCampanasList } from '../data-access/campanas.queries';
import { campanaColumns } from '../ui/campana.columns';

/** Lo que se ha enviado y cómo va. */
@Component({
  selector: 'nv-campana-list-page',
  imports: [AppPage, AppDataTable, AppCellDef, AppButton],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Campañas"
      backLink="/"
      [breadcrumbs]="[{ label: 'Campañas' }]"
      [actions]="acciones"
    >
      <app-data-table
        [data]="campanas.data()?.data ?? []"
        [columns]="columns"
        [query]="campanas"
        [getRowId]="rowId"
        tableId="campanas"
        paginationMode="server"
        [totalRows]="campanas.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [sortable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        [exportable]="false"
        ariaLabel="Campañas enviadas"
        emptyTitle="Todavía no hay campañas"
      >
        <ng-template appCell="plantilla" let-c>
          <span class="wrap-anywhere min-w-0 font-medium">{{
            c.plantilla
          }}</span>
        </ng-template>
        <app-button appEmptyActions (click)="nueva()">Nueva campaña</app-button>
      </app-data-table>
    </app-page>
  `,
})
export class CampanaListPage {
  private readonly router = inject(Router);

  protected readonly list = injectUrlList({});
  private readonly consulta = computed(() => {
    const { page, limit } = this.list.query();
    return { page, limit };
  });
  protected readonly campanas = injectCampanasList(() => this.consulta());

  protected readonly columns = campanaColumns();
  protected readonly rowId = (c: Campania) => String(c.id);
  protected readonly acciones: readonly AppPageAction[] = [
    {
      label: 'Nueva campaña',
      icon: 'lucidePlus',
      primary: true,
      run: () => this.nueva(),
    },
  ];

  protected nueva(): void {
    void this.router.navigate(['/whatsapp/campanas/nueva']);
  }

  protected abrir(campania: Campania): void {
    void this.router.navigate(['/whatsapp/campanas', campania.id]);
  }
}
