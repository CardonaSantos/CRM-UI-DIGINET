import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { FormField, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  confirmSave,
  AppContainer,
  AppDataReady,
  AppDataState,
  AppField,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSelect,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { toApiError } from '@nova/shared/util';
import { SERVICIO_DESAPARECIDO, type ServicioAdicional } from '../data-access/servicios.models';
import { injectActualizarServicio, injectServicio } from '../data-access/servicios.queries';
import { OPCIONES_ESTADO } from '../ui/estado-opciones';
import { nombreDuplicado } from '../ui/formulario';
import { ServicioCampos } from '../ui/servicio-campos';
import { servicioCambios, servicioForm, servicioValue } from '../ui/servicio-form';

const LISTA = '/servicios/adicionales';

@Component({
  selector: 'nv-servicio-edit-page',
  imports: [
    AppPage,
    AppContainer,
    AppSection,
    AppDataState,
    AppDataReady,
    AppField,
    AppSelect,
    AppFormActions,
    ServicioCampos,
    FormField,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-container size="sm" [padded]="false">
        <app-data-state [query]="servicio" loadingShape="block" [loadingLines]="4">
          <ng-template appDataReady>
            <form novalidate (submit)="onSubmit($event)">
              <app-section>
                <nv-servicio-campos [f]="formulario.f" />
                <app-field label="Estado" for="servicio-estado" hint="Inactivo: no se asigna a más clientes" [field]="formulario.f.estado">
                  <app-select inputId="servicio-estado" [options]="estados" [formField]="formulario.f.estado" />
                </app-field>
                <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
              </app-section>
            </form>
          </ng-template>
        </app-data-state>
      </app-container>
    </app-page>
  `,
})
export class ServicioEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarServicio();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly servicio = injectServicio(() => this.id());
  protected readonly estados = OPCIONES_ESTADO;
  protected readonly lista = LISTA;

  protected readonly titulo = computed(() => this.servicio.data()?.nombre ?? 'Servicio');
  protected readonly migas = computed(() => [
    { label: 'Servicios' },
    { label: 'Servicios adicionales', link: LISTA },
    { label: this.titulo() },
  ]);

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: ServicioAdicional | null = null;
  protected readonly formulario = servicioForm();
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const servicio = this.servicio.data();
      if (!servicio) return;
      untracked(() => {
        if (this.formulario.f().dirty()) return;
        this.original = servicio;
        this.formulario.f().reset(servicioValue(servicio));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = servicioCambios(original, model());
      if (Object.keys(cambios).length) {
        if (!(await confirmSave(this.confirm, `del servicio «${original.nombre}»`))) return undefined;
        try {
          await this.actualizar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          const duplicado = nombreDuplicado(error);
          if (duplicado) return [{ kind: 'server', message: duplicado, fieldTree: f.nombre }];
          if (SERVICIO_DESAPARECIDO.includes(toApiError(error).codigo)) {
            this.unsaved.markSaved();
            await this.router.navigateByUrl(LISTA, { replaceUrl: true });
          }
          return serverFieldErrors(f, error);
        }
        this.toast.success('Servicio guardado');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
