import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppNavigationHistory,
  AppPage,
  AppToast,
  confirmCreate,
  confirmSave,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { PlantillaLegal } from '../data-access/creditos.models';
import { injectCrearPlantillaLegal, injectEditarPlantillaLegal, injectPlantillaLegal, injectVariablesDocumento } from '../data-access/creditos.queries';
import { PlantillaLegalCampos } from '../ui/plantilla-legal-campos';
import { PLANTILLA_VACIA, type PlantillaValor, plantillaCambios, plantillaNueva, plantillaValor } from '../ui/plantilla-legal-datos';
import { plantillaLegalReglas } from '../ui/plantilla-legal-form';

const LISTA = '/creditos/plantillas';

/** Crear, editar o (sin permiso) leer una plantilla legal. Sin `:id` en la ruta es la alta. */
@Component({
  selector: 'nv-plantilla-legal-form-page',
  imports: [NgTemplateOutlet, AppPage, AppDataState, AppDataReady, AppFormActions, PlantillaLegalCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      @if (esEdicion()) {
        <app-data-state [query]="plantilla" loadingShape="block" [loadingLines]="6">
          <ng-template appDataReady>
            <ng-container [ngTemplateOutlet]="formulario" />
          </ng-template>
        </app-data-state>
      } @else {
        <ng-container [ngTemplateOutlet]="formulario" />
      }
      <ng-template #formulario>
        <form novalidate class="mx-auto flex w-full max-w-3xl flex-col gap-4" (submit)="onSubmit($event)">
          <nv-plantilla-legal-campos [f]="f" [soloLectura]="soloLectura()" [esEdicion]="esEdicion()" />
          @if (!soloLectura()) {
            <app-form-actions [submitLabel]="esEdicion() ? 'Guardar cambios' : 'Crear plantilla'" [loading]="guardando()" (cancelled)="volver()" />
          }
        </form>
      </ng-template>
    </app-page>
  `,
})
export class PlantillaLegalFormPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly crear = injectCrearPlantillaLegal();
  protected readonly editar = injectEditarPlantillaLegal();
  private readonly variables = injectVariablesDocumento();
  private readonly administra = inject(Authorization).can(CRM_PERMISSION.CREDITOS_PLANTILLAS_ADMINISTRAR);

  /** `:id` de la ruta; ausente en `/nueva`. */
  readonly id = input<number | undefined, unknown>(undefined, { transform: (v) => (v === undefined || v === null ? undefined : numberAttribute(v)) });

  protected readonly lista = LISTA;
  protected readonly esEdicion = computed(() => this.id() !== undefined);
  protected readonly soloLectura = computed(() => !this.administra);
  protected readonly plantilla = injectPlantillaLegal(() => this.id());
  protected readonly guardando = computed(() => this.crear.isPending() || this.editar.isPending());
  protected readonly titulo = computed(() => (!this.esEdicion() ? 'Nueva plantilla legal' : this.soloLectura() ? 'Plantilla legal' : 'Editar plantilla legal'));
  protected readonly migas = computed(() => [
    { label: 'Créditos', link: '/creditos' },
    { label: 'Plantillas legales', link: LISTA },
    { label: this.esEdicion() ? (this.plantilla.data()?.nombre ?? 'Plantilla') : 'Nueva' },
  ]);

  /** Con lo que se llenó el formulario: contra eso se decide qué cambió. */
  private original: PlantillaLegal | null = null;
  private readonly model = signal<PlantillaValor>({ ...PLANTILLA_VACIA });
  protected readonly f = form(this.model, plantillaLegalReglas(() => this.variables.data(), () => this.soloLectura(), () => this.esEdicion()));

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const p = this.plantilla.data();
      if (!p || !this.esEdicion()) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = p;
        this.f().reset(plantillaValor(p));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    if (this.soloLectura()) return;
    void submit(this.f, async () => {
      const valor = this.model();
      if (this.original) return this.guardarCambios(this.original, valor);
      const ok = await confirmCreate(this.confirm, `la plantilla «${valor.nombre.trim()}»`, {
        description: 'Queda activa y se ofrece al armar contratos y pagarés.',
        confirmLabel: 'Crear plantilla',
      });
      if (!ok) return undefined;
      let creada;
      try {
        creada = await this.crear.mutateAsync(plantillaNueva(valor));
      } catch (error) {
        return serverFieldErrors(this.f, error, { contenido: 'contenido' });
      }
      this.unsaved.markSaved();
      this.toast.success('Plantilla creada');
      await this.router.navigate([LISTA, creada.id], { replaceUrl: true });
      return undefined;
    });
  }

  private async guardarCambios(original: PlantillaLegal, valor: PlantillaValor) {
    const cambios = plantillaCambios(original, valor);
    if (!Object.keys(cambios).length) {
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    }
    const ok = await confirmSave(this.confirm, `de la plantilla «${original.nombre}»`, {
      description: 'Los documentos que se armen desde ahora saldrán con este texto. Los contratos ya guardados no cambian.',
    });
    if (!ok) return undefined;
    try {
      await this.editar.mutateAsync({ id: original.id, cambios });
    } catch (error) {
      return serverFieldErrors(this.f, error);
    }
    this.unsaved.markSaved();
    this.toast.success('Plantilla guardada');
    this.volver();
    return undefined;
  }
}
