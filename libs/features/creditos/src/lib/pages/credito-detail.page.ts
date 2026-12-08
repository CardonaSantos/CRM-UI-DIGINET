import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideFileText, lucideBanknote, lucideCheck, lucideClock, lucideFolderOpen, lucideListChecks, lucideStar, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppAlert,
  AppDataReady,
  AppDataState,
  AppDataTable,
  AppDetailLayout,
  AppPage,
  type AppPageAction,
  AppStack,
  AppTab,
  type AppTabItem,
  injectUrlTab,
} from '@nova/app';
import { Router } from '@angular/router';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { Cuota, CreditoDetalle, PagoCredito } from '../data-access/creditos.models';
import { injectCredito } from '../data-access/creditos.queries';
import { CalificacionCliente } from '../ui/calificacion-cliente';
import { injectCreditoAcciones } from '../ui/credito-acciones';
import { ExpedienteCliente } from '../ui/expediente-cliente';
import { CreditoFicha } from '../ui/credito-ficha';
import { type MoraFila, cuotaColumns, moraColumns, pagoColumns } from '../ui/credito.columns';
import { PagoCreditoDrawer } from '../ui/pago-credito-drawer';

const PESTANAS = ['cuotas', 'moras', 'pagos', 'calificacion', 'expediente'] as const;

/** Un crédito: sus cuotas, moras y pagos, y cómo ha pagado el cliente. */
@Component({
  selector: 'nv-credito-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppDataTable, AppDetailLayout, AppTab, CreditoFicha, PagoCreditoDrawer, CalificacionCliente, ExpedienteCliente],
  providers: [provideIcons({ lucideFileText, lucideBanknote, lucideCheck, lucideClock, lucideFolderOpen, lucideListChecks, lucideStar, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/creditos" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="credito" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-c>
          <app-stack gap="md">
            @if (c.estado === 'CANCELADO') {
              <app-alert tone="warning">Crédito cancelado: ya no recibe pagos.</app-alert>
            } @else if (c.estado === 'COMPLETADO') {
              <app-alert tone="success">Crédito completado: todas las cuotas están pagadas.</app-alert>
            } @else if (c.estado === 'EN_MORA') {
              <app-alert tone="danger">Tiene cuotas vencidas sin pagar.</app-alert>
            }
            <app-detail-layout [tabs]="pestanas(c)" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones del crédito">
              <nv-credito-ficha appDetailSummary [credito]="c" />
              <ng-template appTab="cuotas">
                <app-data-table
                  [data]="c.cuotas"
                  [columns]="cuotasCols"
                  [getRowId]="rowId"
                  tableId="credito-cuotas"
                  ariaLabel="Cuotas del crédito"
                  [sortable]="false"
                  [exportable]="false"
                  emptyTitle="Sin cuotas"
                />
              </ng-template>
              <ng-template appTab="moras">
                <app-data-table
                  [data]="moras()"
                  [columns]="morasCols"
                  [getRowId]="rowId"
                  tableId="credito-moras"
                  ariaLabel="Moras del crédito"
                  [sortable]="false"
                  [exportable]="false"
                  emptyTitle="No tiene moras"
                />
              </ng-template>
              <ng-template appTab="pagos">
                <app-data-table
                  [data]="c.pagos"
                  [columns]="pagosCols"
                  [getRowId]="rowId"
                  tableId="credito-pagos"
                  ariaLabel="Pagos del crédito"
                  [sortable]="false"
                  [exportable]="false"
                  emptyTitle="Todavía no tiene pagos"
                />
              </ng-template>
              <ng-template appTab="calificacion">
                <nv-calificacion-cliente [clienteId]="c.clienteId" [activa]="tab.value() === 'calificacion'" />
              </ng-template>
              <ng-template appTab="expediente">
                <nv-expediente-cliente [clienteId]="c.clienteId" [activa]="tab.value() === 'expediente'" />
              </ng-template>
            </app-detail-layout>
          </app-stack>
          <nv-pago-credito-drawer [credito]="c" [cuota]="cuotaElegida()" [(open)]="cobrando" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class CreditoDetailPage {
  private readonly router = inject(Router);
  private readonly cambios = injectCreditoAcciones(() => this.id());

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly credito = injectCredito(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly cobrando = signal(false);
  protected readonly cuotaElegida = signal<Cuota | null>(null);
  protected readonly administra = inject(Authorization).can(CRM_PERMISSION.CREDITOS_ELIMINAR_PAGO);

  protected readonly cuotasCols = cuotaColumns((cuota) => [
    { label: 'Registrar pago', icon: 'lucideBanknote', hidden: !this.aceptaPagos() || cuota.estado === 'PAGADA', run: () => this.cobrar(cuota) },
  ]);
  protected readonly morasCols = moraColumns((mora) => [
    { label: 'Pagar mora', icon: 'lucideCheck', hidden: mora.estado === 'PAGADA' || !this.aceptaPagos(), run: () => void this.cambios.pagarMora(mora) },
  ]);
  protected readonly pagosCols = pagoColumns(
    this.administra
      ? (pago: PagoCredito) => [{ label: 'Eliminar pago', icon: 'lucideTrash2', tone: 'danger', run: () => void this.cambios.eliminarPago(pago) }]
      : undefined,
  );
  protected readonly rowId = (fila: { id: number }) => String(fila.id);

  protected readonly moras = computed<MoraFila[]>(() =>
    (this.credito.data()?.cuotas ?? []).flatMap((c) => c.moras.map((m) => ({ ...m, numeroCuota: c.numeroCuota }))),
  );
  protected readonly aceptaPagos = computed(() => {
    const e = this.credito.data()?.estado;
    return e === 'ACTIVO' || e === 'EN_MORA';
  });

  protected readonly titulo = computed(() => `Crédito #${this.id()}`);
  protected readonly migas = computed(() => {
    const c = this.credito.data();
    return [{ label: 'Créditos', link: '/creditos' }, { label: c ? `#${c.id} · ${c.clienteNombre}` : `#${this.id()}` }];
  });
  protected readonly acciones = computed<readonly AppPageAction[]>(() => [
    { label: 'Registrar pago', icon: 'lucideBanknote', primary: true, hidden: !this.aceptaPagos(), run: () => this.cobrar(null) },
    { label: 'Documentos', icon: 'lucideFileText', variant: 'outline', run: () => void this.router.navigate(['/creditos', this.id(), 'documento']) },
  ]);

  protected pestanas(c: CreditoDetalle): readonly AppTabItem[] {
    return [
      { id: 'cuotas', label: 'Cuotas', icon: 'lucideListChecks', badge: c.cuotas.length || undefined },
      { id: 'moras', label: 'Moras', icon: 'lucideClock', badge: this.moras().filter((m) => m.estado === 'PENDIENTE').length || undefined },
      { id: 'pagos', label: 'Pagos', icon: 'lucideBanknote', badge: c.pagos.length || undefined },
      { id: 'calificacion', label: 'Calificación del cliente', icon: 'lucideStar' },
      { id: 'expediente', label: 'Expediente', icon: 'lucideFolderOpen' },
    ];
  }

  private cobrar(cuota: Cuota | null): void {
    this.cuotaElegida.set(cuota);
    this.cobrando.set(true);
  }
}
