import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppField,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSelect,
  AppStack,
  AppTextarea,
  AppToast,
  confirmSave,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { injectExpediente, injectGuardarExpediente } from '../data-access/creditos.queries';
import { EXPEDIENTE_VACIO, type ExpedienteFormValor, expedienteBody, expedienteReglas, expedienteValor } from '../ui/expediente-form';
import { ExpedienteReferencias } from '../ui/expediente-referencias';

const LISTA = '/creditos';

/** Datos y referencias del expediente de un cliente. Los archivos se suben desde el detalle del crédito. */
@Component({
  selector: 'nv-expediente-edit-page',
  imports: [AppPage, AppStack, AppSection, AppField, AppSelect, AppTextarea, AppFormActions, AppDataState, AppDataReady, FormField, ExpedienteReferencias],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Expediente del cliente" [backLink]="lista" [breadcrumbs]="migas()">
      <app-data-state [query]="expediente" loadingShape="block" [loadingLines]="5">
        <ng-template appDataReady>
          <form novalidate (submit)="onSubmit($event)">
            <app-stack gap="md">
              <app-section title="Situación económica">
                <div class="flex flex-col gap-4">
                  <app-field label="Fuente de ingresos (opcional)" for="exp-fuente" [field]="f.fuenteIngresos">
                    <app-textarea inputId="exp-fuente" [formField]="f.fuenteIngresos" />
                  </app-field>
                  <app-field label="¿Tiene deudas?" for="exp-deudas" [field]="f.deudas">
                    <app-select inputId="exp-deudas" [options]="siNo" [formField]="f.deudas" />
                  </app-field>
                  @if (f.deudas().value() === 'SI') {
                    <app-field label="Detalle de las deudas (opcional)" for="exp-detalle" [field]="f.detalleDeudas">
                      <app-textarea inputId="exp-detalle" [formField]="f.detalleDeudas" />
                    </app-field>
                  }
                </div>
              </app-section>
              <app-section title="Referencias">
                <nv-expediente-referencias [f]="f" />
              </app-section>
              <app-form-actions submitLabel="Guardar expediente" [loading]="guardar.isPending()" (cancelled)="volver()" />
            </app-stack>
          </form>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class ExpedienteEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);

  /** `:clienteId` de la ruta. */
  readonly clienteId = input.required({ transform: numberAttribute });

  protected readonly expediente = injectExpediente(() => this.clienteId());
  protected readonly guardar = injectGuardarExpediente(() => this.clienteId());
  private readonly clientes = injectClientesOpciones(() => true);

  protected readonly lista = LISTA;
  protected readonly siNo = [
    { value: 'SI', label: 'Sí' },
    { value: 'NO', label: 'No' },
  ] as const;
  private readonly nombre = computed(() => this.clientes.data()?.find((c) => c.id === this.clienteId())?.nombre);
  protected readonly migas = computed(() => [{ label: 'Créditos', link: LISTA }, { label: this.nombre() ?? `Cliente ${this.clienteId()}` }]);

  private readonly model = signal<ExpedienteFormValor>({ ...EXPEDIENTE_VACIO, referencias: [] });
  protected readonly f = form(this.model, expedienteReglas);
  /** Con lo que se llenó el formulario: sin cambios no se pregunta ni se envía. */
  private original = JSON.stringify(EXPEDIENTE_VACIO);

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Una recarga no pisa lo escrito.
    effect(() => {
      const datos = this.expediente.data();
      if (!datos) return;
      untracked(() => {
        if (this.f().dirty()) return;
        const valor = expedienteValor(datos.expediente);
        this.original = JSON.stringify(valor);
        this.f().reset(valor);
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const valor = this.model();
      if (JSON.stringify(valor) === this.original) {
        this.toast.info('No hay cambios que guardar');
        return undefined;
      }
      const ok = await confirmSave(this.confirm, `el expediente de «${this.nombre() ?? 'este cliente'}»`, {
        description: 'Reemplaza los datos y las referencias anteriores.',
      });
      if (!ok) return undefined;
      try {
        await this.guardar.mutateAsync(expedienteBody(valor));
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Expediente guardado');
      this.history.back(LISTA);
      return undefined;
    });
  }
}
