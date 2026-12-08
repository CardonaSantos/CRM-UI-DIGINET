import { TestBed } from '@angular/core/testing';
import { AppPrintSheet } from './app-print-sheet';

describe('app-print-sheet', () => {
  const reglas = () => [...document.head.querySelectorAll('style')].map((s) => s.textContent ?? '').filter((t) => t.includes('@page'));

  it('en carta no cambia la página; como ticket la deja sin márgenes mientras exista', async () => {
    const fixture = TestBed.createComponent(AppPrintSheet);
    await fixture.whenStable();
    expect(reglas()).toEqual([]);

    fixture.componentRef.setInput('format', 'ticket');
    await fixture.whenStable();
    expect(reglas()).toEqual(['@media print { @page { margin: 0; } }']);
    const clases = (fixture.nativeElement as HTMLElement).className.split(' ');
    expect(clases).toContain('w-[80mm]');
    expect(clases).not.toContain('w-full');

    window.dispatchEvent(new Event('beforeprint'));
    expect(reglas()).toHaveLength(1);

    fixture.destroy();
    expect(reglas()).toEqual([]);
  });

  it('media carta fija la página a 5.5 × 8.5 in y el rollo de 56 mm es más angosto', async () => {
    const fixture = TestBed.createComponent(AppPrintSheet);
    fixture.componentRef.setInput('format', 'media-carta');
    await fixture.whenStable();
    expect(reglas()).toEqual(['@media print { @page { size: 5.5in 8.5in; margin: 8mm; } }']);
    expect((fixture.nativeElement as HTMLElement).className).toContain('w-[139.7mm]');

    fixture.componentRef.setInput('format', 'ticket-56');
    await fixture.whenStable();
    expect(reglas()).toEqual(['@media print { @page { margin: 0; } }']);
    expect((fixture.nativeElement as HTMLElement).className).toContain('w-[56mm]');

    fixture.destroy();
    expect(reglas()).toEqual([]);
  });
});
