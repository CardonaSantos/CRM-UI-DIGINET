import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { AppAlert, AppConfirm, AppDataReady, AppDataState, AppFormActions, AppNavigationHistory, AppPage, AppSection, AppStack, AppToast, confirmSave, injectUnsavedChanges, serverFieldErrors } from '@nova/app';
import { OperacionEquipoCampos, nombreCliente, nombreTecnico } from '@nova/core/operaciones';
import type { DesinstalacionDetalle } from '../data-access/desinstalaciones.models';
import { injectDesinstalacion, injectGuardarDesinstalacion } from '../data-access/desinstalaciones.queries';
import { DesinstalacionCostosCampos } from '../ui/desinstalacion-costos-campos';
import { sePuedeEditar } from '../ui/desinstalacion-datos';
import { DESINSTALACION_VACIA, type DesinstalacionFormValue, desinstalacionCambios, desinstalacionRules, desinstalacionValue } from '../ui/desinstalacion-form';
import { DesinstalacionRetiroCampos } from '../ui/desinstalacion-retiro-campos';

const LISTA = '/desinstalaciones';

/** Editar lo que no es estado. Cada sección aparece solo si el servidor la permite; la fecha se reprograma. */
@Component({
  selector: 'nv-desinstalacion-edit-page',
  imports: [AppPage, AppStack, AppSection, AppAlert, AppDataState, AppDataReady, AppFormActions, DesinstalacionRetiroCampos, DesinstalacionCostosCampos, OperacionEquipoCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="enlace()" [breadcrumbs]="migas()">
      <app-data-state [query]="desinstalacion" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-d>
          @if (editable(d)) {
            <form novalidate (submit)="onSubmit($event)">
              <app-stack gap="md">
                @if (d.acciones.editar.habilitada) {
                  <app-section title="Retiro">
                    <nv-desinstalacion-retiro-campos [f]="f" />
                  </app-section>
                } @else {
                  <app-alert tone="info">{{ d.acciones.editar.motivo }}</app-alert>
                }
                @if (d.acciones.gestionarTecnicos.habilitada) {
                  <app-section title="Técnicos">
                    <app-operacion-equipo-campos [responsable]="f.responsableId" [apoyos]="f.apoyoIds" [asignados]="asignados()" />
                  </app-section>
                }
                @if (d.acciones.editarCostos.habilitada) {
                  <app-section title="Costos">
                    <nv-desinstalacion-costos-campos [f]="f" />
                  </app-section>
                }
                <app-form-actions submitLabel="Guardar cambios" [loading]="guardar.isPending()" (cancelled)="volver()" />
              </app-stack>
            </form>
          } @else {
            <app-alert tone="info">{{ d.acciones.editar.motivo }}</app-alert>
          }
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class DesinstalacionEditPage {
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly guardar = injectGuardarDesinstalacion();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly desinstalacion = injectDesinstalacion(() => this.id());
  protected readonly editable = sePuedeEditar;
  protected readonly titulo = computed(() => `Editar desinstalación #${this.id()}`);
  protected readonly enlace = computed(() => `${LISTA}/${this.id()}`);
  protected readonly migas = computed(() => {
    const d = this.desinstalacion.data();
    return [{ label: 'Desinstalaciones', link: LISTA }, { label: d ? nombreCliente(d.cliente) : `#${this.id()}`, link: this.enlace() }, { label: 'Editar' }];
  });
  protected readonly asignados = computed(() =>
    (this.desinstalacion.data()?.tecnicos ?? []).flatMap((t) => (t.tecnicoId === null ? [] : [{ value: t.tecnicoId, label: nombreTecnico(t) }])),
  );

  /** Contra estos datos se decide qué cambió. */
  private original: DesinstalacionDetalle | null = null;
  private readonly model = signal<DesinstalacionFormValue>(DESINSTALACION_VACIA);
  protected readonly f = form(this.model, (p) => desinstalacionRules(p, false));

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const datos = this.desinstalacion.data();
      if (!datos) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = datos;
        this.f().reset(desinstalacionValue(datos));
      });
    });
  }

  protected volver(): void {
    this.history.back(this.enlace());
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const original = this.original;
      if (!original) return undefined;
      const cambios = desinstalacionCambios(original, this.desinstalacion.data()?.tecnicos ?? original.tecnicos, this.model());
      if (!cambios) {
        this.unsaved.markSaved();
        this.volver();
        return undefined;
      }
      if (!(await confirmSave(this.confirm, `de la desinstalación de «${nombreCliente(original.cliente)}»`))) return undefined;
      try {
        await this.guardar.mutateAsync({ id: original.id, cambios });
      } catch (error) {
        return serverFieldErrors(this.f, error, { requiereRetiroEquipo: 'retiraEquipo' });
      }
      this.unsaved.markSaved();
      this.toast.success('Desinstalación guardada');
      this.volver();
      return undefined;
    });
  }
}
