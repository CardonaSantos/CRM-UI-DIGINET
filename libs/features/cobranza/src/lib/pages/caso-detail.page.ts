import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCircleX } from '@ng-icons/lucide';
import { AppAlert, AppConfirm, AppDataReady, AppDataState, AppDataTable, AppPage, type AppPageAction, AppSection, AppStack, AppToast, formatMoney } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import type { CasoMoraDetalle, RenglonDeCaso } from '../data-access/cobranza.models';
import { cobranzaKeys, injectCancelarCaso, injectCaso } from '../data-access/cobranza.queries';
import { sePuedeCancelar } from '../ui/caso-datos';
import { CasoFicha } from '../ui/caso-ficha';
import { renglonDeCasoColumns } from '../ui/renglon-caso.columns';

/** Un caso de mora: la deuda, el seguimiento y los lotes en que estuvo. */
@Component({
  selector: 'nv-caso-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppSection, AppDataTable, CasoFicha],
  providers: [provideIcons({ lucideCircleX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/cobranza" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="caso" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-c>
          <app-stack gap="md">
            @if (c.simulado) {
              <app-alert tone="info">Zona en solo lista: no se avisa al cliente ni se le corta.</app-alert>
            } @else if (c.estado === 'EN_COLA') {
              <app-alert tone="info">Está en un lote de corte: para sacarlo se excluye desde el lote.</app-alert>
            }
            <nv-caso-ficha [caso]="c" />
            <app-section title="Lotes en los que estuvo">
              <app-data-table
                [data]="c.renglones"
                [columns]="columns"
                [getRowId]="rowId"
                tableId="cobranza-caso-lotes"
                ariaLabel="Lotes en los que estuvo el caso"
                [sortable]="false"
                [exportable]="false"
                emptyTitle="Todavía no ha entrado a un lote"
                [clickableRows]="true"
                (rowClick)="abrirLote($event)"
              />
            </app-section>
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class CasoDetailPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly router = inject(Router);
  private readonly cancelar = injectCancelarCaso();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly caso = injectCaso(() => this.id());
  protected readonly titulo = computed(() => `Caso de mora #${this.id()}`);
  protected readonly migas = computed(() => [{ label: 'Cobranza', link: '/cobranza' }, { label: this.caso.data()?.cliente.nombre ?? `#${this.id()}` }]);
  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const c = this.caso.data();
    if (!c || !sePuedeCancelar(c)) return [];
    return [{ label: 'Cancelar caso', icon: 'lucideCircleX', variant: 'danger', tone: 'danger', run: () => void this.cancelarCaso(c) }];
  });

  protected readonly columns = renglonDeCasoColumns();
  protected readonly rowId = (r: RenglonDeCaso) => String(r.id);

  constructor() {
    injectInvalidateOn(['cobranza:caso-cambiado', 'cobranza:lote-cambiado', 'facturacion:cambiada'], [cobranzaKeys.all]);
  }

  protected abrirLote(r: RenglonDeCaso): void {
    void this.router.navigate(['/cobranza', 'lotes', r.loteCorteId]);
  }

  private async cancelarCaso(c: CasoMoraDetalle): Promise<void> {
    const motivo = await this.confirm.askReason({
      title: `¿Cancelar el caso de ${c.cliente.nombre}?`,
      description: `${formatMoney(c.montoVencido)} vencidos. Si sigue moroso, mañana se abre otro caso con aviso y días de gracia completos.`,
      confirmLabel: 'Cancelar caso',
      cancelLabel: 'Volver',
      tone: 'danger',
      minLength: 5,
      maxLength: 500,
      action: (motivo) => this.cancelar.mutateAsync({ id: c.id, motivo }),
    });
    if (motivo !== null) this.toast.success('Caso cancelado');
  }
}
