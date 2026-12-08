import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideBan, lucideCheck, lucideMessageSquare, lucidePenLine, lucidePencil, lucidePlay, lucidePrinter, lucideRotateCcw, lucideSend, lucideUndo2, lucideUser } from '@ng-icons/lucide';
import {
  AppAlert,
  AppDataReady,
  AppDataState,
  AppDetailLayout,
  AppPage,
  type AppPageAction,
  AppStack,
  AppTab,
  type AppTabItem,
  formatDateTime,
  injectUnsavedChanges,
  injectUrlTab,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectInvalidateOn } from '@nova/core/realtime';
import { type TicketDetalle, injectTicketDetalle, ticketsKeys } from '@nova/core/tickets';
import { injectTicketAcciones } from '../ui/ticket-acciones';
import { BORRADOR_VACIO, type Borrador, TicketActividad } from '../ui/ticket-actividad';
import { TicketCliente } from '../ui/ticket-cliente';
import { TicketConformidad } from '../ui/ticket-conformidad';
import { TicketResolver } from '../ui/ticket-resolver';
import { TicketResumen } from '../ui/ticket-resumen';

const PESTANAS = ['actividad', 'cliente', 'conformidad'] as const;

/** Detalle del ticket: su resumen siempre a la vista y, en pestañas, la actividad y el cliente. */
@Component({
  selector: 'nv-ticket-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppDetailLayout, AppTab, TicketResumen, TicketActividad, TicketCliente, TicketConformidad, TicketResolver],
  providers: [provideIcons({ lucideBan, lucideCheck, lucideMessageSquare, lucidePenLine, lucidePencil, lucidePlay, lucidePrinter, lucideRotateCcw, lucideSend, lucideUndo2, lucideUser })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="ticket" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-t>
          <app-stack gap="md">
            @if (t.cancelacion) {
              <app-alert tone="danger">
                Cancelado el {{ fecha(t.cancelacion.fecha) }}{{ t.cancelacion.por ? ' por ' + t.cancelacion.por.nombre : '' }}{{ t.cancelacion.motivo ? ': ' + t.cancelacion.motivo : '.' }}
              </app-alert>
            }
            @if (sinNadie(t)) {
              <app-alert tone="warning">Sin técnico asignado: asigna uno desde «Editar» para poder iniciar la atención.</app-alert>
            }
            <app-detail-layout [tabs]="pestanas(t)" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones del ticket">
              <nv-ticket-resumen appDetailSummary [ticket]="t" [leidoEn]="ticket.dataUpdatedAt()" />
              <ng-template appTab="actividad"><nv-ticket-actividad [ticketId]="id()" [(borrador)]="borrador" /></ng-template>
              <ng-template appTab="conformidad"><nv-ticket-conformidad [ticket]="t" [(firma)]="firma" /></ng-template>
              <ng-template appTab="cliente">
                @if (t.cliente) {
                  <nv-ticket-cliente [cliente]="t.cliente" />
                }
              </ng-template>
            </app-detail-layout>
          </app-stack>
          <nv-ticket-resolver [ticketId]="id()" [(open)]="resolviendo" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class TicketDetailPage {
  private readonly router = inject(Router);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly ticket = injectTicketDetalle(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly fecha = formatDateTime;
  protected readonly resolviendo = signal(false);
  protected readonly borrador = signal<Borrador>(BORRADOR_VACIO);
  /** La firma dibujada y sin guardar. */
  protected readonly firma = signal<File | null>(null);
  readonly unsaved = injectUnsavedChanges(() => !!this.borrador().texto.trim() || this.borrador().imagenes.length > 0 || !!this.firma());

  /** El técnico no ve la lista general: vuelve a la suya. */
  private readonly veTodos = inject(Authorization).can(CRM_PERMISSION.TICKETS_VER);
  protected readonly lista = this.veTodos ? '/tickets' : '/tickets/tecnico';
  protected readonly titulo = computed(() => `Ticket #${this.id()}`);
  protected readonly migas = computed(() => [{ label: this.veTodos ? 'Tickets de soporte' : 'Tickets asignados', link: this.lista }, { label: `#${this.id()}` }]);

  private readonly deEstado = injectTicketAcciones(() => this.resolviendo.set(true));
  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const t = this.ticket.data();
    if (!t) return [];
    const editar: AppPageAction = {
      label: 'Editar',
      icon: 'lucidePencil',
      variant: 'outline',
      hidden: !(this.veTodos && (t.puedeEditar || t.puedeAsignar)),
      run: () => void this.router.navigate(['/tickets', t.id, 'editar']),
    };
    const boleta: AppPageAction = { label: 'Boleta', icon: 'lucidePrinter', variant: 'outline', run: () => void this.router.navigate(['/tickets', t.id, 'boleta']) };
    const estado = this.deEstado(t);
    // «Cancelar» queda al final, después de «Boleta» y «Editar».
    return [...estado.filter((a) => a.tone !== 'danger'), boleta, editar, ...estado.filter((a) => a.tone === 'danger')];
  });

  constructor() {
    injectInvalidateOn(['ticket-soporte:estado-cambiado', 'ticket-soporte:asignacion-cambiada'], [ticketsKeys.all]);
  }

  protected pestanas(t: TicketDetalle): readonly AppTabItem[] {
    return [
      { id: 'actividad', label: 'Actividad', icon: 'lucideMessageSquare', badge: t.totalComentarios || undefined },
      { id: 'cliente', label: 'Cliente', icon: 'lucideUser', hidden: !t.cliente },
      { id: 'conformidad', label: 'Conformidad', icon: 'lucidePenLine', hidden: !t.cliente },
    ];
  }

  protected sinNadie(t: TicketDetalle): boolean {
    return t.estado === 'ABIERTA' && t.puedeAsignar && !t.tecnico && !t.apoyos.length;
  }
}
