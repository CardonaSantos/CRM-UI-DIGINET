import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppBadge } from '../feedback/app-badge';
import type { AppTone } from '../core/tone';

export interface AppListItem {
  id: string | number;
  title: string;
  subtitle?: string;
  /** Texto a la derecha: un conteo, un importe. */
  value?: string;
  badge?: { label: string; tone: AppTone };
  link?: string;
}

/**
 * Lista corta de un panel (morosos, rutas, tickets en curso). Para listados
 * completos, con filtros y páginas, es `app-data-table`.
 */
@Component({
  selector: 'app-item-list',
  imports: [NgTemplateOutlet, RouterLink, AppBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <!-- Altura fija (unas 5 filas): la lista se desplaza y no empuja a sus vecinas. -->
    <ul class="divide-y overflow-y-auto" [class.h-72]="fixedHeight()" [attr.aria-label]="ariaLabel()">
      @for (item of items(); track item.id) {
        <li>
          @if (item.link) {
            <a
              class="hover:bg-muted focus-visible:ring-ring flex items-center gap-3 rounded-md px-2 py-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset"
              [routerLink]="item.link"
            >
              <ng-container *ngTemplateOutlet="row; context: { $implicit: item }" />
            </a>
          } @else {
            <div class="flex items-center gap-3 px-2 py-2">
              <ng-container *ngTemplateOutlet="row; context: { $implicit: item }" />
            </div>
          }
        </li>
      }
    </ul>

    <ng-template #row let-item>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-sm font-medium">{{ item.title }}</span>
        @if (item.subtitle) {
          <span class="text-muted-foreground block truncate text-xs">{{ item.subtitle }}</span>
        }
      </span>
      @if (item.badge) {
        <app-badge [tone]="item.badge.tone" size="sm">{{ item.badge.label }}</app-badge>
      }
      @if (item.value) {
        <span class="shrink-0 text-sm font-semibold tabular-nums">{{ item.value }}</span>
      }
    </ng-template>
  `,
})
export class AppItemList {
  readonly items = input.required<readonly AppListItem[]>();
  readonly ariaLabel = input.required<string>();
  readonly fixedHeight = input(true);
}
