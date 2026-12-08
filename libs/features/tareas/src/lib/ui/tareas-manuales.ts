import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePlay } from '@ng-icons/lucide';
import { AppAlert, AppButton, AppCard, AppConfirm, AppDataState, AppDataReady, AppStack, AppToast } from '@nova/app';
import { injectEjecutarTarea, injectTareasManuales } from '../data-access/tareas.queries';
import type { TareaManual } from '../data-access/tareas.models';
import { avisoDeResultado, nombreTarea } from './tarea-datos';

/** Las tareas que el servidor deja lanzar a mano. Ejecutarlas es real: pide la contraseña. */
@Component({
  selector: 'nv-tareas-manuales',
  imports: [AppStack, AppCard, AppButton, AppAlert, AppDataState, AppDataReady],
  providers: [provideIcons({ lucidePlay })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-stack gap="md">
      <app-alert tone="warning">
        Ejecutar una tarea aquí la corre de verdad, igual que a su hora: no se puede deshacer. Se pide tu contraseña.
      </app-alert>
      <app-data-state [query]="manuales" loadingShape="block" [empty]="manuales.data()?.length === 0" emptyTitle="No hay tareas que se puedan lanzar a mano">
        <ng-template appDataReady>
          <div class="grid grid-cols-1 gap-3 md:grid-cols-2">
            @for (t of manuales.data(); track t.tarea) {
              <app-card [title]="nombre(t.tarea)" [description]="t.descripcion">
                <app-button variant="outline" leftIcon="lucidePlay" [loading]="enCurso() === t.tarea" (click)="ejecutar(t)">Ejecutar ahora</app-button>
              </app-card>
            }
          </div>
        </ng-template>
      </app-data-state>
    </app-stack>
  `,
})
export class TareasManuales {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly lanzar = injectEjecutarTarea();

  protected readonly manuales = injectTareasManuales(() => true);
  protected readonly nombre = nombreTarea;
  protected enCurso(): string | null {
    return this.lanzar.isPending() ? (this.lanzar.variables()?.tarea ?? null) : null;
  }

  protected async ejecutar(t: TareaManual): Promise<void> {
    const resultado = await this.confirm.askPassword({
      title: `¿Ejecutar «${nombreTarea(t.tarea)}» ahora?`,
      description: t.descripcion,
      confirmLabel: 'Ejecutar tarea',
      tone: 'danger',
      action: (contrasenaActual) => this.lanzar.mutateAsync({ tarea: t.tarea, contrasenaActual }),
    });
    if (resultado === null) return;
    const r = this.lanzar.data();
    if (!r) return;
    const aviso = avisoDeResultado(r);
    this.toast[aviso.tono](aviso.texto);
  }
}
