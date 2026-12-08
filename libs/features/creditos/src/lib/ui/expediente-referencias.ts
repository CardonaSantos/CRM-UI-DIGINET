import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppField, AppGrid, AppIconButton, AppInput } from '@nova/app';
import { MAX_REFERENCIAS, REFERENCIA_VACIA, type ExpedienteFormValor } from './expediente-form';

/** Personas que dan fe del cliente: hasta diez. */
@Component({
  selector: 'nv-expediente-referencias',
  imports: [AppGrid, AppField, AppInput, AppButton, AppIconButton, FormField],
  providers: [provideIcons({ lucidePlus, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
  template: `
    @for (ref of f().referencias; track $index) {
      <div class="flex items-start gap-2 rounded-lg border p-3">
        <app-grid class="min-w-0 flex-1" [cols]="{ base: 1, md: 3 }">
          <app-field label="Nombre" [for]="'ref-nombre-' + $index" [field]="ref.nombre">
            <app-input [inputId]="'ref-nombre-' + $index" [formField]="ref.nombre" />
          </app-field>
          <app-field label="Teléfono" [for]="'ref-tel-' + $index" [field]="ref.telefono">
            <app-input [inputId]="'ref-tel-' + $index" [formField]="ref.telefono" />
          </app-field>
          <app-field label="Relación" [for]="'ref-rel-' + $index" [field]="ref.relacion">
            <app-input [inputId]="'ref-rel-' + $index" placeholder="Familiar, vecino, jefe…" [formField]="ref.relacion" />
          </app-field>
        </app-grid>
        <app-icon-button icon="lucideTrash2" [label]="'Quitar la referencia ' + ($index + 1)" (click)="quitar($index)" />
      </div>
    }
    @if (f().referencias.length < maximo) {
      <div><app-button variant="outline" size="sm" leftIcon="lucidePlus" (click)="agregar()">Agregar referencia</app-button></div>
    } @else {
      <p class="text-muted-foreground text-xs">Llegaste al máximo de {{ maximo }} referencias.</p>
    }
  `,
})
export class ExpedienteReferencias {
  readonly f = input.required<FieldTree<ExpedienteFormValor>>();
  protected readonly maximo = MAX_REFERENCIAS;

  protected agregar(): void {
    this.cambiar((r) => [...r, { ...REFERENCIA_VACIA }]);
  }

  protected quitar(indice: number): void {
    this.cambiar((r) => r.filter((_, i) => i !== indice));
  }

  private cambiar(cambio: (r: ExpedienteFormValor['referencias']) => ExpedienteFormValor['referencias']): void {
    const referencias = this.f().referencias();
    referencias.value.set(cambio(referencias.value()));
    referencias.markAsDirty();
  }
}
