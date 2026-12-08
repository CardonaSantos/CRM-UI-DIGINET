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
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectCrearZona } from '../data-access/zonas.queries';
import { ZonaCampos } from '../ui/zona-campos';
import { zonaBody, zonaForm } from '../ui/zona-form';

const LISTA = '/facturacion-zona';

@Component({
  selector: 'nv-zona-create-page',
  imports: [AppPage, AppContainer, AppFormActions, ZonaCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nueva zona" [backLink]="lista" [breadcrumbs]="migas">
      <app-container size="sm" [padded]="false">
        <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
          <nv-zona-campos [f]="formulario.f" />
          <app-form-actions submitLabel="Crear zona" [loading]="crear.isPending()" (cancelled)="volver()" />
        </form>
      </app-container>
    </app-page>
  `,
})
export class ZonaCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearZona();

  protected readonly lista = LISTA;
  protected readonly migas = [
    { label: 'Facturación por zona', link: LISTA },
    { label: 'Nueva zona' },
  ];

  protected readonly formulario = zonaForm();
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  /** El guard de la ruta pregunta si hay cambios. */
  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const ok = await confirmCreate(this.confirm, `la zona «${model().nombre.trim()}»`, { confirmLabel: 'Crear zona' });
      if (!ok) return undefined;
      try {
        await this.crear.mutateAsync(zonaBody(model()));
      } catch (error) {
        return serverFieldErrors(f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Zona creada');
      await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      return undefined;
    });
  }
}
