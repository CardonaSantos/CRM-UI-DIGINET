import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AppDataTable, AppStack } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { ClienteFicha } from '../data-access/clientes.models';
import { CifrasStrip, type Cifra } from './cifras-strip';
import { type FilaFactura, facturaColumns, filaFactura } from './factura.columns';

/**
 * Pestaña «Facturas»: una tarjeta chica con el resumen y la tabla del historial de facturación
 * (el saldo de cada una sale de sus pagos). Pulsar una factura abre su detalle, donde se cobra.
 */
@Component({
  selector: 'nv-cliente-tab-facturas',
  imports: [AppStack, AppDataTable, CifrasStrip],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="md">
      <nv-cifras-strip [cifras]="cifras()" />
      <app-data-table
        [data]="filas()"
        [columns]="columns"
        [getRowId]="rowId"
        tableId="cliente-facturas"
        ariaLabel="Historial de facturación"
        [sortable]="true"
        [exportable]="false"
        [clickableRows]="abre"
        (rowClick)="abrir($event)"
        emptyTitle="Todavía no tiene facturas"
        emptyDescription="Se generan solas el día de facturación de su zona, o con «Generar factura» arriba."
      />
    </app-stack>
  `,
})
export class ClienteTabFacturas {
  readonly cliente = input.required<ClienteFicha>();

  private readonly router = inject(Router);
  /** Sin permiso de cobro (técnico) la tabla solo se consulta. */
  protected readonly abre = inject(Authorization).can(CRM_PERMISSION.PAGOS_GESTIONAR);
  protected readonly columns = facturaColumns();
  protected readonly rowId = (f: FilaFactura) => String(f.id);

  /** De la más reciente a la más antigua. */
  protected readonly filas = computed<FilaFactura[]>(() =>
    [...this.cliente().facturaInternet].sort((a, b) => b.fechaEmision.localeCompare(a.fechaEmision)).map(filaFactura),
  );

  protected abrir(fila: FilaFactura): void {
    if (this.abre) void this.router.navigate(['/facturas', fila.id]);
  }

  protected readonly cifras = computed<Cifra[]>(() => {
    const vigentes = this.filas().filter((f) => f.factura.estado !== 'ANULADA');
    const pendiente = this.cliente().saldoCliente.saldoPendiente;
    const vencidas = vigentes.filter((f) => f.factura.estado === 'VENCIDA').length;
    return [
      { label: 'Facturado', value: vigentes.reduce((s, f) => s + f.factura.monto, 0), kind: 'money' },
      { label: 'Pagado', value: vigentes.reduce((s, f) => s + f.pagado, 0), kind: 'money', tone: 'success' },
      { label: 'Saldo', value: pendiente, kind: 'money', tone: pendiente > 0 ? 'warning' : 'success' },
      { label: vencidas ? `Facturas (${vencidas} vencidas)` : 'Facturas', value: vigentes.length, kind: 'number', tone: vencidas ? 'danger' : undefined },
    ];
  });
}
