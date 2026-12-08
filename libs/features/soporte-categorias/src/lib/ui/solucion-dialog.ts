import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, submit } from '@angular/forms/signals';
import { AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { CATEGORIA_NO_ENCONTRADA, type SolucionTicket } from '../data-access/categorias.models';
import { injectActualizarSolucion, injectCrearSolucion } from '../data-access/categorias.queries';
import {
  type SolucionFormValue,
  nombreDuplicado,
  nombreRules,
  solucionBody,
  solucionCambios,
  solucionFormValue,
} from './categoria-form';

/** Alta (`solucion` nula) y edición de una solución. */
@Component({
  selector: 'nv-solucion-dialog',
  imports: [AppDialog, AppField, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog [title]="solucion() ? 'Editar solución' : 'Nueva solución'" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Nombre" for="solucion-nombre" [field]="f.nombre">
          <app-input inputId="solucion-nombre" [formField]="f.nombre" />
        </app-field>
        <app-field label="Descripción" for="solucion-descripcion" [field]="f.descripcion">
          <app-textarea inputId="solucion-descripcion" [formField]="f.descripcion" />
        </app-field>
        <app-form-actions
          [submitLabel]="solucion() ? 'Guardar cambios' : 'Crear solución'"
          [loading]="guardando()"
          (cancelled)="dialog.requestClose()"
        />
      </form>
    </app-dialog>
  `,
})
export class SolucionDialog {
  private readonly toast = inject(AppToast);
  private readonly crear = injectCrearSolucion();
  private readonly actualizar = injectActualizarSolucion();

  readonly open = model(false);
  readonly solucion = input<SolucionTicket | null>(null);

  private readonly model = signal<SolucionFormValue>(solucionFormValue(null));
  protected readonly f = form(this.model, (p) => {
    nombreRules(p.nombre, 120);
    maxLength(p.descripcion, 500, { message: 'Máximo 500 caracteres' });
  });
  protected readonly guardando = computed(() => this.crear.isPending() || this.actualizar.isPending());

  constructor() {
    // Cada apertura parte de los datos del registro.
    effect(() => {
      if (!this.open()) return;
      const value = solucionFormValue(this.solucion());
      untracked(() => this.f().reset(value));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const solucion = this.solucion();
      const value = this.model();
      try {
        if (!solucion) {
          await this.crear.mutateAsync(solucionBody(value));
        } else {
          const cambios = solucionCambios(solucion, value);
          if (!Object.keys(cambios).length) {
            this.open.set(false);
            return undefined;
          }
          await this.actualizar.mutateAsync({ id: solucion.id, cambios });
        }
      } catch (error) {
        const duplicado = nombreDuplicado(error);
        if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: this.f.nombre }];
        if (CATEGORIA_NO_ENCONTRADA.includes(toApiError(error).codigo)) this.open.set(false);
        return serverFieldErrors(this.f, error);
      }
      this.toast.success(solucion ? 'Solución guardada' : 'Solución creada');
      this.open.set(false);
      return undefined;
    });
  }
}
