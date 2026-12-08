import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { AppAlert, AppDrawer, AppKeyValue, type AppKeyValueItem, AppSection, AppStack } from '@nova/app';
import { fromDayString } from '@nova/shared/util';
import type { Ejecucion } from '../data-access/tareas.models';
import { ESTADO_EJECUCION, ORIGEN_EJECUCION, nombreDato, nombreTarea, valorDato } from './tarea-datos';

/** Lo que hizo una ejecución: cifras, errores del servidor y los elementos que fallaron. */
@Component({
  selector: 'nv-ejecucion-detalle',
  imports: [AppDrawer, AppStack, AppKeyValue, AppSection, AppAlert],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-drawer [title]="titulo()" side="right" size="form" [padded]="true" [(open)]="open">
      @if (ejecucion(); as e) {
        <app-stack gap="md">
          @if (e.abandonada) {
            <app-alert tone="danger" title="Quedó abandonada">
              El proceso se detuvo a la mitad y ya nadie la atiende. El servidor la retomará en el siguiente intento.
            </app-alert>
          }
          @if (e.errorMensaje) {
            <app-alert tone="danger" [title]="e.errorCodigo ?? 'Falló'">{{ e.errorMensaje }}</app-alert>
          }
          <app-key-value [items]="datos()" [columns]="2" />
          @if (resumen().length) {
            <app-section title="Resumen">
              <app-key-value [items]="resumen()" [columns]="2" />
            </app-section>
          }
          @if (e.resumen?.erroresDetalle?.length) {
            <app-section title="Elementos que fallaron">
              <ul class="text-sm">
                @for (f of e.resumen!.erroresDetalle; track $index) {
                  <li class="flex justify-between gap-3 border-b py-1.5 last:border-0">
                    <span class="font-mono">{{ f.referencia }}</span>
                    <span class="text-muted-foreground">{{ f.codigo }}</span>
                  </li>
                }
              </ul>
              @if (e.resumen!.erroresOmitidos > 0) {
                <p class="text-muted-foreground mt-2 text-sm">Y {{ e.resumen!.erroresOmitidos }} más que no entraron al detalle.</p>
              }
            </app-section>
          }
        </app-stack>
      }
    </app-drawer>
  `,
})
export class EjecucionDetalle {
  readonly ejecucion = input<Ejecucion | null>(null);
  readonly zona = input<string | null>(null);
  readonly open = model(false);

  protected readonly titulo = computed(() => {
    const e = this.ejecucion();
    return e ? nombreTarea(e.tarea) : 'Ejecución';
  });

  protected readonly datos = computed((): AppKeyValueItem[] => {
    const e = this.ejecucion();
    if (!e) return [];
    return [
      { label: 'Estado', value: e.abandonada ? 'Abandonada' : ESTADO_EJECUCION[e.estado].label },
      { label: 'Origen', value: ORIGEN_EJECUCION[e.origen] },
      { label: 'Día operativo', value: fromDayString(e.fechaOperativa), kind: 'date' },
      { label: 'Zona', value: this.zona() ?? '—' },
      { label: 'Intentos', value: e.intentos },
      { label: 'Procesados', value: e.procesados },
      { label: 'Errores', value: e.errores },
      { label: 'Inició', value: e.iniciadaEn, kind: 'datetime' },
      { label: 'Terminó', value: e.finalizadaEn, kind: 'datetime' },
      { label: 'Siguiente intento', value: e.siguienteIntentoEn, kind: 'datetime' },
    ];
  });

  protected readonly resumen = computed((): AppKeyValueItem[] =>
    Object.entries(this.ejecucion()?.resumen?.datos ?? {}).map(([clave, valor]) => ({ label: nombreDato(clave), value: valorDato(valor) })),
  );
}
