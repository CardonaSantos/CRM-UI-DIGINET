import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AppBadge, AppKeyValue, type AppKeyValueItem, formatDate } from '@nova/app';
import { type CorteZona, MODO_CORTE } from '../data-access/zonas.models';

export function datosCorte(corte: CorteZona): AppKeyValueItem[] {
  return [
    { label: 'Facturas vencidas', value: corte.facturasVencidas ?? '—' },
    { label: 'Días de gracia', value: corte.diasGracia ?? '—' },
    { label: 'Reintentos', value: corte.maxReintentos },
    { label: 'En este modo desde', value: corte.modoDesde ? formatDate(corte.modoDesde) : '—' },
  ];
}

/** El corte vigente de la zona, de solo lectura. */
@Component({
  selector: 'nv-corte-resumen',
  imports: [AppBadge, AppKeyValue],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col items-start gap-3' },
  template: `
    <app-badge [tone]="estilo().tone">{{ estilo().label }}</app-badge>
    <p class="text-muted-foreground text-sm">{{ estilo().descripcion }}</p>
    <app-key-value class="w-full" [items]="datos()" />
  `,
})
export class CorteResumen {
  readonly corte = input.required<CorteZona>();

  protected readonly estilo = computed(() => MODO_CORTE[this.corte().modo]);
  protected readonly datos = computed(() => datosCorte(this.corte()));
}
