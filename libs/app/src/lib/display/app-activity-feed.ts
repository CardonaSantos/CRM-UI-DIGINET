import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model, output, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideEllipsis, lucideImageMinus, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import { type DateInput, formatDateTime } from '../core/format';
import type { AppTone } from '../core/tone';
import { AppField } from '../form/app-field';
import { AppTextarea } from '../form/app-textarea';
import { AppButton } from '../primitives/app-button';
import { AppDropdownMenu, type AppMenuItem } from '../primitives/app-dropdown-menu';
import { AppAvatar } from './app-display';
import { AppGallery, type AppGalleryItem } from './app-gallery';
import { AppIconBadge } from './app-icon-badge';

/** Un cambio registrado: una línea corta con su icono. */
export interface AppActivityEvent {
  kind: 'event';
  key: string;
  author: string;
  date: DateInput;
  title: string;
  text?: string | null;
  icon: string;
  tone: AppTone;
}

/** Un comentario, con texto e imágenes. */
export interface AppActivityComment {
  kind: 'comment';
  key: string;
  id: number;
  author: string;
  avatar?: string | null;
  date: DateInput;
  text: string;
  edited: boolean;
  deleted: boolean;
  images: readonly AppGalleryItem[];
  canEdit: boolean;
  canDelete: boolean;
}

export type AppActivityItem = AppActivityEvent | AppActivityComment;

/**
 * Línea de tiempo de cambios y comentarios, del más antiguo al más nuevo. No guarda nada: avisa
 * (`saved`, `removed`, `imageRemoved`) y quien la usa confirma, envía y cierra la edición con `editing`.
 * Sin `canEdit` ni `canDelete` queda de solo lectura.
 */
@Component({
  selector: 'app-activity-feed',
  imports: [AppAvatar, AppButton, AppDropdownMenu, AppField, AppGallery, AppIconBadge, AppTextarea],
  providers: [provideIcons({ lucideEllipsis, lucideImageMinus, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <ol class="flex flex-col">
      @for (item of items(); track item.key) {
        <li class="relative flex gap-3 pb-4 last:pb-0">
          @if (!$last) {
            <span class="bg-border absolute start-4 top-9 bottom-1 w-px" aria-hidden="true"></span>
          }
          @if (item.kind === 'event') {
            <span class="flex w-8 shrink-0 justify-center pt-0.5">
              <app-icon-badge [icon]="item.icon" [tone]="item.tone" size="sm" />
            </span>
            <div class="flex min-w-0 flex-1 flex-col gap-0.5 pt-1">
              <div class="flex flex-wrap items-baseline justify-between gap-x-3">
                <p class="text-sm">
                  <span class="font-medium">{{ item.title }}</span>
                  <span class="text-muted-foreground"> · {{ item.author }}</span>
                </p>
                <time class="text-muted-foreground text-xs tabular-nums">{{ fecha(item.date) }}</time>
              </div>
              @if (item.text) {
                <p class="text-muted-foreground text-xs break-words">{{ item.text }}</p>
              }
            </div>
          } @else {
            <app-avatar class="shrink-0 self-start" [name]="item.author" [src]="item.avatar" />
            <article class="bg-card flex min-w-0 flex-1 flex-col gap-2 rounded-xl border px-3 py-2.5 shadow-xs">
              <header class="flex items-center gap-2">
                <div class="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
                  <span class="text-sm font-semibold">{{ item.author }}</span>
                  <time class="text-muted-foreground text-xs tabular-nums">{{ fecha(item.date) }}</time>
                  @if (item.edited && !item.deleted) {
                    <span class="text-muted-foreground text-xs">· editado</span>
                  }
                </div>
                @if (menus().get(item.key); as menu) {
                  <app-dropdown-menu [items]="menu" size="sm" ariaLabel="Opciones del comentario" />
                }
              </header>
              @if (item.deleted) {
                <p class="text-muted-foreground text-sm italic">Comentario eliminado</p>
              } @else {
                @if (editing() === item.id) {
                  <app-field label="Texto del comentario" for="app-activity-edit">
                    <app-textarea inputId="app-activity-edit" [rows]="3" [maxLength]="maxLength()" [value]="draft()" (valueChange)="draft.set($event)" />
                  </app-field>
                  <div class="flex justify-end gap-2">
                    <app-button variant="ghost" size="sm" [disabled]="busy()" (click)="editing.set(null)">Cancelar</app-button>
                    <app-button size="sm" [loading]="busy()" [disabled]="!canSave(item)" (click)="saved.emit({ id: item.id, text: draft().trim() })">
                      Guardar
                    </app-button>
                  </div>
                } @else if (item.text) {
                  <p class="text-sm break-words whitespace-pre-line">{{ item.text }}</p>
                }
                @if (item.images.length) {
                  <app-gallery
                    [items]="item.images"
                    [compact]="true"
                    [removable]="removable(item) && (editing() === item.id || pruning() === item.id)"
                    (removed)="imageRemoved.emit({ id: item.id, imageId: +$event.id })"
                  />
                  @if (pruning() === item.id) {
                    <app-button class="self-end" variant="ghost" size="sm" (click)="pruning.set(null)">Listo</app-button>
                  }
                }
              }
            </article>
          }
        </li>
      }
    </ol>
  `,
})
export class AppActivityFeed {
  readonly items = input.required<readonly AppActivityItem[]>();
  /** Id del comentario que se está editando. */
  readonly editing = model<number | null>(null);
  /** Se está guardando la edición. */
  readonly busy = input(false);
  readonly maxLength = input(2000);

  readonly saved = output<{ id: number; text: string }>();
  readonly removed = output<number>();
  readonly imageRemoved = output<{ id: number; imageId: number }>();

  protected readonly fecha = formatDateTime;
  /** Comentario al que se le están quitando fotos. */
  protected readonly pruning = signal<number | null>(null);
  /** Lo escrito en la edición; parte del texto del comentario elegido y una recarga no lo pisa. */
  protected readonly draft = linkedSignal<number | null, string>({
    source: this.editing,
    computation: (id) => {
      const item = this.items().find((i): i is AppActivityComment => i.kind === 'comment' && i.id === id);
      return item?.text ?? '';
    },
  });
  protected readonly menus = computed(() => {
    const menus = new Map<string, readonly AppMenuItem[]>();
    for (const item of this.items()) {
      if (item.kind !== 'comment' || item.deleted || !(item.canEdit || item.canDelete)) continue;
      menus.set(item.key, [
        { label: 'Editar', icon: 'lucidePencil', hidden: !item.canEdit, run: () => this.editing.set(item.id) },
        { label: 'Quitar fotos', icon: 'lucideImageMinus', hidden: !this.removable(item), run: () => this.pruning.set(item.id) },
        { label: 'Eliminar', icon: 'lucideTrash2', tone: 'danger', hidden: !item.canDelete, run: () => this.removed.emit(item.id) },
      ]);
    }
    return menus;
  });

  /** Se pueden quitar fotos mientras el comentario no quede vacío. */
  protected removable(item: AppActivityComment): boolean {
    return item.canDelete && item.images.length > 0 && (!!item.text || item.images.length > 1);
  }

  /** Algo cambió, y no queda un comentario vacío y sin imágenes. */
  protected canSave(item: AppActivityComment): boolean {
    const text = this.draft().trim();
    return text !== item.text.trim() && (!!text || item.images.length > 0);
  }
}
