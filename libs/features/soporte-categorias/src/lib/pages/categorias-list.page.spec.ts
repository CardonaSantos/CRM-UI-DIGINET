import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { API_BASE_URL } from '@nova/core/http';
import type { SolucionTicket } from '../data-access/categorias.models';
import { avisoEliminar } from '../ui/categorias-lista';
import { nombreDuplicado, solucionBody, solucionCambios, solucionFormValue } from '../ui/categoria-form';
import { CategoriasListPage } from './categorias-list.page';

@Component({ template: '' })
class Vacia {}

const SOLUCION: SolucionTicket = {
  id: 3,
  nombre: 'Reinicio de equipo',
  descripcion: 'Apagar y encender',
  tickets: 4,
  creadoEn: '2026-11-01T15:00:00.000Z',
};

describe('Categorías de soporte', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'soporte/categorias', component: CategoriasListPage },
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

  const urls = () => http.match(() => true).map((r) => r.request.urlWithParams);

  it('abre en etiquetas, por nombre, y no pide las soluciones', async () => {
    await abrir('/soporte/categorias');
    expect(urls()).toEqual(['/api/ticket-etiqueta?page=1&limit=10&sortBy=nombre&sortDir=asc']);
  });

  it('la pestaña, la búsqueda y el orden salen de la URL', async () => {
    await abrir('/soporte/categorias?tab=soluciones&search=rein&sortBy=creadoEn&sortDir=desc&page=2');
    const peticion = http.expectOne((r) => r.url === '/api/ticket-solucion').request;
    expect(Object.fromEntries(peticion.params.keys().map((k) => [k, peticion.params.get(k)]))).toEqual({
      search: 'rein',
      sortBy: 'creadoEn',
      sortDir: 'desc',
      page: '2',
      limit: '10',
    });
    http.expectNone((r) => r.url === '/api/ticket-etiqueta');
  });

  it('editar una solución envía solo lo que cambió; vaciar la descripción la quita', () => {
    const value = solucionFormValue(SOLUCION);
    expect(solucionCambios(SOLUCION, value)).toEqual({});
    expect(solucionCambios(SOLUCION, { nombre: ' Reinicio ', descripcion: '  ' })).toEqual({
      nombre: 'Reinicio',
      descripcion: null,
    });
    expect(solucionBody({ nombre: ' Cambio de cable ', descripcion: '' })).toEqual({ nombre: 'Cambio de cable' });
  });

  it('solo el nombre repetido se marca en el campo', () => {
    const error = (codigo: string) =>
      new HttpErrorResponse({ status: 409, error: { statusCode: 409, codigo, message: 'Ya existe' } });
    expect(nombreDuplicado(error('ETIQUETA_TICKET_NOMBRE_DUPLICADO'))).toBe('Ya existe');
    expect(nombreDuplicado(error('ETIQUETA_TICKET_NO_ENCONTRADA'))).toBeNull();
  });

  it('al eliminar se dice qué pasa con los tickets', () => {
    expect(avisoEliminar(0)).not.toContain('ticket');
    expect(avisoEliminar(1)).toContain('El ticket que la usa la conserva');
    expect(avisoEliminar(12)).toContain('Los 12 tickets');
  });
});
