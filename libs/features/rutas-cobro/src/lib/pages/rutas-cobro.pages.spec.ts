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
import { RUTAS_COBRO_ROUTES } from '../rutas-cobro.routes';

@Component({ template: '' })
class Vacia {}

describe('Rutas de cobro', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'rutas-cobro', children: RUTAS_COBRO_ROUTES },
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
  });

  async function pedidas(url: string): Promise<string[]> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await new Promise((r) => setTimeout(r, 10));
    return TestBed.inject(HttpTestingController)
      .match(() => true)
      .map((r) => r.request.urlWithParams);
  }

  const parametros = (todas: string[], ruta: string) => {
    const hallada = todas.find((u) => u.split('?')[0] === ruta);
    expect(hallada, todas.join('\n')).toBeDefined();
    return new URL(hallada ?? '', 'http://x').searchParams;
  };

  it('sin vista en la URL pide las rutas abiertas, y `vista` no viaja al servidor', async () => {
    const todas = await pedidas('/rutas-cobro?cobradorId=4');
    const lista = parametros(todas, '/api/ruta-cobro');
    expect(lista.getAll('estados')).toEqual(['ACTIVO', 'ASIGNADA', 'EN_CURSO']);
    expect(lista.get('cobradorId')).toBe('4');
    expect(lista.has('vista')).toBe(false);
    expect(parametros(todas, '/api/ruta-cobro/contadores').toString()).toBe('cobradorId=4');
  });

  it('`asignadas` no se confunde con el id de una ruta', async () => {
    expect(await pedidas('/rutas-cobro/asignadas')).toEqual([]);
  });
});
