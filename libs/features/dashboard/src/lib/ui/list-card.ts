import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  AppCard,
  AppDataReady,
  AppDataState,
  AppItemList,
  type AppListItem,
  type AppQueryLike,
} from '@nova/app';

/** Primeros de una bandeja o top N, con enlace a la lista completa. */
@Component({
  selector: 'nv-dashboard-list-card',
  imports: [AppCard, AppDataState, AppDataReady, AppItemList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col' },
  template: `
    <app-card class="grow" size="sm" [title]="title()" [description]="description()" [link]="link()" [queryParams]="queryParams()">
      <app-data-state
        [query]="query()"
        [loadingLines]="5"
        [empty]="items().length === 0"
        [emptyTitle]="emptyTitle()"
      >
        <ng-template appDataReady>
          <app-item-list [ariaLabel]="title()" [items]="items()" />
        </ng-template>
      </app-data-state>
    </app-card>
  `,
})
export class DashboardListCard {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly link = input<string>();
  readonly queryParams = input<Record<string, string>>();
  readonly query = input.required<AppQueryLike>();
  readonly items = input.required<readonly AppListItem[]>();
  readonly emptyTitle = input('Nada por ahora');
}
