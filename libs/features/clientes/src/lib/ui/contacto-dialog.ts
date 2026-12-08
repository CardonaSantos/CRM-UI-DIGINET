import { ChangeDetectionStrategy, Component, effect, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit, validate } from '@angular/forms/signals';
import { AppCheckbox, AppDialog, AppField, AppFormActions, AppInput, AppSelect, AppTextarea, serverFieldErrors } from '@nova/app';
import { type ContactoDatos, RELACION_CONTACTO, RELACIONES_CONTACTO } from '../data-access/clientes.models';

const VACIO: ContactoDatos = { nombre: '', telefono: '', relacion: 'FAMILIAR', whatsapp: true, nota: null };
const OPCIONES = RELACIONES_CONTACTO.map((value) => ({ value, label: RELACION_CONTACTO[value] }));
const TELEFONO = /^\+?[\d\s\-()]+$/;

interface ContactoValue {
  nombre: string;
  telefono: string;
  relacion: ContactoDatos['relacion'];
  whatsapp: boolean;
  nota: string;
}

const aValue = (c: ContactoDatos | null): ContactoValue => ({ ...(c ?? VACIO), nota: c?.nota ?? '' });

/**
 * Alta o edición de un contacto adicional. Qué hace al guardar lo decide quien lo abre (`guardar`):
 * en el alta del cliente se anota en la lista; al editar, se envía al servidor. Si rechaza, el diálogo sigue abierto.
 */
@Component({
  selector: 'nv-contacto-dialog',
  imports: [AppDialog, AppField, AppInput, AppSelect, AppCheckbox, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog [title]="contacto() ? 'Editar contacto' : 'Nuevo contacto'" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Nombre" for="contacto-nombre" [field]="f.nombre">
          <app-input inputId="contacto-nombre" [formField]="f.nombre" />
        </app-field>
        <app-field label="Teléfono" for="contacto-telefono" [field]="f.telefono">
          <app-input inputId="contacto-telefono" type="tel" [formField]="f.telefono" />
        </app-field>
        <app-field label="Quién es" for="contacto-relacion" [field]="f.relacion">
          <app-select inputId="contacto-relacion" [options]="relaciones" [formField]="f.relacion" />
        </app-field>
        <app-checkbox label="Recibe WhatsApp" [formField]="f.whatsapp" />
        <app-field label="Nota" for="contacto-nota" hint="Opcional. Ej.: «llamar en la tarde»" [field]="f.nota">
          <app-textarea inputId="contacto-nota" [rows]="2" [formField]="f.nota" />
        </app-field>
        <app-form-actions submitLabel="Guardar contacto" [loading]="guardando()" (cancelled)="dialog.requestClose()" />
      </form>
    </app-dialog>
  `,
})
export class ContactoDialog {
  readonly open = model(false);
  /** El contacto que se edita; `null` para uno nuevo. */
  readonly contacto = input<ContactoDatos | null>(null);
  readonly guardar = input.required<(datos: ContactoDatos) => Promise<void>>();

  protected readonly relaciones = OPCIONES;
  protected readonly guardando = signal(false);
  private readonly model = signal<ContactoValue>(aValue(null));
  protected readonly f = form(this.model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) => (value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null));
    maxLength(p.nombre, 120, { message: 'Máximo 120 caracteres' });
    required(p.telefono, { message: 'El teléfono es obligatorio' });
    validate(p.telefono, ({ value }) => {
      const texto = value().trim();
      if (!texto) return null;
      const digitos = texto.replace(/\D/g, '').length;
      return !TELEFONO.test(texto) || digitos < 7 || texto.length > 20
        ? { kind: 'telefono', message: 'De 7 a 20 caracteres: números, espacios, guiones o + al inicio' }
        : null;
    });
    maxLength(p.nota, 200, { message: 'Máximo 200 caracteres' });
  });

  constructor() {
    effect(() => {
      const abierto = this.open();
      const contacto = this.contacto();
      if (abierto) untracked(() => this.f().reset(aValue(contacto)));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const v = this.model();
      this.guardando.set(true);
      try {
        await this.guardar()({
          nombre: v.nombre.trim(),
          telefono: v.telefono.trim(),
          relacion: v.relacion,
          whatsapp: v.whatsapp,
          nota: v.nota.trim() || null,
        });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      } finally {
        this.guardando.set(false);
      }
      this.f().reset(aValue(null));
      this.open.set(false);
      return undefined;
    });
  }
}
