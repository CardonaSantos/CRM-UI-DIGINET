import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { Breakpoints } from '../core/breakpoints';
import { KIT_ICONS } from '../icons';
import { AppSegmented } from '../primitives/app-segmented';
import { AppPage, AppPageTabs } from './app-page';

@Component({
  imports: [AppPage, AppPageTabs, AppSegmented],
  template: `
    <app-page title="Categorías" backLink="/">
      <app-segmented appPageTabs ariaLabel="Tipo" [options]="opciones" [(value)]="vista" />
    </app-page>
  `,
})
class Host {
  readonly opciones = [
    { value: 'a', label: 'Etiquetas' },
    { value: 'b', label: 'Soluciones' },
  ];
  readonly vista = signal('a');
}

async function setup(mobile: boolean) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIcons(KIT_ICONS),
      { provide: Breakpoints, useValue: { isMobile: signal(mobile), isDesktop: signal(!mobile) } },
    ],
  });
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const boton = (texto: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('header app-segmented button')].find(
      (b) => b.textContent?.trim() === texto,
    ) as HTMLButtonElement;
  return { fixture, el, boton };
}

describe('app-page con appPageTabs', () => {
  it('pone el selector en la barra y cambia de vista', async () => {
    const { fixture, boton } = await setup(false);
    boton('Soluciones').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.vista()).toBe('b');
    // Pulsar la que ya está marcada no la desmarca.
    boton('Soluciones').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.vista()).toBe('b');
  });

  it('en móvil baja a su propia línea', async () => {
    const { el } = await setup(true);
    const hueco = el.querySelector('header app-segmented')?.parentElement;
    expect(hueco?.classList).toContain('w-full');
    expect(hueco?.classList).toContain('order-last');
  });
});
