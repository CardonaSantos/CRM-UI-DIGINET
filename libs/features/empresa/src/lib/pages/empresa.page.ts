import { ChangeDetectionStrategy, Component, effect, inject, untracked } from '@angular/core';
import { submit } from '@angular/forms/signals';
import {
  AppConfirm,
  confirmSave,
  AppAlert,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppPage,
  AppToast,
  formatDateTime,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { Empresa } from '../data-access/empresa.models';
import { injectActualizarEmpresa, injectEmpresa } from '../data-access/empresa.queries';
import { EmpresaCampos } from '../ui/empresa-campos';
import { empresaCambios, empresaForm, empresaValue } from '../ui/empresa-form';

/** `/empresa`: un solo registro. Guarda solo el super administrador; los demás roles lo ven. */
@Component({
  selector: 'nv-empresa-page',
  imports: [AppPage, AppAlert, AppDataState, AppDataReady, AppFormActions, EmpresaCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Empresa" [breadcrumbs]="migas">
      <app-data-state [query]="empresa" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-datos>
          <form class="mx-auto flex max-w-3xl flex-col gap-4" novalidate (submit)="onSubmit($event)">
            @if (soloLectura) {
              <app-alert tone="info">Solo el super administrador edita los datos de la empresa.</app-alert>
            }
            <nv-empresa-campos [f]="formulario.f" />
            @if (!soloLectura) {
              <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="descartar()" />
            }
            <p class="text-muted-foreground text-xs">Última actualización: {{ fecha(datos.actualizadaEn) }}</p>
          </form>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class EmpresaPage {
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly empresa = injectEmpresa();
  protected readonly actualizar = injectActualizarEmpresa();
  protected readonly soloLectura = !inject(Authorization).can(CRM_PERMISSION.EMPRESA_EDITAR);
  protected readonly migas = [{ label: 'Empresa' }];
  protected readonly fecha = formatDateTime;

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: Empresa | null = null;
  protected readonly formulario = empresaForm(() => this.soloLectura);
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const datos = this.empresa.data();
      if (!datos) return;
      untracked(() => {
        if (this.formulario.f().dirty()) return;
        this.original = datos;
        this.formulario.f().reset(empresaValue(datos));
      });
    });
  }

  protected descartar(): void {
    this.formulario.f().reset(empresaValue(this.original));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const original = this.original;
      if (!original || this.soloLectura) return undefined;
      const cambios = empresaCambios(original, model());
      if (!Object.keys(cambios).length) {
        this.toast.info('No hay cambios que guardar');
        return undefined;
      }
      if (!(await confirmSave(this.confirm, 'de los datos de la empresa'))) return undefined;
      try {
        const guardada = await this.actualizar.mutateAsync(cambios);
        this.original = guardada;
        f().reset(empresaValue(guardada));
      } catch (error) {
        return serverFieldErrors(f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Datos de la empresa guardados');
      return undefined;
    });
  }
}
