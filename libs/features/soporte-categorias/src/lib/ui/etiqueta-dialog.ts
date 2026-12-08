import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { AppDialog, AppField, AppFormActions, AppInput, AppToast, serverFieldErrors } from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { CATEGORIA_NO_ENCONTRADA, type EtiquetaTicket } from '../data-access/categorias.models';
import { injectActualizarEtiqueta, injectCrearEtiqueta } from '../data-access/categorias.queries';
import { nombreDuplicado, nombreRules } from './categoria-form';

/** Alta (`etiqueta` nula) y edición de una etiqueta. */
@Component({
  selector: 'nv-etiqueta-dialog',
  imports: [AppDialog, AppField, AppInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog [title]="etiqueta() ? 'Editar etiqueta' : 'Nueva etiqueta'" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Nombre" for="etiqueta-nombre" [field]="f.nombre">
          <app-input inputId="etiqueta-nombre" [formField]="f.nombre" />
        </app-field>
        <app-form-actions
          [submitLabel]="etiqueta() ? 'Guardar cambios' : 'Crear etiqueta'"
          [loading]="guardando()"
          (cancelled)="dialog.requestClose()"
        />
      </form>
    </app-dialog>
  `,
})
export class EtiquetaDialog {
  private readonly toast = inject(AppToast);
  private readonly crear = injectCrearEtiqueta();
  private readonly actualizar = injectActualizarEtiqueta();

  readonly open = model(false);
  readonly etiqueta = input<EtiquetaTicket | null>(null);

  private readonly model = signal({ nombre: '' });
  protected readonly f = form(this.model, (p) => nombreRules(p.nombre, 60));
  protected readonly guardando = computed(() => this.crear.isPending() || this.actualizar.isPending());

  constructor() {
    // Cada apertura parte de los datos del registro.
    effect(() => {
      if (!this.open()) return;
      const nombre = this.etiqueta()?.nombre ?? '';
      untracked(() => this.f().reset({ nombre }));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const etiqueta = this.etiqueta();
      const cambios = { nombre: this.model().nombre.trim() };
      if (etiqueta?.nombre === cambios.nombre) {
        this.open.set(false);
        return undefined;
      }
      try {
        if (etiqueta) await this.actualizar.mutateAsync({ id: etiqueta.id, cambios });
        else await this.crear.mutateAsync(cambios);
      } catch (error) {
        const duplicado = nombreDuplicado(error);
        if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: this.f.nombre }];
        if (CATEGORIA_NO_ENCONTRADA.includes(toApiError(error).codigo)) this.open.set(false);
        return serverFieldErrors(this.f, error);
      }
      this.toast.success(etiqueta ? 'Etiqueta guardada' : 'Etiqueta creada');
      this.open.set(false);
      return undefined;
    });
  }
}
