import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { submit } from '@angular/forms/signals';
import {
  AppConfirm,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { AuthStore } from '@nova/core/auth';
import { injectCrearRouter } from '../data-access/routers.queries';
import { RouterCampos } from '../ui/router-campos';
import { routerBody, routerValue } from '../ui/router-datos';
import { routerForm } from '../ui/router-form';

const LISTA = '/red/routers';

@Component({
  selector: 'nv-router-create-page',
  imports: [AppPage, AppFormActions, RouterCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Nuevo router"
      backLink="/red/routers"
      [breadcrumbs]="migas"
    >
      <form
        novalidate
        class="mx-auto flex w-full max-w-2xl flex-col gap-4"
        (submit)="onSubmit($event)"
      >
        <nv-router-campos
          [f]="f"
          ayudaClave="La contraseña no se puede volver a ver"
        />
        <app-form-actions
          submitLabel="Crear router"
          [loading]="crear.isPending()"
          (cancelled)="volver()"
        />
      </form>
    </app-page>
  `,
})
export class RouterCreatePage {
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly auth = inject(AuthStore);
  protected readonly crear = injectCrearRouter();

  protected readonly migas = [
    { label: 'Red' },
    { label: 'Routers MikroTik', link: LISTA },
    { label: 'Nuevo' },
  ];
  private readonly model = signal(routerValue(null));
  protected readonly f = routerForm(this.model, () => true);

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      // Esta ruta es de las pocas que exige la empresa en el cuerpo.
      const empresaId = this.auth.user()?.empresaId;
      if (!empresaId) return undefined;
      const body = routerBody(empresaId, this.model());
      const ok = await this.confirm.ask({
        title: `¿Crear el router «${body.nombre}»?`,
        description: `Se conectará a ${body.host}:${body.sshPort}.`,
        confirmLabel: 'Crear router',
      });
      if (!ok) return undefined;
      try {
        await this.crear.mutateAsync(body);
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Router creado');
      this.volver();
      return undefined;
    });
  }
}
