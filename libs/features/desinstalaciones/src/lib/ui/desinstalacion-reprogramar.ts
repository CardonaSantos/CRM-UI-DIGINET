import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, required, submit } from '@angular/forms/signals';
import { AppConfirm, AppDatetimePicker, AppDrawer, AppField, AppFormActions, AppToast, formatDateTime, serverFieldErrors } from '@nova/app';
import { injectReprogramar } from '../data-access/desinstalaciones.queries';

/** Cambiar el día y la hora del retiro. */
@Component({
  selector: 'nv-desinstalacion-reprogramar',
  imports: [AppDrawer, AppField, AppDatetimePicker, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Reprogramar desinstalación" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Nueva fecha y hora" for="reprogramar-fecha" [field]="f.fecha">
          <app-datetime-picker inputId="reprogramar-fecha" [formField]="f.fecha" />
        </app-field>
        <app-form-actions submitLabel="Reprogramar" [loading]="reprogramar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class DesinstalacionReprogramar {
  readonly open = model(false);
  readonly desinstalacionId = input.required<number>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly reprogramar = injectReprogramar();

  private readonly model = signal<{ fecha: Date | null }>({ fecha: null });
  protected readonly f = form(this.model, (p) => {
    required(p.fecha, { message: 'Elige el día y la hora' });
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset({ fecha: null }));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const { fecha } = this.model();
      if (!fecha) return undefined;
      const confirmado = await this.confirm.ask({ title: `¿Reprogramar la desinstalación #${this.desinstalacionId()}?`, description: `Quedará para el ${formatDateTime(fecha)}.`, confirmLabel: 'Reprogramar' });
      if (!confirmado) return undefined;
      try {
        // Un instante, no un día: aquí sí va en ISO.
        await this.reprogramar.mutateAsync({ id: this.desinstalacionId(), fecha: fecha.toISOString() });
      } catch (error) {
        return serverFieldErrors(this.f, error, { fechaProgramada: 'fecha' });
      }
      this.f().reset({ fecha: null });
      this.open.set(false);
      this.toast.success('Desinstalación reprogramada');
      return undefined;
    });
  }
}
