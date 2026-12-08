import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppSegmented } from '../primitives/app-segmented';
import { AppCombobox } from './app-combobox';

@Component({
  imports: [AppCombobox, AppSegmented],
  template: `
    <app-combobox [options]="opciones" [limit]="3" [(search)]="busqueda" />
    <app-segmented ariaLabel="Bandeja" [options]="bandejas" [value]="'a'" />
  `,
})
class Host {
  readonly opciones = Array.from({ length: 10 }, (_, i) => ({ value: i, label: i === 9 ? 'José Pérez' : `Registro ${i}` }));
  readonly busqueda = signal('');
  readonly bandejas = [
    { value: 'a', label: 'Activos', badge: 0 },
    { value: 'b', label: 'Todos' },
  ];
}

describe('catálogos grandes y contadores', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  it('con `limit` solo prepara las primeras coincidencias y busca sin acentos en todas', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const combo = fixture.debugElement.children[0].componentInstance as unknown as {
      shown: () => { label: string }[];
      sobrantes: () => number;
    };
    expect(combo.shown().length).toBe(3);
    expect(combo.sobrantes()).toBe(7);

    fixture.componentInstance.busqueda.set('jose');
    await fixture.whenStable();
    expect(combo.shown().map((o) => o.label)).toEqual(['José Pérez']);
    expect(combo.sobrantes()).toBe(0);
  });

  it('app-segmented muestra el contador, también cuando es cero', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const botones = [...(fixture.nativeElement as HTMLElement).querySelectorAll('app-segmented button')];
    expect(botones.map((b) => b.textContent?.replace(/\s+/g, ' ').trim())).toEqual(['Activos 0', 'Todos']);
  });
});
