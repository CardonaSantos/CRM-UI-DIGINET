import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import {
  AppAlert,
  AppButton,
  AppCellDef,
  AppDataTable,
  AppPage,
  type AppPageAction,
  AppPageTabs,
  AppSegmented,
  injectUrlList,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectInvalidateOn } from '@nova/core/realtime';
import { type BandejaTicket, type Ticket, injectTicketsContadores, injectTicketsList, ticketsKeys } from '@nova/core/tickets';
import { TicketAlta } from '../ui/ticket-alta';
import { CeldaCliente, CeldaEquipo, CeldaFecha, CeldaTitulo } from '../ui/ticket-celdas';
import { TicketFiltros } from '../ui/ticket-filtros';
import { SIN_FILTROS, bandejaOpciones, bandejaVacia, consultaContadores, consultaTickets, ticketFiltros } from '../ui/ticket-lista';
import { ticketColumns } from '../ui/ticket.columns';

/**
 * Tickets por bandeja. `/tickets/tecnico` es la misma lista, pensada para el teléfono:
 * el servidor ya le entrega al técnico solo lo que tiene asignado.
 */
@Component({
  selector: 'nv-ticket-list-page',
  imports: [
    AppPage, AppPageTabs, AppSegmented, AppDataTable, AppCellDef, AppButton, AppAlert, TicketFiltros, TicketAlta,
    CeldaTitulo, CeldaCliente, CeldaEquipo, CeldaFecha,
  ],
  providers: [provideIcons({ lucidePlus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo" backLink="/" [breadcrumbs]="[{ label: titulo }]" [actions]="acciones">
      <app-segmented
        appPageTabs
        ariaLabel="Bandeja"
        [options]="bandejas()"
        [value]="list.query().bandeja"
        (valueChange)="cambiarBandeja($event)"
      />
      <section aria-label="Filtros" class="bg-card flex flex-col gap-2 rounded-xl border p-2 shadow-xs sm:flex-row sm:items-start">
        <nv-ticket-filtros [value]="list.query()" [tecnico]="tecnico" (changed)="list.patch($event)" />
        @if (filtrosActivos() > 0) {
          <app-button variant="ghost" leftIcon="lucideRotateCcw" (click)="limpiar()">Limpiar filtros</app-button>
        }
      </section>
      @if (list.search()) {
        <app-alert tone="info">La búsqueda mira los tickets de todos los estados, no solo los de esta bandeja.</app-alert>
      }
      @if (list.query().clienteId) {
        <app-alert tone="info">
          Estás viendo los tickets de {{ clienteFiltrado() ?? 'un cliente' }}.
          <app-button appAlertActions variant="outline" size="sm" (click)="list.patch({ clienteId: null })">Ver los de todos</app-button>
        </app-alert>
      }
      <app-data-table
        [data]="tickets.data()?.data ?? []"
        [columns]="columns"
        [query]="tickets"
        [getRowId]="rowId"
        [tableId]="tecnico ? 'tickets-asignados' : 'tickets'"
        paginationMode="server"
        [totalRows]="tickets.data()?.meta?.total"
        [pagination]="list.pagination()"
        (paginationChange)="list.setPagination($event)"
        [searchable]="true"
        searchMode="server"
        searchPlaceholder="Buscar por número, título, cliente o teléfono…"
        [search]="list.search()"
        (searchChange)="list.setSearch($event)"
        sortingMode="server"
        [sorting]="list.sorting()"
        (sortingChange)="list.setSorting($event)"
        ariaLabel="Tickets"
        [emptyTitle]="vacio()"
        [clickableRows]="true"
        (rowClick)="abrir($event)"
      >
        <ng-template appCell="titulo" let-t><nv-ticket-celda-titulo [ticket]="t" /></ng-template>
        <ng-template appCell="cliente" let-t><nv-ticket-celda-cliente [ticket]="t" /></ng-template>
        <ng-template appCell="tecnico" let-t><nv-ticket-celda-equipo [ticket]="t" /></ng-template>
        <ng-template appCell="apertura" let-t><nv-ticket-celda-fecha [fecha]="t.abiertoEn" /></ng-template>
        <ng-template appCell="actividad" let-t><nv-ticket-celda-fecha [fecha]="t.ultimaActividadEn" [hora]="true" /></ng-template>
        @if (filtrando()) {
          <app-button appEmptyActions variant="outline" (click)="limpiar()">Limpiar filtros</app-button>
        }
      </app-data-table>
    </app-page>
    @if (puedeCrear) {
      <nv-ticket-alta [(open)]="creando" />
    }
  `,
})
export class TicketListPage {
  private readonly router = inject(Router);
  protected readonly tecnico = !!inject(ActivatedRoute).snapshot.data['tecnico'];
  protected readonly titulo = this.tecnico ? 'Tickets asignados' : 'Tickets de soporte';
  protected readonly puedeCrear = !this.tecnico && inject(Authorization).can(CRM_PERMISSION.TICKETS_VER);
  protected readonly creando = signal(false);

  protected readonly acciones: readonly AppPageAction[] = [
    { label: 'Nuevo ticket', icon: 'lucidePlus', primary: true, hidden: !this.puedeCrear, run: () => this.creando.set(true) },
  ];

  protected readonly list = injectUrlList(ticketFiltros());
  private readonly consulta = computed(() => consultaTickets(this.list.query()));
  protected readonly tickets = injectTicketsList(() => this.consulta());
  private readonly contadores = injectTicketsContadores(() => consultaContadores(this.consulta()));
  protected readonly bandejas = computed(() => bandejaOpciones(this.contadores.data()));

  /** La bandeja es una vista, no un filtro: no cuenta ni se limpia. */
  protected readonly filtrosActivos = computed(() => this.list.activeFilters() - (this.list.query().bandeja === 'ACTIVOS' ? 0 : 1));
  protected readonly filtrando = computed(() => this.filtrosActivos() > 0 || !!this.list.search());
  protected readonly vacio = computed(() => (this.filtrando() ? 'Nada coincide con la búsqueda' : bandejaVacia(this.list.query().bandeja)));
  protected readonly clienteFiltrado = computed(() => this.tickets.data()?.data[0]?.cliente?.nombre ?? null);

  protected readonly columns = ticketColumns(this.tecnico);
  protected readonly rowId = (t: Ticket) => String(t.id);

  constructor() {
    injectInvalidateOn(['ticket-soporte:estado-cambiado', 'ticket-soporte:asignacion-cambiada'], [ticketsKeys.all]);
  }

  protected abrir(ticket: Ticket): void {
    void this.router.navigate(['/tickets', ticket.id]);
  }

  protected cambiarBandeja(bandeja: BandejaTicket): void {
    this.list.patch({ bandeja });
  }

  protected limpiar(): void {
    this.list.patch(SIN_FILTROS);
    this.list.setSearch('');
  }
}
