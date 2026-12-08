import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { AppConfirm, KIT_ICONS } from '@nova/app';
import { API_BASE_URL } from '@nova/core/http';
import type { MetaTicket } from '../data-access/soporte-metas.models';
import { SOPORTE_METAS_ROUTES } from '../soporte-metas.routes';
import { metaBody, metaCambios, metaValue } from '../ui/meta-form';
import { detalleDelDia, resueltosDe } from '../ui/metricas.charts';

@Component({ template: '' })
class Vacia {}

const META: MetaTicket = {
  id: 3,
  titulo: 'Diciembre',
  tecnico: { id: 8, nombre: 'Carlos López', activo: true, avatarUrl: null },
  fechaInicio: '2026-12-01',
  fechaFin: '2026-12-31',
  objetivo: 30,
  avance: 12,
  faltantes: 18,
  porcentaje: 40,
  estado: 'EN_CURSO',
  diasTotales: 31,
  diasTranscurridos: 3,
  proyeccion: 124,
  creadaEn: '2026-12-01T15:00:00.000Z',
  actualizadaEn: '2026-12-01T15:00:00.000Z',
};

describe('Metas de soporte', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'soporte/metas', children: SOPORTE_METAS_ROUTES },
            { path: '**', component: Vacia },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: AppConfirm, useValue: { ask: () => Promise.resolve(true) } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  const turno = () => new Promise((r) => setTimeout(r, 10));

  async function abrir(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    await turno();
    return harness;
  }

  it('la lista y sus totales se piden con los filtros de la URL', async () => {
    await abrir('/soporte/metas?estado=EN_CURSO&tecnicoId=8&desde=2026-12-01&hasta=2026-12-31&sortBy=avance&sortDir=desc');
    const pedidas = http.match(() => true).map((r) => r.request.urlWithParams);
    const de = (ruta: string) => new URL(pedidas.find((u) => u.split('?')[0] === ruta) ?? 'sin-pedir', 'http://x').searchParams;

    expect(de('/api/ticket-meta').getAll('estados')).toEqual(['EN_CURSO']);
    expect(de('/api/ticket-meta').get('sortBy')).toBe('avance');
    expect(de('/api/ticket-meta').has('search')).toBe(false);
    expect(de('/api/ticket-meta/contadores').get('tecnicoId')).toBe('8');
    expect(de('/api/ticket-meta/contadores').has('estados')).toBe(false);
    expect(de('/api/ticket-meta/contadores').has('page')).toBe(false);
  });

  it('las métricas piden el mes de la URL y no la lista de metas', async () => {
    await abrir('/soporte/metas?tab=metricas&mes=2026-11');
    const pedidas = http.match(() => true).map((r) => r.request.urlWithParams);
    expect(pedidas).toContain('/api/ticket-metrica/resumen?mes=2026-11');
    expect(pedidas).toContain('/api/ticket-metrica/resueltos-por-dia?mes=2026-11');
    expect(pedidas.some((u) => u.startsWith('/api/ticket-meta'))).toBe(false);
  });

  it('un ticket compartido cuenta una vez en el total y los nombres no inyectan HTML', () => {
    const datos = {
      mes: '2026-12',
      tecnicos: [
        { id: 1, nombre: 'Ana', activo: true, avatarUrl: null },
        { id: 2, nombre: '<img src=x>', activo: true, avatarUrl: null },
      ],
      dias: [{ fecha: '2026-12-01', total: 1, porTecnico: [{ tecnicoId: 1, resueltos: 1 }, { tecnicoId: 2, resueltos: 1 }] }],
    };
    expect(resueltosDe(datos, null)).toEqual([1]);
    expect(resueltosDe(datos, 2)).toEqual([1]);
    expect(resueltosDe(datos, 99)).toEqual([0]);
    const globo = detalleDelDia(datos, 0);
    expect(globo).toContain('1 ticket<br>');
    expect(globo).not.toContain('<img');
  });

  it('una meta cancelada no ofrece guardar ni cancelar', async () => {
    const harness = await abrir('/soporte/metas/3/editar');
    http.expectOne('/api/ticket-meta/3').flush({ ...META, estado: 'CANCELADA' });
    await turno();
    harness.detectChanges();
    const texto = harness.routeNativeElement?.textContent ?? '';
    expect(texto).toContain('ya no se puede editar');
    expect(texto).not.toContain('Guardar cambios');
    expect(texto).not.toContain('Cancelar meta');
  });

  it('las fechas viajan como días y al editar solo va lo cambiado', () => {
    const valor = metaValue(META);
    expect(metaBody(valor)).toEqual({ tecnicoId: 8, fechaInicio: '2026-12-01', fechaFin: '2026-12-31', objetivo: 30, titulo: 'Diciembre' });
    expect(metaCambios(META, valor)).toEqual({});
    expect(metaCambios(META, { ...valor, titulo: '  ', objetivo: 40 })).toEqual({ titulo: null, objetivo: 40 });
  });
});
