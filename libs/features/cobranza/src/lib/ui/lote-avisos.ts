import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AppAlert } from '@nova/app';
import type { LoteCorte } from '../data-access/lotes.models';

/** Qué significa el estado del lote y qué va a pasar. Una sola alerta a la vez. */
@Component({
  selector: 'nv-lote-avisos',
  imports: [AppAlert],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block empty:hidden' },
  template: `
    @let l = lote();
    @if (l.modo === 'SIMULACION') {
      <app-alert tone="info">Lista de simulación: muestra a quién se cortaría, sin tocar a nadie.</app-alert>
    } @else if (corteApagado() && (l.estado === 'PENDIENTE_APROBACION' || l.estado === 'APROBADO')) {
      <app-alert tone="warning">El corte está apagado en el servidor: aunque el lote esté aprobado, no se corta a nadie.</app-alert>
    } @else if (l.estado === 'PENDIENTE_APROBACION') {
      <app-alert tone="warning">No se corta a nadie hasta que se apruebe. Si nadie lo aprueba, mañana vence solo.</app-alert>
    } @else if (l.estado === 'APROBADO') {
      <app-alert tone="info">Aprobado: se corta en el siguiente repaso, entre las 10:00 y las 18:00.</app-alert>
    } @else if (l.estado === 'COMPLETADO_CON_PENDIENTES') {
      <app-alert tone="warning">Quedaron clientes sin cortar. Revisa la observación de cada uno: se pueden reintentar o excluir.</app-alert>
    }
  `,
})
export class LoteAvisos {
  readonly lote = input.required<LoteCorte>();
  readonly corteApagado = input(false);
}
