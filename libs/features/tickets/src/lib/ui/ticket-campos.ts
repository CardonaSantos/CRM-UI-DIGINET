import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { type FieldTree, FormField } from '@angular/forms/signals';
import { AppCheckbox, AppCombobox, AppComboboxMulti, AppField, AppGrid, AppInput, AppSelect, AppTextarea } from '@nova/app';
import { injectClientesOpciones } from '@nova/core/catalogs';
import { PRIORIDAD_TICKET, PRIORIDADES_TICKET, injectTicketsOpciones } from '@nova/core/tickets';
import type { Referencia } from '@nova/shared/models';
import type { TicketAltaValue } from './ticket-form';

/** Lo que el ticket ya tiene: se ofrece aunque el catálogo ya no lo traiga (dado de baja, oculto). */
export interface ElegidosTicket {
  cliente?: Referencia | null;
  tecnicos?: readonly Referencia[];
  etiquetas?: readonly Referencia[];
}

function opciones(catalogo: readonly Referencia[] | undefined, elegidos: readonly (Referencia | null | undefined)[]) {
  const mapa = new Map<number, string>();
  for (const x of [...(catalogo ?? []), ...elegidos]) if (x && !mapa.has(x.id)) mapa.set(x.id, x.nombre);
  return [...mapa].map(([value, label]) => ({ value, label }));
}

/**
 * Campos de un ticket, los mismos al crear y al editar. `datos`: título, cliente, descripción,
 * prioridad y etiquetas. `asignacion`: técnicos y fijado. En la edición salen de `puedeEditar` y `puedeAsignar`.
 */
@Component({
  selector: 'nv-ticket-campos',
  imports: [AppField, AppInput, AppTextarea, AppSelect, AppCombobox, AppComboboxMulti, AppCheckbox, AppGrid, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col gap-4' },
  template: `
    @let form = f();
    @if (datos()) {
      <app-field label="Título" for="ticket-titulo" [field]="form.titulo">
        <app-input inputId="ticket-titulo" placeholder="Ej.: Sin señal desde ayer" [formField]="form.titulo" />
      </app-field>
      <app-field label="Cliente" for="ticket-cliente" hint="Sin cliente queda como ticket general" [field]="form.clienteId">
        <app-combobox
          inputId="ticket-cliente"
          placeholder="Buscar cliente por nombre…"
          [options]="clienteOptions()"
          [loading]="clientes.isLoading()"
          [limit]="50"
          [formField]="form.clienteId"
        />
      </app-field>
      <app-field label="Descripción" for="ticket-descripcion" [field]="form.descripcion">
        <app-textarea inputId="ticket-descripcion" [rows]="4" [formField]="form.descripcion" />
      </app-field>
    }
    <app-grid [cols]="{ base: 1, sm: 2 }">
      @if (datos()) {
        <app-field label="Prioridad" for="ticket-prioridad" [field]="form.prioridad">
          <app-select inputId="ticket-prioridad" [options]="prioridades" [formField]="form.prioridad" />
        </app-field>
      }
      @if (asignacion()) {
        <app-field label="Técnico" for="ticket-tecnico" [field]="form.tecnicoId">
          <app-combobox inputId="ticket-tecnico" placeholder="Sin asignar" [options]="tecnicoOptions()" [loading]="catalogo.isLoading()" [formField]="form.tecnicoId" />
        </app-field>
      }
    </app-grid>
    @if (asignacion()) {
      <app-field label="Apoyo" for="ticket-apoyo" [field]="form.apoyoIds">
        <app-combobox-multi inputId="ticket-apoyo" placeholder="Agregar técnicos…" [options]="apoyoOptions()" [formField]="form.apoyoIds" />
      </app-field>
    }
    @if (datos()) {
      <app-field label="Etiquetas" for="ticket-etiquetas" [field]="form.etiquetaIds">
        <app-combobox-multi inputId="ticket-etiquetas" placeholder="Agregar etiquetas…" [options]="etiquetaOptions()" [formField]="form.etiquetaIds" />
      </app-field>
    }
    <ng-content />
    @if (asignacion()) {
      <app-checkbox label="Fijar arriba de la lista" [formField]="form.fijado" />
    }
  `,
})
export class TicketCampos {
  readonly f = input.required<FieldTree<TicketAltaValue>>();
  readonly datos = input(true);
  readonly asignacion = input(true);
  readonly elegidos = input<ElegidosTicket>({});
  /** La lista de clientes es grande: solo se pide cuando el formulario está a la vista. */
  readonly activo = input(true);

  protected readonly catalogo = injectTicketsOpciones();
  protected readonly clientes = injectClientesOpciones(() => this.activo() && this.datos());

  protected readonly prioridades = PRIORIDADES_TICKET.map((value) => ({ value, label: PRIORIDAD_TICKET[value].label }));
  protected readonly clienteOptions = computed(() => opciones(this.clientes.data(), [this.elegidos().cliente]));
  protected readonly tecnicoOptions = computed(() => opciones(this.catalogo.data()?.tecnicos, this.elegidos().tecnicos ?? []));
  protected readonly apoyoOptions = computed(() => this.tecnicoOptions().filter((o) => o.value !== this.f().tecnicoId().value()));
  protected readonly etiquetaOptions = computed(() => opciones(this.catalogo.data()?.etiquetas, this.elegidos().etiquetas ?? []));
}
