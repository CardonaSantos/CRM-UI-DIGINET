import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  AppAccordion,
  AppAccordionItem,
  AppActivityFeed,
  type AppActivityItem,
  AppAvatar,
  AppChart,
  type AppChartOptions,
  AppGallery,
  AppGrid,
  AppIconBadge,
  AppInline,
  AppKeyValue,
  AppMap,
  AppRouteMap,
  AppListButton,
  AppLiveMap,
  AppSecretValue,
  AppSection,
  AppSkeleton,
  AppStack,
  AppStatCard,
  AppTab,
  type AppTabItem,
  AppTabs,
  AppTimeline,
  type AppTimelineItem,
} from '@nova/app';

const FOTOS = [
  { id: 1, src: 'DIGINETLOGO.png', title: 'Fachada de la casa', badge: 'Instalación', caption: 'Portón negro' },
  { id: 2, src: 'DIGINETLOGO.png', title: 'Router instalado', badge: 'General' },
];

const ACTIVIDAD: AppActivityItem[] = [
  { kind: 'event', key: 'e1', author: 'Lucía', date: '2026-12-01T15:00:00Z', title: 'Creó el ticket', icon: 'lucidePlus', tone: 'info' },
  {
    kind: 'comment', key: 'c1', id: 1, author: 'Carlos Pérez', date: '2026-12-01T17:30:00Z', text: 'La antena estaba movida; quedó alineada.',
    edited: true, deleted: false, images: FOTOS, canEdit: true, canDelete: true,
  },
  { kind: 'comment', key: 'c2', id: 2, author: 'Ana López', date: '2026-12-02T09:10:00Z', text: '', edited: false, deleted: true, images: [], canEdit: false, canDelete: false },
];

const MESES = ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'];

