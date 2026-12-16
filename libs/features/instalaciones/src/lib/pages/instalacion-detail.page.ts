import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideCheck, lucideCircleX, lucideFileText, lucideHistory, lucideImage, lucidePencil, lucideTrash2, lucideUndo2, lucideUsers, lucideWallet, lucideWrench } from '@ng-icons/lucide';
import { AppAlert, AppButton, AppConfirm, AppDataReady, AppDataState, AppDetailLayout, AppKeyValue, AppPage, type AppPageAction, AppSection, AppStack, AppTab, type AppTabItem, AppToast, injectUrlTab } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import type { Descarte, InstalacionDetalle } from '../data-access/instalaciones.models';
import { injectCancelar, injectEliminar, injectInstalacion, injectSubirEvidencia } from '../data-access/instalaciones.queries';
import { avisarDescarte } from '../ui/aviso-descarte';
import { InstalacionAnular } from '../ui/instalacion-anular';
import { InstalacionCompletar } from '../ui/instalacion-completar';
import { nombreCliente, type NuevaEvidencia, OperacionEquipo, OperacionEvidencias } from '@nova/core/operaciones';
import { datosCostos } from '../ui/instalacion-datos';
import { InstalacionHistorial } from '../ui/instalacion-historial';
import { InstalacionPrealta } from '../ui/instalacion-prealta';
import { InstalacionReprogramar } from '../ui/instalacion-reprogramar';
import { InstalacionResumen } from '../ui/instalacion-resumen';
import { InstalacionTrabajo } from '../ui/instalacion-trabajo';

const PESTANAS = ['trabajo', 'tecnicos', 'costos', 'evidencias', 'historial'] as const;

