import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppSecretValue } from './app-secret-value';

@Component({ imports: [AppSecretValue], template: `<app-secret-value [value]="valor()" />` })
class Host {
  readonly valor = signal<string | null>('clave-123');
}

describe('AppSecretValue', () => {
  function setup() {
    TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] });
    const fixture = TestBed.createComponent(Host);
    return fixture;
  }

  it('oculta el valor hasta pulsar el ojo', async () => {
    const fixture = setup();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('clave-123');
    (el.querySelector('button[aria-label="Mostrar"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(el.textContent).toContain('clave-123');
    expect(el.querySelector('button[aria-label="Ocultar"]')).not.toBeNull();
  });

  it('sin valor muestra una raya y ningún botón', async () => {
    const fixture = setup();
    fixture.componentInstance.valor.set(null);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent?.trim()).toBe('—');
    expect(el.querySelector('button')).toBeNull();
  });
});