/** Catálogo: KPIs, gráficas (ECharts), tabs, accordion, avatar, timeline y key-value. */
@Component({
  selector: 'nv-catalog-display',
  imports: [
    AppSection, AppStack, AppGrid, AppInline, AppStatCard, AppChart, AppTabs, AppTab, AppAccordion, AppAccordionItem,
    AppAvatar, AppTimeline, AppKeyValue, AppSkeleton, AppSecretValue, AppGallery, AppIconBadge, AppMap, AppRouteMap, AppLiveMap, AppListButton, AppActivityFeed,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-stack gap="lg">
      <app-section title="app-stat-card" description="KPIs con variación">
        <app-grid [cols]="{ base: 1, sm: 2, xl: 4 }">
          <app-stat-card title="Cobrado este mes" [value]="184250.5" format="money" icon="lucideBanknote" [delta]="8.4" hint="vs. octubre" />
          <app-stat-card title="Clientes activos" [value]="3412" icon="lucideUsers" tone="info" [delta]="1.2" />
          <app-stat-card title="Tickets abiertos" [value]="27" icon="lucideTicket" tone="warning" [delta]="-12" [invertDelta]="true" hint="bajar es bueno" />
          <app-stat-card title="Morosidad" [value]="6.3" format="percent" icon="lucideTriangleAlert" tone="danger" [loading]="true" />
        </app-grid>
        <p class="text-muted-foreground mt-4 mb-2 text-xs">Con compact: icono al lado, más baja. Para cifras sobre una lista.</p>
        <app-grid [cols]="{ base: 2, md: 4 }">
          <app-stat-card [compact]="true" title="Activos" [value]="412" icon="lucideUsers" tone="success" />
          <app-stat-card [compact]="true" title="Pago pendiente" [value]="38" icon="lucideTicket" tone="warning" />
          <app-stat-card [compact]="true" title="Atrasados" [value]="17" icon="lucideTriangleAlert" tone="warning" />
          <app-stat-card [compact]="true" title="Morosos" [value]="9" icon="lucideTriangleAlert" tone="danger" [loading]="true" />
        </app-grid>
      </app-section>

      <app-section title="app-chart (ECharts)" description="Colores y tipografía desde los tokens; cambia con el acento y el modo oscuro">
        <app-grid [cols]="{ base: 1, lg: 2 }">
          @defer (on viewport) {
            <app-chart ariaLabel="Cobros por mes, junio a noviembre 2026" [options]="barras" />
          } @placeholder {
            <app-skeleton shape="block" />
          }
          @defer (on viewport) {
            <app-chart ariaLabel="Clientes por estado" [options]="porEstado" />
          } @placeholder {
            <app-skeleton shape="block" />
          }
        </app-grid>
      </app-section>

      <app-section title="app-tabs">
        <app-tabs [tabs]="tabs" [(value)]="tab">
          <ng-template appTab="resumen"><app-key-value [items]="datos" /></ng-template>
          <ng-template appTab="historial"><app-timeline [items]="historial" /></ng-template>
          <ng-template appTab="facturas">Las pestañas se crean solo al activarse.</ng-template>
        </app-tabs>
      </app-section>

      <app-section title="app-secret-value" description="Dato oculto hasta pulsar el ojo, con botón para copiarlo">
        <app-stack gap="sm">
          <app-secret-value value="Wifi-Casa-2026" />
          <app-secret-value [value]="null" />
        </app-stack>
      </app-section>

      <app-section title="app-icon-badge" description="Icono en círculo con el tono del estado">
        <app-inline gap="sm">
          <app-icon-badge icon="lucideCheck" tone="success" label="Hecho" />
          <app-icon-badge icon="lucideCircleAlert" tone="warning" label="Atención" />
          <app-icon-badge icon="lucideCircleAlert" tone="danger" size="sm" label="Falló" />
        </app-inline>
      </app-section>

      <app-section title="app-gallery" description="Miniaturas con visor al pulsar">
        <app-gallery [items]="fotos" />
      </app-section>

      <app-section title="app-activity-feed" description="Cambios y comentarios; editar y eliminar según permisos">
        <app-activity-feed [items]="actividad" [(editing)]="editando" (saved)="editando.set(null)" />
      </app-section>

      <app-section title="app-map" description="Un punto en Google Maps, sin llave">
        <app-map [latitud]="15.683623" [longitud]="-91.735316" title="Ejemplo" />
      </app-section>

      <app-section title="app-route-map" description="Recorrido con línea, A y B y punto elegido; una sola instancia del mapa. Sin llave en environment muestra este aviso">
        <app-route-map [points]="recorrido" [selected]="recorrido[2]" />
      </app-section>

      <app-section title="app-live-map" description="Técnicos en campo: marca con iniciales y color por señal, una sola instancia del mapa que solo mueve las marcas. Sin llave muestra este aviso">
        <app-live-map [markers]="tecnicosMapa" [selectedId]="2" />
      </app-section>

      <app-section title="app-list-button" description="Fila pulsable de una lista corta (panel de notificaciones); la pendiente va resaltada">
        <div class="max-w-sm">
          <app-list-button [highlight]="true">
            <span class="flex min-w-0 flex-col"><span class="text-sm font-semibold">Corte por mora</span><span class="text-muted-foreground text-xs">Lote 12: 40 suspendidos</span></span>
          </app-list-button>
          <app-list-button>
            <span class="flex min-w-0 flex-col"><span class="text-sm">Facturas generadas</span><span class="text-muted-foreground text-xs">312 facturas de la zona Centro</span></span>
          </app-list-button>
        </div>
      </app-section>

      <app-section title="app-accordion">
        <app-accordion type="multiple">
          <app-accordion-item title="Datos de contacto" [opened]="true"><app-key-value [items]="datos" /></app-accordion-item>
          <app-accordion-item title="Equipo instalado">ONT Huawei HG8145V5 · Router TP-Link Archer C6</app-accordion-item>
          <app-accordion-item title="Observaciones">Casa esquinera, portón negro.</app-accordion-item>
        </app-accordion>
      </app-section>

      <app-section title="app-avatar">
        <app-inline gap="md">
          <app-avatar name="Ana López" size="sm" />
          <app-avatar name="Carlos Pérez" />
          <app-avatar name="María García" size="lg" />
        </app-inline>
      </app-section>
    </app-stack>
  `,
})
export class CatalogDisplay {
  protected readonly tab = signal('resumen');
  protected readonly recorrido = [
    { latitud: 14.6349, longitud: -90.5069 },
    { latitud: 14.6372, longitud: -90.5121 },
    { latitud: 14.6401, longitud: -90.5143 },
    { latitud: 14.6433, longitud: -90.5098 },
  ];
  protected readonly tecnicosMapa = [
    { id: 1, latitud: 14.6349, longitud: -90.5069, label: 'SM', tone: 'success' as const, title: 'Santos Miguel' },
    { id: 2, latitud: 14.6401, longitud: -90.5143, label: 'US', tone: 'warning' as const, title: 'Usuario 4' },
    { id: 3, latitud: 14.6433, longitud: -90.5098, label: 'CD', tone: 'danger' as const, title: 'Cobrador Demo' },
  ];
  protected readonly fotos = FOTOS;
  protected readonly actividad = ACTIVIDAD;
  protected readonly editando = signal<number | null>(null);
  protected readonly tabs: AppTabItem[] = [
    { id: 'resumen', label: 'Resumen', icon: 'lucideUser' },
    { id: 'historial', label: 'Historial', badge: 4 },
    { id: 'facturas', label: 'Facturas' },
    { id: 'oculta', label: 'Sin permiso', hidden: true },
  ];

  protected readonly datos = [
    { label: 'Teléfono', value: '5555-1234' },
    { label: 'DPI', value: '2547 89632 0101' },
    { label: 'Plan', value: '50 Mbps' },
    { label: 'Mensualidad', value: 250, kind: 'money' as const },
    { label: 'Cliente desde', value: new Date(2023, 2, 14), kind: 'date' as const },
    { label: 'Dirección', value: '5a. avenida 10-20, zona 1', wide: true },
  ];

  protected readonly historial: AppTimelineItem[] = [
    { title: 'Ticket cerrado', description: 'Se cambió el conector de la ONT.', date: new Date(2026, 10, 12, 15, 30), tone: 'success', icon: 'lucideCircleCheck' },
    { title: 'Técnico asignado', description: 'Pedro Ramírez', date: new Date(2026, 10, 12, 9, 5), tone: 'info' },
    { title: 'Pago registrado', description: 'Q250.00 en efectivo', date: new Date(2026, 10, 3, 11, 0), tone: 'primary', icon: 'lucideBanknote' },
    { title: 'Ticket abierto', description: 'Sin internet desde ayer', date: new Date(2026, 10, 11, 18, 40), tone: 'warning' },
  ];

  protected readonly barras: AppChartOptions = {
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0 },
    grid: { left: 8, right: 8, top: 16, bottom: 56 },
    xAxis: { type: 'category', data: MESES },
    yAxis: { type: 'value' },
    series: [
      { name: 'Cobrado', type: 'bar', data: [152000, 158300, 161900, 170100, 169800, 184250], barMaxWidth: 28 },
      { name: 'Meta', type: 'line', smooth: true, data: [160000, 160000, 165000, 165000, 175000, 180000] },
    ],
  };

  protected readonly porEstado: AppChartOptions = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 8, right: 8, top: 8, bottom: 8 },
    xAxis: { type: 'value' },
    yAxis: { type: 'category', inverse: true, data: ['Activos', 'Morosos', 'Pendientes', 'Suspendidos'] },
    series: [{ name: 'Clientes', type: 'bar', barMaxWidth: 24, data: [3412, 245, 210, 98] }],
  };
}
