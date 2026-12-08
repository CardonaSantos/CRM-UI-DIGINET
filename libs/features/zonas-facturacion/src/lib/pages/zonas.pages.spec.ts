import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS, AppConfirm } from '@nova/app';
import { CRM_PERMISSION, ROLE_PERMISSIONS, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import type { ZonaFacturacion } from '../data-access/zonas.models';
import { corteCambios, corteValue, opcionesModo, puedeSubirDesde, resumenCorte } from '../ui/corte-form';
import { resumenCiclo, zonaBody, zonaCambios, zonaForm, zonaValue } from '../ui/zona-form';
import { ZONAS_FACTURACION_ROUTES } from '../zonas-facturacion.routes';

@Component({ template: '' })
class Vacia {}

const FECHA = '2026-11-01T15:00:00.000Z';

const ZONA: ZonaFacturacion = {
  id: 3,
  nombre: 'Centro',
  diaGeneracionFactura: 25,
  diaPago: 5,
  diaRecordatorio: 28,
  diaSegundoRecordatorio: 2,
  enviarRecordatorio: true,
  enviarRecordatorioGeneracion: false,
  enviarAvisoPago: true,
  enviarRecordatorio1: true,
  enviarRecordatorio2: false,
  creadoEn: FECHA,
  actualizadoEn: FECHA,
  corte: {
    modo: 'SOLO_LISTA',
    facturasVencidas: 2,
    diasGracia: 5,
    maxReintentos: 3,
    configuradoEn: FECHA,
    configuradoPorId: 1,
    modoDesde: '2027-01-31T16:00:00.000Z',
  },
  clientesCount: 40,
  facturasCount: 120,
};

describe('Facturación por zona', () => {
  let http: HttpTestingController;
  const confirmar = vi.fn(() => Promise.resolve(true));

  beforeEach(() => {
    confirmar.mockClear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'facturacion-zona', children: ZONAS_FACTURACION_ROUTES },
            { path: '**', component: Vacia },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: AppConfirm, useValue: { ask: confirmar } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrir(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  it('la lista se pide por nombre y con la búsqueda de la URL', async () => {
    await abrir('/facturacion-zona?search=cen');
    expect(http.match(() => true).map((r) => r.request.urlWithParams)).toEqual([
      '/api/facturacion-zona?page=1&limit=10&search=cen&sortBy=nombre&sortDir=asc',
    ]);
  });

  it('la edición carga la zona por su id y envía solo lo que cambió', async () => {
    const harness = await abrir('/facturacion-zona/3/editar');
    http.expectOne('/api/facturacion-zona/3').flush(ZONA);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const pago = el.querySelector('#zona-pago') as HTMLInputElement;
    expect(pago.value).toBe('5');
    expect(el.textContent).toContain('Se factura el día 25 y se paga el día 5 del mes siguiente.');

    pago.value = '10';
    pago.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    // La app no queda "estable" con la petición abierta: basta ceder el turno.
    await new Promise((resolve) => setTimeout(resolve));

    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/facturacion-zona/3');
    expect(peticion.request.body).toEqual({ diaPago: 10 });
  });

  it('el alta nace sin avisos y recorta el nombre', () => {
    const valor = { ...zonaValue(null), nombre: ' Norte ', diaGeneracionFactura: 1, diaPago: 10 };
    expect(zonaBody(valor)).toMatchObject({ nombre: 'Norte', enviarRecordatorio: false, enviarAvisoPago: false });
  });

  it('una zona anterior sin días de recordatorio se puede editar sin ponerlos', () => {
    const anterior = { ...ZONA, diaRecordatorio: null, diaSegundoRecordatorio: null };
    const { f } = TestBed.runInInjectionContext(() => zonaForm(() => anterior));
    f().reset(zonaValue(anterior));
    expect(f().valid()).toBe(true);
    expect(zonaCambios(anterior, zonaValue(anterior))).toEqual({});
  });

  it('con los avisos apagados los demás interruptores no se tocan', () => {
    const { f } = TestBed.runInInjectionContext(() => zonaForm());
    expect(f.enviarRecordatorio1().disabled()).toBe(true);
    f.enviarRecordatorio().value.set(true);
    expect(f.enviarRecordatorio1().disabled()).toBe(false);
  });

  it('el ciclo se explica según el orden de los días', () => {
    expect(resumenCiclo(1, 10)).toContain('del mismo mes');
    expect(resumenCiclo(25, 5)).toContain('del mes siguiente');
    expect(resumenCiclo(null, 5)).toBeNull();
  });

  it('de solo lista se sube tras un mes, con el último día si el mes es más corto', () => {
    expect(puedeSubirDesde(ZONA.corte)?.toISOString()).toBe('2027-02-28T16:00:00.000Z');

    const antes = opcionesModo(ZONA.corte, new Date('2027-02-27T16:00:00Z'));
    expect(antes.map((o) => o.disabled)).toEqual([false, false, true, true]);
    expect(antes[2].description).toContain('Disponible desde el');

    const despues = opcionesModo(ZONA.corte, new Date('2027-03-01T16:00:00Z'));
    expect(despues.map((o) => o.disabled)).toEqual([false, false, false, true]);
    expect(despues[3].description).toContain('Se sube un modo a la vez');
  });

  it('el corte envía solo lo cambiado y quita con null', () => {
    expect(corteCambios(ZONA.corte, corteValue(ZONA.corte))).toEqual({});
    expect(
      corteCambios(ZONA.corte, { modo: 'DESACTIVADO', facturasVencidas: null, diasGracia: 5, maxReintentos: 3 }),
    ).toEqual({ modo: 'DESACTIVADO', facturasVencidas: null });
    expect(resumenCorte('Centro', ZONA.corte, { ...corteValue(ZONA.corte), modo: 'DESACTIVADO' })).toContain(
      'pasará de solo lista a desactivado',
    );
  });

  it('el corte es solo de super administrador y administrador', () => {
    const puede = (rol: RolUsuario) => ROLE_PERMISSIONS[rol].includes(CRM_PERMISSION.FACTURACION_ZONA_CORTE);
    expect(Object.values(RolUsuario).filter(puede).sort()).toEqual([RolUsuario.ADMIN, RolUsuario.SUPER_ADMIN].sort());
  });
});
