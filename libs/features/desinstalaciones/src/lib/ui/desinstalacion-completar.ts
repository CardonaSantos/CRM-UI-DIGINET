import { ChangeDetectionStrategy, Component, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, required, submit } from '@angular/forms/signals';
import { AppConfirm, AppDrawer, AppField, AppFormActions, AppSelect, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { injectCompletar } from '../data-access/desinstalaciones.queries';

type Respuesta = 'SI' | 'NO';

interface CierreValue {
  equipo: Respuesta | null;
  resultado: string;
}

const VACIO: CierreValue = { equipo: null, resultado: '' };

/** Cierra el retiro; si había equipo, hay que decir si volvió. */
@Component({
  selector: 'nv-desinstalacion-completar',
  imports: [AppDrawer, AppField, AppSelect, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Completar desinstalación" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        @if (retiraEquipo()) {
          <app-field label="¿Se recuperó el equipo?" for="completar-equipo" [field]="f.equipo">
            <app-select inputId="completar-equipo" placeholder="Elegir…" [options]="respuestas" [formField]="f.equipo" />
          </app-field>
        }
        <app-field label="Resultado" for="completar-resultado" hint="Opcional" [field]="f.resultado">
          <app-textarea inputId="completar-resultado" [rows]="4" [formField]="f.resultado" />
        </app-field>
        <app-form-actions submitLabel="Completar desinstalación" [loading]="completar.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class DesinstalacionCompletar {
  readonly open = model(false);
  readonly desinstalacionId = input.required<number>();
  readonly retiraEquipo = input(false);

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly completar = injectCompletar();
  protected readonly respuestas: { value: Respuesta; label: string }[] = [
    { value: 'SI', label: 'Sí, se recuperó' },
    { value: 'NO', label: 'No se recuperó' },
  ];

  private readonly model = signal<CierreValue>(VACIO);
  protected readonly f = form(this.model, (p) => {
    required(p.equipo, { message: 'Indica qué pasó con el equipo', when: () => this.retiraEquipo() });
    maxLength(p.resultado, 1000, { message: 'Máximo 1000 caracteres' });
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const confirmado = await this.confirm.ask({ title: `¿Completar la desinstalación #${this.desinstalacionId()}?`, description: 'Quedará cerrada y ya no se podrá cambiar.', confirmLabel: 'Completar desinstalación' });
      if (!confirmado) return undefined;
      const { equipo } = this.model();
      const resultado = this.model().resultado.trim();
      try {
        await this.completar.mutateAsync({ id: this.desinstalacionId(), cierre: { ...(this.retiraEquipo() && { equipoRecuperado: equipo === 'SI' }), ...(resultado && { resultado }) } });
      } catch (error) {
        return serverFieldErrors(this.f, error, { equipoRecuperado: 'equipo' });
      }
      this.f().reset(VACIO);
      this.open.set(false);
      this.toast.success('Desinstalación completada');
      return undefined;
    });
  }
}
