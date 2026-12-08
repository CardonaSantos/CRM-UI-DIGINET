import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import { AppConfirm, AppDatetimePicker, AppDrawer, AppField, AppFormActions, AppTextarea, AppToast, formatDateTime, serverFieldErrors } from '@nova/app';
import { injectReprogramar } from '../data-access/instalaciones.queries';

interface ReprogramarValue {
  fecha: Date | null;
  motivo: string;
}

const VACIO: ReprogramarValue = { fecha: null, motivo: '' };

/** Cambiar el día y la hora de la visita. */
@Component({
  selector: 'nv-instalacion-reprogramar',
  imports: [AppDrawer, AppField, AppDatetimePicker, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Reprogramar instalación" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Nueva fecha y hora" for="reprogramar-fecha" [field]="f.fecha">
          <app-datetime-picker inputId="reprogramar-fecha" [formField]="f.fecha" />
        </app-field>
        <app-field label="Motivo" for="reprogramar-motivo" hint="Opcional" [field]="f.motivo">
          <app-textarea inputId="reprogramar-motivo" [rows]="3" [formField]="f.motivo" />
        </app-field>
        <app-form-actions submitLabel="Reprogramar" [loading]="reprogramar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class InstalacionReprogramar {
  readonly open = model(false);
  readonly instalacionId = input.required<number>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly reprogramar = injectReprogramar();

  private readonly model = signal<ReprogramarValue>(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.fecha, { message: 'Elige el día y la hora' });
    maxLength(p.motivo, 500, { message: 'Máximo 500 caracteres' });
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { fecha, motivo } = this.model();
      if (!fecha) return undefined;
      const confirmado = await this.confirm.ask({ title: `¿Reprogramar la instalación #${this.instalacionId()}?`, description: `Quedará para el ${formatDateTime(fecha)}.`, confirmLabel: 'Reprogramar' });
      if (!confirmado) return undefined;
      try {
        // Un instante, no un día: aquí sí va en ISO.
        await this.reprogramar.mutateAsync({ id: this.instalacionId(), body: { fechaProgramada: fecha.toISOString(), motivo: motivo.trim() || undefined } });
      } catch (error) {
        return serverFieldErrors(this.f, error, { fechaProgramada: 'fecha' });
      }
      this.f().reset(VACIO);
      this.open.set(false);
      this.toast.success('Instalación reprogramada');
      return undefined;
    });
  }
}
