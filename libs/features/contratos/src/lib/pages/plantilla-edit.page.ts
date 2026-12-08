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
import type { Plantilla } from '../data-access/contratos.models';
import {
  injectEditarPlantilla,
  injectPlantilla,
} from '../data-access/contratos.queries';
import { PlantillaCampos } from '../ui/plantilla-campos';
import {
  avisoSinRellenar,
  plantillaCambios,
  plantillaValue,
} from '../ui/plantilla-datos';
import { plantillaForm } from '../ui/plantilla-form';

const LISTA = '/contratos/plantillas';

@Component({
  selector: 'nv-plantilla-edit-page',
  imports: [
    AppPage,
    AppDataState,
    AppDataReady,
    AppFormActions,
    PlantillaCampos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Editar plantilla"
      [backLink]="ficha()"
      [breadcrumbs]="migas()"
    >
      <app-data-state
        [query]="plantilla"
        loadingShape="block"
        [loadingLines]="6"
      >
        <ng-template appDataReady>
          <form
            novalidate
            class="mx-auto flex w-full max-w-3xl flex-col gap-4"
            (submit)="onSubmit($event)"
          >
            <nv-plantilla-campos [f]="f" />
            <app-form-actions
              submitLabel="Guardar cambios"
              [loading]="editar.isPending()"
              (cancelled)="volver()"
            />
          </form>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class PlantillaEditPage {
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly editar = injectEditarPlantilla();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly plantilla = injectPlantilla(() => this.id());
  protected readonly ficha = computed(() => `${LISTA}/${this.id()}`);
  protected readonly migas = computed(() => [
    { label: 'Plantillas de contrato', link: LISTA },
    {
      label: this.plantilla.data()?.nombre ?? 'Plantilla',
      link: this.ficha(),
    },
    { label: 'Editar' },
  ]);

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: Plantilla | null = null;
  private readonly model = signal(plantillaValue(null));
  protected readonly f = plantillaForm(this.model);

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const p = this.plantilla.data();
      if (!p) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = p;
        this.f().reset(plantillaValue(p));
      });
    });
  }

  protected volver(): void {
    this.history.back(this.ficha());
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = plantillaCambios(original, this.model());
      if (Object.keys(cambios).length) {
        const ok = await confirmSave(
          this.confirm,
          `de la plantilla «${original.nombre}»`,
          {
            description:
              avisoSinRellenar(this.model().body) ??
              'Los contratos que se impriman desde ahora, también los de antes, saldrán con este texto.',
          },
        );
        if (!ok) return undefined;
        try {
          await this.editar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          return serverFieldErrors(this.f, error);
        }
        this.toast.success('Plantilla guardada');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
