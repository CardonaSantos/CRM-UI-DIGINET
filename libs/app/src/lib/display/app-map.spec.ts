import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppMap } from './app-map';

@Component({ imports: [AppMap], template: `<app-map [latitud]="lat()" [longitud]="lng()" title="Casa" />` })
class Host {
  readonly lat = signal<number | null>(15.683623);
  readonly lng = signal<number | null>(-91.735316);
}

describe('AppMap', () => {
  it('incrusta el mapa del punto', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const frame = (fixture.nativeElement as HTMLElement).querySelector('iframe') as HTMLIFrameElement;
    expect(frame.getAttribute('src')).toContain('q=15.683623,-91.735316');
    expect(frame.title).toBe('Casa');
  });

  it('sin punto, o fuera de rango, no pinta nada', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.lat.set(null);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('iframe')).toBeNull();
    fixture.componentInstance.lat.set(95);
    await fixture.whenStable();
    expect(el.querySelector('iframe')).toBeNull();
  });
});
