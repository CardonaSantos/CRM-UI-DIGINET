import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  AppBadge,
  AppButton,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppSection,
  AppToast,
  formatDateTime,
} from '@nova/app';
import type { SesionAbierta } from '../data-access/usuarios.models';
import { injectCerrarOtrasSesiones, injectCerrarSesion, injectSesiones } from '../data-access/usuarios.queries';
import { nombreDispositivo } from './sesion-dispositivo';

/** Dónde está abierta la cuenta, y cerrar una o todas las demás. */
@Component({
  selector: 'nv-sesiones-panel',
  imports: [AppSection, AppDataState, AppDataReady, AppBadge, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section
      title="Sesiones abiertas"
      description="Cerrar una sesión saca a ese equipo de la cuenta. Si ves una que no reconoces, ciérrala y cambia tu contraseña."
    >
      <app-data-state [query]="sesiones" loadingShape="block" [loadingLines]="3" [empty]="sesiones.data()?.length === 0" emptyTitle="No hay sesiones abiertas">
        <ng-template appDataReady>
          <ul class="flex flex-col gap-3" aria-label="Sesiones abiertas">
            @for (sesion of ordenadas(); track sesion.id) {
              <li class="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span class="flex flex-wrap items-center gap-2 font-medium">
                    {{ dispositivo(sesion) }}
                    @if (sesion.actual) {
                      <app-badge tone="success">Esta sesión</app-badge>
                    }
                  </span>
                  <span class="text-muted-foreground text-xs">
                    IP {{ sesion.ip || '—' }} · Iniciada {{ fecha(sesion.creadaEn) }}
                  </span>
                  <span class="text-muted-foreground text-xs">
                    Última actividad {{ fecha(sesion.ultimaActividadEn) }} · Se cierra sola sin uso el {{ fecha(sesion.expiraInactividadEn) }}
                  </span>
                </div>
                @if (!sesion.actual) {
                  <app-button variant="outline" [loading]="cerrandoId() === sesion.id" (click)="cerrar(sesion)">Cerrar sesión</app-button>
                }
              </li>
            }
          </ul>
          @if (otras() > 0) {
            <app-button variant="danger" [loading]="cerrarOtras.isPending()" (click)="cerrarTodas()">
              Cerrar las demás sesiones ({{ otras() }})
            </app-button>
          }
        </ng-template>
      </app-data-state>
    </app-section>
  `,
})
export class SesionesPanel {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  protected readonly sesiones = injectSesiones();
  private readonly cerrarUna = injectCerrarSesion();
  protected readonly cerrarOtras = injectCerrarOtrasSesiones();

  protected readonly dispositivo = nombreDispositivo;
  protected readonly fecha = formatDateTime;
  protected readonly cerrandoId = signal<string | null>(null);

  /** Esta primero. */
  protected readonly ordenadas = computed<SesionAbierta[]>(() =>
    [...(this.sesiones.data() ?? [])].sort((a, b) => Number(b.actual) - Number(a.actual)),
  );
  protected readonly otras = computed(() => (this.sesiones.data() ?? []).filter((s) => !s.actual).length);

  protected async cerrar(sesion: SesionAbierta): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Cerrar la sesión de ${nombreDispositivo(sesion)}?`,
      description: 'Ese equipo tendrá que iniciar sesión de nuevo.',
      confirmLabel: 'Cerrar sesión',
      tone: 'danger',
    });
    if (!ok) return;
    this.cerrandoId.set(sesion.id);
    try {
      await this.cerrarUna.mutateAsync(sesion.id);
    } catch {
      return; // El toast del servidor ya salió.
    } finally {
      this.cerrandoId.set(null);
    }
    this.toast.success('Sesión cerrada');
  }

  protected async cerrarTodas(): Promise<void> {
    const ok = await this.confirm.ask({
      title: '¿Cerrar las demás sesiones?',
      description: 'Se cierran todas menos esta. Cada equipo tendrá que iniciar sesión de nuevo.',
      confirmLabel: 'Cerrar las demás',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      const { revocadas } = await this.cerrarOtras.mutateAsync();
      this.toast.success(revocadas === 1 ? 'Se cerró 1 sesión' : `Se cerraron ${revocadas} sesiones`);
    } catch {
      // El toast del servidor ya salió.
    }
  }
}
