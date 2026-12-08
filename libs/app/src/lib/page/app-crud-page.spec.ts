import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { Breakpoints } from '../core/breakpoints';
import { KIT_ICONS } from '../icons';
import { AppButton } from '../primitives/app-button';
import { appColumns, numberColumn } from '../table/table-features';
import { AppCrudPage } from './app-crud-page';
import { AppPageFilters } from './app-page';

interface Fila {
  nombre: string;
  clientes: number;
}

@Component({
  imports: [AppCrudPage, AppPageFilters, AppButton],
  template: `
    <app-crud-page
      title="Sectores"
      backLink="/"
      createLabel="Nuevo sector"
      [breadcrumbs]="[{ label: 'Sectores' }]"
      [data]="data()"
      [columns]="columns"
      [exportable]="false"
    >
      <p appPageFilters class="filtro">Departamento</p>
      <app-button appEmptyActions>Limpiar filtros</app-button>
    </app-crud-page>
  `,
})
class CrudHost {
  data = signal<Fila[]>([]);
  private readonly col = appColumns<Fila>();
  columns = [
    this.col.accessor('nombre', { header: 'Sector' }),
    numberColumn<Fila>('clientes', 'Clientes', (f) => f.clientes, {
      link: (f) => (f.clientes ? { path: '/clientes', queryParams: { sectorId: 7 } } : null),
    }),
  ];
}

async function setup(mobile: boolean) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideIcons(KIT_ICONS),
      { provide: Breakpoints, useValue: { isMobile: signal(mobile), isDesktop: signal(!mobile) } },
    ],
  });
  const fixture = TestBed.createComponent(CrudHost);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('app-crud-page', () => {
  it('pone volver, migas, filtros y alta en una sola barra', async () => {
    const { el } = await setup(false);
    const barra = el.querySelector('header') as HTMLElement;
    expect(barra.querySelector('button[aria-label="Volver"]')).not.toBeNull();
    expect(barra.querySelector('nav[aria-label]')?.textContent).toContain('Sectores');
    expect(barra.querySelector('.filtro')).not.toBeNull();
    expect(barra.textContent).toContain('Nuevo sector');
    // Con migas a la vista el título queda solo para lectores de pantalla.
    expect(el.querySelector('h1')?.classList).toContain('sr-only');
    expect(el.querySelector('app-empty-state')?.textContent).toContain('Limpiar filtros');
  });

  it('en móvil no hay migas: se ve el título y los filtros van en un botón', async () => {
    const { el } = await setup(true);
    expect(el.querySelector('nav[aria-label]')).toBeNull();
    expect(el.querySelector('h1')?.classList).not.toContain('sr-only');
    expect(el.querySelector('header')?.textContent).toContain('Filtros');
    expect(el.querySelector('header .filtro')).toBeNull();
  });

  it('una cifra con destino es un enlace; en cero es texto', async () => {
    const { fixture, el } = await setup(false);
    fixture.componentInstance.data.set([
      { nombre: 'Centro', clientes: 3 },
      { nombre: 'Norte', clientes: 0 },
    ]);
    await fixture.whenStable();
    const enlaces = [...el.querySelectorAll('tbody a')];
    expect(enlaces.map((a) => a.getAttribute('href'))).toEqual(['/clientes?sectorId=7']);
  });
});
