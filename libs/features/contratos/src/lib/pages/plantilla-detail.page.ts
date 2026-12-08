import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideCopy, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import {
  AppAlert,
  AppDataReady,
  AppDataState,
  AppPage,
  type AppPageAction,
  AppPrintSheet,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectPlantilla } from '../data-access/contratos.queries';
import { ContratoTexto } from '../ui/contrato-texto';
import { avisoSinRellenar } from '../ui/plantilla-datos';
import { injectEliminacion } from '../ui/plantilla-eliminar';

const LISTA = '/contratos/plantillas';

/** El texto tal como está guardado, con sus variables a la vista. */
@Component({
  selector: 'nv-plantilla-detail-page',
  imports: [
    AppPage,
    AppDataState,
    AppDataReady,
    AppAlert,
    AppPrintSheet,
    ContratoTexto,
  ],
  providers: [provideIcons({ lucideCopy, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      [title]="titulo()"
      backLink="/contratos/plantillas"
      [breadcrumbs]="migas()"
      [actions]="acciones()"
    >
      <app-data-state
        [query]="plantilla"
        loadingShape="block"
        [loadingLines]="6"
      >
        <ng-template appDataReady let-detalle>
          <div class="mx-auto flex w-full max-w-3xl flex-col gap-4">
            @if (aviso(); as mensaje) {
              <app-alert tone="warning" title="Hay variables sin rellenar">{{
                mensaje
              }}</app-alert>
            }
            <app-print-sheet>
              <h2 class="text-center text-base font-bold">
                {{ detalle.nombre }}
              </h2>
              <nv-contrato-texto [texto]="detalle.body" />
            </app-print-sheet>
          </div>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class PlantillaDetailPage {
  private readonly router = inject(Router);
  private readonly eliminacion = injectEliminacion();
  private readonly administra = inject(Authorization).can(
    CRM_PERMISSION.PLANTILLAS_CONTRATO_ADMINISTRAR,
  );

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly plantilla = injectPlantilla(() => this.id());
  protected readonly titulo = computed(
    () => this.plantilla.data()?.nombre ?? 'Plantilla',
  );
  protected readonly migas = computed(() => [
    { label: 'Plantillas de contrato', link: LISTA },
    { label: this.titulo() },
  ]);
  protected readonly aviso = computed(() =>
    avisoSinRellenar(this.plantilla.data()?.body ?? ''),
  );

  protected readonly acciones = computed((): AppPageAction[] => {
    const p = this.plantilla.data();
    if (!p || !this.administra) return [];
    return [
      {
        label: 'Editar',
        icon: 'lucidePencil',
        primary: true,
        run: () => void this.router.navigate([LISTA, p.id, 'editar']),
      },
      {
        label: 'Duplicar',
        icon: 'lucideCopy',
        run: () =>
          void this.router.navigate([LISTA, 'nueva'], {
            queryParams: { copiar: p.id },
          }),
      },
      {
        label: 'Eliminar',
        icon: 'lucideTrash2',
        run: async () => {
          if (await this.eliminacion.eliminar(p))
            await this.router.navigate([LISTA], { replaceUrl: true });
        },
      },
    ];
  });
}
