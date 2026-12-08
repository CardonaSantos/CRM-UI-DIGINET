import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import { submit } from '@angular/forms/signals';
import {
  AppAlert,
  AppButton,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppToast,
  confirmSave,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import type {
  RouterCambios,
  RouterMikrotik,
} from '../data-access/routers.models';
import {
  injectActualizarRouter,
  injectRouter,
} from '../data-access/routers.queries';
import { RouterCampos } from '../ui/router-campos';
import {
  cambiaConexion,
  nombreVisible,
  routerCambios,
  routerValue,
} from '../ui/router-datos';
import { injectCambioEstado } from '../ui/router-estado';
import { routerForm } from '../ui/router-form';

const LISTA = '/red/routers';

@Component({
  selector: 'nv-router-edit-page',
  imports: [
    AppPage,
    AppDataState,
    AppDataReady,
    AppAlert,
    AppButton,
    AppFormActions,
    RouterCampos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      [title]="titulo()"
      backLink="/red/routers"
      [breadcrumbs]="migas()"
    >
      <app-data-state [query]="router" loadingShape="block" [loadingLines]="4">
        <ng-template appDataReady let-detalle>
          <div class="mx-auto flex w-full max-w-2xl flex-col gap-4">
            @if (detalle.activo) {
              <form
                novalidate
                class="flex flex-col gap-4"
                (submit)="onSubmit($event)"
              >
                <nv-router-campos
                  [f]="f"
                  ayudaClave="Déjala vacía para conservar la actual"
                />
                <app-form-actions
                  submitLabel="Guardar cambios"
                  [loading]="actualizar.isPending()"
                  (cancelled)="volver()"
                />
              </form>
            } @else {
              <app-alert tone="warning" title="Router retirado">
                No se puede editar ni usar en operaciones PPPoE hasta
                reactivarlo.
                <app-button
                  appAlertActions
                  [loading]="estado.pendiente()"
                  (click)="estado.reactivar(detalle)"
                  >Reactivar router</app-button
                >
              </app-alert>
            }
          </div>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class RouterEditPage {
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarRouter();
  protected readonly estado = injectCambioEstado();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly router = injectRouter(() => this.id());
  protected readonly titulo = computed(() => {
    const r = this.router.data();
    return r ? nombreVisible(r) : 'Router';
  });
  protected readonly migas = computed(() => [
    { label: 'Red' },
    { label: 'Routers MikroTik', link: LISTA },
    { label: this.titulo() },
  ]);

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: RouterMikrotik | null = null;
  private readonly model = signal(routerValue(null));
  protected readonly f = routerForm(this.model, () => false);

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const r = this.router.data();
      if (!r) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = r;
        this.f().reset(routerValue(r));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = routerCambios(original, this.model());
      if (Object.keys(cambios).length) {
        try {
          if (!(await this.guardar(original, cambios))) return undefined;
        } catch (error) {
          return serverFieldErrors(this.f, error);
        }
        this.toast.success('Router guardado');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }

  /** `false` si se arrepiente. Con cambios de conexión la confirmación es la contraseña. */
  private async guardar(
    original: RouterMikrotik,
    cambios: RouterCambios,
  ): Promise<boolean> {
    const id = original.id;
    if (!cambiaConexion(cambios)) {
      if (!(await confirmSave(this.confirm, `del router «${original.nombre}»`)))
        return false;
      await this.actualizar.mutateAsync({ id, cambios });
      return true;
    }
    const contrasena = await this.confirm.askPassword({
      title: `¿Cambiar la conexión de «${original.nombre}»?`,
      description:
        'Las operaciones PPPoE usarán los datos nuevos. Escribe tu contraseña, no la del router.',
      confirmLabel: 'Guardar cambios',
      action: (contrasenaActual) =>
        this.actualizar.mutateAsync({ id, cambios, contrasenaActual }),
    });
    return contrasena !== null;
  }
}
