import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideBan, lucideBanknote, lucidePencil, lucidePrinter, lucideReceipt, lucideRotateCcw, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppAlert,
  AppDataReady,
  AppDataState,
  AppDataTable,
  AppDetailLayout,
  AppItemList,
  type AppListItem,
  AppPage,
  type AppPageAction,
  AppStack,
  AppTab,
  type AppTabItem,
  formatDate,
  formatMoney,
  injectUrlTab,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { ESTADO_FACTURA } from '@nova/core/facturacion';
import { injectInvalidateOn } from '@nova/core/realtime';
import type { FacturaDetalle, Pago } from '../data-access/facturacion.models';
import { facturacionKeys, injectFacturaDetalle } from '../data-access/facturacion.queries';
import { injectFacturaAcciones } from '../ui/factura-acciones';
import { nombreCliente } from '../ui/factura-detalle-datos';
import { FacturaFicha } from '../ui/factura-ficha';
import { PagoDrawer } from '../ui/pago-drawer';
import { pagoColumns } from '../ui/pago.columns';

const PESTANAS = ['pagos', 'pendientes'] as const;

/** Una factura: qué se debe, sus pagos y las demás deudas del cliente. */
@Component({
  selector: 'nv-factura-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppDataTable, AppDetailLayout, AppTab, AppItemList, FacturaFicha, PagoDrawer],
  providers: [provideIcons({ lucideBan, lucideBanknote, lucidePencil, lucidePrinter, lucideReceipt, lucideRotateCcw, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/facturas" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="factura" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-f>
          <app-stack gap="md">
            @if (f.estadoFacturaInternet === 'ANULADA') {
              <app-alert tone="warning">Factura anulada: no se cobra ni se edita mientras siga así.</app-alert>
            }
            <app-detail-layout [tabs]="pestanas(f)" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones de la factura">
              <nv-factura-ficha appDetailSummary [factura]="f" />
              <ng-template appTab="pagos">
                <app-stack gap="sm">
                  <app-data-table
                    [data]="f.pagos"
                    [columns]="columns"
                    [getRowId]="rowId"
                    tableId="factura-pagos"
                    ariaLabel="Pagos de la factura"
                    [sortable]="false"
                    [exportable]="false"
                    emptyTitle="Todavía no tiene pagos"
                  />
                  @if (administra && f.pagos.length) {
                    <p class="text-muted-foreground text-xs">Para anular o eliminar la factura, primero elimina sus pagos.</p>
                  }
                </app-stack>
              </ng-template>
              <ng-template appTab="pendientes">
                @if (f.facturasPendientes.length) {
                  <app-item-list ariaLabel="Otras facturas con deuda" [items]="pendientes()" [fixedHeight]="false" />
                } @else {
                  <p class="text-muted-foreground text-sm">No tiene otras facturas con deuda.</p>
                }
              </ng-template>
            </app-detail-layout>
          </app-stack>
          <nv-pago-drawer [factura]="f" [(open)]="cobrando" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class FacturaDetailPage {
  private readonly router = inject(Router);
  private readonly cambios = injectFacturaAcciones();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly factura = injectFacturaDetalle(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly cobrando = signal(false);
  protected readonly administra = inject(Authorization).can(CRM_PERMISSION.FACTURAS_ADMINISTRAR);

  protected readonly columns = pagoColumns(
    this.administra
      ? (pago) => [{ label: 'Eliminar pago', icon: 'lucideTrash2', tone: 'danger', run: () => void this.cambios.eliminarPago(pago) }]
      : undefined,
  );
  protected readonly rowId = (p: Pago) => String(p.id);

  protected readonly titulo = computed(() => `Factura #${this.id()}`);
  protected readonly migas = computed(() => {
    const f = this.factura.data();
    return [{ label: 'Facturas', link: '/facturas' }, { label: f ? `#${f.id} · ${nombreCliente(f.cliente)}` : `#${this.id()}` }];
  });

  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const f = this.factura.data();
    if (!f) return [];
    const anulada = f.estadoFacturaInternet === 'ANULADA';
    const bloqueo = f.pagos.length > 0 ? { disabled: true, hint: 'Elimina primero sus pagos' } : {};
    const oculto = !this.administra;
    return [
      { label: 'Registrar pago', icon: 'lucideBanknote', primary: true, hidden: anulada || f.saldoPendiente <= 0, run: () => this.cobrando.set(true) },
      { label: 'Imprimir', icon: 'lucidePrinter', variant: 'outline', run: () => void this.router.navigate(['/facturas', f.id, 'imprimir']) },
      { label: 'Editar', icon: 'lucidePencil', variant: 'outline', hidden: oculto || anulada, run: () => void this.router.navigate(['/facturas', f.id, 'editar']) },
      { label: 'Anular', icon: 'lucideBan', variant: 'outline', tone: 'danger', hidden: oculto || anulada, ...bloqueo, run: () => void this.cambios.anular(f, true) },
      { label: 'Reactivar', icon: 'lucideRotateCcw', variant: 'outline', hidden: oculto || !anulada, run: () => void this.cambios.anular(f, false) },
      { label: 'Eliminar', icon: 'lucideTrash2', variant: 'danger', tone: 'danger', hidden: oculto, ...bloqueo, run: () => void this.cambios.eliminar(f) },
    ];
  });

  protected readonly pendientes = computed<AppListItem[]>(() =>
    (this.factura.data()?.facturasPendientes ?? []).map((p) => {
      const estado = ESTADO_FACTURA[p.estadoFacturaInternet];
      return {
        id: p.id,
        title: `Factura #${p.id}`,
        subtitle: p.fechaPagoEsperada ? `Vence ${formatDate(p.fechaPagoEsperada)}` : 'Sin fecha de vencimiento',
        value: formatMoney(p.saldoPendiente),
        badge: { label: estado.label ?? p.estadoFacturaInternet, tone: estado.tone },
        link: `/facturas/${p.id}`,
      };
    }),
  );

  constructor() {
    injectInvalidateOn(['facturacion:cambiada'], [facturacionKeys.all]);
  }

  protected pestanas(f: FacturaDetalle): readonly AppTabItem[] {
    return [
      { id: 'pagos', label: 'Pagos', icon: 'lucideBanknote', badge: f.pagos.length || undefined },
      { id: 'pendientes', label: 'Otras deudas', icon: 'lucideReceipt', badge: f.facturasPendientes.length || undefined },
    ];
  }
}
