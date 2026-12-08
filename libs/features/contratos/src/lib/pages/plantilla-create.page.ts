import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppToast,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { NOMBRE_MAXIMO } from '../data-access/contratos.models';
import {
  injectCrearPlantilla,
  injectPlantilla,
} from '../data-access/contratos.queries';
import { PlantillaCampos } from '../ui/plantilla-campos';
import {
  avisoSinRellenar,
  copiaDe,
  plantillaBody,
  plantillaValue,
} from '../ui/plantilla-datos';
import { plantillaForm } from '../ui/plantilla-form';

const LISTA = '/contratos/plantillas';

@Component({
  selector: 'nv-plantilla-create-page',
  imports: [
    NgTemplateOutlet,
    AppPage,
    AppDataState,
    AppDataReady,
    AppFormActions,
    PlantillaCampos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      title="Nueva plantilla"
      backLink="/contratos/plantillas"
      [breadcrumbs]="migas"
    >
      <div class="mx-auto w-full max-w-3xl">
        @if (origenId() === null) {
          <ng-container [ngTemplateOutlet]="formulario" />
        } @else {
          <app-data-state
            [query]="origen"
            loadingShape="block"
            [loadingLines]="6"
          >
            <ng-template appDataReady>
              <ng-container [ngTemplateOutlet]="formulario" />
            </ng-template>
          </app-data-state>
        }
      </div>
      <ng-template #formulario>
        <form
          novalidate
          class="flex flex-col gap-4"
          (submit)="onSubmit($event)"
        >
          <nv-plantilla-campos [f]="f" />
          <app-form-actions
            submitLabel="Crear plantilla"
            [loading]="crear.isPending()"
            (cancelled)="volver()"
          />
        </form>
      </ng-template>
    </app-page>
  `,
})
export class PlantillaCreatePage {
  private readonly history = inject(AppNavigationHistory);
  private readonly router = inject(Router);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearPlantilla();

  /** `?copiar=`: la plantilla que se duplica. */
  readonly copiar = input<string>();

  protected readonly origenId = computed(() => Number(this.copiar()) || null);
  protected readonly origen = injectPlantilla(() => this.origenId());
  protected readonly migas = [
    { label: 'Plantillas de contrato', link: LISTA },
    { label: 'Nueva' },
  ];
  private readonly model = signal(plantillaValue(null));
  protected readonly f = plantillaForm(this.model);

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    effect(() => {
      const p = this.origenId() === null ? null : this.origen.data();
      if (!p) return;
      untracked(() => {
        if (!this.f().dirty()) this.f().reset(copiaDe(p, NOMBRE_MAXIMO));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const body = plantillaBody(this.model());
      const ok = await this.confirm.ask({
        title: `¿Crear la plantilla «${body.nombre}»?`,
        description:
          avisoSinRellenar(body.body) ??
          'Quedará disponible para imprimir contratos.',
        confirmLabel: 'Crear plantilla',
      });
      if (!ok) return undefined;
      let id: number;
      try {
        id = (await this.crear.mutateAsync(body)).id;
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Plantilla creada');
      await this.router.navigate([LISTA, id], { replaceUrl: true });
      return undefined;
    });
  }
}
