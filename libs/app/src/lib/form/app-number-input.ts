import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, model } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { HlmInputGroupImports } from '@nova/ui/input-group';
import { AppControlBase } from './control-base';

/**
 * Número sin formato de moneda (días, puertos, cantidades). Valor
 * `number | null`: vacío es null, nunca 0. `min` y `max` los pone el esquema
 * del formulario; el error lo muestra `app-field`.
 */
@Component({
  selector: 'app-number-input',
  imports: [HlmInputGroupImports],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block w-full' },
  template: `
    <div hlmInputGroup [attr.data-invalid]="showInvalid() || null">
      <input
        hlmInputGroupInput
        class="tabular-nums"
        [attr.inputmode]="decimals() ? 'decimal' : 'numeric'"
        [id]="controlId()"
        [value]="text()"
        [placeholder]="placeholder()"
        [disabled]="disabled()"
        [readOnly]="readonly()"
        [required]="required()"
        [attr.aria-invalid]="showInvalid() || null"
        (input)="onInput($event)"
        (blur)="text.set(display(value())); touch.emit()"
      />
      @if (suffix()) {
        <div hlmInputGroupAddon align="inline-end"><span hlmInputGroupText>{{ suffix() }}</span></div>
      }
    </div>
  `,
})
export class AppNumberInput extends AppControlBase implements FormValueControl<number | null> {
  readonly value = model<number | null>(null);
  readonly min = input<number>();
  readonly max = input<number>();
  /** Cuántos decimales admite (0 = entero). */
  readonly decimals = input(0);
  readonly suffix = input<string>();
  readonly placeholder = input('');

  private readonly allowsNegative = computed(() => (this.min() ?? 0) < 0);
  protected readonly text = linkedSignal<number | null, string>({
    source: this.value,
    // Mientras se escribe "1." el texto no se reemplaza por "1".
    computation: (value, previous) =>
      previous && toNumber(previous.value) === value ? previous.value : this.display(value),
  });

  protected display(value: number | null): string {
    return value === null || value === undefined ? '' : String(value);
  }

  protected onInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    const clean = this.sanitize(el.value);
    this.text.set(clean);
    el.value = clean;
    this.value.set(toNumber(clean));
  }

  private sanitize(raw: string): string {
    const negative = this.allowsNegative() && raw.trim().startsWith('-') ? '-' : '';
    const [whole, ...rest] = raw.replace(',', '.').replace(/[^\d.]/g, '').split('.');
    if (!this.decimals() || !rest.length) return negative + whole;
    return `${negative}${whole}.${rest.join('').slice(0, this.decimals())}`;
  }
}

function toNumber(text: string): number | null {
  const n = Number(text);
  return text === '' || text === '-' || Number.isNaN(n) ? null : n;
}
