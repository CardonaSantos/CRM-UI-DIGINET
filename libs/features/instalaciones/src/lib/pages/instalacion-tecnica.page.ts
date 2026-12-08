import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideCalendarClock, lucideCheck, lucideCircleX, lucideNavigation, lucidePhone, lucidePlay } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppConfirm, AppDataReady, AppDataState, AppKeyValue, AppPage, AppSection, AppStack, AppToast, formatDateTime } from '@nova/app';
import { type NuevaEvidencia, OperacionEvidencias, ROL_TECNICO } from '@nova/core/operaciones';
import { ESTADO_INSTALACION, TIPO_INSTALACION } from '../data-access/instalaciones.models';
import { injectCancelar, injectIniciar, injectInstalacionTecnica, injectSubirEvidencia } from '../data-access/instalaciones.queries';
import type { InstalacionTecnica, Participante } from '../data-access/tecnico.models';
import { InstalacionCompletar } from '../ui/instalacion-completar';
import { InstalacionReprogramar } from '../ui/instalacion-reprogramar';
import { TecnicoConexion } from '../ui/tecnico-conexion';
import { datosClienteTecnico, datosCobro, datosTrabajoTecnico, enlaceLlamada, evidenciasDe } from '../ui/tecnico-datos';

/** Una visita vista por el técnico: a quién ir, qué hacer y el siguiente paso, en una columna. */
@Component({
  selector: 'nv-instalacion-tecnica-page',
  imports: [AppPage, AppStack, AppSection, AppDataState, AppDataReady, AppBadge, AppButton, AppKeyValue, OperacionEvidencias, InstalacionReprogramar, InstalacionCompletar, TecnicoConexion],
  providers: [provideIcons({ lucidePhone, lucideNavigation, lucidePlay, lucideCheck, lucideCalendarClock, lucideCircleX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="'Instalación #' + id()" backLink="/instalaciones/tecnico" [breadcrumbs]="migas()">
      <app-data-state [query]="instalacion" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-i>
          <div class="mx-auto w-full max-w-2xl">
            <app-stack gap="md">
              <app-section>
                <app-stack gap="md">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <app-badge [tone]="estado(i).tone" [dot]="true">{{ estado(i).label }}</app-badge>
                    <span class="text-muted-foreground text-sm">{{ tipo(i) }}</span>
                  </div>
                  <div class="min-w-0">
                    <h2 class="font-heading text-lg font-semibold wrap-break-word">{{ i.cliente.nombreCompleto }}</h2>
                    <p class="text-sm tabular-nums">{{ cuando(i) }}</p>
                  </div>
                  <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    @if (i.cliente.telefono) {
                      <app-button variant="outline" size="lg" [block]="true" leftIcon="lucidePhone" (click)="llamar(i.cliente.telefono)">Llamar {{ i.cliente.telefono }}</app-button>
                    }
                    @if (i.cliente.telefonoReferencia) {
                      <app-button variant="outline" size="lg" [block]="true" leftIcon="lucidePhone" (click)="llamar(i.cliente.telefonoReferencia)">Referencia {{ i.cliente.telefonoReferencia }}</app-button>
                    }
                    @if (punto(i); as p) {
                      <app-button variant="outline" size="lg" [block]="true" leftIcon="lucideNavigation" (click)="ruta(p)">Cómo llegar</app-button>
                    }
                  </div>
                  <app-key-value [items]="cliente(i)" />
                </app-stack>
              </app-section>

              @if (i.acciones.iniciar.habilitada) {
                <app-button size="lg" [block]="true" leftIcon="lucidePlay" [loading]="iniciar.isPending()" (click)="iniciarTrabajo(i)">Iniciar trabajo</app-button>
              }
              @if (i.acciones.completar.habilitada) {
                <app-button size="lg" [block]="true" leftIcon="lucideCheck" (click)="completando.set(true)">Completar instalación</app-button>
              }

              @if (trabajo(i).length) {
                <app-section title="Qué hay que hacer"><app-key-value [items]="trabajo(i)" /></app-section>
              }
              <nv-tecnico-conexion [instalacion]="i" />
              <app-section title="Cobro"><app-key-value [items]="cobro(i)" /></app-section>
              <app-section title="Evidencias">
                <app-operacion-evidencias [subir]="subirEvidencia" [evidencias]="evidencias()" [puedeSubir]="i.acciones.subirEvidencia.habilitada" />
              </app-section>
              <app-section title="Equipo asignado">
                @for (p of i.participantes; track p.asignacionId) {
                  <p class="text-sm">{{ p.nombre }} · {{ rol(p) }}</p>
                }
              </app-section>

              @if (i.acciones.reprogramar.habilitada || i.acciones.cancelar.habilitada) {
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  @if (i.acciones.reprogramar.habilitada) {
                    <app-button variant="outline" [block]="true" leftIcon="lucideCalendarClock" (click)="reprogramando.set(true)">Reprogramar</app-button>
                  }
                  @if (i.acciones.cancelar.habilitada) {
                    <app-button variant="danger" [block]="true" leftIcon="lucideCircleX" (click)="cancelarInstalacion(i)">Cancelar instalación</app-button>
                  }
                </div>
              }
            </app-stack>
          </div>
          <nv-instalacion-reprogramar [instalacionId]="i.id" [(open)]="reprogramando" />
          <nv-instalacion-completar [instalacionId]="i.id" [sinActivar]="i.accesos.length > 0 && !i.agenda.servicioActivadoEn" [(open)]="completando" />
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class InstalacionTecnicaPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly cancelar = injectCancelar();
  private readonly evidencia = injectSubirEvidencia();
  protected readonly iniciar = injectIniciar();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly instalacion = injectInstalacionTecnica(() => this.id());
  protected readonly reprogramando = signal(false);
  protected readonly completando = signal(false);

  protected readonly subirEvidencia = (evidencia: NuevaEvidencia) => this.evidencia.mutateAsync({ id: this.id(), evidencia });
  protected readonly rol = (p: Participante) => ROL_TECNICO[p.rol];
  protected readonly cliente = datosClienteTecnico;
  protected readonly trabajo = datosTrabajoTecnico;
  protected readonly cobro = datosCobro;
  protected readonly evidencias = computed(() => evidenciasDe(this.instalacion.data()?.evidencias ?? []));
  protected readonly migas = computed(() => [{ label: 'Mis instalaciones', link: '/instalaciones/tecnico' }, { label: this.instalacion.data()?.cliente.nombreCompleto ?? `#${this.id()}` }]);

  protected estado(i: InstalacionTecnica) {
    return ESTADO_INSTALACION[i.estado];
  }

  protected tipo(i: InstalacionTecnica): string {
    return TIPO_INSTALACION[i.tipo];
  }

  protected cuando({ agenda }: InstalacionTecnica): string {
    if (agenda.finalizacionReal) return `Terminada el ${formatDateTime(agenda.finalizacionReal)}`;
    if (agenda.canceladaEn) return `Cancelada el ${formatDateTime(agenda.canceladaEn)}`;
    if (agenda.inicioReal) return `Iniciada el ${formatDateTime(agenda.inicioReal)}`;
    return agenda.programadaPara ? `Programada para el ${formatDateTime(agenda.programadaPara)}` : 'Sin fecha programada';
  }

  protected punto({ ubicacion }: InstalacionTecnica): string | null {
    return ubicacion.latitud === null || ubicacion.longitud === null ? null : `${ubicacion.latitud},${ubicacion.longitud}`;
  }

  protected llamar(telefono: string): void {
    window.location.href = enlaceLlamada(telefono);
  }

  protected ruta(punto: string): void {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${punto}`, '_blank', 'noopener');
  }

  protected async iniciarTrabajo(i: InstalacionTecnica): Promise<void> {
    const ok = await this.confirm.ask({ title: `¿Iniciar la instalación de ${i.cliente.nombreCompleto}?`, description: 'Queda en proceso desde ahora.', confirmLabel: 'Iniciar trabajo' });
    if (!ok) return;
    try {
      await this.iniciar.mutateAsync(i.id);
    } catch {
      return; // El toast con el motivo ya salió.
    }
    this.toast.success('Trabajo iniciado');
  }

  protected async cancelarInstalacion(i: InstalacionTecnica): Promise<void> {
    const motivo = await this.confirm.askReason({
      title: `¿Cancelar la instalación de ${i.cliente.nombreCompleto}?`,
      description: 'Quedará cerrada y no se podrá reabrir.',
      confirmLabel: 'Cancelar instalación',
      cancelLabel: 'Volver',
      tone: 'danger',
      minLength: 5,
      maxLength: 500,
      action: (motivo) => this.cancelar.mutateAsync({ id: i.id, motivo }),
    });
    if (motivo !== null) this.toast.success('Instalación cancelada');
  }
}
