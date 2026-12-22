import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppPrintSheet, formatDate, formatDateTime, formatMoney } from '@nova/app';
import { ESTADO_FACTURA } from '@nova/core/facturacion';
import type { FacturaImpresion } from '../data-access/facturacion.models';
import { nombreCliente, periodoTexto } from './factura-detalle-datos';
import { contactoEmpresa, metodoTexto, pagadaDeUna, totalPagado } from './impresion-datos';

/** El comprobante de pago de una factura, en hoja carta o media carta. */
@Component({
  selector: 'nv-factura-hoja',
  imports: [AppPrintSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @let f = factura();
    <app-print-sheet [format]="formato()">
      <header class="flex flex-wrap items-start justify-between gap-4 border-b border-current/20 pb-4">
        <div class="flex min-w-0 items-center gap-3">
          <img src="DIGINETLOGO.png" alt="" class="size-14 shrink-0 object-contain" />
          <div class="min-w-0">
            <p class="text-lg font-bold">{{ f.empresa.nombre }}</p>
            @for (linea of contacto(); track linea) {
              <p class="text-xs wrap-break-word opacity-70">{{ linea }}</p>
            }
          </div>
        </div>
        <div class="text-right">
          <h2 class="text-lg font-bold uppercase">Comprobante de pago</h2>
          <p class="text-xs tabular-nums">Factura #{{ f.id }}</p>
          <p class="text-xs first-letter:uppercase">{{ periodo() }}</p>
          <p class="text-xs font-bold uppercase">{{ estado() }}</p>
        </div>
      </header>

      <dl class="grid grid-cols-2 gap-x-6 gap-y-1.5">
        <div class="col-span-2 flex gap-1.5">
          <dt class="shrink-0 opacity-70">Cliente:</dt>
          <dd class="min-w-0 font-medium wrap-break-word">{{ cliente() }}</dd>
        </div>
        <div class="flex gap-1.5">
          <dt class="opacity-70">DPI:</dt>
          <dd class="font-medium">{{ f.cliente.dpi || '—' }}</dd>
        </div>
        @if (!completa() && f.fechaPagoEsperada) {
          <div class="flex gap-1.5">
            <dt class="opacity-70">Vence:</dt>
            <dd class="font-medium">{{ fecha(f.fechaPagoEsperada) }}</dd>
          </div>
        }
      </dl>

      <section class="flex break-inside-avoid flex-col gap-1">
        <h3 class="border-b border-current/20 pb-1 text-xs font-bold tracking-wide uppercase">Detalle</h3>
        <p class="wrap-break-word whitespace-pre-line">{{ f.detalleFactura || '—' }}</p>
      </section>

      <section class="flex flex-col gap-1">
        <h3 class="border-b border-current/20 pb-1 text-xs font-bold tracking-wide uppercase">Pagos</h3>
        @for (p of f.pagos; track p.id) {
          <div class="flex break-inside-avoid justify-between gap-3 border-b border-current/10 py-1">
            <span class="min-w-0 wrap-break-word">
              {{ fechaHora(p.fechaPago) }} · {{ metodo(p.metodoPago) }}{{ p.numeroBoleta ? ' · Boleta ' + p.numeroBoleta : '' }}
            </span>
            <span class="shrink-0 font-medium tabular-nums">{{ dinero(p.montoPagado) }}</span>
          </div>
        } @empty {
          <p class="opacity-70">Sin pagos registrados.</p>
        }
      </section>

      @if (completa()) {
        <p class="ms-auto w-full max-w-xs break-inside-avoid border-t border-current pt-1 text-right text-base font-bold">Pagado completo</p>
      } @else {
        <dl class="ms-auto flex w-full max-w-xs break-inside-avoid flex-col gap-1 tabular-nums">
          <div class="flex justify-between"><dt class="opacity-70">Monto</dt><dd>{{ dinero(f.montoPago) }}</dd></div>
          <div class="flex justify-between"><dt class="opacity-70">Pagado</dt><dd>{{ dinero(pagado()) }}</dd></div>
          <div class="flex justify-between border-t border-current pt-1 text-base font-bold"><dt>Saldo</dt><dd>{{ dinero(f.saldoPendiente) }}</dd></div>
        </dl>
      }

      <footer class="border-t border-current/20 pt-3 text-center text-xs opacity-70">
        <p>Este documento es un comprobante de pago oficial de {{ f.empresa.nombre }}.</p>
        @if (f.empresa.telefono) {
          <p>Para consultas, comuníquese al {{ f.empresa.telefono }}.</p>
        }
      </footer>
    </app-print-sheet>
  `,
})
export class FacturaHoja {
  readonly factura = input.required<FacturaImpresion>();
  readonly formato = input<'carta' | 'media-carta'>('carta');

  protected readonly fecha = formatDate;
  protected readonly fechaHora = formatDateTime;
  protected readonly dinero = formatMoney;
  protected readonly metodo = metodoTexto;
  protected readonly contacto = computed(() => contactoEmpresa(this.factura()));
  protected readonly cliente = computed(() => nombreCliente(this.factura().cliente));
  protected readonly periodo = computed(() => periodoTexto(this.factura().periodo));
  protected readonly estado = computed(() => ESTADO_FACTURA[this.factura().estadoFacturaInternet].label);
  protected readonly pagado = computed(() => totalPagado(this.factura()));
  protected readonly completa = computed(() => pagadaDeUna(this.factura()));
}
