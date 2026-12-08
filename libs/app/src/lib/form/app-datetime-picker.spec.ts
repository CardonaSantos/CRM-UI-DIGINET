import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppDatetimePicker, unirFechaHora } from './app-datetime-picker';

describe('app-datetime-picker', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  it('junta el día con la hora del equipo', () => {
    expect(unirFechaHora(new Date(2026, 11, 4), '14:30')).toEqual(new Date(2026, 11, 4, 14, 30));
  });

  it('cambiar la hora conserva el día y una hora vacía no borra nada', async () => {
    const fixture = TestBed.createComponent(AppDatetimePicker);
    fixture.componentRef.setInput('value', new Date(2026, 11, 4, 8, 0));
    await fixture.whenStable();
    const hora = (fixture.nativeElement as HTMLElement).querySelector('input[type="time"]') as HTMLInputElement;
    expect(hora.value).toBe('08:00');

    for (const valor of ['16:45', '']) {
      hora.value = valor;
      hora.dispatchEvent(new Event('input'));
    }
    expect(fixture.componentInstance.value()).toEqual(new Date(2026, 11, 4, 16, 45));
  });
});
