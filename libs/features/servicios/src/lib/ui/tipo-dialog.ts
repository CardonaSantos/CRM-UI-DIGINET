import { ChangeDetectionStrategy, Component, effect, inject, model, output, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { injectCrearTipoServicio } from '../data-access/servicios.queries';
import { descripcionRules, nombreDuplicado, nombreRules } from './formulario';

const VACIO = { nombre: '', descripcion: '' };

/** Alta de un tipo de servicio. El servidor no permite editarlos ni eliminarlos. */
@Component({
  selector: 'nv-tipo-dialog',
  imports: [AppDialog, AppField, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog title="Nuevo tipo" description="Revisa el nombre: después no se puede cambiar ni eliminar." [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Nombre" for="tipo-nombre" [field]="f.nombre">
          <app-input inputId="tipo-nombre" [formField]="f.nombre" />
        </app-field>
        <app-field label="Descripción" for="tipo-descripcion" [field]="f.descripcion">
          <app-textarea inputId="tipo-descripcion" [formField]="f.descripcion" />
        </app-field>
        <app-form-actions submitLabel="Crear tipo" [loading]="crear.isPending()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class TipoDialog {
  private readonly toast = inject(AppToast);
  protected readonly crear = injectCrearTipoServicio();

  readonly open = model(false);
  /** Id del tipo recién creado. */
  readonly creado = output<number>();

  private readonly model = signal(VACIO);
  protected readonly f = form(this.model, (p) => {
    nombreRules(p.nombre);
    descripcionRules(p.descripcion);
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const nombre = this.model().nombre.trim();
      const descripcion = this.model().descripcion.trim();
      try {
        const tipo = await this.crear.mutateAsync({ nombre, ...(descripcion && { descripcion }) });
        this.creado.emit(tipo.id);
      } catch (error) {
        const duplicado = nombreDuplicado(error);
        if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: this.f.nombre }];
        return serverFieldErrors(this.f, error);
      }
      this.toast.success('Tipo creado');
      this.open.set(false);
      return undefined;
    });
  }
}
