import { ChangeDetectionStrategy, Component, input, linkedSignal, model } from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { HlmInput } from '@nova/ui/input';
import { AppControlBase } from './control-base';
import { AppDatePicker } from './app-date-picker';

const dos = (n: number) => String(n).padStart(2, '0');
const horaDe = (d: Date) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;

/** Junta el día elegido con la hora `HH:mm`, en la hora del equipo. */
export function unirFechaHora(dia: Date, hora: string): Date {
  const [h, m] = hora.split(':').map(Number);
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), h, m);
}

/**
 * Día y hora (programar una visita). Valor `Date | null`: el calendario del kit y la hora
 * nativa, que en el teléfono abre su propio selector. Sin día no hay valor.
 */
@Component({
  selector: 'app-datetime-picker',
  imports: [AppDatePicker, HlmInput],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'grid w-full grid-cols-[minmax(0,1fr)_8rem] gap-2' },
  template: `
    <app-date-picker
      class="min-w-0"
      [inputId]="controlId()"
      [value]="value()"
      [minDate]="minDate()"
      [placeholder]="placeholder()"
      [disabled]="disabled() || readonly()"
      [invalid]="invalid()"
      [touched]="touched()"
      (valueChange)="elegirDia($event)"
      (touch)="touch.emit()"
    />
    <input
      hlmInput
      type="time"
      class="tabular-nums"
      [attr.aria-label]="etiquetaHora()"
      [value]="hora()"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [forceInvalid]="showInvalid()"
      [attr.aria-invalid]="showInvalid() || null"
      (input)="elegirHora($any($event.target).value)"
      (blur)="touch.emit()"
    />
  `,
})
export class AppDatetimePicker extends AppControlBase implements FormValueControl<Date | null> {
  readonly value = model<Date | null>(null);
  readonly minDate = input<Date>();
  readonly placeholder = input('Seleccionar día');
  /** Hora que se propone al elegir el día sin haber escrito una. */
  readonly horaInicial = input('08:00');
  readonly etiquetaHora = input('Hora');

  protected readonly hora = linkedSignal<Date | null, string>({
    source: () => this.value(),
    computation: (valor, previo) => (valor ? horaDe(valor) : (previo?.value ?? '')),
  });

  protected elegirDia(dia: Date | null): void {
    if (!dia) return this.value.set(null);
    const hora = this.hora() || this.horaInicial();
    this.hora.set(hora);
    this.value.set(unirFechaHora(dia, hora));
  }

  protected elegirHora(hora: string): void {
    this.hora.set(hora);
    const dia = this.value();
    // Una hora a medio escribir llega vacía: se conserva el valor anterior.
    if (dia && hora) this.value.set(unirFechaHora(dia, hora));
  }
}
