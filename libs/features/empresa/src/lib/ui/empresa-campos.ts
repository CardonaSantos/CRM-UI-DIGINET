import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { AppField, AppGrid, AppInput, AppSection } from '@nova/app';
import type { empresaForm } from './empresa-form';

const LOGOS = [
  { campo: 'logo1', etiqueta: 'Logo principal', ayuda: 'El que usa el sistema' },
  { campo: 'logo2', etiqueta: 'Logo 2', ayuda: '' },
  { campo: 'logo3', etiqueta: 'Logo 3', ayuda: '' },
] as const;

/** Datos de contacto y logos de la empresa. Los logos son direcciones web, con vista previa. */
@Component({
  selector: 'nv-empresa-campos',
  imports: [AppSection, AppGrid, AppField, AppInput, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Datos de la empresa">
      <app-field label="Nombre" for="empresa-nombre" [field]="f().nombre">
        <app-input inputId="empresa-nombre" autocomplete="off" [formField]="f().nombre" />
      </app-field>
      <app-grid [cols]="{ base: 1, sm: 2 }">
        <app-field label="NIT (opcional)" for="empresa-nit" [field]="f().nit">
          <app-input inputId="empresa-nit" autocomplete="off" [formField]="f().nit" />
        </app-field>
        <app-field label="Correo (opcional)" for="empresa-correo" [field]="f().correo">
          <app-input inputId="empresa-correo" type="email" autocomplete="off" [formField]="f().correo" />
        </app-field>
        <app-field label="Teléfono (opcional)" for="empresa-telefono" [field]="f().telefono">
          <app-input inputId="empresa-telefono" type="tel" autocomplete="off" [formField]="f().telefono" />
        </app-field>
        <app-field label="PBX (opcional)" for="empresa-pbx" [field]="f().pbx">
          <app-input inputId="empresa-pbx" type="tel" autocomplete="off" [formField]="f().pbx" />
        </app-field>
      </app-grid>
      <app-field label="Dirección (opcional)" for="empresa-direccion" [field]="f().direccion">
        <app-input inputId="empresa-direccion" autocomplete="off" [formField]="f().direccion" />
      </app-field>
      <app-field label="Sitio web (opcional)" for="empresa-sitio" hint="Con https://" [field]="f().sitioWeb">
        <app-input inputId="empresa-sitio" type="url" autocomplete="off" [formField]="f().sitioWeb" />
      </app-field>
    </app-section>
    <app-section title="Logos">
      <app-grid [cols]="{ base: 1, md: 3 }">
        @for (logo of logos; track logo.campo) {
          <div class="flex min-w-0 flex-col gap-2">
            <app-field [label]="logo.etiqueta + ' (opcional)'" [for]="'empresa-' + logo.campo" [hint]="logo.ayuda" [field]="f()[logo.campo]">
              <app-input [inputId]="'empresa-' + logo.campo" type="url" autocomplete="off" placeholder="https://…" [formField]="f()[logo.campo]" />
            </app-field>
            <div class="bg-muted text-muted-foreground flex aspect-video items-center justify-center overflow-hidden rounded-lg text-sm">
              @if (vista(logo.campo); as src) {
                <img [src]="src" [alt]="logo.etiqueta" class="size-full object-contain p-2" />
              } @else {
                Sin logo
              }
            </div>
          </div>
        }
      </app-grid>
    </app-section>
  `,
})
export class EmpresaCampos {
  readonly f = input.required<ReturnType<typeof empresaForm>['f']>();
  protected readonly logos = LOGOS;

  /** Lo escrito, si ya parece una dirección completa; así no se pide una imagen a medio teclear. */
  protected vista(campo: (typeof LOGOS)[number]['campo']): string | null {
    const valor = this.f()[campo]().value().trim();
    return /^https?:\/\/\S+\.\S+/i.test(valor) ? valor : null;
  }
}
