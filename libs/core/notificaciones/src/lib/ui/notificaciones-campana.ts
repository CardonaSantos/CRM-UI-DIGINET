import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppButton, AppConfirm, AppListButton, AppIconBadge, AppPopover, AppSkeleton } from '@nova/app';
import {
  injectLeerNotificacion,
  injectLeerTodas,
  injectNoLeidas,
  injectNotificaciones,
  injectNotificacionesEnVivo,
} from '../data-access/notificaciones.queries';
import type { Notificacion } from '../data-access/notificaciones.models';
import { CATEGORIA_NOTIFICACION, SEVERIDAD_NOTIFICACION, rutaDeNotificacion, tiempoRelativo } from './notificacion-datos';

const EN_EL_PANEL = 8;
const TOPE_DEL_CONTADOR = 99;

/** La campana de la barra superior: cuántas hay sin leer y las últimas. Siempre está en pantalla, así que escucha el socket. */
@Component({
  selector: 'nv-notificaciones-campana',
  imports: [AppPopover, AppButton, AppListButton, AppIconBadge, AppSkeleton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  template: `
    <div class="relative inline-flex">
      <app-popover
        [(open)]="abierto"
        icon="lucideBell"
        variant="ghost"
        align="end"
        width="lg"
        [ariaLabel]="etiqueta()"
      >
        <div class="flex items-center justify-between gap-2">
          <p class="font-medium">Notificaciones</p>
          <app-button variant="ghost" size="sm" [disabled]="!hayNoLeidas()" (click)="leerTodas()">Marcar todas como leídas</app-button>
        </div>
        <div class="-mx-1 flex max-h-96 flex-col overflow-y-auto">
          @if (panel.isPending()) {
            <app-skeleton shape="block" [lines]="3" />
          } @else {
            @for (n of recientes(); track n.id) {
              <app-list-button (click)="abrir(n)">
                <app-icon-badge [icon]="estilo(n).icon" [tone]="estilo(n).tone" size="sm" />
                <span class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span class="flex items-center gap-2">
                      <span class="truncate text-sm" [class.font-semibold]="!n.leida">{{ n.titulo ?? categoria(n) }}</span>
                      @if (!n.leida) {
                        <span class="bg-primary size-2 shrink-0 rounded-full" aria-label="Sin leer"></span>
                      }
                    </span>
                    <span class="text-muted-foreground line-clamp-2 text-xs">{{ n.mensaje }}</span>
                    <span class="text-muted-foreground text-xs">{{ categoria(n) }} · {{ hace(n.creadaEn) }}</span>
                </span>
              </app-list-button>
            } @empty {
              <p class="text-muted-foreground py-6 text-center text-sm">No tienes notificaciones.</p>
            }
          }
        </div>
        <app-button variant="outline" class="w-full" (click)="verTodas()">Ver todas</app-button>
      </app-popover>
      @if (noLeidas() > 0) {
        <span
          class="bg-danger text-danger-foreground pointer-events-none absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-xs leading-none font-semibold"
          aria-hidden="true"
          >{{ contador() }}</span
        >
      }
    </div>
  `,
})
export class NotificacionesCampana {
  private readonly router = inject(Router);
  private readonly confirm = inject(AppConfirm);

  protected readonly abierto = signal(false);
  private readonly cuenta = injectNoLeidas();
  /** Se piden al abrir el panel; luego se mantienen al día por el socket. */
  protected readonly panel = injectNotificaciones(
    () => ({ page: 1, limit: EN_EL_PANEL, sortDir: 'desc' }),
    () => this.abierto(),
  );
  private readonly leer = injectLeerNotificacion();
  private readonly marcarTodas = injectLeerTodas();

  protected readonly noLeidas = computed(() => this.cuenta.data() ?? 0);
  protected readonly hayNoLeidas = computed(() => this.noLeidas() > 0);
  protected readonly contador = computed(() => (this.noLeidas() > TOPE_DEL_CONTADOR ? `${TOPE_DEL_CONTADOR}+` : String(this.noLeidas())));
  protected readonly etiqueta = computed(() => (this.hayNoLeidas() ? `Notificaciones, ${this.noLeidas()} sin leer` : 'Notificaciones'));
  protected readonly recientes = computed(() => this.panel.data()?.data ?? []);

  constructor() {
    injectNotificacionesEnVivo();
  }

  protected estilo = (n: Notificacion) => SEVERIDAD_NOTIFICACION[n.severidad];
  protected categoria = (n: Notificacion) => CATEGORIA_NOTIFICACION[n.categoria];
  protected hace = (iso: string) => tiempoRelativo(iso);

  /** Abrir una notificación es leerla: no pide confirmación. Si sabemos adónde lleva, va. */
  protected abrir(n: Notificacion): void {
    if (!n.leida) this.leer.mutate(n.id);
    this.abierto.set(false);
    const ruta = rutaDeNotificacion(n);
    if (ruta) void this.router.navigateByUrl(ruta);
  }

  protected verTodas(): void {
    this.abierto.set(false);
    void this.router.navigate(['/notificaciones']);
  }

  protected async leerTodas(): Promise<void> {
    this.abierto.set(false);
    const ok = await this.confirm.ask({
      title: '¿Marcar todas como leídas?',
      description: `Se marcarán ${this.noLeidas()} notificaciones.`,
      confirmLabel: 'Marcar todas',
    });
    if (ok) await this.marcarTodas.mutateAsync();
  }
}
