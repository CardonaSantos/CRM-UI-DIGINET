import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { injectUrlList } from './url-list';
import { urlDay, urlEnum, urlId, urlIds } from './url-params';
import { injectUrlTab } from './url-state';

@Component({ template: '' })
class ListHost {
  list = injectUrlList({ zonaId: urlId(), tecnicoIds: urlIds(), estado: urlEnum(['ACTIVO', 'MOROSO']), desde: urlDay() });
  tab = injectUrlTab(['datos', 'pagos']);
}

describe('estado en la URL', () => {
  async function open(url: string) {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'x', component: ListHost }])] });
    const harness = await RouterTestingHarness.create();
    const host = await harness.navigateByUrl(url, ListHost);
    const router = TestBed.inject(Router);
    const settle = async () => {
      await Promise.resolve();
      await harness.fixture.whenStable();
    };
    return { host, router, settle };
  }

  it('lee la URL con tipos y descarta lo que no entiende', async () => {
    const { host } = await open('/x?page=3&zonaId=7&tecnicoIds=1&tecnicoIds=2&estado=HACKER&desde=2026-02-31');
    expect(host.list.query()).toMatchObject({ page: 3, limit: 10, zonaId: 7, tecnicoIds: [1, 2], estado: null, desde: null });
    expect(host.list.pagination()).toEqual({ pageIndex: 2, pageSize: 10 });
    expect(host.list.activeFilters()).toBe(2);
  });

  it('junta cambios simultáneos, vuelve a la página 1 y no escribe valores por defecto', async () => {
    const { host, router, settle } = await open('/x?page=4');

    host.list.patch({ estado: 'MOROSO' });
    host.list.setSearch('ana');
    expect(host.list.query().estado).toBe('MOROSO'); // visible antes de navegar
    await settle();

    expect(router.url).toBe('/x?estado=MOROSO&search=ana');
    host.list.reset();
    await settle();
    expect(router.url).toBe('/x');
  });

  it('el orden y la pestaña van en la URL; al cambiar de pestaña se limpia la página', async () => {
    const { host, router, settle } = await open('/x');

    host.list.setSorting([{ id: 'nombre', desc: true }]);
    await settle();
    expect(router.url).toBe('/x?sortBy=nombre&sortDir=desc');

    host.tab.set('pagos');
    await settle();
    expect(host.tab.value()).toBe('pagos');
    expect(router.url).toBe('/x?tab=pagos');
  });
});
