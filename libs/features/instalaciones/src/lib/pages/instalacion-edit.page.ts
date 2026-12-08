import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { AppAlert, AppCombobox, AppConfirm, AppDataReady, AppDataState, AppField, AppFormActions, AppNavigationHistory, AppPage, AppSection, AppSelect, AppStack, AppToast, confirmSave, injectUnsavedChanges, serverFieldErrors } from '@nova/app';
import { injectUsuariosOpciones } from '@nova/core/catalogs';
import { type InstalacionDetalle, TIPO_INSTALACION, TIPOS_INSTALACION } from '../data-access/instalaciones.models';
import { injectActualizarInstalacion, injectInstalacion } from '../data-access/instalaciones.queries';
import { InstalacionCostosCampos } from '../ui/instalacion-costos-campos';
import { OperacionEquipoCampos, nombreCliente, nombreTecnico } from '@nova/core/operaciones';
import { INSTALACION_VACIA, type InstalacionFormValue, instalacionCambios, instalacionRules, instalacionValue } from '../ui/instalacion-form';
import { InstalacionVisitaCampos } from '../ui/instalacion-visita-campos';

const LISTA = '/instalaciones';

/** Editar lo que no es estado: el cliente, el plan y la conexión no cambian; la fecha se reprograma. */
@Component({
  selector: 'nv-instalacion-edit-page',
  imports: [AppPage, AppStack, AppSection, AppAlert, AppDataState, AppDataReady, AppField, AppSelect, AppCombobox, AppFormActions, FormField, InstalacionVisitaCampos, OperacionEquipoCampos, InstalacionCostosCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="enlace()" [breadcrumbs]="migas()">
      <app-data-state [query]="instalacion" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-i>
          @if (i.acciones.editar.habilitada) {
            <form novalidate (submit)="onSubmit($event)">
              <app-stack gap="md">
                <app-section title="1. Trabajo">
                  <app-field label="Tipo de trabajo" for="instalacion-tipo" [field]="f.tipo">
                    <app-select inputId="instalacion-tipo" [options]="tipos" [formField]="f.tipo" />
                  </app-field>
                  <app-field label="Asesor" for="instalacion-asesor" [field]="f.asesorId">
                    <app-combobox inputId="instalacion-asesor" placeholder="Sin asesor" [options]="asesores()" [formField]="f.asesorId" />
                  </app-field>
                </app-section>
                <app-section title="2. Lugar y detalle">
                  <nv-instalacion-visita-campos [f]="f" />
                </app-section>
                <app-section title="3. Técnicos">
                  <app-operacion-equipo-campos [responsable]="f.responsableId" [apoyos]="f.apoyoIds" [asignados]="asignados()" />
                </app-section>
                <app-section title="4. Costos y cobro">
                  <nv-instalacion-costos-campos [f]="f" />
                </app-section>
                <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
              </app-stack>
            </form>
          } @else {
            <app-alert tone="info">{{ i.acciones.editar.motivo }}</app-alert>
          }
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class InstalacionEditPage {
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarInstalacion();
  private readonly usuarios = injectUsuariosOpciones();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly instalacion = injectInstalacion(() => this.id());
  protected readonly tipos = TIPOS_INSTALACION.map((value) => ({ value, label: TIPO_INSTALACION[value] }));
  protected readonly titulo = computed(() => `Editar instalación #${this.id()}`);
  protected readonly enlace = computed(() => `${LISTA}/${this.id()}`);
  protected readonly migas = computed(() => {
    const i = this.instalacion.data();
    return [{ label: 'Instalaciones', link: LISTA }, { label: i ? nombreCliente(i.cliente) : `#${this.id()}`, link: this.enlace() }, { label: 'Editar' }];
  });
  protected readonly asesores = computed(() => {
    const catalogo = (this.usuarios.data() ?? []).map((u) => ({ value: u.id, label: u.nombre }));
    const actual = this.instalacion.data()?.participantes.asesor;
    return actual && !catalogo.some((c) => c.value === actual.id) ? [...catalogo, { value: actual.id, label: actual.nombre }] : catalogo;
  });
  protected readonly asignados = computed(() =>
    (this.instalacion.data()?.tecnicos ?? []).flatMap((t) => (t.tecnicoId === null ? [] : [{ value: t.tecnicoId, label: nombreTecnico(t) }])),
  );

  /** Contra estos datos se decide qué cambió. */
  private original: InstalacionDetalle | null = null;
  private readonly model = signal<InstalacionFormValue>(INSTALACION_VACIA);
  protected readonly f = form(this.model, (p) => instalacionRules(p, false));

  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const datos = this.instalacion.data();
      if (!datos) return;
      untracked(() => {
        if (this.f().dirty()) return;
        this.original = datos;
        this.f().reset(instalacionValue(datos));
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
      const cambios = instalacionCambios(original, this.model());
      if (!cambios) {
        this.unsaved.markSaved();
        this.volver();
        return undefined;
      }
      if (!(await confirmSave(this.confirm, `de la instalación de «${nombreCliente(original.cliente)}»`))) return undefined;
      try {
        await this.actualizar.mutateAsync({ id: original.id, cambios });
      } catch (error) {
        return serverFieldErrors(this.f, error, { direccionInstalacion: 'direccion', notasCostos: 'notasCostos' });
      }
      this.unsaved.markSaved();
      this.toast.success('Instalación guardada');
      this.volver();
      return undefined;
    });
  }
}
