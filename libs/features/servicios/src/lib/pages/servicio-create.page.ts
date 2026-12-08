import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  confirmCreate,
  AppContainer,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectCrearServicio } from '../data-access/servicios.queries';
import { nombreDuplicado } from '../ui/formulario';
import { ServicioCampos } from '../ui/servicio-campos';
import { servicioBody, servicioForm } from '../ui/servicio-form';

const LISTA = '/servicios/adicionales';

@Component({
  selector: 'nv-servicio-create-page',
  imports: [AppPage, AppContainer, AppSection, AppFormActions, ServicioCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nuevo servicio" [backLink]="lista" [breadcrumbs]="migas">
      <app-container size="sm" [padded]="false">
        <form novalidate (submit)="onSubmit($event)">
          <app-section>
            <nv-servicio-campos [f]="formulario.f" />
            <app-form-actions submitLabel="Crear servicio" [loading]="crear.isPending()" (cancelled)="volver()" />
          </app-section>
        </form>
      </app-container>
    </app-page>
  `,
})
export class ServicioCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearServicio();

  protected readonly lista = LISTA;
  protected readonly migas = [
    { label: 'Servicios' },
    { label: 'Servicios adicionales', link: LISTA },
    { label: 'Nuevo servicio' },
  ];

  protected readonly formulario = servicioForm();
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const ok = await confirmCreate(this.confirm, `el servicio «${model().nombre.trim()}»`, { confirmLabel: 'Crear servicio' });
      if (!ok) return undefined;
      try {
        await this.crear.mutateAsync(servicioBody(model()));
      } catch (error) {
        const duplicado = nombreDuplicado(error);
        if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: f.nombre }];
        return serverFieldErrors(f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Servicio creado');
      await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      return undefined;
    });
  }
}
