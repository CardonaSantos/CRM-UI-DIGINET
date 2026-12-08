import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AppBadge, AppCellDef, AppDataTable, appColumns, formatMoney, moneyColumn, numberColumn } from '@nova/app';
import type { ClienteDeRuta } from '../data-access/rutas-cobro.models';

const col = appColumns<ClienteDeRuta>();
const COLUMNAS = [
  col.accessor((c) => [c.nombreCompleto, c.telefono, c.zonaFacturacion?.nombre].filter(Boolean).join(' '), {
    id: 'cliente',
    header: 'Cliente',
    meta: { priority: 1 },
  }),
  numberColumn<ClienteDeRuta>('facturas', 'Facturas pendientes', (c) => c.facturasPendientes, { priority: 2 }),
  moneyColumn<ClienteDeRuta>('saldo', 'Debe', (c) => c.saldoPendiente, { priority: 2 }),
  col.accessor((c) => c.cobradoEnRuta, { id: 'cobrado', header: 'Cobrado en la ruta', meta: { priority: 2 } }),
];

/** Los clientes de la ruta, primero los que más deben; al pulsar uno se abre su ficha. */
@Component({
  selector: 'nv-ruta-clientes',
  imports: [AppDataTable, AppCellDef, AppBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-data-table
      [data]="clientes()"
      [columns]="columns"
      [getRowId]="rowId"
      tableId="ruta-clientes"
      [searchable]="true"
      searchPlaceholder="Buscar en la ruta…"
      [clickableRows]="true"
      (rowClick)="abrir($event)"
      [exportable]="false"
      ariaLabel="Clientes de la ruta"
      emptyTitle="La ruta no tiene clientes"
    >
      <ng-template appCell="cliente" let-c>
        <span class="flex min-w-0 flex-col">
          <span class="font-medium break-words">{{ c.nombreCompleto }}</span>
          <span class="text-muted-foreground text-xs">{{ detalle(c) }}</span>
        </span>
      </ng-template>
      <ng-template appCell="cobrado" let-c>
        @if (c.cobradoEnRuta > 0) {
          <app-badge tone="success">{{ dinero(c.cobradoEnRuta) }}</app-badge>
        } @else {
          <span class="text-muted-foreground">Sin cobro</span>
        }
      </ng-template>
    </app-data-table>
  `,
})
export class RutaClientes {
  private readonly router = inject(Router);

  readonly clientes = input.required<ClienteDeRuta[]>();

  protected readonly columns = COLUMNAS;
  protected readonly dinero = formatMoney;
  protected readonly rowId = (c: ClienteDeRuta) => String(c.id);
  protected readonly detalle = (c: ClienteDeRuta) => [c.telefono, c.zonaFacturacion?.nombre].filter(Boolean).join(' · ');

  protected abrir(cliente: ClienteDeRuta): void {
    void this.router.navigate(['/clientes', cliente.id]);
  }
}
