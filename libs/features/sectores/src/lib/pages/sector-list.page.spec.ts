import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { API_BASE_URL } from '@nova/core/http';
import type { Sector } from '../data-access/sectores.models';
import { sectorBody, sectorCambios, sectorFormValue } from '../ui/sector-form';
import { SectorListPage } from './sector-list.page';

@Component({ template: '' })
class Vacia {}

const SECTOR: Sector = {
  id: 4,
  nombre: 'Centro',
  descripcion: 'Casco urbano',
  municipio: { id: 20, nombre: 'Jacaltenango' },
  departamento: { id: 13, nombre: 'Huehuetenango' },
  creadoEn: '2026-11-01T15:00:00.000Z',
  actualizadoEn: '2026-11-01T15:00:00.000Z',
  clientes: 12,
  eliminable: false,
};

describe('Sectores', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'sectores', component: SectorListPage },
          { path: '**', component: Vacia },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrir(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  const urls = () => http.match(() => true).map((r) => r.request.urlWithParams).sort();

  it('pide la primera página ordenada por nombre, sin parámetros vacíos', async () => {
    await abrir('/sectores');
    expect(urls()).toEqual(['/api/sector?page=1&limit=10&sortBy=nombre&sortDir=asc', '/api/ubicacion/departamentos'].sort());
  });

  it('los filtros de la URL viajan al servidor y un orden desconocido se descarta', async () => {
    await abrir('/sectores?departamentoId=13&municipioId=20&search=cen&sortBy=clientes&sortDir=desc&page=2');
    const lista = http.expectOne((r) => r.url === '/api/sector').request.params;
    expect(Object.fromEntries(lista.keys().map((k) => [k, lista.get(k)]))).toEqual({
      departamentoId: '13',
      municipioId: '20',
      search: 'cen',
      sortBy: 'nombre',
      sortDir: 'asc',
      page: '2',
      limit: '10',
    });
    expect(urls()).toContain('/api/ubicacion/municipios?departamentoId=13');
  });

  it('editar envía solo lo que cambió; vaciar la descripción la quita', () => {
    const value = sectorFormValue(SECTOR);
    expect(sectorCambios(SECTOR, value)).toEqual({});
    expect(sectorCambios(SECTOR, { ...value, nombre: ' Centro II ', descripcion: '  ' })).toEqual({
      nombre: 'Centro II',
      descripcion: null,
    });
  });

  it('el alta no envía la descripción vacía ni el departamento', () => {
    expect(sectorBody({ departamentoId: 13, municipioId: 20, nombre: ' Norte ', descripcion: '' })).toEqual({
      nombre: 'Norte',
      municipioId: 20,
    });
  });
});
