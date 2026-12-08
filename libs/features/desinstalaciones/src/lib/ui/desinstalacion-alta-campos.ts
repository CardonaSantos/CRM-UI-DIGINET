import { ChangeDetectionStrategy, Component, computed, effect, input, untracked } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppAlert, AppCombobox, AppField, AppGrid, AppSelect, AppSpan } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { injectContextoDesinstalacion } from '../data-access/desinstalaciones.queries';
import { accesosRetirables } from './desinstalacion-datos';
import type { DesinstalacionFormValue } from './desinstalacion-form';

/** A quién se le retira y cuál de sus servicios. */
@Component({
  selector: 'nv-desinstalacion-alta-campos',
  imports: [AppGrid, AppSpan, AppField, AppCombobox, AppSelect, AppAlert, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-grid [cols]="{ base: 1, md: 2 }">
      <app-field label="Cliente" for="desinstalacion-cliente" [field]="f().clienteId">
        <app-combobox
          inputId="desinstalacion-cliente"
          placeholder="Buscar cliente por nombre…"
          [options]="clienteOptions()"
          [loading]="clientes.isLoading()"
          [limit]="50"
          [formField]="f().clienteId"
          (valueChange)="f().accesoId().value.set(null)"
        />
      </app-field>
      <app-field label="Servicio que se retira" for="desinstalacion-acceso" [field]="f().accesoId">
        <app-select inputId="desinstalacion-acceso" [placeholder]="f().clienteId().value() ? 'Elegir servicio' : 'Elige primero al cliente'" [options]="accesos()" [formField]="f().accesoId" />
      </app-field>
      @if (sinAccesos()) {
        <app-alert [appSpan]="{ md: 2 }" tone="warning">Este cliente no tiene un servicio de internet con plan que se pueda retirar.</app-alert>
      }
    </app-grid>
  `,
})
export class DesinstalacionAltaCampos {
  readonly f = input.required<FieldTree<DesinstalacionFormValue>>();

  protected readonly clientes = injectClientesOpciones(() => true);
  private readonly contexto = injectContextoDesinstalacion(() => this.f().clienteId().value());

  protected readonly clienteOptions = computed(() => (this.clientes.data() ?? []).map((c) => ({ value: c.id, label: c.nombre })));
  protected readonly accesos = computed(() => accesosRetirables(this.contexto.data()));
  protected readonly sinAccesos = computed(() => !!this.contexto.data() && this.accesos().length === 0);

  constructor() {
    // Con un solo servicio no hay nada que elegir.
    effect(() => {
      const [unico, ...otros] = this.accesos();
      untracked(() => {
        if (unico && !otros.length && this.f().accesoId().value() === null) this.f().accesoId().value.set(unico.value);
      });
    });
  }
}
