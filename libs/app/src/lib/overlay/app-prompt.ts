import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormField, form, maxLength, minLength, required, submit } from '@angular/forms/signals';
import { BrnDialogRef, injectBrnDialogContext } from '@spartan-ng/brain/dialog';
import { AppField } from '../form/app-field';
import { AppInput } from '../form/app-input';
import { AppTextarea } from '../form/app-textarea';
import { serverFieldErrors } from '../form/server-errors';
import { AppButton } from '../primitives/app-button';

export interface AppPromptOptions {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  /**
   * Se ejecuta con el valor antes de cerrar. Si falla, el diálogo sigue abierto
   * con lo escrito (el toast lo muestra el interceptor).
   */
  action?: (value: string) => Promise<unknown>;
}

export interface AppReasonOptions extends AppPromptOptions {
  label?: string;
  placeholder?: string;
  /** Los que exija la ruta (ver docs/api). */
  minLength?: number;
  maxLength?: number;
  /** El motivo puede quedar vacío (la ruta no lo exige): se confirma igual y devuelve `''`. */
  optional?: boolean;
}

export type AppPromptContext = AppReasonOptions & { kind: 'reason' | 'password' };

/** Diálogo de un solo dato: motivo o contraseña. Se abre desde `AppConfirm`. */
@Component({
  selector: 'app-prompt-view',
  imports: [FormField, AppField, AppInput, AppTextarea, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <form novalidate class="flex flex-col gap-4" (submit)="onSubmit($event)">
      <div class="flex flex-col gap-1.5">
        <h2 class="font-heading text-lg leading-tight font-semibold">{{ opts.title }}</h2>
        @if (opts.description) {
          <p class="text-muted-foreground text-sm">{{ opts.description }}</p>
        }
      </div>

      <app-field [label]="label()" for="app-prompt-value" [field]="f.value">
        @if (isPassword) {
          <app-input inputId="app-prompt-value" type="password" autocomplete="current-password" [formField]="f.value" />
        } @else {
          <app-textarea inputId="app-prompt-value" [placeholder]="opts.placeholder ?? ''" [formField]="f.value" />
        }
      </app-field>

      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <app-button variant="outline" [disabled]="running()" (click)="ref.close()">
          {{ opts.cancelLabel ?? 'Cancelar' }}
        </app-button>
        <app-button type="submit" [variant]="opts.tone === 'danger' ? 'danger' : 'primary'" [loading]="running()">
          {{ opts.confirmLabel ?? 'Confirmar' }}
        </app-button>
      </div>
    </form>
  `,
})
export class AppPromptView {
  protected readonly ref = inject<BrnDialogRef<string>>(BrnDialogRef);
  protected readonly opts = injectBrnDialogContext<AppPromptContext>();
  protected readonly isPassword = this.opts.kind === 'password';
  protected readonly label = computed(() => (this.isPassword ? 'Tu contraseña' : (this.opts.label ?? 'Motivo')));
  protected readonly running = signal(false);

  protected readonly model = signal({ value: '' });
  protected readonly f = form(this.model, (p) => {
    if (this.isPassword || !this.opts.optional) {
      required(p.value, { message: this.isPassword ? 'Ingresa tu contraseña' : 'Este dato es obligatorio' });
    }
    if (this.isPassword) return;
    const min = this.opts.minLength;
    if (min) minLength(p.value, min, { message: `Escribe al menos ${min} caracteres` });
    const max = this.opts.maxLength ?? 500;
    maxLength(p.value, max, { message: `Máximo ${max} caracteres` });
  });

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      // La contraseña va tal cual; un motivo sin los espacios de los extremos.
      const value = this.isPassword ? this.model().value : this.model().value.trim();
      this.running.set(true);
      try {
        await this.opts.action?.(value);
        this.ref.close(value);
        return undefined;
      } catch (error) {
        return serverFieldErrors(this.f, error, { motivo: 'value', contrasenaActual: 'value', password: 'value' });
      } finally {
        this.running.set(false);
      }
    });
  }
}
