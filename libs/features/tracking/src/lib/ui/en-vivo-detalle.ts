import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { AppBadge, AppButton, AppCard, AppKeyValue, type AppKeyValueItem, formatTime } from '@nova/app';
import { SENAL, haceCuanto, minutosSinPunto, senalDe } from './en-vivo-datos';
import { nombreRol } from './jornada-datos';
import type { TecnicoEnVivo } from '../data-access/tracking.models';

/** El técnico elegido en el mapa o en la lista. */
@Component({
  selector: 'nv-en-vivo-detalle',
  imports: [AppCard, AppKeyValue, AppBadge, AppButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
  template: `
    <app-card [title]="tecnico().tecnico.nombre">
      <div class="flex flex-col gap-3">
        <div>
          <app-badge [tone]="estado().tone" [dot]="true">{{ estado().label }}</app-badge>
        </div>
        <app-key-value [items]="datos()" [columns]="2" />
        <div>
          <app-button variant="outline" (click)="verJornada.emit(tecnico().tracking.asistenciaId)">Ver la jornada de hoy</app-button>
        </div>
      </div>
    </app-card>
  `,
})
export class EnVivoDetalle {
  readonly tecnico = input.required<TecnicoEnVivo>();
  readonly ahora = input.required<number>();
  readonly verJornada = output<number>();

  protected readonly estado = computed(() => SENAL[senalDe(this.tecnico(), this.ahora())]);
  protected readonly datos = computed((): AppKeyValueItem[] => {
    const t = this.tecnico();
    const u = t.ubicacion;
    const tickets = t.actividad.ticketsEnProceso;
    return [
      { label: 'Rol', value: nombreRol(t.tecnico.rol) },
      { label: 'Teléfono', value: t.tecnico.telefono ?? '—' },
      { label: 'Último punto', value: u ? `${haceCuanto(minutosSinPunto(t, this.ahora()))} (${formatTime(u.recibidoEn)})` : 'Aún sin puntos' },
      { label: 'Batería', value: u?.bateria != null ? `${u.bateria}%` : '—' },
      { label: 'Precisión', value: u?.precision != null ? `${Math.round(u.precision)} m` : '—' },
      { label: 'Tickets en proceso', value: tickets.length ? tickets.map((x) => `#${x.id}${x.titulo ? ' ' + x.titulo : ''}`).join(', ') : 'Ninguno' },
    ];
  });
}
