import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon } from '@ng-icons/core';
import { HlmSkeleton } from '@nova/ui/skeleton';
import { type AppStatFormat, formatNumber, formatStat } from '../core/format';
import { TONE_SOFT, type AppTone } from '../core/tone';

/**
 * Tarjeta KPI. `delta` es la variación en % (positiva = mejora, salvo que
 * `invertDelta` diga que bajar es bueno, p. ej. tickets abiertos).
 * Con `link` toda la tarjeta abre la lista filtrada.
 */
@Component({
  selector: 'app-stat-card',
  imports: [NgIcon, HlmSkeleton, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.title]': 'null',
    class: '@container relative block min-w-0 rounded-xl border bg-card text-card-foreground shadow-xs',
    '[class]': "(compact() ? 'px-3 py-2 ' : 'p-4 ') + (link() ? 'transition hover:border-primary hover:shadow-md' : '')",
  },
  template: `
    @if (compact()) {
      <!-- Compacta, en una sola línea: icono, título y cifra. Para filas de cifras sobre una lista. -->
      <div class="flex items-center gap-2">
        @if (icon()) {
          <span class="flex size-7 shrink-0 items-center justify-center rounded-md" [class]="iconClass()">
            <ng-icon [name]="icon()!" size="0.9375rem" aria-hidden="true" />
          </span>
        }
        <p class="text-muted-foreground min-w-0 flex-1 truncate text-xs font-medium">{{ title() }}</p>
        @if (loading()) {
          <hlm-skeleton class="bg-skeleton h-5 w-10" />
        } @else {
          <p class="font-heading text-lg leading-none font-semibold tabular-nums">{{ display() }}</p>
        }
      </div>
    } @else {
      <div class="flex items-start justify-between gap-3">
        <p class="text-muted-foreground text-sm font-medium">{{ title() }}</p>
        @if (icon()) {
          <span class="flex size-9 shrink-0 items-center justify-center rounded-lg" [class]="iconClass()">
            <ng-icon [name]="icon()!" size="1.125rem" aria-hidden="true" />
          </span>
        }
      </div>
      @if (loading()) {
        <hlm-skeleton class="bg-skeleton mt-2 h-8 w-2/3" />
      } @else {
        <p class="font-heading mt-1 text-2xl font-semibold tabular-nums @xs:text-3xl">{{ display() }}</p>
      }
    }
    @if (delta() !== undefined || hint()) {
      <p class="text-muted-foreground mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
        @if (delta() !== undefined && !loading()) {
          <span class="inline-flex items-center gap-0.5 font-medium" [class]="deltaClass()">
            <ng-icon [name]="delta()! >= 0 ? 'lucideTrendingUp' : 'lucideTrendingDown'" aria-hidden="true" />
            {{ deltaText() }}
          </span>
        }
        @if (hint()) {
          <span>{{ hint() }}</span>
        }
      </p>
    }
    @if (link()) {
      <a
        class="focus-visible:ring-ring absolute inset-0 rounded-xl outline-none focus-visible:ring-2"
        [routerLink]="link()"
        [queryParams]="queryParams()"
        [attr.aria-label]="title() + ': ' + display()"
      ></a>
    }
  `,
})
export class AppStatCard {
  readonly title = input.required<string>();
  readonly value = input<number | string | null>(null);
  readonly format = input<AppStatFormat>('number');
  readonly icon = input<string>();
  readonly tone = input<AppTone>('primary');
  readonly delta = input<number>();
  readonly invertDelta = input(false);
  /** Texto bajo el valor: "vs. mes anterior". */
  readonly hint = input<string>();
  readonly loading = input(false);
  /** Más baja: icono al lado y cifra más chica. Para las cifras que van sobre una lista. */
  readonly compact = input(false);
  /** Destino al pulsar (la lista filtrada). */
  readonly link = input<string>();
  readonly queryParams = input<Record<string, string>>();

  protected readonly iconClass = computed(() => TONE_SOFT[this.tone()]);

  protected readonly display = computed(() => formatStat(this.value(), this.format()));

  protected readonly deltaText = computed(() => {
    const d = this.delta() ?? 0;
    return `${d > 0 ? '+' : ''}${formatNumber(d)}%`;
  });

  protected readonly deltaClass = computed(() => {
    const d = this.delta() ?? 0;
    if (d === 0) return 'text-muted-foreground';
    const good = this.invertDelta() ? d < 0 : d > 0;
    return good ? 'text-success' : 'text-danger';
  });
}
