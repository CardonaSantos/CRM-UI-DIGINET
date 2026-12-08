import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppPrintSheet, formatDate, formatMoney } from '@nova/app';
import type { FacturaImpresion } from '../data-access/facturacion.models';
import { nombreCliente, periodoTexto } from './factura-detalle-datos';
import { conceptoRecibo, metodoTexto, pagadaDeUna, totalPagado } from './impresion-datos';

/** El comprobante de pago para la impresora térmica de 80 o 56 mm: una columna y poco texto. */
@Component({
  selector: 'nv-factura-ticket',
  imports: [AppPrintSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @let f = factura();
    <app-print-sheet [format]="ancho() === 56 ? 'ticket-56' : 'ticket'">
      <header class="border-b border-dashed border-current pb-2 text-center">
        <p class="text-sm font-bold uppercase">{{ f.empresa.nombre }}</p>
        @if (f.empresa.telefono) {
          <p>Tel. {{ f.empresa.telefono }}</p>
        }
        @if (f.empresa.direccion) {
          <p class="wrap-break-word">{{ f.empresa.direccion }}</p>
        }
        @if (f.empresa.nit) {
          <p>NIT {{ f.empresa.nit }}</p>
        }
      </header>

      <div class="border-b border-dashed border-current pb-2">
        <p class="text-sm font-bold uppercase">Comprobante de pago</p>
        <p>Factura #{{ f.id }}</p>
        <p class="first-letter:uppercase">{{ periodo() }}</p>
        @if (f.estadoFacturaInternet === 'ANULADA') {
          <p class="text-center text-sm font-bold">*** FACTURA ANULADA ***</p>
        }
      </div>

      <div class="border-b border-dashed border-current pb-2">
        <p>CLIENTE:</p>
        <p class="wrap-break-word uppercase">{{ cliente() }}</p>
      </div>

      @if (concepto(); as texto) {
        <div class="border-b border-dashed border-current pb-2">
          <p>CONCEPTO:</p>
          <p class="wrap-break-word whitespace-pre-line">{{ texto }}</p>
        </div>
      }

      <div class="flex flex-col gap-1">
        <p class="border-b border-dashed border-current pb-1 text-center">- DETALLE PAGOS -</p>
        @for (p of f.pagos; track p.id) {
          <div>
            <div class="flex justify-between gap-2">
              <span>{{ fecha(p.fechaPago) }} {{ metodo(p.metodoPago) }}</span>
              <span class="shrink-0 tabular-nums">{{ dinero(p.montoPagado) }}</span>
            </div>
            @if (p.numeroBoleta) {
              <p class="break-all">Boleta {{ p.numeroBoleta }}</p>
            }
          </div>
        } @empty {
          <p class="text-center">Sin pagos registrados</p>
        }
      </div>

      @if (completa()) {
        <p class="border-t-2 border-dashed border-current pt-2 text-center text-sm font-bold">PAGADO COMPLETO</p>
      } @else {
        <div class="border-t-2 border-dashed border-current pt-2 text-right tabular-nums">
          <p>Monto: {{ dinero(f.montoPago) }}</p>
          <p class="text-sm font-bold">PAGADO: {{ dinero(pagado()) }}</p>
          <p>Saldo: {{ dinero(f.saldoPendiente) }}</p>
        </div>
      }

      @if (f.pagos.length) {
        <p class="pt-2 text-center">*** GRACIAS POR SU PAGO ***</p>
      }
    </app-print-sheet>
  `,
})
export class FacturaTicket {
  readonly factura = input.required<FacturaImpresion>();
  /** Ancho del rollo en milímetros. */
  readonly ancho = input<80 | 56>(80);

  protected readonly fecha = formatDate;
  protected readonly dinero = formatMoney;
  protected readonly metodo = metodoTexto;
  protected readonly cliente = computed(() => nombreCliente(this.factura().cliente));
  protected readonly periodo = computed(() => periodoTexto(this.factura().periodo));
  protected readonly pagado = computed(() => totalPagado(this.factura()));
  protected readonly completa = computed(() => pagadaDeUna(this.factura()));
  protected readonly concepto = computed(() => conceptoRecibo(this.factura()));
}
