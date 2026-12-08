import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, disabled, form, maxLength, required, submit, validate } from '@angular/forms/signals';
import { injectDepartamentos, injectMunicipios } from '@nova/core/catalogs';
import { toApiError } from '@nova/shared/util';
import { AppCombobox, AppDialog, AppField, AppFormActions, AppInput, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { SECTOR_ERROR, type Sector } from '../data-access/sectores.models';
import { injectActualizarSector, injectCrearSector } from '../data-access/sectores.queries';
import { type SectorFormValue, sectorBody, sectorCambios, sectorFormValue } from './sector-form';

/** Alta (`sector` nulo) y edición de un sector. */
@Component({
  selector: 'nv-sector-dialog',
  imports: [AppDialog, AppField, AppCombobox, AppInput, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-dialog #dialog [title]="sector() ? 'Editar sector' : 'Nuevo sector'" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <div class="grid gap-4 sm:grid-cols-2">
          <app-field label="Departamento" for="sector-departamento" [field]="f.departamentoId">
            <app-combobox
              inputId="sector-departamento"
              placeholder="Buscar departamento"
              [clearable]="false"
              [options]="departamentoOptions()"
              [loading]="departamentos.isLoading()"
              [formField]="f.departamentoId"
              (valueChange)="alCambiarDepartamento()"
            />
          </app-field>
          <app-field label="Municipio" for="sector-municipio" [field]="f.municipioId">
            <app-combobox
              inputId="sector-municipio"
              placeholder="Buscar municipio"
              [clearable]="false"
              [options]="municipioOptions()"
              [loading]="municipios.isLoading()"
              [formField]="f.municipioId"
            />
          </app-field>
        </div>
        @if (conClientes()) {
          <p class="text-muted-foreground -mt-2 text-xs">Tiene clientes: no se puede cambiar de municipio.</p>
        }
        <app-field label="Nombre" for="sector-nombre" [field]="f.nombre">
          <app-input inputId="sector-nombre" [formField]="f.nombre" />
        </app-field>
        <app-field label="Descripción" for="sector-descripcion" [field]="f.descripcion">
          <app-textarea inputId="sector-descripcion" [formField]="f.descripcion" />
        </app-field>
        <app-form-actions
          [submitLabel]="sector() ? 'Guardar cambios' : 'Crear sector'"
          [loading]="guardando()"
          (cancelled)="dialog.requestClose()"
        />
      </form>
    </app-dialog>
  `,
})
export class SectorDialog {
  private readonly toast = inject(AppToast);
  private readonly crear = injectCrearSector();
  private readonly actualizar = injectActualizarSector();

  readonly open = model(false);
  readonly sector = input<Sector | null>(null);

  protected readonly conClientes = computed(() => this.sector()?.eliminable === false);
  private readonly model = signal<SectorFormValue>(sectorFormValue(null));

  protected readonly f = form(this.model, (p) => {
    required(p.departamentoId, { message: 'Elige un departamento' });
    required(p.municipioId, { message: 'Elige un municipio' });
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
    );
    maxLength(p.nombre, 100, { message: 'Máximo 100 caracteres' });
    maxLength(p.descripcion, 500, { message: 'Máximo 500 caracteres' });
    disabled(p.departamentoId, () => this.conClientes());
    disabled(p.municipioId, ({ valueOf }) => this.conClientes() || valueOf(p.departamentoId) === null);
  });

  protected readonly departamentos = injectDepartamentos();
  protected readonly municipios = injectMunicipios(() => (this.open() ? this.model().departamentoId : null));
  protected readonly departamentoOptions = computed(() =>
    (this.departamentos.data() ?? []).map((d) => ({ value: d.id, label: d.nombre })),
  );
  protected readonly municipioOptions = computed(() =>
    (this.municipios.data() ?? []).map((m) => ({ value: m.id, label: m.nombre })),
  );
  protected readonly guardando = computed(() => this.crear.isPending() || this.actualizar.isPending());

  constructor() {
    // Cada apertura parte de los datos del registro.
    effect(() => {
      if (!this.open()) return;
      const value = sectorFormValue(this.sector());
      untracked(() => this.f().reset(value));
    });
  }

  protected alCambiarDepartamento(): void {
    this.f.municipioId().value.set(null);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const sector = this.sector();
      const value = this.model();
      try {
        if (!sector) {
          await this.crear.mutateAsync(sectorBody(value));
        } else {
          const cambios = sectorCambios(sector, value);
          if (!Object.keys(cambios).length) {
            this.open.set(false);
            return undefined;
          }
          await this.actualizar.mutateAsync({ id: sector.id, cambios });
        }
      } catch (error) {
        const { codigo } = toApiError(error);
        // Ya no existe: no hay nada que corregir en el formulario.
        if (codigo === SECTOR_ERROR.NO_ENCONTRADO || codigo === SECTOR_ERROR.ELIMINADO) this.open.set(false);
        return serverFieldErrors(this.f, error);
      }
      this.toast.success(sector ? 'Sector guardado' : 'Sector creado');
      this.open.set(false);
      return undefined;
    });
  }
}
