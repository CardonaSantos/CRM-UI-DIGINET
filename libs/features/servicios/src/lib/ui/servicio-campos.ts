import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppButton, AppCombobox, AppField, AppInput, AppNumberInput, AppTextarea } from '@nova/app';
import { injectTiposServicio } from '../data-access/servicios.queries';
import type { ServicioValue } from './servicio-form';
import { TipoDialog } from './tipo-dialog';

/**
 * Campos comunes del alta y la edición de un servicio adicional. El diálogo de tipo
 * se pinta en una capa aparte: su formulario no queda dentro del de la página.
 */
@Component({
  selector: 'nv-servicio-campos',
  imports: [AppField, AppInput, AppTextarea, AppNumberInput, AppCombobox, AppButton, TipoDialog, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-field label="Nombre" for="servicio-nombre" [field]="f().nombre">
      <app-input inputId="servicio-nombre" [formField]="f().nombre" />
    </app-field>
    <app-field label="Descripción" for="servicio-descripcion" [field]="f().descripcion">
      <app-textarea inputId="servicio-descripcion" [formField]="f().descripcion" />
    </app-field>
    <app-field label="Precio (Q)" for="servicio-precio" [field]="f().precio">
      <app-number-input inputId="servicio-precio" [decimals]="2" [formField]="f().precio" />
    </app-field>
    <app-field label="Tipo" for="servicio-tipo" hint="Opcional" [field]="f().tipoServicioId">
      <div class="flex flex-col gap-2 sm:flex-row">
        <app-combobox
          class="min-w-0 flex-1"
          inputId="servicio-tipo"
          placeholder="Sin tipo"
          [options]="tipoOpciones()"
          [loading]="tipos.isLoading()"
          [formField]="f().tipoServicioId"
        />
        <app-button variant="outline" leftIcon="lucidePlus" (click)="creandoTipo.set(true)">Nuevo tipo</app-button>
      </div>
    </app-field>
    <nv-tipo-dialog [(open)]="creandoTipo" (creado)="elegirTipo($event)" />
  `,
})
export class ServicioCampos {
  readonly f = input.required<FieldTree<ServicioValue>>();

  protected readonly tipos = injectTiposServicio();
  protected readonly tipoOpciones = computed(() => (this.tipos.data() ?? []).map((t) => ({ value: t.id, label: t.nombre })));
  readonly creandoTipo = signal(false);

  /** Deja elegido el tipo recién creado. */
  elegirTipo(id: number): void {
    const campo = this.f().tipoServicioId();
    campo.value.set(id);
    campo.markAsDirty();
  }
}
