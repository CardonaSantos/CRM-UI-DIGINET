import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AppAlert, AppBadge, AppDataReady, AppDataState, AppDetailLayout, AppKeyValue, AppPage, AppSection, AppStack, AppTimeline } from '@nova/app';
import type { Ejecucion, OperacionDetalle } from '../data-access/operaciones.models';
import { enCurso, injectOperacion } from '../data-access/operaciones.queries';
import type { AccionPppoe } from '../ui/accion-datos';
import { PppoeAccionDialog } from '../ui/accion-dialog';
import { clienteDeOperacion, datosOperacion, estadoOperacion, lineaPasos, tituloOperacion } from '../ui/operacion-datos';
import { OperacionResumen } from '../ui/operacion-resumen';

const ENLACE = 'text-primary focus-visible:ring-ring self-start rounded-sm text-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2';

/** Una orden al router: resultado, pasos e intentos. */
@Component({
  selector: 'nv-operacion-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppBadge, AppDataState, AppDataReady, AppDetailLayout, AppSection, AppKeyValue, AppTimeline, RouterLink, OperacionResumen, PppoeAccionDialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/pppoe/operaciones" [breadcrumbs]="migas()">
      <app-data-state [query]="operacion" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-o>
          <app-stack gap="md">
            @if (o.errorMensaje) {
              <app-alert tone="danger">{{ o.errorMensaje }}</app-alert>
            } @else if (corriendo(o)) {
              <app-alert tone="info">El router todavía no termina. Esta pantalla se actualiza sola.</app-alert>
            }
            <app-detail-layout>
              <nv-operacion-resumen appDetailSummary [operacion]="o" [consultadaEn]="operacion.dataUpdatedAt()" (reintentar)="reintentar(o)" />
              <app-stack gap="md">
                <app-section title="Datos">
                  <app-key-value [items]="datos(o)" />
                  @if (o.instalacionId) {
                    <a [class]="enlace" [routerLink]="['/instalaciones', o.instalacionId]">Ver la instalación</a>
                  }
                  @if (o.desinstalacionId) {
                    <a [class]="enlace" [routerLink]="['/desinstalaciones', o.desinstalacionId]">Ver la desinstalación</a>
                  }
                </app-section>
                @if (o.pasos.length) {
                  <app-section title="Pasos en el router"><app-timeline [items]="pasos(o)" /></app-section>
                }
                @if (o.reintentoDeId || o.reintentos.length) {
                  <app-section title="Intentos">
                    @if (o.reintentoDeId) {
                      <a [class]="enlace" [routerLink]="['/pppoe/operaciones', o.reintentoDeId]">Ver el intento anterior</a>
                    }
                    @for (r of o.reintentos; track r.id) {
                      <div class="flex flex-wrap items-center gap-2">
                        <a [class]="enlace" [routerLink]="['/pppoe/operaciones', r.id]">Intento {{ r.numeroIntento }}</a>
                        <app-badge [tone]="estado(r.estado).tone">{{ estado(r.estado).label }}</app-badge>
                      </div>
                    }
                  </app-section>
                }
              </app-stack>
            </app-detail-layout>
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-page>
    <nv-pppoe-accion-dialog [(accion)]="accion" (respondida)="verIntento($event)" />
  `,
})
export class OperacionDetailPage {
  private readonly router = inject(Router);
  readonly id = input.required({ transform: numberAttribute });

  protected readonly operacion = injectOperacion(() => this.id());
  protected readonly enlace = ENLACE;
  protected readonly datos = (o: OperacionDetalle) => datosOperacion(o);
  protected readonly pasos = (o: OperacionDetalle) => lineaPasos(o.pasos);
  protected readonly estado = estadoOperacion;
  protected readonly corriendo = (o: OperacionDetalle) => enCurso(o.estado);

  protected readonly titulo = computed(() => {
    const o = this.operacion.data();
    return o ? tituloOperacion(o) : 'Operación PPPoE';
  });
  protected readonly migas = computed(() => [{ label: 'PPPoE' }, { label: 'Operaciones', link: '/pppoe/operaciones' }, { label: `#${this.id()}` }]);

  protected readonly accion = signal<AccionPppoe | null>(null);

  protected reintentar(o: OperacionDetalle): void {
    this.accion.set({ tipo: 'reintentar', operacionId: o.id, requiereContrasena: o.acciones.reintentar.requiereContrasena, usuario: o.usuarioPppoeSnapshot, cliente: clienteDeOperacion(o) });
  }

  /** El reintento es una operación nueva: se pasa a ella para ver cómo salió. */
  protected verIntento(e: Ejecucion): void {
    if (e.operacionId !== this.id()) void this.router.navigate(['/pppoe/operaciones', e.operacionId]);
  }
}
