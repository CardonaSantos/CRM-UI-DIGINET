import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { provideIcons } from '@ng-icons/core';
import { lucidePenLine } from '@ng-icons/lucide';
import {
  AppAlert,
  AppBadge,
  AppButton,
  AppConfirm,
  AppDataReady,
  AppDataState,
  AppEmptyState,
  AppKeyValue,
  type AppKeyValueItem,
  AppSection,
  AppSignatureImage,
  AppSignaturePad,
  AppToast,
  formatDateTime,
} from '@nova/app';
import { AuthStore } from '@nova/core/auth';
import type { TicketDetalle } from '@nova/core/tickets';
import { type Conformidad, RESULTADO_CONFORMIDAD } from '../data-access/boleta-conformidad.models';
import { injectConformidades, injectFirmarComoTecnico, injectSolicitarConformidad } from '../data-access/boleta-conformidad.queries';

/**
 * Conformidad del trabajo: se solicita, el técnico asignado firma aquí mismo y quedan los ciclos
 * anteriores. La firma del cliente todavía no existe en el servidor.
 */
@Component({
  selector: 'nv-ticket-conformidad',
  imports: [AppDataState, AppDataReady, AppSection, AppEmptyState, AppAlert, AppBadge, AppButton, AppKeyValue, AppSignaturePad, AppSignatureImage],
  providers: [provideIcons({ lucidePenLine })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex min-w-0 flex-col gap-4' },
  template: `
    <app-data-state [query]="conformidades" loadingShape="block" [empty]="false">
      <ng-template appDataReady>
        <div class="flex flex-col gap-4">
          @if (actual(); as c) {
            <app-section title="Conformidad actual">
              <app-badge appSectionActions [tone]="estilo[c.resultado].tone" [dot]="true">{{ estilo[c.resultado].label }}</app-badge>
              <app-key-value [items]="datos()" />
              <div class="flex flex-col gap-2">
                <h3 class="text-sm font-semibold">Firma del técnico</h3>
                @if (firmaTecnico(); as f) {
                  @if (f.media.cdnUrl) {
                    <app-signature-image [src]="f.media.cdnUrl" [alt]="'Firma de ' + f.nombreFirmante" />
                  }
                  <p class="text-muted-foreground text-xs">{{ f.nombreFirmante }} · {{ fecha(f.firmadoEn) }}</p>
                } @else if (puedeFirmar()) {
                  <app-signature-pad label="Tu firma" [(value)]="firma" [disabled]="firmar.isPending()" />
                  <app-button class="self-start" leftIcon="lucidePenLine" [disabled]="!firma()" [loading]="firmar.isPending()" (click)="guardarFirma(c)">
                    Guardar mi firma
                  </app-button>
                } @else {
                  <p class="text-muted-foreground text-sm">{{ quienFirma() }}</p>
                }
              </div>
              <p class="text-muted-foreground text-xs">La firma del cliente todavía no se puede registrar desde el sistema.</p>
            </app-section>
          } @else {
            <app-empty-state icon="lucidePenLine" title="Sin solicitud de conformidad" [description]="motivo() ?? 'Pídela cuando el trabajo esté terminado.'">
              @if (!motivo()) {
                <app-button appEmptyActions [loading]="solicitar.isPending()" (click)="pedir()">Solicitar conformidad</app-button>
              }
            </app-empty-state>
          }

          @if (actual() && actual()?.resultado !== 'PENDIENTE') {
            @if (motivo(); as texto) {
              <app-alert tone="info">{{ texto }}</app-alert>
            } @else {
              <app-button class="self-start" variant="outline" [loading]="solicitar.isPending()" (click)="pedir()">Solicitar otra conformidad</app-button>
            }
          }

          @if (anteriores().length) {
            <app-section title="Anteriores">
              <ul class="flex flex-col divide-y">
                @for (c of anteriores(); track c.id) {
                  <li class="flex items-center justify-between gap-3 py-2 text-sm first:pt-0 last:pb-0">
                    <span class="tabular-nums">{{ fecha(c.creadoEn) }}</span>
                    <app-badge [tone]="estilo[c.resultado].tone">{{ estilo[c.resultado].label }}</app-badge>
                  </li>
                }
              </ul>
            </app-section>
          }
        </div>
      </ng-template>
    </app-data-state>
  `,
})
export class TicketConformidad {
  readonly ticket = input.required<TicketDetalle>();
  /** Lo dibujado y sin guardar. Lo guarda la página: cambiar de pestaña no lo borra. */
  readonly firma = model<File | null>(null);

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly sesion = inject(AuthStore);
  protected readonly conformidades = injectConformidades(() => this.ticket().id);
  protected readonly solicitar = injectSolicitarConformidad();
  protected readonly firmar = injectFirmarComoTecnico();
  protected readonly estilo = RESULTADO_CONFORMIDAD;
  protected readonly fecha = formatDateTime;

  protected readonly actual = computed(() => this.conformidades.data()?.conformidades.at(-1) ?? null);
  protected readonly anteriores = computed(() => (this.conformidades.data()?.conformidades ?? []).slice(0, -1).reverse());
  protected readonly firmaTecnico = computed(() => this.actual()?.firmas.find((f) => f.tipo === 'TECNICO') ?? null);
  protected readonly puedeFirmar = computed(() => {
    const c = this.actual();
    return !!c && c.resultado !== 'REQUIERE_RETRABAJO' && c.tecnicoAsignadoId !== null && c.tecnicoAsignadoId === this.sesion.user()?.id;
  });

  /** Por qué no se puede pedir una; `null` si se puede. Sin técnico principal quedaría sin quién firme. */
  protected readonly motivo = computed(() => {
    if (this.ticket().estado === 'CANCELADA') return 'El ticket está cancelado.';
    return this.ticket().tecnico ? null : 'Primero asigna un técnico principal: es quien firma.';
  });

  protected readonly quienFirma = computed(() => {
    const c = this.actual();
    if (c?.resultado === 'REQUIERE_RETRABAJO') return 'Se pidió retrabajo: ya no se firma.';
    return c?.tecnicoAsignado ? `Pendiente: la firma ${c.tecnicoAsignado.nombre} desde su sesión.` : 'Se pidió sin técnico asignado.';
  });

  protected readonly datos = computed<AppKeyValueItem[]>(() => {
    const c = this.actual();
    if (!c) return [];
    const items: AppKeyValueItem[] = [
      { label: 'Solicitada', value: c.creadoEn, kind: 'datetime' },
      { label: 'Solicitada por', value: c.creadoPor?.nombre },
      { label: 'Técnico que firma', value: c.tecnicoAsignado?.nombre },
    ];
    return c.respondidoEn ? [...items, { label: 'Respondida', value: c.respondidoEn, kind: 'datetime' }] : items;
  });

  protected async pedir(): Promise<void> {
    const ok = await this.confirm.ask({
      title: '¿Solicitar la conformidad?',
      description: `Quedará pendiente de la firma de ${this.ticket().tecnico?.nombre}.`,
      confirmLabel: 'Solicitar conformidad',
    });
    if (ok) this.solicitar.mutate(this.ticket().id, { onSuccess: () => this.toast.success('Conformidad solicitada') });
  }

  protected async guardarFirma(conformidad: Conformidad): Promise<void> {
    const firma = this.firma();
    if (!firma) return;
    const ok = await this.confirm.ask({ title: '¿Guardar tu firma?', description: 'Una vez guardada no se puede cambiar.', confirmLabel: 'Guardar mi firma' });
    if (!ok) return;
    this.firmar.mutate(
      { conformidadId: conformidad.id, firma },
      {
        onSuccess: () => {
          this.firma.set(null);
          this.toast.success('Firma guardada');
        },
      },
    );
  }
}
