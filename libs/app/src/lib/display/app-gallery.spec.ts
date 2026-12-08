import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppGallery, type AppGalleryItem } from './app-gallery';

@Component({ imports: [AppGallery], template: `<app-gallery [items]="items" />` })
class Host {
  readonly items: AppGalleryItem[] = [
    { id: 1, src: '/a.jpg', title: 'Fachada', badge: 'Instalación' },
    { id: 2, src: '/b.jpg', title: 'Router', caption: 'Detrás del mueble' },
  ];
}

describe('AppGallery', () => {
  it('muestra una miniatura por imagen y abre el visor al pulsar', async () => {
    TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('li img')).toHaveLength(2);
    (el.querySelector('button[aria-label="Ver Fachada"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(document.body.querySelector('figure img')?.getAttribute('src')).toBe('/a.jpg');
  });

  it('el visor es un carrusel: flechas, teclado y miniaturas, con título y descripción', async () => {
    TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    (el.querySelector('button[aria-label="Ver Fachada"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const visor = () => document.body.querySelector('figure') as HTMLElement;
    expect(visor().textContent).toContain('1 de 2');

    (document.body.querySelector('button[aria-label="Siguiente"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(visor().textContent).toContain('Router');
    expect(visor().textContent).toContain('Detrás del mueble');
    expect(visor().textContent).toContain('2 de 2');

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await fixture.whenStable();
    expect(visor().textContent).toContain('1 de 2');

    (document.body.querySelector('button[aria-label="Ir a Router"]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(visor().textContent).toContain('2 de 2');
    expect(document.body.querySelector('button[aria-label="Pantalla completa"]')).not.toBeNull();
  });
});
