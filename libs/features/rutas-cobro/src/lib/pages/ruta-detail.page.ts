import { ChangeDetectionStrategy, Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideDownload, lucideLock, lucideLockOpen, lucidePencil, lucideTrash2 } from '@ng-icons/lucide';
import { AppButton, AppDataReady, AppDataState, AppPage, type AppPageAction, AppSegmented, AppStack, injectUrlTab } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { estaAbierta } from '../data-access/rutas-cobro.models';
import { injectExportarRuta, injectRutaDetalle, rutasCobroKeys } from '../data-access/rutas-cobro.queries';
import { injectRutaAcciones } from '../ui/ruta-acciones';
import { RutaClientes } from '../ui/ruta-clientes';
import { RutaPagos } from '../ui/ruta-pagos';
import { RutaResumen } from '../ui/ruta-resumen';

const PESTANAS = ['clientes', 'pagos'] as const;
type Pestana = (typeof PESTANAS)[number];

/** Una ruta: cuánto va, a quién le falta y lo que se ha cobrado. */
@Component({
  selector: 'nv-ruta-detail-page',
  imports: [AppPage, AppButton, AppStack, AppDataState, AppDataReady, AppSegmented, RutaResumen, RutaClientes, RutaPagos],
  providers: [provideIcons({ lucideDownload, lucideLock, lucideLockOpen, lucidePencil, lucideTrash2 })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" backLink="/rutas-cobro" [breadcrumbs]="migas()" [actions]="acciones()">
      <app-button appPageActions variant="outline" leftIcon="lucideDownload" [loading]="exportar.isPending()" [disabled]="!ruta.data()" (click)="exportar.mutate(id())">
        Excel
      </app-button>
      <app-data-state [query]="ruta" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-r>
          <app-stack gap="md">
            <nv-ruta-resumen [ruta]="r" />
            <app-segmented ariaLabel="Secciones de la ruta" [options]="vistas()" [value]="tab.value()" (valueChange)="cambiar($event)" />
            @if (tab.value() === 'clientes') {
              <nv-ruta-clientes [clientes]="r.clientes" />
            } @else {
              <nv-ruta-pagos [rutaId]="id()" />
            }
          </app-stack>
        </ng-template>
      </app-data-state>
    </app-page>
  `,
})
export class RutaDetailPage {
  private readonly router = inject(Router);
  private readonly cambios = injectRutaAcciones();

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly ruta = injectRutaDetalle(() => this.id());
  protected readonly exportar = injectExportarRuta();
  protected readonly tab = injectUrlTab<Pestana>(PESTANAS);

  protected readonly titulo = computed(() => this.ruta.data()?.nombre ?? `Ruta #${this.id()}`);
  protected readonly migas = computed(() => [{ label: 'Rutas de cobro', link: '/rutas-cobro' }, { label: this.titulo() }]);
  protected readonly vistas = computed(() => [
    { value: 'clientes' as const, label: 'Clientes', badge: this.ruta.data()?.totales.clientes },
    { value: 'pagos' as const, label: 'Pagos' },
  ]);

  protected readonly acciones = computed<readonly AppPageAction[]>(() => {
    const r = this.ruta.data();
    if (!r) return [];
    const abierta = estaAbierta(r.estado);
    return [
      { label: 'Editar', icon: 'lucidePencil', primary: true, run: () => void this.router.navigate(['/rutas-cobro', r.id, 'editar']) },
      { label: 'Cerrar ruta', icon: 'lucideLock', variant: 'outline', hidden: !abierta, run: () => void this.cambios.cambiarEstado(r, true) },
      { label: 'Reabrir ruta', icon: 'lucideLockOpen', variant: 'outline', hidden: abierta, run: () => void this.cambios.cambiarEstado(r, false) },
      {
        label: 'Eliminar',
        icon: 'lucideTrash2',
        variant: 'danger',
        tone: 'danger',
        run: () => void this.cambios.eliminar(r).then((eliminada) => eliminada && this.router.navigate(['/rutas-cobro'], { replaceUrl: true })),
      },
    ];
  });

  constructor() {
    injectInvalidateOn(['ruta-cobro:cambiada', 'facturacion:cambiada'], [rutasCobroKeys.all]);
  }

  protected cambiar(tab: Pestana): void {
    this.tab.set(tab);
  }
}
