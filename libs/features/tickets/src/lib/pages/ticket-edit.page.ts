import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, signal, untracked } from '@angular/core';
import { form, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  AppConfirm,
  AppContainer,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppPage,
  AppSection,
  AppToast,
  confirmSave,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { injectActualizarTicket, injectTicketDetalle } from '@nova/core/tickets';
import { type ElegidosTicket, TicketCampos } from '../ui/ticket-campos';
import { TICKET_VACIO, type TicketAltaValue, ticketCambios, ticketReglas, ticketValor } from '../ui/ticket-form';

/** Editar un ticket. El estado no se edita: se cambia con las acciones del detalle. */
@Component({
  selector: 'nv-ticket-edit-page',
  imports: [AppPage, AppContainer, AppSection, AppDataState, AppDataReady, AppFormActions, TicketCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="detalle()" [breadcrumbs]="migas()">
      <app-container size="md">
        <app-data-state [query]="ticket" loadingShape="block" [loadingLines]="6">
          <ng-template appDataReady let-t>
            <form novalidate (submit)="onSubmit($event)">
              <app-section>
                <nv-ticket-campos [f]="f" [datos]="t.puedeEditar" [asignacion]="t.puedeAsignar" [elegidos]="elegidos()" />
                <app-form-actions submitLabel="Guardar cambios" [loading]="guardar.isPending()" (cancelled)="volver()" />
              </app-section>
            </form>
          </ng-template>
        </app-data-state>
      </app-container>
    </app-page>
  `,
})
export class TicketEditPage {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly ticket = injectTicketDetalle(() => this.id());
  protected readonly guardar = injectActualizarTicket();
  private readonly model = signal<TicketAltaValue>(TICKET_VACIO);
  protected readonly f = form(this.model, ticketReglas);
  /** Con lo que se llenó el formulario: contra esto se mide qué cambió. */
  private readonly inicial = signal<TicketAltaValue | null>(null);
  readonly unsaved = injectUnsavedChanges(() => this.f().dirty());

  protected readonly titulo = computed(() => `Editar ticket #${this.id()}`);
  protected readonly detalle = computed(() => `/tickets/${this.id()}`);
  protected readonly migas = computed(() => [
    { label: 'Tickets de soporte', link: '/tickets' },
    { label: `#${this.id()}`, link: this.detalle() },
    { label: 'Editar' },
  ]);
  protected readonly elegidos = computed<ElegidosTicket>(() => {
    const t = this.ticket.data();
    if (!t) return {};
    return { cliente: t.cliente, tecnicos: [...(t.tecnico ? [t.tecnico] : []), ...t.apoyos], etiquetas: t.etiquetas };
  });

  constructor() {
    effect(() => {
      const t = this.ticket.data();
      if (!t) return;
      untracked(() => {
        // Una recarga no pisa lo escrito.
        if (this.f().dirty()) return;
        const valor = ticketValor(t);
        this.f().reset(valor);
        this.inicial.set(valor);
      });
    });
  }

  protected volver(): void {
    void this.router.navigate(['/tickets', this.id()]);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const antes = this.inicial();
      const cambios = antes && ticketCambios(antes, this.model());
      if (!cambios) {
        this.unsaved.markSaved();
        this.volver();
        return undefined;
      }
      if (!(await confirmSave(this.confirm, `del ticket #${this.id()}`))) return undefined;
      try {
        await this.guardar.mutateAsync({ id: this.id(), body: cambios });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.unsaved.markSaved();
      this.toast.success('Ticket guardado');
      await this.router.navigate(['/tickets', this.id()], { replaceUrl: true });
      return undefined;
    });
  }
}
