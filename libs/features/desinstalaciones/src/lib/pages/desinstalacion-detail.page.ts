import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideCheck, lucideCircleX, lucideHistory, lucideImage, lucidePencil, lucideSend, lucideShieldCheck, lucideTriangleAlert, lucideUsers, lucideWallet, lucideWrench } from '@ng-icons/lucide';
import { AppAlert, AppBadge, AppConfirm, AppDataReady, AppDataState, AppDetailLayout, AppEmptyState, AppKeyValue, AppPage, type AppPageAction, AppSection, AppStack, AppTab, type AppTabItem, AppToast, injectUrlTab } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { type NuevaEvidencia, OperacionEquipo, OperacionEvidencias, nombreCliente } from '@nova/core/operaciones';
import type { BajaPorAprobar } from '../data-access/autorizaciones.models';
import { type Autorizacion, type DesinstalacionDetalle, ESTADO_AUTORIZACION } from '../data-access/desinstalaciones.models';
import { injectCancelar, injectDesinstalacion, injectFallar, injectSubirEvidencia } from '../data-access/desinstalaciones.queries';
import { injectRespuestasBaja } from '../ui/autorizacion-acciones';
import { DesinstalacionAprobar } from '../ui/desinstalacion-aprobar';
import { avisoDe } from '../ui/desinstalacion-aviso';
import { DesinstalacionCompletar } from '../ui/desinstalacion-completar';
import { datosAutorizacion, datosCostos, datosServicio, datosTrabajo, sePuedeEditar } from '../ui/desinstalacion-datos';
import { DesinstalacionRed } from '../ui/desinstalacion-red';
import { DesinstalacionReprogramar } from '../ui/desinstalacion-reprogramar';
import { DesinstalacionResumen } from '../ui/desinstalacion-resumen';

const PESTANAS = ['trabajo', 'tecnicos', 'costos', 'evidencias', 'autorizacion', 'historial'] as const;