/** Una instalación: su estado siempre a la vista y, en pestañas, el trabajo. */
@Component({
  selector: 'nv-instalacion-detail-page',
  imports: [AppPage, AppStack, AppAlert, AppDataState, AppDataReady, AppDetailLayout, AppTab, AppSection, AppKeyValue, InstalacionResumen, InstalacionTrabajo, OperacionEquipo, OperacionEvidencias, InstalacionHistorial, InstalacionReprogramar, InstalacionCompletar, InstalacionPrealta, InstalacionAnular, AppButton],
  providers: [provideIcons({ lucideCalendarClock, lucideCheck, lucideCircleX, lucideFileText, lucideHistory, lucideImage, lucidePencil, lucideUsers, lucideWallet, lucideWrench })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/instalaciones" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-data-state [query]="instalacion" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-i>
          <app-stack gap="md">
            @if (i.acciones.reintentarPrealta.habilitada) {
              <app-alert tone="warning">
                El acceso PPPoE todavía no tiene una cuenta preparada.
                @if (puedePrealta) {
                  <app-button appAlertActions size="sm" variant="outline" (click)="preparando.set(true)">Preparar cuenta</app-button>
                }
              </app-alert>
            }
            <app-detail-layout [tabs]="pestanas(i)" [tab]="tab.value()" (tabChange)="tab.set($event)" ariaLabel="Secciones de la instalación">
              <nv-instalacion-resumen appDetailSummary [instalacion]="i" />
              <ng-template appTab="trabajo"><nv-instalacion-trabajo [instalacion]="i" /></ng-template>
              <ng-template appTab="tecnicos"><app-operacion-equipo [tecnicos]="i.tecnicos" /></ng-template>
              <ng-template appTab="costos">
                <app-section title="Costos y cobro"><app-key-value [items]="costos(i)" /></app-section>
              </ng-template>
              <ng-template appTab="evidencias">
                <app-operacion-evidencias [subir]="subirEvidencia" [evidencias]="i.evidencias" [puedeSubir]="puedeEditar && i.acciones.subirEvidencia.habilitada" />
              </ng-template>
              <ng-template appTab="historial"><nv-instalacion-historial [instalacionId]="i.id" /></ng-template>
            </app-detail-layout>
          </app-stack>
          <nv-instalacion-reprogramar [instalacionId]="i.id" [(open)]="reprogramando" />
          @if (puedePrealta) {
            <nv-instalacion-prealta [instalacionId]="i.id" [planId]="i.servicioInternet?.id" [accesoId]="i.acceso?.accesoInternetId" [(open)]="preparando" />
          }
          @if (puedeDescartar) {
            <nv-instalacion-anular [instalacionId]="i.id" [cliente]="nombre(i.cliente)" [(open)]="anulando" />
          }
          <nv-instalacion-completar [instalacionId]="i.id" [sinActivar]="!!i.acceso && !i.fechaActivacionServicio" [(open)]="completando" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class InstalacionDetailPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly cancelar = injectCancelar();
  private readonly evidencia = injectSubirEvidencia();
  private readonly eliminar = injectEliminar();
  private readonly router = inject(Router);
  private readonly authz = inject(Authorization);
  protected readonly puedeEditar = this.authz.can(CRM_PERMISSION.INSTALACIONES_EDITAR);
  protected readonly puedeDescartar = this.authz.can(CRM_PERMISSION.INSTALACIONES_DESCARTAR);
  private readonly puedeImprimirContrato = this.authz.can(CRM_PERMISSION.PLANTILLAS_CONTRATO_VER);
  protected readonly puedePrealta = this.authz.can(CRM_PERMISSION.PPPOE_PREALTA_REINTENTAR);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly instalacion = injectInstalacion(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly reprogramando = signal(false);
  protected readonly completando = signal(false);
  protected readonly preparando = signal(false);
  protected readonly anulando = signal(false);
  protected readonly nombre = nombreCliente;
  protected readonly costos = datosCostos;
  protected readonly subirEvidencia = (evidencia: NuevaEvidencia) => this.evidencia.mutateAsync({ id: this.id(), evidencia });
  protected readonly titulo = computed(() => `Instalación #${this.id()}`);
  protected readonly migas = computed(() => {
    const i = this.instalacion.data();
    return [{ label: 'Instalaciones', link: '/instalaciones' }, { label: i ? nombreCliente(i.cliente) : `#${this.id()}` }];
  });

  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const i = this.instalacion.data();
    if (!i) return [];
    const contrato: readonly AppPageAction[] = this.puedeImprimirContrato
      ? [{ label: 'Contrato', icon: 'lucideFileText', variant: 'outline', run: () => void this.router.navigate(['/contratos/instalacion', i.id]) }]
      : [];
    if (!this.puedeEditar) return contrato;
    const { editar, reprogramar, completar, cancelar, anular, eliminar } = i.acciones;
    return [
      ...contrato,
      { label: 'Editar', icon: 'lucidePencil', variant: 'outline', hidden: !editar.habilitada, run: () => void this.router.navigate(['/instalaciones', i.id, 'editar']) },
      { label: 'Completar', icon: 'lucideCheck', primary: true, hidden: !completar.habilitada, run: () => this.completando.set(true) },
      { label: 'Reprogramar', icon: 'lucideCalendarClock', variant: 'outline', hidden: !reprogramar.habilitada, run: () => this.reprogramando.set(true) },
      { label: 'Cancelar instalación', icon: 'lucideCircleX', variant: 'danger', tone: 'danger', hidden: !cancelar.habilitada, run: () => void this.cancelarInstalacion(i) },
      { label: 'Anular instalación', icon: 'lucideUndo2', variant: 'danger', tone: 'danger', hidden: !this.puedeDescartar || !anular.habilitada, run: () => this.anulando.set(true) },
      { label: 'Eliminar', icon: 'lucideTrash2', variant: 'danger', tone: 'danger', hidden: !this.puedeDescartar || !eliminar.habilitada, run: () => void this.eliminarInstalacion(i) },
    ];
  });

  protected pestanas(i: InstalacionDetalle): readonly AppTabItem[] {
    return [
      { id: 'trabajo', label: 'Trabajo', icon: 'lucideWrench' },
      { id: 'tecnicos', label: 'Técnicos', icon: 'lucideUsers', badge: i.tecnicos.length || undefined },
      { id: 'costos', label: 'Costos', icon: 'lucideWallet' },
      { id: 'evidencias', label: 'Evidencias', icon: 'lucideImage', badge: i.evidencias.length || undefined },
      { id: 'historial', label: 'Historial PPPoE', icon: 'lucideHistory' },
    ];
  }

  private async cancelarInstalacion(i: InstalacionDetalle): Promise<void> {
    let resultado: Descarte | undefined;
    const motivo = await this.confirm.askReason({
      title: `¿Cancelar la instalación de ${nombreCliente(i.cliente)}?`,
      description: 'Quedará cerrada y no se podrá reabrir.',
      confirmLabel: 'Cancelar instalación',
      cancelLabel: 'Volver',
      tone: 'danger',
      minLength: 5,
      maxLength: 500,
      action: async (motivo) => (resultado = await this.cancelar.mutateAsync({ id: i.id, motivo })),
    });
    if (motivo !== null && resultado) avisarDescarte(this.toast, 'Instalación cancelada', resultado);
  }

  private async eliminarInstalacion(i: InstalacionDetalle): Promise<void> {
    let resultado: Descarte | undefined;
    const clave = await this.confirm.askPassword({
      title: `¿Eliminar la instalación de ${nombreCliente(i.cliente)}?`,
      description: 'Se borra por completo. Úsalo solo si se creó por error.',
      confirmLabel: 'Eliminar instalación',
      tone: 'danger',
      action: async (contrasenaActual) => (resultado = await this.eliminar.mutateAsync({ id: i.id, contrasenaActual })),
    });
    if (clave === null || !resultado) return;
    avisarDescarte(this.toast, 'Instalación eliminada', resultado);
    await this.router.navigate(['/instalaciones'], { replaceUrl: true });
  }
}
