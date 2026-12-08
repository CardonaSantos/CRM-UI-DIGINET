import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
} from '@angular/core';
import {
  AppBadge,
  AppDataReady,
  AppDataState,
  AppDetailLayout,
  AppKeyValue,
  AppPage,
  AppSection,
  AppTab,
  type AppTabItem,
  formatDate,
  injectUrlTab,
} from '@nova/app';
import { injectJornada } from '../data-access/tracking.queries';
import { diaDe, nombreRol } from '../ui/jornada-datos';
import { JornadaPuntos } from '../ui/jornada-puntos';
import { JornadaResumen } from '../ui/jornada-resumen';

const PESTANAS = ['resumen', 'puntos'] as const;

/** Una jornada: su resumen y, en otra pestaña, los puntos que reportó la app. */
@Component({
  selector: 'nv-jornada-detail-page',
  imports: [
    AppPage,
    AppDataState,
    AppDataReady,
    AppDetailLayout,
    AppTab,
    AppSection,
    AppKeyValue,
    AppBadge,
    JornadaResumen,
    JornadaPuntos,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/tracking" [breadcrumbs]="migas()">
      <app-data-state [query]="jornada" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-j>
          <app-detail-layout
            [tabs]="pestanas"
            [tab]="tab.value()"
            (tabChange)="tab.set($event)"
            ariaLabel="Secciones de la jornada"
          >
            <app-section appDetailSummary>
              <div class="flex flex-col gap-3">
                @if (j.resumen.haySesionActiva) {
                  <div>
                    <app-badge tone="info" [dot]="true"
                      >Sesión activa</app-badge
                    >
                  </div>
                }
                <app-key-value [items]="tecnico()" [columns]="3" />
              </div>
            </app-section>
            <ng-template appTab="resumen">
              <nv-jornada-resumen [jornada]="j" />
            </ng-template>
            <ng-template appTab="puntos">
              <nv-jornada-puntos
                [asistenciaId]="j.asistencia.id"
                [sesiones]="j.sesiones"
              />
            </ng-template>
          </app-detail-layout>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class JornadaDetailPage {
  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly jornada = injectJornada(() => this.id());
  protected readonly tab = injectUrlTab(PESTANAS);
  protected readonly pestanas: readonly AppTabItem[] = [
    { id: 'resumen', label: 'Resumen' },
    { id: 'puntos', label: 'Puntos' },
  ];

  protected readonly titulo = computed(() => `Jornada #${this.id()}`);
  protected readonly migas = computed(() => {
    const j = this.jornada.data();
    return [
      { label: 'Jornadas y ubicación', link: '/tracking' },
      {
        label: j
          ? `${j.tecnico.nombre} · ${formatDate(diaDe(j.asistencia.fecha))}`
          : `#${this.id()}`,
      },
    ];
  });
  protected readonly tecnico = computed(() => {
    const j = this.jornada.data();
    if (!j) return [];
    return [
      { label: 'Técnico', value: j.tecnico.nombre },
      { label: 'Rol', value: nombreRol(j.tecnico.rol) },
      { label: 'Teléfono', value: j.tecnico.telefono },
      { label: 'Día', value: formatDate(diaDe(j.asistencia.fecha)) },
    ];
  });
}
