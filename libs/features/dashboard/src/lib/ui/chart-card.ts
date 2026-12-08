import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  AppCard,
  AppChart,
  type AppChartOptions,
  AppDataReady,
  AppDataState,
  type AppQueryLike,
  AppSkeleton,
  AppStack,
  AppStatGroup,
  type AppStatItem,
} from '@nova/app';

/**
 * Bloque de una gráfica: contexto, totales del servidor y la gráfica, con su
 * carga, error y vacío propios. Contenido extra: `[nvChartExtra]` (avisos).
 */
@Component({
  selector: 'nv-dashboard-chart-card',
  imports: [AppCard, AppChart, AppDataState, AppDataReady, AppSkeleton, AppStack, AppStatGroup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col' },
  template: `
    <app-card
      class="grow"
      [size]="size()"
      [title]="title()"
      [description]="description()"
      [footnote]="footnote()"
      [link]="link()"
      [queryParams]="queryParams()"
      [linkLabel]="linkLabel()"
    >
      <ng-content select="[appCardActions]" ngProjectAs="[appCardActions]" />
      <app-data-state [query]="query()" loadingShape="block" [empty]="empty()" [emptyTitle]="emptyTitle()">
        <ng-template appDataReady>
          <app-stack>
            <ng-content select="[nvChartExtra]" />
            @if (totals().length) {
              <app-stat-group [items]="totals()" />
            }
            @if (options(); as chart) {
              @defer (on viewport) {
                <app-chart [options]="chart" [ariaLabel]="title()" [height]="height()" />
              } @placeholder {
                <app-skeleton shape="block" />
              }
            }
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-card>
  `,
})
export class DashboardChartCard {
  readonly title = input.required<string>();
  /** Periodo o corte que manda el servidor. */
  readonly description = input<string>();
  readonly footnote = input<string>();
  readonly link = input<string>();
  readonly queryParams = input<Record<string, string>>();
  readonly linkLabel = input('Ver todos');
  readonly size = input<'sm' | 'md'>('md');
  readonly query = input.required<AppQueryLike>();
  readonly empty = input(false);
  readonly emptyTitle = input('Sin datos en el periodo');
  readonly totals = input<readonly AppStatItem[]>([]);
  readonly options = input<AppChartOptions | null>(null);
  readonly height = input('18rem');
}
