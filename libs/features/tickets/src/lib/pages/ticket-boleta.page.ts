import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePrinter } from '@ng-icons/lucide';
import { AppDataReady, AppDataState, AppPage, type AppPageAction } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectBoleta } from '../data-access/boleta-conformidad.queries';
import { TicketBoletaHoja } from '../ui/ticket-boleta-hoja';

/** Boleta del ticket: se imprime o se guarda como PDF desde el propio navegador. */
@Component({
  selector: 'nv-ticket-boleta-page',
  imports: [AppPage, AppDataState, AppDataReady, TicketBoletaHoja],
  providers: [provideIcons({ lucidePrinter })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="'/tickets/' + id()" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="boleta" loadingShape="block" [loadingLines]="8">
        <ng-template appDataReady let-datos>
          <nv-ticket-boleta-hoja [boleta]="datos" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class TicketBoletaPage {
  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly boleta = injectBoleta(() => this.id());
  private readonly veTodos = inject(Authorization).can(CRM_PERMISSION.TICKETS_VER);
  protected readonly titulo = computed(() => `Boleta del ticket #${this.id()}`);
  protected readonly migas = computed(() => [
    { label: this.veTodos ? 'Tickets de soporte' : 'Tickets asignados', link: this.veTodos ? '/tickets' : '/tickets/tecnico' },
    { label: `#${this.id()}`, link: `/tickets/${this.id()}` },
    { label: 'Boleta' },
  ]);
  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    { label: 'Imprimir', icon: 'lucidePrinter', primary: true, disabled: !this.boleta.data(), run: () => window.print() },
  ]);
}
