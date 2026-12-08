import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgIcon } from '@ng-icons/core';
import { TONE_SOFT, type AppTone } from '../core/tone';

/** Icono dentro de un círculo con el color suave del tono: marca el tipo o el estado de una fila o tarjeta. */
@Component({
  selector: 'app-icon-badge',
  imports: [NgIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex shrink-0' },
  template: `
    <span class="flex items-center justify-center rounded-full" [class]="clase()" [attr.title]="label()">
      <ng-icon [name]="icon()" [size]="size() === 'sm' ? '0.875rem' : '1.125rem'" aria-hidden="true" />
      @if (label()) {
        <span class="sr-only">{{ label() }}</span>
      }
    </span>
  `,
})
export class AppIconBadge {
  readonly icon = input.required<string>();
  readonly tone = input<AppTone>('neutral');
  readonly size = input<'sm' | 'md'>('md');
  /** Texto para lectores de pantalla y para el título al pasar el ratón. */
  readonly label = input<string>();

  protected readonly clase = computed(() => `${TONE_SOFT[this.tone()]} ${this.size() === 'sm' ? 'size-7' : 'size-9'}`);
}
