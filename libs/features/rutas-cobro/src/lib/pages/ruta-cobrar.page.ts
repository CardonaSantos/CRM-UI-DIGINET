import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, numberAttribute, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppAlert, AppButton, AppCard, AppDataReady, AppDataState, AppEmptyState, AppField, AppInput, AppPage, AppSegmented, injectUrlState, urlEnum, urlText } from '@nova/app';
import { injectInvalidateOn } from '@nova/core/realtime';
import { type ClienteEnCobro, type PagoDeRuta, estaAbierta } from '../data-access/rutas-cobro.models';
import { injectRutaEnCobro, injectRutaPagos, rutasCobroKeys } from '../data-access/rutas-cobro.queries';
import { CobroAvance } from '../ui/cobro-avance';
import { CobroCliente } from '../ui/cobro-cliente';
import { CobroDrawer } from '../ui/cobro-drawer';
import { VISTAS_COBRO, type VistaCobro, clientesDe, contarVistas } from '../ui/cobro-vistas';

const LISTA = '/rutas-cobro/asignadas';
/** De cuántos en cuántos se pintan: en un teléfono, cientos de tarjetas pesan. */
const TANDA = 30;

const VACIO: Record<VistaCobro, string> = { faltan: 'Ya no queda nadie por cobrar', cobrados: 'Todavía no has cobrado a nadie', todos: 'La ruta no tiene clientes' };

/** La ruta en la calle: a quién falta, cómo llegar y cobrar. */
@Component({
  selector: 'nv-ruta-cobrar-page',
  imports: [AppPage, AppDataState, AppDataReady, AppCard, AppAlert, AppField, AppInput, AppSegmented, AppEmptyState, AppButton, CobroAvance, CobroCliente, CobroDrawer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-data-state [query]="ruta" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-r>
          <div class="flex min-w-0 flex-col gap-3">
            <app-card size="sm">
              <div class="flex min-w-0 flex-col gap-2">
                <h2 class="font-heading text-base font-semibold break-words">{{ r.nombre }}</h2>
                @if (r.observaciones) {
                  <p class="text-muted-foreground text-sm break-words whitespace-pre-line">{{ r.observaciones }}</p>
                }
                <nv-cobro-avance [ruta]="r" />
              </div>
            </app-card>
            @if (!abierta()) {
              <app-alert tone="info">La ruta está cerrada: ya no se puede cobrar en ella.</app-alert>
            }
            <app-field label="Buscar cliente" for="cobro-buscar">
              <app-input inputId="cobro-buscar" type="search" placeholder="Nombre, dirección o teléfono" [value]="url.value().search" (valueChange)="url.patch({ search: $event })" />
            </app-field>
            @if (url.value().search) {
              <p class="text-muted-foreground text-sm" aria-live="polite">{{ visibles().length }} en toda la ruta</p>
            } @else {
              <app-segmented ariaLabel="Qué clientes se ven" [options]="vistas()" [value]="url.value().ver" (valueChange)="url.patch({ ver: $event })" />
            }
            <ul class="grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
              @for (c of pintados(); track c.id) {
                <li class="min-w-0">
                  <nv-cobro-cliente [cliente]="c" [pagos]="pagosDe().get(c.id) ?? []" [abierta]="abierta()" (cobrar)="cobrar(c)" (comprobante)="imprimir($event)" />
                </li>
              }
            </ul>
            @if (!visibles().length) {
              <app-empty-state [title]="url.value().search ? 'Nadie coincide con la búsqueda' : vacio[url.value().ver]" />
            }
            @if (visibles().length > pintados().length) {
              <app-button variant="outline" [block]="true" (click)="verMas()">Ver más ({{ visibles().length - pintados().length }})</app-button>
            }
          </div>
        </ng-template>
      </app-data-state>
      <nv-cobro-drawer [rutaId]="id()" [cliente]="cobrando()" [(open)]="abierto" (comprobante)="imprimir($event)" />
    </app-page>
  `,
})
export class RutaCobrarPage {
  private readonly router = inject(Router);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly lista = LISTA;
  protected readonly vacio = VACIO;
  protected readonly ruta = injectRutaEnCobro(() => this.id());
  private readonly pagos = injectRutaPagos(
    () => this.id(),
    () => ({}),
  );
  protected readonly url = injectUrlState({ ver: urlEnum(VISTAS_COBRO, 'faltan'), search: urlText() });

  protected readonly titulo = computed(() => this.ruta.data()?.nombre ?? `Ruta #${this.id()}`);
  protected readonly migas = computed(() => [{ label: 'Mis rutas', link: LISTA }, { label: this.titulo() }]);
  protected readonly abierta = computed(() => {
    const r = this.ruta.data();
    return !!r && estaAbierta(r.estado);
  });

  private readonly clientes = computed(() => this.ruta.data()?.clientes ?? []);
  protected readonly vistas = computed(() => contarVistas(this.clientes()));
  protected readonly visibles = computed(() => clientesDe(this.clientes(), this.url.value().ver, this.url.value().search));
  private readonly limite = linkedSignal({ source: () => `${this.url.value().ver} ${this.url.value().search}`, computation: () => TANDA });
  protected readonly pintados = computed(() => this.visibles().slice(0, this.limite()));
  protected readonly pagosDe = computed(() => {
    const mapa = new Map<number, PagoDeRuta[]>();
    for (const p of this.pagos.data()?.pagos ?? []) mapa.set(p.cliente.id, [...(mapa.get(p.cliente.id) ?? []), p]);
    return mapa;
  });

  private readonly cobrandoId = signal<number | null>(null);
  protected readonly cobrando = computed(() => this.clientes().find((c) => c.id === this.cobrandoId()) ?? null);
  protected readonly abierto = signal(false);

  constructor() {
    injectInvalidateOn(['ruta-cobro:cambiada', 'facturacion:cambiada'], [rutasCobroKeys.all]);
  }

  protected cobrar(cliente: ClienteEnCobro): void {
    this.cobrandoId.set(cliente.id);
    this.abierto.set(true);
  }

  protected verMas(): void {
    this.limite.update((n) => n + TANDA);
  }

  protected imprimir(facturaId: number): void {
    this.abierto.set(false);
    void this.router.navigate(['/facturas', facturaId, 'imprimir'], { queryParams: { formato: 'ticket' } });
  }
}