/** Una desinstalación: su estado y lo que falta siempre a la vista; lo demás en pestañas. */
@Component({
  selector: 'nv-desinstalacion-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppDetailLayout, AppTab, AppSection, AppKeyValue, AppBadge, AppEmptyState, DesinstalacionRed, OperacionEquipo, OperacionEvidencias, DesinstalacionResumen, DesinstalacionReprogramar, DesinstalacionCompletar, DesinstalacionAprobar],
  providers: [provideIcons({ lucideCalendarClock, lucideCheck, lucideCircleX, lucideHistory, lucideImage, lucidePencil, lucideSend, lucideShieldCheck, lucideTriangleAlert, lucideUsers, lucideWallet, lucideWrench })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/desinstalaciones" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="desinstalacion" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-d>
          <app-stack gap="md">
            @if (aviso(); as a) {
              <app-alert [tone]="a.tono">{{ a.texto }}</app-alert>
            }
            <app-detail-layout [tabs]="pestanas(d)" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones de la desinstalación">
              <nv-desinstalacion-resumen appDetailSummary [desinstalacion]="d" />
              <ng-template appTab="trabajo">
                <app-stack gap="md">
                  <app-section title="Retiro"><app-key-value [items]="trabajo(d)" /></app-section>
                  <app-section title="Servicio"><app-key-value [items]="servicio(d)" /></app-section>
                </app-stack>
              </ng-template>
              <ng-template appTab="tecnicos"><app-operacion-equipo [tecnicos]="d.tecnicos" /></ng-template>
              <ng-template appTab="costos">
                <app-section title="Costos"><app-key-value [items]="costos(d)" /></app-section>
              </ng-template>
              <ng-template appTab="evidencias">
                <app-operacion-evidencias [subir]="subirEvidencia" [evidencias]="d.evidencias" [puedeSubir]="puedeGestionar && d.acciones.subirEvidencia.habilitada" />
              </ng-template>
              <ng-template appTab="autorizacion">
                <app-stack gap="md">
                  @for (a of d.autorizaciones; track a.id) {
                    <app-section title="Autorización">
                      <div class="flex flex-col gap-3">
                        <app-badge class="self-start" [tone]="resultado(a).tone">{{ resultado(a).label }}</app-badge>
                        <app-key-value [items]="autorizacion(a)" />
                      </div>
                    </app-section>
                  } @empty {
                    <app-empty-state title="Sin autorización solicitada" icon="lucideShieldCheck" [bordered]="true" />
                  }
                </app-stack>
              </ng-template>
              <ng-template appTab="historial"><nv-desinstalacion-red [desinstalacion]="d" /></ng-template>
            </app-detail-layout>
          </app-stack>
          <nv-desinstalacion-reprogramar [desinstalacionId]="d.id" [(open)]="reprogramando" />
          <nv-desinstalacion-aprobar [(baja)]="porAprobar" />
          <nv-desinstalacion-completar [desinstalacionId]="d.id" [retiraEquipo]="d.requiereRetiroEquipo" [(open)]="completando" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class DesinstalacionDetailPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly router = inject(Router);
  private readonly cancelar = injectCancelar();
  private readonly fallar = injectFallar();
  private readonly evidencia = injectSubirEvidencia();
  private readonly authz = inject(Authorization);
  protected readonly puedeGestionar = this.authz.can(CRM_PERMISSION.DESINSTALACIONES_CREAR);
  private readonly puedeAutorizar = this.authz.can(CRM_PERMISSION.DESINSTALACIONES_AUTORIZAR);
  private readonly respuestas = injectRespuestasBaja();
  protected readonly porAprobar = signal<BajaPorAprobar | null>(null);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly desinstalacion = injectDesinstalacion(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly reprogramando = signal(false);
  protected readonly completando = signal(false);
  protected readonly trabajo = datosTrabajo;
  protected readonly servicio = datosServicio;
  protected readonly costos = datosCostos;
  protected readonly autorizacion = datosAutorizacion;
  protected readonly resultado = (a: Autorizacion) => ESTADO_AUTORIZACION[a.estado];
  protected readonly subirEvidencia = (evidencia: NuevaEvidencia) => this.evidencia.mutateAsync({ id: this.id(), evidencia });

  protected readonly titulo = computed(() => `Desinstalación #${this.id()}`);
  protected readonly migas = computed(() => {
    const d = this.desinstalacion.data();
    return [{ label: 'Desinstalaciones', link: '/desinstalaciones' }, { label: d ? nombreCliente(d.cliente) : `#${this.id()}` }];
  });
  protected readonly aviso = computed(() => avisoDe(this.desinstalacion.data()));

  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const d = this.desinstalacion.data();
    if (!d || !this.puedeGestionar) return [];
    const { reprogramar, completar, cancelar, fallar, solicitarAutorizacion, aprobar, rechazar } = d.acciones;
    const cliente = nombreCliente(d.cliente);
    // Solo hay algo que responder cuando la última solicitud está pendiente.
    const solicitud = this.puedeAutorizar ? d.ultimaAutorizacion?.id : undefined;
    return [
      { label: 'Pedir autorización', icon: 'lucideSend', primary: true, hidden: !solicitarAutorizacion.habilitada, run: () => void this.respuestas.solicitar(d.id, cliente) },
      { label: 'Aprobar baja', icon: 'lucideShieldCheck', primary: true, variant: 'danger', tone: 'danger', hidden: !aprobar.habilitada || !solicitud, run: () => this.porAprobar.set({ autorizacionId: solicitud as number, cliente, requiereRetiroEquipo: d.requiereRetiroEquipo }) },
      { label: 'Rechazar baja', icon: 'lucideCircleX', variant: 'outline', hidden: !rechazar.habilitada || !solicitud, run: () => void this.respuestas.rechazar(solicitud as number, cliente) },
      { label: 'Completar', icon: 'lucideCheck', primary: true, hidden: !completar.habilitada, run: () => this.completando.set(true) },
      { label: 'Editar', icon: 'lucidePencil', variant: 'outline', hidden: !sePuedeEditar(d), run: () => void this.router.navigate(['/desinstalaciones', d.id, 'editar']) },
      { label: 'Reprogramar', icon: 'lucideCalendarClock', variant: 'outline', hidden: !reprogramar.habilitada, run: () => this.reprogramando.set(true) },
      { label: 'Marcar fallida', icon: 'lucideTriangleAlert', variant: 'outline', hidden: !fallar.habilitada, run: () => void this.marcarFallida(d) },
      { label: 'Cancelar desinstalación', icon: 'lucideCircleX', variant: 'danger', tone: 'danger', hidden: !cancelar.habilitada, run: () => void this.cancelarDesinstalacion(d) },
    ];
  });

  protected pestanas(d: DesinstalacionDetalle): readonly AppTabItem[] {
    return [
      { id: 'trabajo', label: 'Trabajo', icon: 'lucideWrench' },
      { id: 'tecnicos', label: 'Técnicos', icon: 'lucideUsers', badge: d.tecnicos.length || undefined },
      { id: 'costos', label: 'Costos', icon: 'lucideWallet' },
      { id: 'evidencias', label: 'Evidencias', icon: 'lucideImage', badge: d.evidencias.length || undefined },
      { id: 'autorizacion', label: 'Autorización', icon: 'lucideShieldCheck' },
      { id: 'historial', label: 'Historial PPPoE', icon: 'lucideHistory' },
    ];
  }

  private async cancelarDesinstalacion(d: DesinstalacionDetalle): Promise<void> {
    const motivo = await this.confirm.askReason({
      title: `¿Cancelar la desinstalación de ${nombreCliente(d.cliente)}?`,
      description: 'Quedará cerrada y no se podrá reabrir.',
      confirmLabel: 'Cancelar desinstalación',
      cancelLabel: 'Volver',
      tone: 'danger',
      minLength: 5,
      maxLength: 500,
      // El servidor reemplaza `observaciones`: se conservan las que había.
      action: (motivo) => this.cancelar.mutateAsync({ id: d.id, observaciones: [d.observaciones, `Cancelada: ${motivo}`].filter(Boolean).join('\n') }),
    });
    if (motivo !== null) this.toast.success('Desinstalación cancelada');
  }

  private async marcarFallida(d: DesinstalacionDetalle): Promise<void> {
    const motivo = await this.confirm.askReason({
      title: `¿Marcar como fallida la desinstalación de ${nombreCliente(d.cliente)}?`,
      description: 'Quedará cerrada y no se podrá reabrir.',
      confirmLabel: 'Marcar fallida',
      cancelLabel: 'Volver',
      tone: 'danger',
      minLength: 5,
      maxLength: 500,
      action: (resultado) => this.fallar.mutateAsync({ id: d.id, resultado }),
    });
    if (motivo !== null) this.toast.success('Marcada como fallida');
  }
}
