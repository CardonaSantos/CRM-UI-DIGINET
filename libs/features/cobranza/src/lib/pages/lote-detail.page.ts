import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCircleX, lucideFileSearch, lucideRotateCcw, lucideShieldCheck, lucideUser, lucideUserMinus } from '@ng-icons/lucide';
import {
  AppBadge,
  AppCard,
  AppDataReady,
  AppDataState,
  AppDataTable,
  AppKeyValue,
  AppPage,
  type AppPageAction,
  AppSection,
  AppStack,
  AppStatGroup,
  AppTimeline,
  formatDate,
} from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { MODO_LOTE } from '../data-access/cobranza.models';
import { cobranzaKeys, injectLote, injectLotesContadores } from '../data-access/cobranza.queries';
import { ESTADO_LOTE, type RenglonCorte } from '../data-access/lotes.models';
import { injectLoteAcciones } from '../ui/lote-acciones';
import { LoteAvisos } from '../ui/lote-avisos';
import { bitacora, cifrasLote, datosLote, sePuedeAprobar, sePuedeCancelarLote, sePuedeExcluir, sePuedeReintentar } from '../ui/lote-datos';
import { renglonColumns } from '../ui/renglon.columns';

/** Un lote de corte: a quién toca, cómo va y qué se hizo con él. */
@Component({
  selector: 'nv-lote-detail-page',
  imports: [AppPage, AppStack, AppDataState, AppDataReady, AppCard, AppStatGroup, AppSection, AppBadge, AppKeyValue, AppDataTable, AppTimeline, LoteAvisos],
  providers: [provideIcons({ lucideCircleX, lucideFileSearch, lucideRotateCcw, lucideShieldCheck, lucideUser, lucideUserMinus })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/cobranza?tab=lotes" [breadcrumbs]="migas()" [actions]="pageActions()">
      <app-data-state [query]="lote" loadingShape="block" [loadingLines]="8">
        <ng-template appDataReady let-l>
          <app-stack gap="md">
            <nv-lote-avisos [lote]="l" [corteApagado]="contadores.data()?.corteActivo === false" />
            <app-card>
              <app-stat-group [items]="cifras()" />
            </app-card>
            <app-section>
              <div class="flex flex-col gap-3">
                <div class="flex flex-wrap items-center gap-2">
                  <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
                  <app-badge [tone]="modo().tone">{{ modo().label }}</app-badge>
                </div>
                <app-key-value [items]="datos()" [columns]="3" />
              </div>
            </app-section>
            <app-section title="Clientes del lote">
              <app-data-table
                [data]="l.detalleRenglones"
                [columns]="columns"
                [getRowId]="rowId"
                tableId="cobranza-renglones"
                ariaLabel="Clientes del lote"
                [searchable]="true"
                searchPlaceholder="Buscar en el lote…"
                [exportable]="false"
                emptyTitle="El lote no tiene clientes"
                [clickableRows]="true"
                (rowClick)="verCaso($event)"
              />
            </app-section>
            <app-section title="Bitácora">
              <app-timeline [items]="eventos()" />
            </app-section>
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class LoteDetailPage {
  private readonly router = inject(Router);
  private readonly acciones = injectLoteAcciones();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly lote = injectLote(() => this.id());
  /** Solo para saber si el corte está encendido: el detalle no lo trae. */
  protected readonly contadores = injectLotesContadores(() => ({}));

  protected readonly titulo = computed(() => `Lote de corte #${this.id()}`);
  protected readonly migas = computed(() => {
    const l = this.lote.data();
    return [{ label: 'Cobranza', link: '/cobranza' }, { label: l ? `${l.zona.nombre} · ${formatDate(l.fechaOperativa)}` : `#${this.id()}` }];
  });
  protected readonly estado = computed(() => ESTADO_LOTE[this.lote.data()?.estado ?? 'CANCELADO']);
  protected readonly modo = computed(() => MODO_LOTE[this.lote.data()?.modo ?? 'SIMULACION']);
  protected readonly cifras = computed(() => {
    const l = this.lote.data();
    return l ? cifrasLote(l) : [];
  });
  protected readonly datos = computed(() => {
    const l = this.lote.data();
    return l ? datosLote(l) : [];
  });
  protected readonly eventos = computed(() => {
    const l = this.lote.data();
    return l ? bitacora(l) : [];
  });

  protected readonly pageActions = computed<readonly AppPageAction[]>(() => {
    const l = this.lote.data();
    if (!l) return [];
    return [
      { label: 'Aprobar corte', icon: 'lucideShieldCheck', primary: true, hidden: !sePuedeAprobar(l), run: () => void this.acciones.aprobar(l) },
      { label: 'Cancelar lote', icon: 'lucideCircleX', variant: 'danger', tone: 'danger', hidden: !sePuedeCancelarLote(l), run: () => void this.acciones.cancelar(l) },
    ];
  });

  protected readonly columns = renglonColumns((r) => {
    const l = this.lote.data();
    return [
      { label: 'Ver caso', icon: 'lucideFileSearch', run: () => this.verCaso(r) },
      { label: 'Ver cliente', icon: 'lucideUser', run: () => void this.router.navigate(['/clientes', r.cliente.id]) },
      { label: 'Reintentar corte', icon: 'lucideRotateCcw', hidden: !l || !sePuedeReintentar(l, r), run: () => void (l && this.acciones.reintentar(l, r)) },
      { label: 'Excluir del lote', icon: 'lucideUserMinus', tone: 'danger', hidden: !l || !sePuedeExcluir(l, r), run: () => void (l && this.acciones.excluir(l, r)) },
    ];
  });
  protected readonly rowId = (r: RenglonCorte) => String(r.id);

  constructor() {
    injectInvalidateOn(['cobranza:lote-cambiado', 'cobranza:caso-cambiado'], [cobranzaKeys.all]);
  }

  protected verCaso(r: RenglonCorte): void {
    void this.router.navigate(['/cobranza', 'casos', r.casoMoraId]);
  }
}
