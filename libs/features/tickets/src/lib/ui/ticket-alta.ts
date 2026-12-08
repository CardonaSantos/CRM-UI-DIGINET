import { ChangeDetectionStrategy, Component, computed, effect, inject, model, signal, untracked } from '@angular/core';
import { FormField, form, submit } from '@angular/forms/signals';
import { AppAlert, AppConfirm, AppDrawer, AppField, AppFormActions, AppInput, AppToast, confirmCreate, serverFieldErrors } from '@nova/app';
import { injectCrearTicket } from '@nova/core/tickets';
import { TicketCampos } from './ticket-campos';
import { TICKET_VACIO, type TicketAltaValue, avisoWhatsapp, ticketBody, ticketReglas } from './ticket-form';

/** Crear un ticket sin dejar la lista. Quien lo ve puede asignar y fijar (el técnico no crea desde aquí). */
@Component({
  selector: 'nv-ticket-alta',
  imports: [AppDrawer, AppField, AppInput, AppAlert, AppFormActions, FormField, TicketCampos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Nuevo ticket" side="right" size="wide" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <nv-ticket-campos [f]="f" [activo]="open()">
          <app-field label="Número extra para el aviso" for="ticket-telefono" hint="Opcional: otro teléfono que también recibe el WhatsApp" [field]="f.telefonoTemporal">
            <app-input inputId="ticket-telefono" type="tel" [formField]="f.telefonoTemporal" />
          </app-field>
        </nv-ticket-campos>
        @if (aviso(); as texto) {
          <app-alert tone="info">{{ texto }}</app-alert>
        }
        <app-form-actions submitLabel="Crear ticket" [loading]="crear.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class TicketAlta {
  readonly open = model(false);

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly crear = injectCrearTicket();

  private readonly model = signal<TicketAltaValue>(TICKET_VACIO);
  protected readonly f = form(this.model, ticketReglas);

  protected readonly aviso = computed(() => avisoWhatsapp(this.model()));

  constructor() {
    // Cada vez que se abre, empieza en blanco.
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(TICKET_VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const body = ticketBody(this.model());
      const confirmado = await confirmCreate(this.confirm, `el ticket «${body.titulo}»`, {
        confirmLabel: 'Crear ticket',
        description: this.aviso() ?? undefined,
      });
      if (!confirmado) return undefined;
      try {
        await this.crear.mutateAsync(body);
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.f().reset(TICKET_VACIO);
      this.open.set(false);
      this.toast.success('Ticket creado');
      return undefined;
    });
  }
}
