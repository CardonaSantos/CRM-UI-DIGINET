import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AppDataTable, AppStack } from '@nova/app';
import { type ClienteFicha, TICKET_ACTIVO, type TicketCliente } from '../data-access/clientes.models';
import { type Cifra, CifrasStrip } from './cifras-strip';
import { ticketColumns } from './ticket.columns';

/** Pestaña «Tickets»: el historial de soporte del cliente en tabla; al pulsar uno se abre su página, y «volver» regresa aquí. */
@Component({
  selector: 'nv-cliente-tab-tickets',
  imports: [AppStack, AppDataTable, CifrasStrip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <nv-cifras-strip [cifras]="cifras()" />
      <app-data-table
        [data]="tickets()"
        [columns]="columns"
        [getRowId]="rowId"
        tableId="cliente-tickets"
        ariaLabel="Tickets de soporte del cliente"
        [exportable]="false"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
        emptyTitle="Sin tickets de soporte"
        emptyDescription="Cuando alguien reporte una falla de este cliente, aparecerá aquí."
      />
    </app-stack>
  `,
})
export class ClienteTabTickets {
  readonly cliente = input.required<ClienteFicha>();

  protected readonly columns = ticketColumns();
  protected readonly rowId = (t: TicketCliente) => String(t.id);
  private readonly router = inject(Router);

  /** Los que siguen en trabajo primero; dentro de cada grupo, el más reciente arriba. */
  protected readonly tickets = computed(() =>
    [...this.cliente().ticketSoporte].sort((a, b) => {
      const activo = Number(TICKET_ACTIVO.includes(b.estado)) - Number(TICKET_ACTIVO.includes(a.estado));
      return activo || b.fechaApertura.localeCompare(a.fechaApertura);
    }),
  );

  protected readonly cifras = computed<Cifra[]>(() => {
    const tickets = this.cliente().ticketSoporte;
    const activos = tickets.filter((t) => TICKET_ACTIVO.includes(t.estado)).length;
    return [
      { label: 'Tickets', value: tickets.length, kind: 'number' },
      { label: 'Abiertos', value: activos, kind: 'number', tone: activos ? 'warning' : undefined },
      { label: 'Resueltos', value: tickets.filter((t) => t.estado === 'RESUELTA' || t.estado === 'CERRADO').length, kind: 'number', tone: 'success' },
    ];
  });

  protected abrir(ticket: TicketCliente): void {
    void this.router.navigate(['/tickets', ticket.id]);
  }
}
