import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import {
  lucideCircleHelp,
  lucideMessageCircle,
  lucidePlugZap,
  lucideRefreshCw,
  lucideRotateCcw,
  lucideScissors,
  lucideTrash2,
  lucideWifi,
} from '@ng-icons/lucide';
import { AppDataReady, AppDataState, AppSection, AppStack, AppTimeline, type AppTimelineItem } from '@nova/app';
import {
  ESTADO_CLIENTE,
  type HistorialCliente,
  TIPO_CAMBIO,
  estiloDe,
} from '../data-access/clientes.models';
import { injectHistorialCliente } from '../data-access/clientes.queries';
import { BitacoraPager } from './bitacora-pager';

const POR_PAGINA = 15;

const estadoTexto = (estado: string | null): string => (estado ? (estiloDe(ESTADO_CLIENTE, estado).label ?? estado) : 'sin estado');

/** Cómo se cuenta un cambio: qué pasó, de qué a qué, y por quién. */
export function itemHistorial(h: HistorialCliente): AppTimelineItem {
  const tipo = TIPO_CAMBIO[h.tipoCambio] ?? TIPO_CAMBIO.OTRO;
  const partes: string[] = [];
  if (h.estadoAnterior || h.estadoNuevo) {
    partes.push(`${estadoTexto(h.estadoAnterior)} → ${estadoTexto(h.estadoNuevo)}`);
  }
  if (h.motivo) partes.push(`Motivo: ${h.motivo}`);
  if (h.descripcion) partes.push(h.descripcion);
  partes.push(h.cambiadoPor ? `Por ${h.cambiadoPor.nombre}` : 'Por el sistema');
  return { title: tipo.label, description: partes.join(' · '), date: h.creadoEn, tone: tipo.tone, icon: tipo.icon };
}

/** Pestaña «Historial»: la bitácora de cambios del cliente, del más reciente al más antiguo. */
@Component({
  selector: 'nv-cliente-tab-historial',
  imports: [AppStack, AppSection, AppDataState, AppDataReady, AppTimeline, BitacoraPager],
  providers: [
    provideIcons({ lucideCircleHelp, lucideMessageCircle, lucidePlugZap, lucideRefreshCw, lucideRotateCcw, lucideScissors, lucideTrash2, lucideWifi }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Historial del cliente">
      <app-data-state
        [query]="historial"
        loadingShape="block"
        emptyTitle="Todavía no hay cambios"
        emptyDescription="Aquí quedan los cambios de estado, las exclusiones del corte y las bajas."
      >
        <ng-template appDataReady>
          <app-stack gap="md">
            <app-timeline [items]="items()" />
            <nv-bitacora-pager [page]="page()" [totalPages]="meta().totalPages" [total]="meta().total" (cambio)="page.set($event)" />
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-section>
  `,
})
export class ClienteTabHistorial {
  readonly clienteId = input.required<number>();
  /** Solo se pide cuando la pestaña está a la vista. */
  readonly activo = input(true);

  protected readonly page = signal(1);
  protected readonly historial = injectHistorialCliente(
    () => this.clienteId(),
    () => ({ page: this.page(), limit: POR_PAGINA, sortDir: 'desc' }),
    () => this.activo(),
  );
  protected readonly meta = computed(() => this.historial.data()?.meta ?? { total: 0, totalPages: 0 });
  protected readonly items = computed(() => (this.historial.data()?.data ?? []).map(itemHistorial));
}
