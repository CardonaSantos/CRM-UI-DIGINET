import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppPrintSheet, AppSignatureImage, formatDateTime } from '@nova/app';
import { ESTADO_TICKET, PRIORIDAD_TICKET } from '@nova/core/tickets';
import { type BoletaTicket, RESULTADO_CONFORMIDAD } from '../data-access/boleta-conformidad.models';

/** La boleta en papel. Lo que no exista se muestra con una raya, para poder llenarlo a mano. */
@Component({
  selector: 'nv-ticket-boleta-hoja',
  imports: [AppPrintSheet, AppSignatureImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    @let b = boleta();
    <app-print-sheet>
      <header class="flex flex-wrap items-start justify-between gap-4 border-b border-current/20 pb-4">
        <div class="flex min-w-0 items-center gap-3">
          <img src="DIGINETLOGO.png" alt="" class="size-14 shrink-0 object-contain" />
          <div class="min-w-0">
            <p class="text-lg font-bold">{{ b.empresa?.nombre ?? 'DIGINET' }}</p>
            @for (linea of contacto(); track linea) {
              <p class="text-xs opacity-70">{{ linea }}</p>
            }
          </div>
        </div>
        <div class="text-right">
          <h2 class="font-bold uppercase">Boleta de soporte técnico</h2>
          <p class="text-lg font-bold tabular-nums">Ticket #{{ b.ticketId }}</p>
          <p class="text-xs opacity-70">Emitida el {{ fecha(b.generadaEn) }}</p>
        </div>
      </header>

      @for (bloque of bloques(); track bloque.titulo) {
        <section class="flex break-inside-avoid flex-col gap-2">
          <h3 class="border-b border-current/20 pb-1 text-xs font-bold tracking-wide uppercase">{{ bloque.titulo }}</h3>
          <dl class="grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2 print:grid-cols-2">
            @for (dato of bloque.datos; track dato.etiqueta) {
              <div class="flex min-w-0 gap-1.5" [class]="dato.ancho ? 'sm:col-span-2 print:col-span-2' : ''">
                <dt class="shrink-0 opacity-70">{{ dato.etiqueta }}:</dt>
                <dd class="min-w-0 font-medium wrap-break-word">{{ dato.valor || '—' }}</dd>
              </div>
            }
          </dl>
        </section>
      }

      <section class="flex break-inside-avoid flex-col gap-1">
        <h3 class="border-b border-current/20 pb-1 text-xs font-bold tracking-wide uppercase">Descripción</h3>
        <p class="min-h-16 wrap-break-word whitespace-pre-line">{{ b.descripcion || '—' }}</p>
      </section>

      <section class="mt-6 grid break-inside-avoid grid-cols-2 gap-8">
        @for (f of firmas(); track f.rol) {
          <div class="flex min-w-0 flex-col items-center justify-end gap-1 text-center">
            @if (f.url) {
              <app-signature-image [src]="f.url" [alt]="'Firma: ' + f.rol" />
            } @else {
              <div class="h-24" aria-hidden="true"></div>
            }
            <div class="w-full border-t border-current pt-1">
              <p class="font-medium">{{ f.nombre || f.rol }}</p>
              <p class="text-xs opacity-70">{{ f.detalle }}</p>
            </div>
          </div>
        }
      </section>
    </app-print-sheet>
  `,
})
export class TicketBoletaHoja {
  readonly boleta = input.required<BoletaTicket>();
  protected readonly fecha = formatDateTime;

  protected readonly contacto = computed(() => {
    const e = this.boleta().empresa;
    return [e?.direccion, e?.telefono && `Tel. ${e.telefono}`, e?.pbx && `PBX ${e.pbx}`, e?.correo].filter((l): l is string => !!l);
  });

  protected readonly bloques = computed(() => {
    const b = this.boleta();
    return [
      {
        titulo: 'Cliente',
        datos: [
          { etiqueta: 'Nombre', valor: b.cliente?.nombre ?? 'Ticket general, sin cliente' },
          { etiqueta: 'Teléfono', valor: b.cliente?.telefono },
          { etiqueta: 'Dirección', valor: b.cliente?.direccion, ancho: true },
        ],
      },
      {
        titulo: 'Trabajo',
        datos: [
          { etiqueta: 'Asunto', valor: b.titulo, ancho: true },
          { etiqueta: 'Estado', valor: ESTADO_TICKET[b.estado].label },
          { etiqueta: 'Prioridad', valor: PRIORIDAD_TICKET[b.prioridad].label },
          { etiqueta: 'Abierto', valor: formatDateTime(b.abiertoEn) },
          { etiqueta: 'Cerrado', valor: b.cerradoEn ? formatDateTime(b.cerradoEn) : null },
          { etiqueta: 'Técnico', valor: b.tecnico?.nombre },
          { etiqueta: 'Conformidad', valor: b.conformidad ? RESULTADO_CONFORMIDAD[b.conformidad.resultado].label : null },
        ],
      },
    ];
  });

  protected readonly firmas = computed(() => {
    const { firmaTecnico, firmaCliente, tecnico, cliente } = this.boleta();
    return [
      { rol: 'Técnico', url: firmaTecnico?.url, nombre: firmaTecnico?.nombreFirmante ?? tecnico?.nombre, detalle: firmaTecnico ? `Firmó el ${formatDateTime(firmaTecnico.firmadoEn)}` : 'Firma del técnico' },
      { rol: 'Cliente', url: firmaCliente?.url, nombre: firmaCliente?.nombreFirmante ?? cliente?.nombre, detalle: firmaCliente ? `Firmó el ${formatDateTime(firmaCliente.firmadoEn)}` : 'Firma del cliente' },
    ];
  });
}
