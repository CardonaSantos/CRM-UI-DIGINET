import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, signal } from '@angular/core';
import { AppAlert, AppButton, AppDrawer, AppSection, Breakpoints, formatMoney, formatNumber } from '@nova/app';
import type { CobradorRuta } from '../data-access/rutas-cobro.models';
import { RutaCampos } from './ruta-campos';
import { RutaElegidos } from './ruta-elegidos';
import type { RutaFormulario } from './ruta-form';
import type { Seleccion } from './ruta-seleccion';
import { RutaSelector } from './ruta-selector';

/**
 * El armado de una ruta, igual al crear y al editar: primero sus datos y debajo los clientes. En escritorio,
 * lo elegido, el total y el botón acompañan a la derecha; en el teléfono van abajo, al alcance del pulgar.
 */
@Component({
  selector: 'nv-ruta-editor',
  imports: [AppSection, AppButton, AppDrawer, AppAlert, RutaCampos, RutaSelector, RutaElegidos],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    @let s = seleccion();
    <div class="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
      <div class="flex min-w-0 flex-col gap-4 lg:col-span-2">
        <form novalidate (submit)="enviar($event)">
          <app-section title="La ruta">
            <nv-ruta-campos [formulario]="formulario()" [seleccion]="s" [actual]="cobradorActual()" (confirmado)="enviar()" />
          </app-section>
        </form>
        <app-section title="Agregar clientes">
          <nv-ruta-selector [seleccion]="s" />
        </app-section>
      </div>
      @if (!movil()) {
        <!-- Acompaña al desplazarse: lo elegido, cuánto deben y el botón, siempre a la vista. -->
        <app-section class="lg:sticky lg:top-18" title="Clientes elegidos">
          <nv-ruta-elegidos [seleccion]="s" [esEdicion]="esEdicion()" />
          <p class="text-sm font-medium" aria-live="polite">{{ total() }}</p>
          @if (faltanClientes()) {
            <app-alert tone="danger">Elige al menos un cliente.</app-alert>
          }
          <div class="flex flex-wrap justify-end gap-2 border-t pt-4">
            <app-button variant="outline" [disabled]="guardando()" (click)="cancelado.emit()">Cancelar</app-button>
            <app-button [loading]="guardando()" (click)="enviar()">{{ accion() }}</app-button>
          </div>
        </app-section>
      }
    </div>

    @if (movil()) {
      <!-- Siempre a mano con el pulgar: cuántos van, cuánto deben y el botón. -->
      <div class="bg-card sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-col gap-2 border-t p-3 shadow-lg">
        @if (faltanClientes()) {
          <app-alert tone="danger">Elige al menos un cliente.</app-alert>
        }
        <div class="flex items-center justify-between gap-2">
          <p class="min-w-0 text-sm" aria-live="polite">{{ total() }}</p>
          <app-button variant="link" size="sm" [disabled]="!s.lista().length && !s.quitados()" (click)="viendo.set(true)">Ver elegidos</app-button>
        </div>
        <app-button [block]="true" [loading]="guardando()" (click)="enviar()">{{ accion() }}</app-button>
      </div>
      <app-drawer title="Clientes elegidos" side="bottom" [(open)]="viendo">
        <div class="p-4">
          <nv-ruta-elegidos [seleccion]="s" [esEdicion]="esEdicion()" />
        </div>
      </app-drawer>
    }
  `,
})
export class RutaEditor {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly movil = inject(Breakpoints).isMobile;

  readonly formulario = input.required<RutaFormulario>();
  readonly seleccion = input.required<Seleccion>();
  readonly accion = input.required<string>();
  readonly guardando = input(false);
  readonly esEdicion = input(false);
  readonly cobradorActual = input<CobradorRuta | null>(null);

  /** La página valida y guarda; aquí solo se avisa lo que falta. */
  readonly guardar = output<void>();
  readonly cancelado = output<void>();

  protected readonly viendo = signal(false);
  private readonly intentado = signal(false);
  protected readonly faltanClientes = computed(() => this.intentado() && !this.seleccion().ids().length);
  protected readonly total = computed(() => {
    const n = this.seleccion().ids().length;
    if (!n) return 'Ningún cliente elegido';
    return `${formatNumber(n)} ${n === 1 ? 'cliente' : 'clientes'} · deben ${formatMoney(this.seleccion().deuda())}`;
  });

  protected enviar(event?: Event): void {
    event?.preventDefault();
    this.intentado.set(true);
    this.guardar.emit();
    // El nombre puede haber quedado fuera de la vista: se lleva ahí a quien guarda.
    if (this.formulario().f.nombre().invalid()) this.host.nativeElement.querySelector<HTMLElement>('#ruta-nombre')?.focus();
  }
}
