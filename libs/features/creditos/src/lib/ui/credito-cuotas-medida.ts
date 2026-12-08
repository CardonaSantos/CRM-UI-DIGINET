import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppDatePicker, AppField, AppGrid, AppIconButton, AppNumberInput } from '@nova/app';
import { CUOTA_VACIA, type CreditoFormValor, PLAZO_MAXIMO } from './credito-form';

/** Cuotas a mano, solo con frecuencia «A medida»: cada una con su vencimiento y su capital. */
@Component({
  selector: 'nv-credito-cuotas-medida',
  imports: [AppGrid, AppField, AppDatePicker, AppNumberInput, AppButton, AppIconButton, FormField],
  providers: [provideIcons({ lucidePlus, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-3' },
  template: `
    <p class="text-muted-foreground text-xs">El servidor suma el capital y el interés de las cuotas para fijar el total del crédito.</p>
    @if (f().cuotas().touched() && f().cuotas().errors()[0]; as error) {
      <p class="text-danger text-xs" role="alert">{{ error.message }}</p>
    }
    @for (cuota of f().cuotas; track $index) {
      <div class="flex items-start gap-2 rounded-lg border p-3">
        <app-grid class="min-w-0 flex-1" [cols]="{ base: 1, md: 3 }">
          <app-field [label]="'Vence · cuota ' + ($index + 1)" [for]="'cuota-fecha-' + $index" [field]="cuota.fecha">
            <app-date-picker [inputId]="'cuota-fecha-' + $index" [formField]="cuota.fecha" />
          </app-field>
          <app-field label="Capital (Q)" [for]="'cuota-capital-' + $index" [field]="cuota.montoCapital">
            <app-number-input [inputId]="'cuota-capital-' + $index" [decimals]="2" [formField]="cuota.montoCapital" />
          </app-field>
          <app-field label="Interés (Q, opcional)" [for]="'cuota-interes-' + $index" [field]="cuota.montoInteres">
            <app-number-input [inputId]="'cuota-interes-' + $index" [decimals]="2" [formField]="cuota.montoInteres" />
          </app-field>
        </app-grid>
        <app-icon-button icon="lucideTrash2" [label]="'Quitar la cuota ' + ($index + 1)" (click)="quitar($index)" />
      </div>
    }
    @if (f().cuotas.length < maximo) {
      <div><app-button variant="outline" size="sm" leftIcon="lucidePlus" (click)="agregar()">Agregar cuota</app-button></div>
    }
  `,
})
export class CreditoCuotasMedida {
  readonly f = input.required<FieldTree<CreditoFormValor>>();
  protected readonly maximo = PLAZO_MAXIMO;

  protected agregar(): void {
    this.cambiar((c) => [...c, { ...CUOTA_VACIA }]);
  }

  protected quitar(indice: number): void {
    this.cambiar((c) => c.filter((_, i) => i !== indice));
  }

  private cambiar(cambio: (c: CreditoFormValor['cuotas']) => CreditoFormValor['cuotas']): void {
    const cuotas = this.f().cuotas();
    cuotas.value.set(cambio(cuotas.value()));
    cuotas.markAsDirty();
  }
}
