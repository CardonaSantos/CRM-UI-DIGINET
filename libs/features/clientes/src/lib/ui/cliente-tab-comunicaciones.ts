import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideCircleAlert, lucideCircleCheck, lucideClock, lucideMessageCircle } from '@ng-icons/lucide';
import { AppBadge, AppDataReady, AppDataState, AppIconBadge, AppSection, AppSegmented, AppStack, formatDateTime } from '@nova/app';
import {
  type BitacoraQuery,
  type ComunicacionCliente,
  ESTADO_COMUNICACION,
  MOTIVO_COMUNICACION,
  TIPO_COMUNICACION,
} from '../data-access/clientes.models';
import { injectComunicacionesCliente } from '../data-access/clientes.queries';
import { BitacoraPager } from './bitacora-pager';

const POR_PAGINA = 15;

type Vista = 'todas' | 'enviadas' | 'problemas' | 'pendientes';

const VISTAS: { value: Vista; label: string }[] = [
  { value: 'todas', label: 'Todas' },
  { value: 'enviadas', label: 'Enviadas' },
  { value: 'pendientes', label: 'Pendientes' },
  { value: 'problemas', label: 'Con problemas' },
];

const ESTADOS_DE: Record<Vista, string[] | undefined> = {
  todas: undefined,
  enviadas: ['ENVIADA'],
  pendientes: ['PENDIENTE', 'ENVIANDO'],
  problemas: ['FALLIDA', 'NO_ENTREGABLE', 'OMITIDA', 'SIN_CONFIRMAR'],
};

const ICONO: Record<ComunicacionCliente['estado'], string> = {
  PENDIENTE: 'lucideClock',
  ENVIANDO: 'lucideClock',
  ENVIADA: 'lucideCircleCheck',
  FALLIDA: 'lucideCircleAlert',
  OMITIDA: 'lucideMessageCircle',
  NO_ENTREGABLE: 'lucideCircleAlert',
  SIN_CONFIRMAR: 'lucideCircleAlert',
};

/** Pestaña «Comunicaciones»: los mensajes automáticos (WhatsApp) que el sistema le envió o intentó enviarle. */
@Component({
  selector: 'nv-cliente-tab-comunicaciones',
  imports: [AppStack, AppSection, AppSegmented, AppDataState, AppDataReady, AppBadge, AppIconBadge, BitacoraPager],
  providers: [provideIcons({ lucideCircleAlert, lucideCircleCheck, lucideClock, lucideMessageCircle })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Mensajes enviados al cliente">
      <app-segmented ariaLabel="Estado del mensaje" [options]="vistas" [value]="vista()" (valueChange)="cambiarVista($event)" />
      <app-data-state
        [query]="comunicaciones"
        loadingShape="block"
        emptyTitle="Sin mensajes en esta vista"
        emptyDescription="Los avisos de factura, recordatorios y mora quedan registrados aquí."
      >
        <ng-template appDataReady>
          <app-stack gap="sm">
            @for (c of mensajes(); track c.id) {
              <article class="flex gap-3 rounded-lg border p-3">
                <app-icon-badge [icon]="icono[c.estado]" [tone]="estado[c.estado].tone" [label]="estado[c.estado].label" size="sm" />
                <div class="flex min-w-0 flex-1 flex-col gap-1">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-medium">{{ tipo[c.tipo] }}</span>
                    <app-badge [tone]="estado[c.estado].tone" [dot]="true">{{ estado[c.estado].label }}</app-badge>
                  </div>
                  <span class="text-muted-foreground text-xs">
                    @if (c.enviadaEn) {
                      Enviado el {{ fecha(c.enviadaEn) }}
                    } @else {
                      Programado para el {{ fecha(c.programadaPara) }}
                    }
                    @if (c.destinos.length) {
                      · a {{ c.destinos.join(', ') }}
                    }
                    @if (c.intentos > 1) {
                      · {{ c.intentos }} intentos
                    }
                  </span>
                  @if (c.motivo) {
                    <span class="text-muted-foreground text-xs">{{ motivo(c.motivo) }}</span>
                  }
                </div>
              </article>
            }
            <nv-bitacora-pager [page]="page()" [totalPages]="meta().totalPages" [total]="meta().total" (cambio)="page.set($event)" />
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-section>
  `,
})
export class ClienteTabComunicaciones {
  readonly clienteId = input.required<number>();
  /** Solo se pide cuando la pestaña está a la vista. */
  readonly activo = input(true);

  protected readonly vistas = VISTAS;
  protected readonly estado = ESTADO_COMUNICACION;
  protected readonly tipo = TIPO_COMUNICACION;
  protected readonly icono = ICONO;
  protected readonly fecha = formatDateTime;
  protected readonly motivo = (clave: string) => MOTIVO_COMUNICACION[clave] ?? clave;

  protected readonly vista = signal<Vista>('todas');
  protected readonly page = signal(1);
  private readonly consulta = computed<BitacoraQuery>(() => ({
    page: this.page(),
    limit: POR_PAGINA,
    sortDir: 'desc',
    estados: ESTADOS_DE[this.vista()],
  }));
  protected readonly comunicaciones = injectComunicacionesCliente(
    () => this.clienteId(),
    () => this.consulta(),
    () => this.activo(),
  );

  protected readonly mensajes = computed(() => this.comunicaciones.data()?.data ?? []);
  protected readonly meta = computed(() => this.comunicaciones.data()?.meta ?? { total: 0, totalPages: 0 });

  protected cambiarVista(vista: Vista): void {
    this.vista.set(vista);
    this.page.set(1);
  }
}
