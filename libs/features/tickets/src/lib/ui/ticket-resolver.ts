import { ChangeDetectionStrategy, Component, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import { FormField, form, maxLength, submit } from '@angular/forms/signals';
import { AppCombobox, AppConfirm, AppDrawer, AppField, AppFormActions, AppTextarea, AppToast, serverFieldErrors } from '@nova/app';
import { type ResolverTicket, injectMoverTicket, injectTicketsOpciones } from '@nova/core/tickets';

export interface ResolverValue {
  solucionId: number | null;
  resueltoComo: string;
  notasInternas: string;
}

const VACIO: ResolverValue = { solucionId: null, resueltoComo: '', notasInternas: '' };

export function resolverBody(v: ResolverValue): ResolverTicket {
  const como = v.resueltoComo.trim();
  const notas = v.notasInternas.trim();
  return { ...(v.solucionId !== null && { solucionId: v.solucionId }), ...(como && { resueltoComo: como }), ...(notas && { notasInternas: notas }) };
}

/** Resolver un ticket sin salir del detalle: todo es opcional. */
@Component({
  selector: 'nv-ticket-resolver',
  imports: [AppDrawer, AppField, AppCombobox, AppTextarea, AppFormActions, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer #drawer title="Resolver ticket" side="right" size="form" [padded]="true" [unsaved]="f().dirty()" [(open)]="open">
      <form class="flex flex-col gap-4" novalidate (submit)="onSubmit($event)">
        <app-field label="Solución" for="resolver-solucion" hint="Opcional" [field]="f.solucionId">
          <app-combobox inputId="resolver-solucion" placeholder="Elegir del catálogo…" [options]="soluciones()" [loading]="catalogo.isLoading()" [formField]="f.solucionId" />
        </app-field>
        <app-field label="Cómo se resolvió" for="resolver-como" [field]="f.resueltoComo">
          <app-textarea inputId="resolver-como" [rows]="4" [formField]="f.resueltoComo" />
        </app-field>
        <app-field label="Notas internas" for="resolver-notas" [field]="f.notasInternas">
          <app-textarea inputId="resolver-notas" [rows]="3" [formField]="f.notasInternas" />
        </app-field>
        <app-form-actions submitLabel="Resolver ticket" [loading]="mover.isPending()" (cancelled)="drawer.requestClose()" />
      </form>
    </app-drawer>
  `,
})
export class TicketResolver {
  readonly open = model(false);
  readonly ticketId = input.required<number>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly mover = injectMoverTicket();
  protected readonly catalogo = injectTicketsOpciones();
  protected readonly soluciones = computed(() =>
    (this.catalogo.data()?.soluciones ?? []).map((s) => ({ value: s.id, label: s.nombre, description: s.descripcion ?? undefined })),
  );

  private readonly model = signal<ResolverValue>(VACIO);
  protected readonly f = form(this.model, (p) => {
    maxLength(p.resueltoComo, 500, { message: 'Máximo 500 caracteres' });
    maxLength(p.notasInternas, 1000, { message: 'Máximo 1000 caracteres' });
  });

  constructor() {
    effect(() => {
      if (this.open()) untracked(() => this.f().reset(VACIO));
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.f, async () => {
      const confirmado = await this.confirm.ask({
        title: `¿Resolver el ticket #${this.ticketId()}?`,
        description: 'Quedará cerrado y el reloj se detiene.',
        confirmLabel: 'Resolver ticket',
      });
      if (!confirmado) return undefined;
      try {
        await this.mover.mutateAsync({ id: this.ticketId(), movimiento: { accion: 'RESOLVER', body: resolverBody(this.model()) } });
      } catch (error) {
        return serverFieldErrors(this.f, error);
      }
      this.f().reset(VACIO);
      this.open.set(false);
      this.toast.success('Ticket resuelto');
      return undefined;
    });
  }
}
