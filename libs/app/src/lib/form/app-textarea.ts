import { ChangeDetectionStrategy, Component, type ElementRef, computed, input, model, viewChild } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { HlmTextarea } from '@nova/ui/textarea';
import { AppControlBase } from './control-base';

/**
 * Texto largo. Con `maxLength` muestra el contador. `[autoGrow]="false"` deja el alto de `rows` con
 * desplazamiento propio (textos muy largos); `insert()` escribe donde está el cursor.
 */
@Component({
  selector: 'app-textarea',
  imports: [HlmTextarea],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex w-full flex-col gap-1' },
  template: `
    <textarea
      #area
      hlmTextarea
      [style.field-sizing]="autoGrow() ? null : 'fixed'"
      [id]="controlId()"
      [value]="value()"
      [rows]="rows()"
      [placeholder]="placeholder()"
      [attr.maxlength]="maxLength() ?? null"
      [attr.name]="name() || null"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [required]="required()"
      [forceInvalid]="showInvalid()"
      [attr.aria-invalid]="showInvalid() || null"
      (input)="value.set($any($event.target).value)"
      (blur)="touch.emit()"
    ></textarea>
    @if (maxLength()) {
      <span class="text-muted-foreground self-end text-xs tabular-nums">{{ count() }}</span>
    }
  `,
})
export class AppTextarea extends AppControlBase implements FormValueControl<string> {
  readonly value = model('');
  readonly rows = input(3);
  readonly placeholder = input('');
  readonly maxLength = input<number>();
  readonly autoGrow = input(true);

  private readonly area = viewChild.required<ElementRef<HTMLTextAreaElement>>('area');

  protected readonly count = computed(() => `${this.value().length}/${this.maxLength()}`);

  /** Reemplaza lo seleccionado y deja el cursor al final de lo insertado. No pasa de `maxLength`. */
  insert(text: string): void {
    if (this.disabled() || this.readonly()) return;
    const area = this.area().nativeElement;
    const { selectionStart: desde, selectionEnd: hasta, value, scrollTop } = area;
    const nuevo = value.slice(0, desde) + text + value.slice(hasta);
    if (nuevo.length > (this.maxLength() ?? Infinity)) return;
    area.value = nuevo;
    area.focus({ preventScroll: true });
    area.setSelectionRange(desde + text.length, desde + text.length);
    area.scrollTop = scrollTop;
    this.value.set(nuevo);
  }
}
