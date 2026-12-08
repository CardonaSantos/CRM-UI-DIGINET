import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  AppButton,
  AppDataTable,
  AppLiveMap,
  AppPage,
  AppPageTabs,
  AppSegmented,
  AppStatGroup,
  type AppMapMarker,
  type AppStatItem,
} from '@nova/app';
import { injectEnVivo } from '../data-access/tracking.queries';
import { EnVivoDetalle } from '../ui/en-vivo-detalle';
import { type FilaVivo, haceCuanto, iniciales, minutosSinPunto, senalDe, SENAL } from '../ui/en-vivo-datos';
import { enVivoColumns } from '../ui/en-vivo.columns';
import { nombreRol } from '../ui/jornada-datos';
import { SECCIONES_TRACKING, injectIrASeccion } from '../ui/tracking-secciones';

const REFRESCO_RELOJ_MS = 30_000;

/** Dónde está cada técnico ahora. El mapa se mueve solo con los puntos que llegan por socket. */
@Component({
  selector: 'nv-en-vivo-page',
  imports: [AppPage, AppPageTabs, AppSegmented, AppStatGroup, AppLiveMap, AppDataTable, AppButton, EnVivoDetalle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page title="Técnicos en vivo" backLink="/" [breadcrumbs]="[{ label: 'Jornadas y ubicación' }]">
      <app-segmented
        appPageTabs
        ariaLabel="Sección de jornadas y ubicación"
        [options]="secciones"
        value="en-vivo"
        (valueChange)="irA($event)"
      />
      <div class="flex flex-col gap-4">
        <app-stat-group [items]="cifras()" />
        <div class="grid gap-4 lg:grid-cols-3">
          <div class="flex min-w-0 flex-col gap-3 lg:col-span-2">
            <app-live-map
              [markers]="marcas()"
              [selectedId]="elegidoId()"
              [fit]="encuadre()"
              ariaLabel="Técnicos en el mapa"
              (markerClick)="elegir($event)"
            />
            <div class="flex justify-end">
              <app-button variant="outline" size="sm" (click)="encuadre.set(encuadre() + 1)">Ver a todos</app-button>
            </div>
            @if (elegido(); as t) {
              <nv-en-vivo-detalle [tecnico]="t" [ahora]="ahora()" (verJornada)="verJornada($event)" />
            }
          </div>
          <app-data-table
            class="lg:col-span-1"
            [data]="filas()"
            [columns]="columns"
            [query]="tecnicos"
            [getRowId]="rowId"
            tableId="tracking-en-vivo"
            [searchable]="true"
            searchPlaceholder="Buscar técnico…"
            [sortable]="false"
            [clickableRows]="true"
            (rowClick)="elegir($event.id)"
            [exportable]="false"
            ariaLabel="Técnicos con seguimiento hoy"
            emptyTitle="Nadie ha activado el seguimiento hoy"
          />
        </div>
      </div>
    </app-page>
  `,
})
export class EnVivoPage {
  private readonly router = inject(Router);
  protected readonly secciones = SECCIONES_TRACKING;
  protected readonly irA = injectIrASeccion();

  protected readonly tecnicos = injectEnVivo();
  /** Reloj de la pantalla: la señal envejece aunque no llegue ningún punto. */
  protected readonly ahora = signal(Date.now());
  protected readonly elegidoId = signal<number | null>(null);
  protected readonly encuadre = signal(0);

  protected readonly columns = enVivoColumns();
  protected readonly rowId = (f: FilaVivo) => String(f.id);

  protected readonly filas = computed((): FilaVivo[] =>
    (this.tecnicos.data() ?? []).map((t) => ({
      id: t.tecnico.id,
      nombre: t.tecnico.nombre,
      rol: nombreRol(t.tecnico.rol),
      senal: senalDe(t, this.ahora()),
      hace: t.ubicacion ? haceCuanto(minutosSinPunto(t, this.ahora())) : 'Sin puntos',
      bateria: t.ubicacion?.bateria ?? null,
      origen: t,
    })),
  );
  protected readonly marcas = computed((): AppMapMarker[] =>
    this.filas().flatMap((f) =>
      f.origen.ubicacion
        ? [{ id: f.id, latitud: f.origen.ubicacion.latitud, longitud: f.origen.ubicacion.longitud, label: iniciales(f.nombre), tone: SENAL[f.senal].tone, title: f.nombre }]
        : [],
    ),
  );
  protected readonly elegido = computed(() => this.tecnicos.data()?.find((t) => t.tecnico.id === this.elegidoId()) ?? null);
  protected readonly cifras = computed((): AppStatItem[] => {
    const cuenta = (s: string) => this.filas().filter((f) => f.senal === s).length;
    return [
      { label: 'En línea', value: cuenta('EN_LINEA'), barTone: 'success' },
      { label: 'Demorados', value: cuenta('DEMORADA'), barTone: 'warning' },
      { label: 'Sin punto aún', value: cuenta('SIN_PUNTO'), barTone: 'info' },
      { label: 'Sin señal', value: cuenta('SIN_SENAL'), tone: cuenta('SIN_SENAL') ? 'danger' : undefined, barTone: 'danger' },
      { label: 'Sesión cerrada', value: cuenta('CERRADA'), barTone: 'neutral' },
    ];
  });

  constructor() {
    const reloj = setInterval(() => this.ahora.set(Date.now()), REFRESCO_RELOJ_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(reloj));
  }

  protected elegir(id: number): void {
    this.elegidoId.set(id);
  }

  protected verJornada(asistenciaId: number): void {
    void this.router.navigate(['/tracking/jornadas', asistenciaId]);
  }
}
