import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePlay } from '@ng-icons/lucide';
import {
  AppAlert,
  AppBadge,
  AppCard,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppKeyValue,
  AppPage,
  type AppPageAction,
  AppSection,
  AppStack,
  AppStatGroup,
  AppToast,
  formatDateTime,
  formatNumber,
} from '@nova/app';
import { type Campania, ESTADO_CAMPANIA } from '../data-access/campanas.models';
import {
  injectCampania,
  injectReanudarCampania,
} from '../data-access/campanas.queries';
import { idiomaPlantilla } from '../data-access/whatsapp.models';
import { CampanaEnvios } from '../ui/campana-envios';
import {
  avisoCampania,
  cifrasCampania,
  tituloAvance,
} from '../ui/campana-estado';

/** Cómo va una campaña y qué pasó con cada destino. */
@Component({
  selector: 'nv-campana-detail-page',
  imports: [
    AppPage,
    AppStack,
    AppDataState,
    AppDataReady,
    AppAlert,
    AppCard,
    AppStatGroup,
    AppSection,
    AppBadge,
    AppKeyValue,
    CampanaEnvios,
  ],
  providers: [provideIcons({ lucidePlay })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page
      [title]="titulo()"
      backLink="/whatsapp/campanas"
      [breadcrumbs]="migas()"
      [actions]="acciones()"
    >
      <app-data-state
        [query]="campania"
        loadingShape="block"
        [loadingLines]="8"
      >
        <ng-template appDataReady>
          @if (campania.data(); as c) {
            <app-stack gap="md">
              @if (aviso(); as texto) {
                <app-alert
                  [tone]="c.estado === 'EN_CURSO' ? 'info' : 'warning'"
                  >{{ texto }}</app-alert
                >
              }
              <app-card [title]="total()">
                <app-stat-group [items]="cifras()" [bar]="true" />
              </app-card>
              <app-section>
                <div class="flex flex-col gap-3">
                  <div>
                    <app-badge [tone]="estados[c.estado].tone" [dot]="true">{{
                      estados[c.estado].label
                    }}</app-badge>
                  </div>
                  <app-key-value [items]="datos()" [columns]="3" />
                </div>
              </app-section>
              <nv-campana-envios [campania]="c" />
            </app-stack>
          }
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class CampanaDetailPage {
  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly reanudar = injectReanudarCampania();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly campania = injectCampania(() => this.id());
  protected readonly estados = ESTADO_CAMPANIA;

  protected readonly titulo = computed(() => `Campaña #${this.id()}`);
  protected readonly migas = computed(() => [
    { label: 'Campañas', link: '/whatsapp/campanas' },
    { label: this.campania.data()?.plantilla ?? `#${this.id()}` },
  ]);
  protected readonly aviso = computed(() => {
    const c = this.campania.data();
    return c ? avisoCampania(c) : null;
  });
  protected readonly total = computed(() => {
    const c = this.campania.data();
    return c ? tituloAvance(c) : '';
  });
  protected readonly cifras = computed(() => {
    const c = this.campania.data();
    return c ? cifrasCampania(c) : [];
  });
  protected readonly datos = computed(() => {
    const c = this.campania.data();
    if (!c) return [];
    return [
      { label: 'Plantilla', value: c.plantilla },
      { label: 'Idioma', value: idiomaPlantilla(c.idioma) },
      { label: 'Enviada por', value: c.creadaPor?.nombre ?? '—' },
      { label: 'Inicio', value: formatDateTime(c.creadaEn) },
      {
        label: 'Fin',
        value: c.finalizadaEn ? formatDateTime(c.finalizadaEn) : '—',
      },
    ];
  });
  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const c = this.campania.data();
    return [
      {
        label: 'Reanudar envío',
        icon: 'lucidePlay',
        primary: true,
        hidden: c?.estado !== 'INTERRUMPIDA',
        disabled: this.reanudar.isPending(),
        run: () => void (c && this.confirmarReanudar(c)),
      },
    ];
  });

  private async confirmarReanudar(c: Campania): Promise<void> {
    const faltan = c.totales.pendientes;
    const ok = await this.confirm.ask({
      title: `¿Reanudar la campaña «${c.plantilla}»?`,
      description: `Saldrán mensajes reales de WhatsApp a ${formatNumber(faltan)} ${faltan === 1 ? 'destino pendiente' : 'destinos pendientes'}. Los demás no se repiten.`,
      confirmLabel: 'Reanudar envío',
    });
    if (!ok) return;
    try {
      await this.reanudar.mutateAsync(c.id);
    } catch {
      return; // El interceptor ya mostró el motivo.
    }
    this.toast.success('Campaña reanudada');
  }
}
