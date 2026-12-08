import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { API_BASE_URL } from '@nova/core/http';
import { FacturacionApi } from '../data-access/facturacion.api';
import { FACTURAS_ELIMINADAS_ROUTES, FACTURAS_ROUTES } from '../facturacion.routes';

@Component({ template: '' })
class Vacia {}

describe('Facturación', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'facturas', children: FACTURAS_ROUTES },
            { path: 'facturas-eliminadas', children: FACTURAS_ELIMINADAS_ROUTES },
            { path: '**', component: Vacia },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function pedida(url: string, ruta: string): Promise<URLSearchParams> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await new Promise((r) => setTimeout(r, 10));
    const todas = http.match(() => true).map((r) => r.request.urlWithParams);
    const hallada = todas.find((u) => u.split('?')[0] === ruta);
    expect(hallada, todas.join('\n')).toBeDefined();
    return new URL(hallada ?? '', 'http://x').searchParams;
  }

  it('la lista envía los filtros de la URL y nunca `sortBy`', async () => {
    const q = await pedida(
      '/facturas?mes=2026-03&estado=PENDIENTE&zonaId=2&cobradorId=5&pagoDesde=2026-03-01&pagoHasta=2026-03-01&sortBy=creadoEn&sortDir=asc',
      '/api/facturacion/facturacion-to-table',
    );
    expect(q.get('mes')).toBe('2026-03');
    expect(q.get('estado')).toBe('PENDIENTE');
    expect(q.get('zonaId')).toBe('2');
    expect([q.get('cobradorId'), q.get('pagoDesde'), q.get('pagoHasta')]).toEqual(['5', '2026-03-01', '2026-03-01']);
    expect(q.get('sortDir')).toBe('asc');
    expect(q.has('sortBy')).toBe(false);
    expect(q.has('search')).toBe(false);
  });

  it('lo que no se entiende de la URL no llega al servidor', async () => {
    const q = await pedida('/facturas?mes=2026-13&estado=OTRA&sortBy=saldo&sortDir=asc', '/api/facturacion/facturacion-to-table');
    expect(['mes', 'estado', 'sortBy', 'sortDir'].filter((campo) => q.has(campo))).toEqual([]);
  });

  it('el Excel lleva los filtros de la lista, sin paginar', () => {
    const api = TestBed.inject(FacturacionApi);
    api.excel({ page: 3, limit: 10, sortDir: 'asc', search: 'MICLAVE', cobradorId: 5, estado: null }).subscribe();
    const pedido = http.expectOne((r) => r.url === '/api/facturacion/facturas-excel');
    expect(pedido.request.params.keys().sort()).toEqual(['cobradorId', 'search']);
    expect(pedido.request.responseType).toBe('blob');
  });

  it('la bitácora solo pide página y búsqueda', async () => {
    const q = await pedida('/facturas-eliminadas?search=duplicada&sortDir=asc', '/api/factura-eliminacion');
    expect([...q.keys()].sort()).toEqual(['limit', 'page', 'search']);
  });
});
