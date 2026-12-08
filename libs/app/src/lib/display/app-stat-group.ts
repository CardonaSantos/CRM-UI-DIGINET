import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmSkeleton } from '@nova/ui/skeleton';
import { type AppStatFormat, formatStat } from '../core/format';
import { TONE_DOT, TONE_TEXT, type AppTone } from '../core/tone';

export interface AppStatItem {
  label: string;
  value: number | string | null | undefined;
  format?: AppStatFormat;
  /** Solo cuando la cifra pide atención (morosos, atrasadas). */
  tone?: AppTone;
  /** Color de su tramo y de su punto cuando el grupo lleva `bar`. */
  barTone?: AppTone;
  /** Destino al pulsar (la lista filtrada). */
  link?: string;
  queryParams?: Record<string, string>;
}

/**
 * Cifras relacionadas juntas (guía de dashboards §2). Va dentro de `app-card`,
 * que pone el título y el periodo, o sobre una gráfica para sus totales.
 */
@Component({
  selector: 'app-stat-group',
  imports: [NgTemplateOutlet, RouterLink, HlmSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: '@container block min-w-0' },
  template: `
    @if (segments().length) {
      <!-- Solo refuerza las cifras de abajo: los lectores de pantalla leen esas. -->
      <div class="mb-3 flex h-3 w-full gap-0.5 overflow-hidden rounded-full" data-slot="stat-bar" aria-hidden="true">
        @for (segment of segments(); track segment.label) {
          <span class="min-w-1 basis-0" [class]="segment.color" [style.flex-grow]="segment.value" [title]="segment.label"></span>
        }
      </div>
    }
    <ul class="grid grid-cols-2 gap-x-4 gap-y-3" [class]="columns()">
      @for (item of items(); track item.label) {
        <li class="min-w-0">
          @if (item.link) {
            <a
              class="hover:bg-muted focus-visible:ring-ring -mx-2 block rounded-md px-2 py-1 transition-colors outline-none focus-visible:ring-2"
              [routerLink]="item.link"
              [queryParams]="item.queryParams"
            >
              <ng-container *ngTemplateOutlet="body; context: { $implicit: item }" />
            </a>
          } @else {
            <div class="py-1">
              <ng-container *ngTemplateOutlet="body; context: { $implicit: item }" />
            </div>
          }
        </li>
      }
    </ul>

    <ng-template #body let-item>
      <span class="text-muted-foreground flex items-center gap-1.5 text-xs">
        @if (bar() && item.barTone) {
          <span class="size-2 shrink-0 rounded-full" [class]="dotClass(item.barTone)" aria-hidden="true"></span>
        }
        <span class="truncate">{{ item.label }}</span>
      </span>
      @if (loading()) {
        <hlm-skeleton class="bg-skeleton mt-1 block h-6 w-2/3" />
      } @else {
        <span class="font-heading block text-lg font-semibold tabular-nums break-words" [class]="toneClass(item.tone)">
          {{ show(item) }}
        </span>
      }
    </ng-template>
  `,
})
export class AppStatGroup {
  readonly items = input.required<readonly AppStatItem[]>();
  readonly loading = input(false);
  /**
   * Barra de proporción sobre las cifras. Solo cuando son partes excluyentes de
   * un mismo total; cada una necesita `barTone`.
   */
  readonly bar = input(false);

  protected readonly segments = computed(() => {
    if (!this.bar() || this.loading()) return [];
    return this.items().flatMap(({ label, value, barTone }) =>
      barTone && typeof value === 'number' && value > 0 ? [{ label, value, color: TONE_DOT[barTone] }] : [],
    );
  });

  /** Dos en angosto; en ancho, tantas como cifras (máximo 4). */
  protected readonly columns = computed(() => {
    const n = this.items().length;
    return n <= 2 ? '' : n === 3 ? '@md:grid-cols-3' : '@md:grid-cols-4';
  });

  protected dotClass(tone: AppTone): string {
    return TONE_DOT[tone];
  }

  protected show(item: AppStatItem): string {
    return formatStat(item.value, item.format);
  }

  protected toneClass(tone?: AppTone): string {
    return tone ? TONE_TEXT[tone] : '';
  }
}
