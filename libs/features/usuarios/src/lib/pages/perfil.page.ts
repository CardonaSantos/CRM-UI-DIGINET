import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { submit } from '@angular/forms/signals';
import {
  AppConfirm,
  confirmSave,
  AppAlert,
  AppAppearancePanel,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppGrid,
  AppPage,
  AppSection,
  AppSpan,
  AppTab,
  AppTabs,
  AppToast,
  injectUnsavedChanges,
  injectUrlTab,
  serverFieldErrors,
} from '@nova/app';
import type { ContrasenaBody, MiPerfil } from '../data-access/usuarios.models';
import {
  injectActualizarMiPerfil,
  injectCambiarMiContrasena,
  injectMiPerfil,
} from '../data-access/usuarios.queries';
import { ContrasenaForm } from '../ui/contrasena-form';
import { PerfilCampos } from '../ui/perfil-campos';
import { PerfilImagenes } from '../ui/perfil-imagenes';
import { perfilCambios, perfilForm, perfilValue } from '../ui/perfil-form';
import { SesionesPanel } from '../ui/sesiones-panel';

const TABS = ['datos', 'apariencia', 'sesiones'] as const;

@Component({
  selector: 'nv-perfil-page',
  imports: [
    AppPage,
    AppTabs,
    AppTab,
    AppGrid,
    AppSpan,
    AppSection,
    AppAlert,
    AppDataState,
    AppDataReady,
    AppFormActions,
    AppAppearancePanel,
    ContrasenaForm,
    PerfilCampos,
    PerfilImagenes,
    SesionesPanel,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Mi perfil" backLink="/" [breadcrumbs]="[{ label: 'Mi perfil' }]">
      <app-tabs variant="line" ariaLabel="Secciones del perfil" [tabs]="tabs" [value]="tab.value()" (valueChange)="tab.set($event)">
        <ng-template appTab="datos">
          <app-data-state [query]="perfil" loadingShape="block" [loadingLines]="6">
            <ng-template appDataReady let-datos>
              <div class="flex flex-col gap-4">
                <nv-perfil-imagenes [perfil]="datos" />
                <app-grid [cols]="{ base: 1, lg: 3 }">
                  <!-- El formulario va primero: en móvil la contraseña queda debajo. -->
                  <form class="flex flex-col gap-4" novalidate [appSpan]="{ lg: 2 }" (submit)="onSubmit($event)">
                    <nv-perfil-campos [f]="formulario.f" [perfil]="datos" />
                    <app-form-actions submitLabel="Guardar cambios" cancelLabel="" [loading]="actualizar.isPending()" />
                  </form>
                  <app-section title="Contraseña" [appSpan]="{ lg: 1 }">
                    <app-alert tone="info">Al cambiarla se cierran tus otras sesiones; esta sigue abierta.</app-alert>
                    <nv-contrasena-form prefix="mi-contrasena" [guardar]="cambiarContrasena" />
                  </app-section>
                </app-grid>
              </div>
            </ng-template>
          </app-data-state>
        </ng-template>
        <ng-template appTab="apariencia">
          <app-section title="Apariencia" description="Solo cambia cómo ves la aplicación en este navegador.">
            <app-appearance-panel />
          </app-section>
        </ng-template>
        <ng-template appTab="sesiones"><nv-sesiones-panel /></ng-template>
      </app-tabs>
    </app-page>
  `,
})
export class PerfilPage {
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  private readonly cambiarMiContrasena = injectCambiarMiContrasena();
  protected readonly perfil = injectMiPerfil();
  protected readonly actualizar = injectActualizarMiPerfil();

  protected readonly tab = injectUrlTab(TABS);
  protected readonly tabs = [
    { id: 'datos', label: 'Mis datos' },
    { id: 'apariencia', label: 'Apariencia' },
    { id: 'sesiones', label: 'Sesiones' },
  ];

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: MiPerfil | null = null;
  protected readonly formulario = perfilForm();
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const datos = this.perfil.data();
      if (!datos) return;
      untracked(() => {
        if (this.formulario.f().dirty()) return;
        this.original = datos;
        this.formulario.f().reset(perfilValue(datos));
      });
    });
  }

  /** Con la contraseña mal el servidor responde 401 y esta sesión no se cierra (`passwordConfirmation`). */
  protected readonly cambiarContrasena = async (body: ContrasenaBody) => {
    const { sesionesCerradas } = await this.cambiarMiContrasena.mutateAsync(body);
    this.toast.success(
      sesionesCerradas
        ? `Contraseña cambiada; se cerraron ${sesionesCerradas} sesión(es) más`
        : 'Contraseña cambiada',
    );
  };

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = perfilCambios(original, model());
      if (!Object.keys(cambios).length) return undefined;
      if (!(await confirmSave(this.confirm, 'de tu perfil'))) return undefined;
      try {
        await this.actualizar.mutateAsync(cambios);
      } catch (error) {
        return serverFieldErrors(f, error);
      }
      this.toast.success('Perfil guardado');
      // Pasa a ser el original: las recargas ya no se consideran cambios.
      f().reset(model());
      this.unsaved.markSaved();
      return undefined;
    });
  }
}
