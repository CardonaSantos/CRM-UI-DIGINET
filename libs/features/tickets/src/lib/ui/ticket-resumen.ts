import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucideChevronDown, lucideChevronUp, lucidePin } from '@ng-icons/lucide';
import { AppBadge, AppButton, AppIconBadge, AppKeyValue, type AppKeyValueItem, AppSection } from '@nova/app';
import { ESTADO_TICKET, PRIORIDAD_TICKET, type TicketDetalle, duracionTexto } from '@nova/core/tickets';
import { TicketReloj } from './ticket-reloj';

const conDato = (items: AppKeyValueItem[]) => items.filter((i) => i.value !== null && i.value !== undefined && i.value !== '');

/** Quién lo atiende y desde cuándo: siempre a la vista. */
export function datosTicket(t: TicketDetalle): AppKeyValueItem[] {
  return conDato([
    { label: 'Técnico', value: t.tecnico?.nombre ?? 'Sin asignar' },
    { label: 'Apoyo', value: t.apoyos.map((a) => a.nombre).join(', ') },
    { label: 'Creado por', value: t.creadoPor?.nombre ?? 'Bot' },
    { label: 'Abierto', value: t.abiertoEn, kind: 'datetime' },
  ]);
}

/** El resto del recorrido; en el teléfono va plegado. Lo que no ha pasado no se lista. */
export function recorridoTicket(t: TicketDetalle): AppKeyValueItem[] {
  return conDato([
    { label: 'Asignado', value: t.fechas.asignadoEn, kind: 'datetime' },
    { label: 'Inicio de la atención', value: t.fechas.iniciadoEn, kind: 'datetime' },
    { label: 'Entregado a revisión', value: t.fechas.entregadoEn, kind: 'datetime' },
    { label: 'Cerrado', value: t.cerradoEn, kind: 'datetime' },
    { label: 'Duración total', value: duracionTexto(t.resumen?.tiempoTotalMinutos) },
    { label: 'Veces reabierto', value: t.resumen?.numeroReaperturas || null },
  ]);
}

/** Lo que siempre se ve del ticket: estado, qué pasa, cuánto se ha trabajado, quién y cuándo, y cómo se resolvió. */
@Component({
  selector: 'nv-ticket-resumen',
  imports: [AppSection, AppBadge, AppButton, AppIconBadge, AppKeyValue, TicketReloj],
  providers: [provideIcons({ lucideChevronDown, lucideChevronUp, lucidePin })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    @let t = ticket();
    <app-section>
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
          <app-badge [tone]="prioridad().tone">Prioridad {{ prioridad().label.toLowerCase() }}</app-badge>
          @if (t.fijado) {
            <app-icon-badge icon="lucidePin" size="sm" label="Fijado" />
          }
        </div>
        <h2 class="font-heading text-lg leading-snug font-semibold wrap-break-word">{{ t.titulo || 'Sin título' }}</h2>
        @if (t.descripcion) {
          <p class="text-muted-foreground text-sm wrap-break-word whitespace-pre-line">{{ t.descripcion }}</p>
        }
        @if (t.etiquetas.length) {
          <div class="flex flex-wrap gap-1.5">
            @for (e of t.etiquetas; track e.id) {
              <app-badge appearance="outline">{{ e.nombre }}</app-badge>
            }
          </div>
        }
      </div>
      <nv-ticket-reloj [tiempo]="t.tiempoTrabajado" [leidoEn]="leidoEn()" />
      <app-key-value [items]="datos()" />
      @if (recorrido().length) {
        <div class="lg:block" [class.hidden]="!abierto()">
          <app-key-value [items]="recorrido()" />
        </div>
        <app-button
          class="self-start lg:hidden"
          variant="ghost"
          size="sm"
          [leftIcon]="abierto() ? 'lucideChevronUp' : 'lucideChevronDown'"
          (click)="abierto.set(!abierto())"
        >
          {{ abierto() ? 'Ocultar fechas' : 'Ver fechas' }}
        </app-button>
      }
    </app-section>
    @if (solucion().length) {
      <app-section title="Solución">
        <app-key-value [items]="solucion()" [columns]="1" />
      </app-section>
    }
  `,
})
export class TicketResumen {
  readonly ticket = input.required<TicketDetalle>();
  readonly leidoEn = input.required<number>();

  protected readonly estado = computed(() => ESTADO_TICKET[this.ticket().estado]);
  protected readonly prioridad = computed(() => PRIORIDAD_TICKET[this.ticket().prioridad]);
  protected readonly datos = computed(() => datosTicket(this.ticket()));
  protected readonly recorrido = computed(() => recorridoTicket(this.ticket()));
  protected readonly abierto = signal(false);
  protected readonly solucion = computed(() => {
    const r = this.ticket().resumen;
    return conDato([
      { label: 'Solución', value: r?.solucion?.nombre },
      { label: 'Cómo se resolvió', value: r?.resueltoComo },
      { label: 'Notas internas', value: r?.notasInternas },
    ]);
  });
}
