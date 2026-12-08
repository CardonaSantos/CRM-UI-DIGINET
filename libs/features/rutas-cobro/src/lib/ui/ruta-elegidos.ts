import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { AppBadge, AppButton, AppIconButton, AppSearchInput, formatMoney } from '@nova/app';
import type { Seleccion } from './ruta-seleccion';

/** Cuántos se pintan: el resto se alcanza buscando. */
const A_LA_VISTA = 100;

const llano = (texto: string) => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Lo que va quedando en la ruta: se puede buscar y quitar sin volver a la lista grande. */
@Component({
  selector: 'nv-ruta-elegidos',
  imports: [AppSearchInput, AppButton, AppIconButton, AppBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-2' },
  template: `
    @let s = seleccion();
    @if (s.agregados() && esEdicion() || s.quitados()) {
      <div class="flex flex-wrap items-center gap-2 text-sm">
        @if (s.agregados()) {
          <app-badge tone="success">{{ s.agregados() }} {{ s.agregados() === 1 ? 'nuevo' : 'nuevos' }}</app-badge>
        }
        @if (s.quitados()) {
          <app-badge tone="warning">{{ s.quitados() }} {{ s.quitados() === 1 ? 'quitado' : 'quitados' }}</app-badge>
        }
        <app-button variant="link" size="sm" (click)="s.deshacer()">Deshacer cambios</app-button>
      </div>
    }
    @if (!s.lista().length) {
      <p class="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
        Todavía no hay clientes. Márcalos en la lista o agrega todos los que coincidan.
      </p>
    } @else {
      @if (s.lista().length > 8) {
        <app-search-input ariaLabel="Buscar entre los elegidos" placeholder="Buscar entre los elegidos…" [debounce]="150" (searched)="texto.set($event)" />
      }
      <ul class="app-scrollbar max-h-80 divide-y overflow-y-auto rounded-lg border" aria-label="Clientes elegidos">
        @for (c of visibles(); track c.id) {
          <li class="flex items-center gap-2 py-1.5 ps-3 pe-1">
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-sm font-medium">{{ c.nombre }}</span>
              <span class="text-muted-foreground truncate text-xs">
                {{ dinero(c.saldo) }}{{ c.zona ? ' · ' + c.zona : '' }}
              </span>
            </span>
            @if (c.cobrado) {
              <app-badge tone="success" size="sm">Ya pagó</app-badge>
            } @else if (s.esNuevo(c.id)) {
              <app-badge tone="info" size="sm">Nuevo</app-badge>
            }
            <app-icon-button icon="lucideX" [label]="'Quitar a ' + c.nombre" [tooltip]="false" (click)="s.quitar([c.id])" />
          </li>
        } @empty {
          <li class="text-muted-foreground p-3 text-center text-sm">Ninguno coincide.</li>
        }
      </ul>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-muted-foreground text-xs">{{ ocultos() ? 'Hay ' + ocultos() + ' más: búscalos por nombre.' : '' }}</p>
        <app-button variant="ghost" size="sm" (click)="s.vaciar()">Quitar todos</app-button>
      </div>
    }
  `,
})
export class RutaElegidos {
  readonly seleccion = input.required<Seleccion>();
  readonly esEdicion = input(false);

  protected readonly texto = signal('');
  protected readonly dinero = formatMoney;

  private readonly coincidentes = computed(() => {
    const q = llano(this.texto());
    const lista = this.seleccion().lista();
    return q ? lista.filter((c) => llano(`${c.nombre} ${c.zona ?? ''} ${c.direccion ?? ''}`).includes(q)) : lista;
  });
  protected readonly visibles = computed(() => this.coincidentes().slice(0, A_LA_VISTA));
  protected readonly ocultos = computed(() => this.coincidentes().length - this.visibles().length);
}
