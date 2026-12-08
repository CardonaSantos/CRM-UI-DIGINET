import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type AppTone, TONE_TEXT, formatMoney } from '@nova/app';

export interface Cifra {
  label: string;
  value: number;
  /** `money` con formato de moneda; `number` tal cual. */
  kind?: 'money' | 'number';
  tone?: AppTone;
}

/** Una sola tarjeta chica con las cifras de un resumen, lado a lado (se parte en filas en pantallas angostas). */
@Component({
  selector: 'nv-cifras-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl class="bg-card flex flex-wrap items-baseline gap-x-6 gap-y-1 rounded-lg border px-3 py-1.5 shadow-xs">
      @for (c of cifras(); track c.label) {
        <div class="flex items-baseline gap-1.5">
          <dt class="text-muted-foreground text-xs">{{ c.label }}</dt>
          <dd class="text-sm font-semibold tabular-nums" [class]="c.tone ? tono[c.tone] : ''">
            {{ c.kind === 'number' ? c.value : dinero(c.value) }}
          </dd>
        </div>
      }
    </dl>
  `,
})
export class CifrasStrip {
  readonly cifras = input.required<readonly Cifra[]>();

  protected readonly tono = TONE_TEXT;
  protected readonly dinero = formatMoney;
}
