import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideBanknote, lucideImage, lucideNavigation, lucidePhone, lucidePrinter } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppCard, AppGallery, formatDate, formatMoney } from '@nova/app';
import { comoLlegarUrl, telefonoUrl } from '@nova/shared/util';
import type { ClienteEnCobro, PagoDeRuta } from '../data-access/rutas-cobro.models';
import { mes } from './ruta-textos';

/** Un cliente en la puerta: cuánto debe, cómo llamarle, cómo llegar y cobrarle. */
@Component({
  selector: 'nv-cobro-cliente',
  imports: [AppCard, AppBadge, AppButton, AppGallery],
  providers: [provideIcons({ lucideBanknote, lucideImage, lucideNavigation, lucidePhone, lucidePrinter })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @let c = cliente();
    <app-card size="sm">
      <article class="flex min-w-0 flex-col gap-3" [attr.aria-label]="c.nombreCompleto">
        <div class="flex min-w-0 flex-col gap-1">
          <div class="flex items-start justify-between gap-2">
            <h2 class="font-heading min-w-0 text-base font-semibold break-words">{{ c.nombreCompleto }}</h2>
            @if (c.cobradoEnRuta > 0) {
              <app-badge tone="success">Cobrado {{ dinero(c.cobradoEnRuta) }}</app-badge>
            }
          </div>
          <p class="text-sm break-words">{{ c.direccion || 'Sin dirección' }}</p>
          @if (referencia()) {
            <p class="text-muted-foreground text-xs break-words">Referencia: {{ referencia() }}</p>
          }
        </div>

        <div class="flex flex-wrap items-baseline justify-between gap-x-3">
          @if (c.saldoPendiente > 0) {
            <p class="text-lg font-semibold tabular-nums">Debe {{ dinero(c.saldoPendiente) }}</p>
            <p class="text-muted-foreground text-xs">{{ deuda() }}</p>
          } @else {
            <p class="text-lg font-semibold">Al día</p>
          }
        </div>

        <div class="flex flex-wrap gap-2">
          @if (c.telefono; as telefono) {
            <app-button variant="outline" leftIcon="lucidePhone" [ariaLabel]="'Llamar a ' + c.nombreCompleto" (click)="llamar(telefono)">Llamar</app-button>
          }
          @if (c.contactoReferencia.telefono; as telefono) {
            <app-button variant="outline" leftIcon="lucidePhone" [ariaLabel]="'Llamar a la referencia de ' + c.nombreCompleto" (click)="llamar(telefono)">Referencia</app-button>
          }
          @if (c.ubicacion; as punto) {
            <app-button variant="outline" leftIcon="lucideNavigation" [ariaLabel]="'Cómo llegar donde ' + c.nombreCompleto" (click)="llegar(punto)">Cómo llegar</app-button>
          }
          @if (fotos().length) {
            <app-button variant="outline" leftIcon="lucideImage" (click)="viendoFotos.set(!viendoFotos())">
              {{ viendoFotos() ? 'Ocultar fotos' : 'Fotos (' + fotos().length + ')' }}
            </app-button>
          }
        </div>
        @if (!c.ubicacion) {
          <p class="text-muted-foreground text-xs">Sin ubicación guardada.</p>
        }
        @if (viendoFotos()) {
          <app-gallery [compact]="true" [items]="fotos()" />
        }

        @if (pagos().length) {
          <ul class="flex flex-col gap-1 border-t pt-2" aria-label="Cobrado en esta ruta">
            @for (p of pagos(); track p.id) {
              <li class="flex items-center justify-between gap-2 text-sm">
                <span class="min-w-0 tabular-nums">{{ dinero(p.montoPagado) }} · {{ mes(p.periodo) }} · {{ fecha(p.fechaPago) }}</span>
                <app-button variant="ghost" size="sm" leftIcon="lucidePrinter" [ariaLabel]="'Comprobante de ' + dinero(p.montoPagado)" (click)="comprobante.emit(p.facturaId)">
                  Comprobante
                </app-button>
              </li>
            }
          </ul>
        }

        @if (abierta() && c.facturas.length) {
          <app-button size="lg" [block]="true" leftIcon="lucideBanknote" [ariaLabel]="'Cobrar a ' + c.nombreCompleto" (click)="cobrar.emit()">Cobrar</app-button>
        }
      </article>
    </app-card>
  `,
})
export class CobroCliente {
  readonly cliente = input.required<ClienteEnCobro>();
  /** Lo que ya se le cobró en esta ruta, para volver a imprimir. */
  readonly pagos = input<readonly PagoDeRuta[]>([]);
  readonly abierta = input(true);
  readonly cobrar = output<void>();
  readonly comprobante = output<number>();

  protected readonly viendoFotos = signal(false);
  protected readonly dinero = formatMoney;
  protected readonly fecha = formatDate;
  protected readonly mes = mes;

  protected readonly referencia = computed(() => {
    const { nombre, telefono } = this.cliente().contactoReferencia;
    return [nombre, telefono].filter(Boolean).join(' · ');
  });
  protected readonly deuda = computed(() => {
    const { facturas, ultimoPago } = this.cliente();
    const cuantas = `${facturas.length} ${facturas.length === 1 ? 'factura' : 'facturas'}`;
    return ultimoPago ? `${cuantas} · último pago ${formatDate(ultimoPago)}` : `${cuantas} · sin pagos antes`;
  });
  protected readonly fotos = computed(() =>
    this.cliente().imagenes.map((f, i) => ({ id: f.id, src: f.url, title: f.titulo || `Foto ${i + 1}`, caption: f.descripcion ?? undefined })),
  );

  protected llamar(telefono: string): void {
    window.open(telefonoUrl(telefono), '_self');
  }

  protected llegar(punto: { latitud: number; longitud: number }): void {
    window.open(comoLlegarUrl(punto), '_blank', 'noopener');
  }
}
