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
import { injectCrearUsuario } from '../data-access/usuarios.queries';
import { UsuarioCampos } from '../ui/usuario-campos';
import { usuarioBody, usuarioForm } from '../ui/usuario-form';

const LISTA = '/usuarios';

@Component({
  selector: 'nv-usuario-create-page',
  imports: [AppPage, AppContainer, AppFormActions, UsuarioCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Nuevo usuario" [backLink]="lista" [breadcrumbs]="migas">
      <app-container size="sm" [padded]="false">
        <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
          <nv-usuario-campos [f]="formulario.f" />
          <app-form-actions submitLabel="Crear usuario" [loading]="crear.isPending()" (cancelled)="volver()" />
        </form>
      </app-container>
    </app-page>
  `,
})
export class UsuarioCreatePage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearUsuario();

  protected readonly lista = LISTA;
  protected readonly migas = [
    { label: 'Usuarios', link: LISTA },
    { label: 'Nuevo usuario' },
  ];

  protected readonly formulario = usuarioForm(false);
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  /** El guard de la ruta pregunta si hay cambios. */
  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const ok = await confirmCreate(this.confirm, `el usuario «${model().nombre.trim()}»`, { confirmLabel: 'Crear usuario' });
      if (!ok) return undefined;
      try {
        await this.crear.mutateAsync(usuarioBody(model()));
      } catch (error) {
        // `USUARIO_CORREO_DUPLICADO` llega con su toast; el formulario queda como estaba.
        return serverFieldErrors(f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Usuario creado');
      await this.router.navigateByUrl(LISTA, { replaceUrl: true });
      return undefined;
    });
  }
}
