import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit, validate } from '@angular/forms/signals';
import { AppConfirm, AppDrawer, AppField, AppFileUpload, AppFormActions, AppInput, AppSelect, AppToast, serverFieldErrors } from '@nova/app';
import { type NuevaEvidencia, TIPOS_EVIDENCIA, TIPO_EVIDENCIA, type TipoEvidencia } from './operacion.models';

interface EvidenciaValue {
  archivos: File[];
  tipo: TipoEvidencia | null;
  descripcion: string;
}

const VACIO: EvidenciaValue = { archivos: [], tipo: null, descripcion: '' };

/** Una foto o documento por vez, con qué muestra. */
@Component({
  selector: 'app-evidencia-subida',
  imports: [AppDrawer, AppField, AppFileUpload, AppSelect, AppInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Subir evidencia" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Archivo" for="evidencia-archivo" [field]="f.archivos">
          <app-file-upload inputId="evidencia-archivo" accept="image/*,.pdf" [formField]="f.archivos" />
        </app-field>
        <app-field label="Qué muestra" for="evidencia-tipo" [field]="f.tipo">
          <app-select inputId="evidencia-tipo" placeholder="Elegir…" [options]="tipos" [formField]="f.tipo" />
        </app-field>
        <app-field label="Descripción" for="evidencia-descripcion" hint="Opcional" [field]="f.descripcion">
          <app-input inputId="evidencia-descripcion" [formField]="f.descripcion" />
        </app-field>
        <app-form-actions submitLabel="Subir evidencia" [loading]="f().submitting()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class EvidenciaSubida {
  readonly open = model(false);
  readonly subir = input.required<(evidencia: NuevaEvidencia) => Promise<unknown>>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly tipos = TIPOS_EVIDENCIA.map((t) => ({ value: t, label: TIPO_EVIDENCIA[t] }));

  private readonly model = signal<EvidenciaValue>(VACIO);
  protected readonly f = form(this.model, (p) => {
    validate(p.archivos, ({ value }) => (value().length ? undefined : { kind: 'required', message: 'Elige un archivo' }));
    required(p.tipo, { message: 'Elige qué muestra' });
    maxLength(p.descripcion, 200, { message: 'Máximo 200 caracteres' });
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { archivos, tipo, descripcion } = this.model();
      if (!tipo) return undefined;
      const confirmado = await this.confirm.ask({ title: `¿Subir «${archivos[0].name}»?`, description: 'Las evidencias no se pueden quitar.', confirmLabel: 'Subir evidencia' });
      if (!confirmado) return undefined;
      try {
        await this.subir()({ archivo: archivos[0], tipo, descripcion: descripcion.trim() || undefined });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.f().reset(VACIO);
      this.open.set(false);
      this.toast.success('Evidencia subida');
      return undefined;
    });
  }
}
