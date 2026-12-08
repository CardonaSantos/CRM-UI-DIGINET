import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { lucideTrash2 } from '@ng-icons/lucide';
import {
  AppButton,
  AppField,
  AppIconButton,
  AppInput,
  AppSection,
  AppSelect,
} from '@nova/app';
import { LIMITES_PLANTILLA } from '../data-access/whatsapp.models';
import {
  BOTON_VACIO,
  type BotonValue,
  type TipoBoton,
} from './plantilla-datos';
import type { PlantillaForm } from './plantilla-form';

/** Hasta tres botones bajo el mensaje. */
@Component({
  selector: 'nv-plantilla-botones',
  imports: [
    AppSection,
    AppField,
    AppSelect,
    AppInput,
    AppButton,
    AppIconButton,
    FormField,
  ],
  providers: [provideIcons({ lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <app-section title="Botones (opcional)">
      @for (boton of f().botones; track $index) {
        <div class="flex flex-col gap-3 rounded-lg border p-3">
          <div class="flex items-end gap-2">
            <app-field
              class="min-w-0 flex-1"
              [label]="'Botón ' + ($index + 1)"
              [for]="'boton-tipo-' + $index"
            >
              <app-select
                [inputId]="'boton-tipo-' + $index"
                [options]="tipos"
                [value]="boton.type().value()"
                (valueChange)="cambiarTipo($index, $event)"
              />
            </app-field>
            <app-icon-button
              icon="lucideTrash2"
              [label]="'Quitar el botón ' + ($index + 1)"
              (click)="quitar($index)"
            />
          </div>
          <app-field
            label="Texto del botón"
            [for]="'boton-texto-' + $index"
            [field]="boton.text"
          >
            <app-input
              [inputId]="'boton-texto-' + $index"
              [formField]="boton.text"
            />
          </app-field>
          @if (boton.type().value() !== 'QUICK_REPLY') {
            <app-field
              [label]="
                boton.type().value() === 'URL' ? 'Dirección' : 'Teléfono'
              "
              [for]="'boton-valor-' + $index"
              [field]="boton.valor"
            >
              <app-input
                [inputId]="'boton-valor-' + $index"
                [placeholder]="
                  boton.type().value() === 'URL'
                    ? 'https://…'
                    : '+502 5555 5555'
                "
                [formField]="boton.valor"
              />
            </app-field>
          }
        </div>
      }
      @if (f().botones.length < maximo) {
        <app-button
          class="self-start"
          variant="outline"
          size="sm"
          leftIcon="lucidePlus"
          (click)="agregar()"
          >Agregar botón</app-button
        >
      }
    </app-section>
  `,
})
export class PlantillaBotones {
  readonly f = input.required<PlantillaForm>();

  protected readonly maximo = LIMITES_PLANTILLA.botones;
  protected readonly tipos: { value: TipoBoton; label: string }[] = [
    { value: 'QUICK_REPLY', label: 'Respuesta rápida' },
    { value: 'URL', label: 'Abrir una página' },
    { value: 'PHONE_NUMBER', label: 'Llamar' },
  ];

  protected agregar(): void {
    this.cambiar((botones) => [...botones, { ...BOTON_VACIO }]);
  }

  protected quitar(indice: number): void {
    this.cambiar((botones) => botones.filter((_, i) => i !== indice));
  }

  protected cambiarTipo(indice: number, type: TipoBoton | null): void {
    if (!type) return;
    this.cambiar((botones) =>
      botones.map((b, i) => (i === indice ? { ...b, type, valor: '' } : b)),
    );
  }

  private cambiar(cambio: (botones: BotonValue[]) => BotonValue[]): void {
    const botones = this.f().botones();
    botones.value.set(cambio(botones.value()));
    botones.markAsDirty();
  }
}
