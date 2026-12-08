import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AppCard, AppDataReady, AppDataState, type AppQueryLike, AppStatGroup, type AppStatItem } from '@nova/app';

/** Cifras relacionadas en una tarjeta, con carga y error propios. */
@Component({
  selector: 'nv-dashboard-stats-card',
  imports: [AppCard, AppDataState, AppDataReady, AppStatGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col' },
  template: `
    <app-card class="grow" size="sm" [title]="title()" [description]="description()" [footnote]="footnote()" [link]="link()">
      <app-data-state [query]="query()" [loadingLines]="2" [empty]="false">
        <ng-template appDataReady>
          <app-stat-group [items]="items()" [bar]="bar()" />
        </ng-template>
      </app-data-state>
    </app-card>
  `,
})
export class DashboardStatsCard {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly footnote = input<string>();
  readonly link = input<string>();
  readonly query = input.required<AppQueryLike>();
  readonly items = input.required<readonly AppStatItem[]>();
  /** Barra de proporción: cifras que son partes de un mismo total. */
  readonly bar = input(false);
}
