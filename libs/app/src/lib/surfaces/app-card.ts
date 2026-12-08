import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmCardImports } from '@nova/ui/card';

export type AppCardWidth = 'sm' | 'md' | 'lg' | 'full';

const WIDTH: Record<AppCardWidth, string> = {
  sm: 'w-full max-w-sm',
  md: 'w-full max-w-md',
  lg: 'w-full max-w-2xl',
  full: 'w-full',
};

/**
 * Tarjeta con título, descripción, contenido y nota al pie opcionales.
 * `link` pinta "Ver todos". Slots: `[appCardActions]` (cabecera, a la derecha) y el contenido por defecto.
 */
@Component({
  selector: 'app-card',
  imports: [HlmCardImports, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null', '[class]': 'hostClass()' },
  template: `
    <section hlmCard class="h-full" [size]="size() === 'sm' ? 'sm' : 'default'">
      @if (title() || description()) {
        <div hlmCardHeader>
          @if (title()) {
            <h2 hlmCardTitle>{{ title() }}</h2>
          }
          @if (description()) {
            <p hlmCardDescription>{{ description() }}</p>
          }
          <div hlmCardAction>
            <ng-content select="[appCardActions]" />
            @if (link()) {
              <a
                class="text-primary focus-visible:ring-ring rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
                [routerLink]="link()"
                [queryParams]="queryParams()"
              >
                {{ linkLabel() }}
              </a>
            }
          </div>
        </div>
      }
      <div hlmCardContent><ng-content /></div>
      @if (footnote()) {
        <p class="text-muted-foreground px-(--card-spacing) text-center text-sm">{{ footnote() }}</p>
      }
    </section>
  `,
})
export class AppCard {
  readonly title = input<string>();
  readonly description = input<string>();
  readonly footnote = input<string>();
  /** Enlace de la cabecera hacia la lista completa. Necesita `title`. */
  readonly link = input<string>();
  readonly queryParams = input<Record<string, string>>();
  readonly linkLabel = input('Ver todos');
  readonly size = input<'sm' | 'md'>('md');
  readonly width = input<AppCardWidth>('full');

  protected readonly hostClass = computed(() => `block ${WIDTH[this.width()]}`);
}
