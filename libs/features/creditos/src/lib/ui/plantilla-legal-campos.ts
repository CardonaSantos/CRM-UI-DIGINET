import { ChangeDetectionStrategy, Component, computed, input, viewChild } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppAlert, AppButton, AppDataState, AppField, AppInput, AppSection, AppSelect, AppTextarea } from '@nova/app';
import { TIPOS_PLANTILLA, TIPO_PLANTILLA, type VariableDocumento } from '../data-access/creditos.models';
import { injectVariablesDocumento } from '../data-access/creditos.queries';
import { type PlantillaValor, agruparVariables } from './plantilla-legal-datos';

/** Tipo, nombre, versión y texto con la lista de variables que acepta el servidor. */
@Component({
  selector: 'nv-plantilla-legal-campos',
  imports: [AppSection, AppField, AppInput, AppSelect, AppTextarea, AppButton, AppAlert, AppDataState, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    <div class="grid gap-4 md:grid-cols-3">
      <app-field class="md:col-span-2" label="Nombre" for="pl-nombre" [field]="f().nombre">
        <app-input inputId="pl-nombre" autocomplete="off" [formField]="f().nombre" />
      </app-field>
      <app-field label="Versión" for="pl-version" [field]="f().version">
        <app-input inputId="pl-version" autocomplete="off" [formField]="f().version" />
      </app-field>
      <app-field label="Tipo" for="pl-tipo" [hint]="esEdicion() ? 'No se cambia después de crearla' : undefined" [field]="f().tipo">
        <app-select inputId="pl-tipo" [options]="tipos" [formField]="f().tipo" />
      </app-field>
    </div>
    <app-field
      label="Texto del documento"
      for="pl-texto"
      [hint]="ayuda"
      [field]="f().contenido"
    >
      <app-textarea inputId="pl-texto" [rows]="16" [autoGrow]="false" [formField]="f().contenido" />
    </app-field>
    @if (!soloLectura()) {
      <app-section title="Variables" description="Toca una para escribirla donde está el cursor">
        <app-data-state [query]="variables" loadingShape="block" [loadingLines]="3">
          @for (grupo of grupos(); track grupo.titulo) {
            <div class="flex flex-col gap-2">
              <p class="text-muted-foreground text-sm">{{ grupo.titulo }}</p>
              <div class="flex flex-wrap gap-2">
                @for (variable of grupo.variables; track variable.clave) {
                  <app-button variant="outline" size="sm" [title]="variable.descripcion" (click)="insertar(variable.clave)">{{ variable.clave }}</app-button>
                }
              </div>
            </div>
          }
        </app-data-state>
      </app-section>
    } @else {
      <app-alert tone="info">Solo administración puede cambiar las plantillas.</app-alert>
    }
  `,
})
export class PlantillaLegalCampos {
  readonly f = input.required<FieldTree<PlantillaValor>>();
  readonly soloLectura = input(false);
  readonly esEdicion = input(false);

  private readonly texto = viewChild(AppTextarea);
  protected readonly ayuda = 'Cada línea es un párrafo; una línea que empieza con «1.» o «1.1.» sale como título. Las variables entre dobles llaves se llenan con los datos del crédito.';
  protected readonly tipos = TIPOS_PLANTILLA.map((value) => ({ value, label: TIPO_PLANTILLA[value] }));
  protected readonly variables = injectVariablesDocumento();
  protected readonly grupos = computed(() => agruparVariables((this.variables.data() as VariableDocumento[] | undefined) ?? []));

  protected insertar(clave: string): void {
    this.texto()?.insert(`{{${clave}}}`);
  }
}
