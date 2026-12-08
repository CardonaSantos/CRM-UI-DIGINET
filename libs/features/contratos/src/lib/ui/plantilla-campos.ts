import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { FormField } from '@angular/forms/signals';
import {
  AppAlert,
  AppButton,
  AppField,
  AppInput,
  AppPrintSheet,
  AppSection,
  AppSegmented,
  AppTextarea,
  injectUrlTab,
} from '@nova/app';
import { ContratoTexto } from './contrato-texto';
import {
  GRUPOS_VARIABLES,
  avisoSinRellenar,
  conEjemplos,
} from './plantilla-datos';
import type { plantillaForm } from './plantilla-form';

/** Nombre, texto con sus variables y vista previa con datos inventados. */
@Component({
  selector: 'nv-plantilla-campos',
  imports: [
    AppSection,
    AppField,
    AppInput,
    AppTextarea,
    AppButton,
    AppAlert,
    AppSegmented,
    AppPrintSheet,
    ContratoTexto,
    FormField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <app-field label="Nombre" for="plantilla-nombre" [field]="f().nombre">
      <app-input
        inputId="plantilla-nombre"
        autocomplete="off"
        [formField]="f().nombre"
      />
    </app-field>

    <app-segmented
      ariaLabel="Texto o vista previa"
      [options]="vistas"
      [value]="vista.value()"
      (valueChange)="vista.set($event)"
    />

    @if (aviso(); as mensaje) {
      <app-alert tone="warning" title="Hay variables sin rellenar">{{
        mensaje
      }}</app-alert>
    }

    <!-- El texto se oculta sin destruirse: así conserva el cursor al volver de la vista previa. -->
    <div
      class="flex-col gap-4"
      [class]="vista.value() === 'texto' ? 'flex' : 'hidden'"
    >
      <app-field
        label="Texto del contrato"
        for="plantilla-texto"
        hint="Una línea que empieza con «1.» o «1.1.» sale como título"
        [field]="f().body"
      >
        <app-textarea
          #texto
          inputId="plantilla-texto"
          [rows]="14"
          [autoGrow]="false"
          [formField]="f().body"
        />
      </app-field>
      <app-section
        title="Variables"
        description="Toca una para escribirla donde está el cursor"
      >
        @for (grupo of grupos; track grupo.titulo) {
          <div class="flex flex-col gap-2">
            <p class="text-muted-foreground text-sm">{{ grupo.titulo }}</p>
            <div class="flex flex-wrap gap-2">
              @for (variable of grupo.variables; track variable.clave) {
                <app-button
                  variant="outline"
                  size="sm"
                  (click)="texto.insert('[' + variable.clave + ']')"
                  >{{ variable.nombre }}</app-button
                >
              }
            </div>
          </div>
        }
      </app-section>
    </div>

    @if (vista.value() === 'vista') {
      <p class="text-muted-foreground text-sm">
        Con datos inventados. El contrato real se llena con los de la
        instalación.
      </p>
      <app-print-sheet>
        <nv-contrato-texto [texto]="ejemplo()" />
      </app-print-sheet>
    }
  `,
})
export class PlantillaCampos {
  readonly f = input.required<ReturnType<typeof plantillaForm>>();

  protected readonly vista = injectUrlTab(['texto', 'vista']);
  protected readonly vistas = [
    { value: 'texto' as const, label: 'Texto' },
    { value: 'vista' as const, label: 'Vista previa' },
  ];
  protected readonly grupos = GRUPOS_VARIABLES;
  private readonly body = computed(() => this.f().body().value());
  protected readonly aviso = computed(() => avisoSinRellenar(this.body()));
  protected readonly ejemplo = computed(() => conEjemplos(this.body()));
}
