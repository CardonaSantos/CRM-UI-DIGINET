import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, form, maxLength, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  confirmCreate,
  AppContainer,
  AppField,
  AppFormActions,
  AppInput,
  AppNavigationHistory,
  AppNumberInput,
  AppPage,
  AppSection,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectCrearPlan } from '../data-access/servicios.queries';
import { nombreDuplicado, nombreRules, precioRules } from '../ui/formulario';
import { PLAN_VACIO, type PlanAltaValue, planBody } from '../ui/plan-form';

const LISTA = '/servicios/internet';

@Component({
  selector: 'nv-plan-create-page',
  imports: [AppPage, AppContainer, AppSection, AppField, AppInput, AppNumberInput, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nuevo plan" [backLink]="lista" [breadcrumbs]="migas">
      <app-container size="sm" [padded]="false">
        <form novalidate (submit)="onSubmit($event)">
          <app-section>
            <app-field label="Nombre" for="plan-nombre" [field]="f.nombre">
              <app-input inputId="plan-nombre" [formField]="f.nombre" />
            </app-field>
            <app-field label="Velocidad" for="plan-velocidad" hint="Opcional. Ej.: 20 Mbps" [field]="f.velocidad">
              <app-input inputId="plan-velocidad" [formField]="f.velocidad" />
            </app-field>
            <app-field label="Precio mensual (Q)" for="plan-precio" [field]="f.precio">
              <app-number-input inputId="plan-precio" [decimals]="2" [formField]="f.precio" />
            </app-field>
            <app-form-actions submitLabel="Crear plan" [loading]="crear.isPending()" (cancelled)="volver()" />
          </app-section>
        </form>
      </app-container>
    </app-page>
  `,
})
export class PlanCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearPlan();

  protected readonly lista = LISTA;
  protected readonly migas = [
    { label: 'Servicios' },
    { label: 'Servicio principal', link: LISTA },
    { label: 'Nuevo plan' },
  ];

  private readonly model = signal<PlanAltaValue>(PLAN_VACIO);
  protected readonly f = form(this.model, (p) => {
    nombreRules(p.nombre);
    maxLength(p.velocidad, 100, { message: 'Máximo 100 caracteres' });
    precioRules(p.precio);
  });

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  /** El guard de la ruta pregunta si hay cambios. */
  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const ok = await confirmCreate(this.confirm, `el plan «${this.model().nombre.trim()}»`, { confirmLabel: 'Crear plan' });
      if (!ok) return undefined;
      try {
        await this.crear.mutateAsync(planBody(this.model()));
      } catch (error) {
        const duplicado = nombreDuplicado(error);
        if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: this.f.nombre }];
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Plan creado');
      await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      return undefined;
    });
  }
}
