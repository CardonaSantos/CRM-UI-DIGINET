import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight, lucideMaximize, lucideMinimize, lucideTrash2, lucideX } from '@ng-icons/lucide';
import { AppBadge } from '../feedback/app-badge';
import { AppDialog } from '../overlay/app-dialog';
import { AppIconButton } from '../primitives/app-button';

export interface AppGalleryItem {
  id: string | number;
  src: string;
  title: string;
  /** Etiqueta bajo el título (categoría). */
  badge?: string;
  /** Texto largo que se ve en el visor. */
  caption?: string;
}

/**
 * Galería de miniaturas con visor: al pulsar una imagen se abre un carrusel en un diálogo,
 * con flechas (y teclado ← →), tira de miniaturas, título y descripción, y pantalla completa.
 * Sin elementos: no pinta nada (el estado vacío lo decide quien la usa).
 */
@Component({
  selector: 'app-gallery',
  imports: [AppBadge, AppDialog, AppIconButton],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight, lucideMaximize, lucideMinimize, lucideTrash2, lucideX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block min-w-0',
    '(window:keydown)': 'tecla($event)',
    '(document:fullscreenchange)': 'completa.set(!!fullscreenElement())',
  },
  template: `
    <ul [class]="compact() ? 'flex flex-wrap gap-2' : 'grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4'">
      @for (item of items(); track item.id; let i = $index) {
        @if (compact()) {
          <li class="relative shrink-0">
            <button
              type="button"
              class="focus-visible:ring-ring/50 bg-muted block size-20 overflow-hidden rounded-lg border transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:outline-none"
              [attr.aria-label]="'Ampliar ' + item.title"
              (click)="abrir(i)"
            >
              <img class="size-full object-cover" [src]="item.src" [alt]="item.title" loading="lazy" />
            </button>
            @if (removable()) {
              <span class="absolute -end-1.5 -top-1.5">
                <app-icon-button variant="secondary" size="sm" icon="lucideX" [label]="'Quitar ' + item.title" (click)="removed.emit(item)" />
              </span>
            }
          </li>
        } @else {
        <li class="relative min-w-0">
          <button
            type="button"
            class="group bg-card focus-visible:ring-ring/50 flex w-full flex-col overflow-hidden rounded-xl border text-start shadow-xs transition-shadow hover:shadow-md focus-visible:ring-3 focus-visible:outline-none"
            [attr.aria-label]="'Ver ' + item.title"
            (click)="abrir(i)"
          >
            <span class="bg-muted block aspect-video overflow-hidden">
              <img
                class="size-full object-cover transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
                [src]="item.src"
                [alt]="item.title"
                loading="lazy"
              />
            </span>
            <span class="flex min-w-0 flex-col gap-1 p-2.5">
              <span class="truncate text-sm font-medium">{{ item.title }}</span>
              @if (item.badge) {
                <app-badge class="self-start">{{ item.badge }}</app-badge>
              }
            </span>
          </button>
          @if (removable()) {
            <span class="absolute end-2 top-2">
              <app-icon-button variant="secondary" size="sm" icon="lucideTrash2" [label]="'Quitar ' + item.title" (click)="removed.emit(item)" />
            </span>
          }
        </li>
        }
      }
    </ul>

    <app-dialog [title]="actual()?.title ?? 'Imagen'" size="xl" [(open)]="abierto">
      @if (actual(); as item) {
        <figure class="bg-background flex flex-col gap-3" [class.h-screen]="completa()" [class.p-4]="completa()">
          <div class="bg-muted relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg">
            <img class="w-full object-contain" [class]="completa() ? 'max-h-full' : 'max-h-96'" [src]="item.src" [alt]="item.title" />
            @if (items().length > 1) {
              <div class="absolute start-2 top-1/2 -translate-y-1/2">
                <app-icon-button variant="secondary" icon="lucideChevronLeft" label="Anterior" (click)="mover(-1)" />
              </div>
              <div class="absolute end-2 top-1/2 -translate-y-1/2">
                <app-icon-button variant="secondary" icon="lucideChevronRight" label="Siguiente" (click)="mover(1)" />
              </div>
            }
            <div class="absolute end-2 top-2">
              <app-icon-button
                variant="secondary"
                [icon]="completa() ? 'lucideMinimize' : 'lucideMaximize'"
                [label]="completa() ? 'Salir de pantalla completa' : 'Pantalla completa'"
                (click)="pantallaCompleta($event)"
              />
            </div>
          </div>
          <figcaption class="flex flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-semibold">{{ item.title }}</span>
              @if (item.badge) {
                <app-badge>{{ item.badge }}</app-badge>
              }
              <span class="text-muted-foreground ms-auto text-xs tabular-nums">{{ indice() + 1 }} de {{ items().length }}</span>
            </div>
            @if (item.caption) {
              <p class="text-muted-foreground text-sm">{{ item.caption }}</p>
            }
          </figcaption>
          @if (items().length > 1) {
            <ul class="flex gap-2 overflow-x-auto pb-1" aria-label="Miniaturas">
              @for (mini of items(); track mini.id; let j = $index) {
                <li class="shrink-0">
                  <button
                    type="button"
                    class="focus-visible:ring-ring/50 block size-14 overflow-hidden rounded-md border-2 transition-opacity focus-visible:ring-3 focus-visible:outline-none"
                    [class]="j === indice() ? 'border-primary' : 'border-transparent opacity-60 hover:opacity-100'"
                    [attr.aria-label]="'Ir a ' + mini.title"
                    [attr.aria-current]="j === indice() || null"
                    (click)="indice.set(j)"
                  >
                    <img class="size-full object-cover" [src]="mini.src" [alt]="mini.title" loading="lazy" />
                  </button>
                </li>
              }
            </ul>
          }
        </figure>
      }
    </app-dialog>
  `,
})
export class AppGallery {
  readonly items = input.required<readonly AppGalleryItem[]>();
  /** Miniaturas pequeñas y sin texto, para dentro de un comentario; al pulsar se abre el mismo visor. */
  readonly compact = input(false);
  /** Un botón en cada miniatura para quitarla (`removed`). */
  readonly removable = input(false);
  readonly removed = output<AppGalleryItem>();

  protected readonly indice = signal(0);
  protected readonly abierto = signal(false);
  protected readonly completa = signal(false);
  protected readonly fullscreenElement = () => document.fullscreenElement;
  protected readonly actual = computed(() => this.items()[this.indice()] ?? null);

  protected abrir(i: number): void {
    this.indice.set(i);
    this.abierto.set(true);
  }

  /** Da la vuelta: de la última pasa a la primera. */
  protected mover(paso: number): void {
    const total = this.items().length;
    if (total) this.indice.set((this.indice() + paso + total) % total);
  }

  protected tecla(event: KeyboardEvent): void {
    if (!this.abierto()) return;
    if (event.key === 'ArrowLeft') this.mover(-1);
    else if (event.key === 'ArrowRight') this.mover(1);
  }

  protected pantallaCompleta(event: Event): void {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    const figura = (event.currentTarget as HTMLElement).closest('figure');
    void figura?.requestFullscreen?.();
  }
}
