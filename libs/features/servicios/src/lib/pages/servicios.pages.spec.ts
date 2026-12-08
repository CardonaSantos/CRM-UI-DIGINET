import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS, AppConfirm } from '@nova/app';
import { API_BASE_URL } from '@nova/core/http';
import type { PlanInternetDetalle, ServicioAdicional } from '../data-access/servicios.models';
import { SERVICIOS_ROUTES } from '../servicios.routes';
import { usoDelPlan } from './plan-edit.page';
import { accionesCatalogo } from '../ui/catalogo-lista';
import { planBody, planCambios, planEdicionValue } from '../ui/plan-form';
import { alcancePrecio } from '../ui/precio-dialog';
import { servicioBody, servicioCambios, servicioValue } from '../ui/servicio-form';

@Component({ template: '' })
class Vacia {}

const FECHA = '2026-11-01T15:00:00.000Z';

const PLAN: PlanInternetDetalle = {
  id: 7,
  nombre: 'Hogar 20',
  velocidad: '20 Mbps',
  precio: 150,
  estado: 'ACTIVO',
  creadoEn: FECHA,
  actualizadoEn: FECHA,
  clientes: 3,
  clientesFacturables: 2,
  eliminable: false,
  uso: { clientesEliminados: 0, accesos: 1, instalaciones: 1, desinstalaciones: 0, homologaciones: 0 },
};

const SERVICIO: ServicioAdicional = {
  id: 4,
  nombre: 'IP fija',
  descripcion: 'Dirección pública',
  precio: 50,
  estado: 'ACTIVO',
  tipo: { id: 2, nombre: 'Red' },
  creadoEn: FECHA,
  actualizadoEn: FECHA,
  clientes: 0,
  eliminable: true,
};

describe('Servicios', () => {
  let http: HttpTestingController;
  const confirmar = vi.fn(() => Promise.resolve(true));

  beforeEach(() => {
    confirmar.mockClear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'servicios', children: SERVICIOS_ROUTES },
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

  const urls = () => http.match(() => true).map((r) => r.request.urlWithParams);

  it('los planes se piden por nombre y con los filtros de la URL', async () => {
    await abrir('/servicios/internet?estado=INACTIVO&search=hogar');
    expect(urls()).toEqual(['/api/servicio-internet?page=1&limit=10&search=hogar&sortBy=nombre&sortDir=asc&estados=INACTIVO']);
  });

  it('los adicionales filtran además por tipo, y piden los tipos para el combo', async () => {
    await abrir('/servicios/adicionales?tipoServicioId=2&sortBy=precio&sortDir=desc');
    expect(urls().sort()).toEqual([
      '/api/servicio?page=1&limit=10&sortBy=precio&sortDir=desc&tipoServicioId=2',
      '/api/tipo-servicio',
    ]);
  });

  it('la edición llena el formulario y envía solo lo que cambió', async () => {
    const harness = await abrir('/servicios/internet/7/editar');
    http.expectOne('/api/servicio-internet/7').flush(PLAN);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const nombre = el.querySelector('#plan-nombre') as HTMLInputElement;
    expect(nombre.value).toBe('Hogar 20');
    expect(el.textContent).toContain('Cambiar precio');

    nombre.value = 'Hogar 25';
    nombre.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    // La app no queda "estable" con la petición abierta: basta ceder el turno.
    await new Promise((resolve) => setTimeout(resolve));

    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/servicio-internet/7');
    expect(peticion.request.body).toEqual({ nombre: 'Hogar 25' });
  });

  it('si no se confirma, la edición no envía nada', async () => {
    confirmar.mockResolvedValueOnce(false);
    const harness = await abrir('/servicios/internet/7/editar');
    http.expectOne('/api/servicio-internet/7').flush(PLAN);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const nombre = el.querySelector('#plan-nombre') as HTMLInputElement;
    nombre.value = 'Hogar 25';
    nombre.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));

    expect(confirmar).toHaveBeenCalledOnce();
    expect(http.match((r) => r.method === 'PATCH')).toHaveLength(0);
  });

  it('el alta omite lo vacío', () => {
    expect(planBody({ nombre: ' Básico ', velocidad: ' ', precio: 0 })).toEqual({ nombre: 'Básico', precio: 0 });
    expect(servicioBody({ ...servicioValue(null), nombre: 'IP fija', precio: 50 })).toEqual({
      nombre: 'IP fija',
      precio: 50,
    });
  });

  it('en la edición, vaciar un dato lo quita con null y el precio del plan no viaja', () => {
    expect(planCambios(PLAN, planEdicionValue(PLAN))).toEqual({});
    expect(planCambios(PLAN, { ...planEdicionValue(PLAN), velocidad: '', estado: 'INACTIVO' })).toEqual({
      velocidad: null,
      estado: 'INACTIVO',
    });
    expect(servicioCambios(SERVICIO, servicioValue(SERVICIO))).toEqual({});
    expect(
      servicioCambios(SERVICIO, { ...servicioValue(SERVICIO), descripcion: ' ', tipoServicioId: null, precio: 60 }),
    ).toEqual({ descripcion: null, tipoServicioId: null, precio: 60 });
  });

  it('lo que ya se usó no se elimina y se dice por qué', () => {
    const nada = () => undefined;
    const manejo = { editar: nada, cambiarEstado: nada, eliminar: nada };
    const eliminar = accionesCatalogo(PLAN, 'Tiene clientes', manejo).at(-1);
    expect(eliminar).toMatchObject({ disabled: true, hint: 'Tiene clientes' });
    expect(accionesCatalogo(SERVICIO, 'x', manejo).at(-1)).toMatchObject({ disabled: false, hint: undefined });
  });

  it('del uso del plan se muestran los clientes y solo lo demás que exista', () => {
    expect(usoDelPlan(PLAN).map((i) => i.label)).toEqual(['Clientes', 'Se les factura', 'Accesos de internet', 'Instalaciones']);
  });

  it('antes de cambiar el precio se dice a quién alcanza', () => {
    expect(alcancePrecio(PLAN)).toContain('Los 3 clientes');
    expect(alcancePrecio(PLAN)).toContain('hoy se factura a 2');
    expect(alcancePrecio({ ...PLAN, clientes: 0 })).toBe('Ningún cliente tiene este plan.');
  });
});
