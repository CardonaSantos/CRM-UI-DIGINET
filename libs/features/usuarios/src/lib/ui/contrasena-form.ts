import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormField, form, maxLength, minLength, required, submit, validate } from '@angular/forms/signals';
import { AppField, AppFormActions, AppInput, serverFieldErrors } from '@nova/app';
import type { ContrasenaBody } from '../data-access/usuarios.models';

const VACIO = { contrasenaActual: '', contrasenaNueva: '', repetida: '' };

/**
 * Contraseña de quien actúa y contraseña nueva. Sirve para la cuenta propia y, en un
 * diálogo, para cambiársela a otra persona: la que se pide arriba siempre es la de
 * quien está en sesión. Quien lo usa pasa `guardar`; este formulario no sabe de rutas.
 */
@Component({
  selector: 'nv-contrasena-form',
  imports: [AppField, AppInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
      <app-field [label]="actualLabel()" [for]="id + '-actual'" [field]="f.contrasenaActual">
        <app-input [inputId]="id + '-actual'" type="password" autocomplete="current-password" [formField]="f.contrasenaActual" />
      </app-field>
      <app-field label="Contraseña nueva" [for]="id + '-nueva'" hint="Mínimo 8 caracteres." [field]="f.contrasenaNueva">
        <app-input [inputId]="id + '-nueva'" type="password" autocomplete="new-password" [formField]="f.contrasenaNueva" />
      </app-field>
      <app-field label="Repite la contraseña nueva" [for]="id + '-repetida'" [field]="f.repetida">
        <app-input [inputId]="id + '-repetida'" type="password" autocomplete="new-password" [formField]="f.repetida" />
      </app-field>
      <app-form-actions
        [submitLabel]="submitLabel()"
        [loading]="enviando()"
        [cancelLabel]="cancelable() ? 'Cancelar' : ''"
        (cancelled)="cancelled.emit()"
      />
    </form>
  `,
})
export class ContrasenaForm {
  /** Qué hace al enviar. Si rechaza, el formulario queda como estaba. */
  readonly guardar = input.required<(body: ContrasenaBody) => Promise<unknown>>();
  readonly actualLabel = input('Tu contraseña actual');
  readonly submitLabel = input('Cambiar contraseña');
  readonly cancelable = input(false);
  /** Para que los ids no choquen si hay dos formularios en la página. */
  readonly prefix = input('contrasena');

  readonly guardada = output<void>();
  readonly cancelled = output<void>();

  protected readonly enviando = signal(false);
  protected get id(): string {
    return this.prefix();
  }

  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.contrasenaActual, { message: 'Ingresa tu contraseña actual' });
    required(p.contrasenaNueva, { message: 'Ingresa la contraseña nueva' });
    minLength(p.contrasenaNueva, 8, { message: 'Mínimo 8 caracteres' });
    maxLength(p.contrasenaNueva, 200, { message: 'Máximo 200 caracteres' });
    validate(p.contrasenaNueva, ({ value, valueOf }) =>
      value() && value() === valueOf(p.contrasenaActual) ? { kind: 'same', message: 'Es la misma contraseña' } : null,
    );
    required(p.repetida, { message: 'Repite la contraseña nueva' });
    validate(p.repetida, ({ value, valueOf }) =>
      value() && value() !== valueOf(p.contrasenaNueva) ? { kind: 'mismatch', message: 'No coincide' } : null,
    );
  });

  /** Para `[unsaved]` del diálogo que lo contiene. */
  readonly dirty = computed(() => this.f().dirty());

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { contrasenaActual, contrasenaNueva } = this.model();
      this.enviando.set(true);
      try {
        await this.guardar()({ contrasenaActual, contrasenaNueva });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      } finally {
        this.enviando.set(false);
      }
      // Nada de contraseñas guardadas en memoria después de usarlas.
      this.f().reset(VACIO);
      this.guardada.emit();
      return undefined;
    });
  }
}
