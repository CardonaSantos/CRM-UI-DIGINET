import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS, AppConfirm } from '@nova/app';
import { AuthStore, CRM_PERMISSION, ROLE_PERMISSIONS, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import type { Empresa } from '../data-access/empresa.models';
import { EMPRESA_ROUTES } from '../empresa.routes';
import { empresaCambios, empresaValue, esUrl } from '../ui/empresa-form';

@Component({ template: '' })
class Vacia {}

const EMPRESA: Empresa = {
  id: 1,
  nombre: 'NOVA Internet',
  nit: '1234567-8',
  direccion: null,
  telefono: '2222-3333',
  pbx: null,
  correo: 'info@nova.gt',
  sitioWeb: null,
  logo1: 'https://cdn.nova.gt/logo.png',
  logo2: null,
  logo3: null,
  actualizadaEn: '2026-11-01T15:00:00.000Z',
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Luis', correo: 'luis@nova.gt', rol, activo: true, empresaId: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;

describe('Empresa', () => {
  let http: HttpTestingController;
  const confirmar = vi.fn(() => Promise.resolve(true));

  function entrar(rol: RolUsuario) {
    TestBed.inject(AuthStore).setSession({ access_token: token(rol), refresh_token: 'r1', expires_in: 1200 });
  }

  beforeEach(() => {
    confirmar.mockClear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'empresa', children: EMPRESA_ROUTES },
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

  async function abrir() {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/empresa');
    http.expectOne('/api/empresa').flush(EMPRESA);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  it('solo el super administrador puede guardar', () => {
    expect(ROLE_PERMISSIONS[RolUsuario.SUPER_ADMIN]).toContain(CRM_PERMISSION.EMPRESA_EDITAR);
    for (const rol of [RolUsuario.ADMIN, RolUsuario.COORDINADOR_OPERACIONES, RolUsuario.OFICINA]) {
      expect(ROLE_PERMISSIONS[rol]).not.toContain(CRM_PERMISSION.EMPRESA_EDITAR);
    }
    expect(ROLE_PERMISSIONS[RolUsuario.ADMIN]).toContain(CRM_PERMISSION.EMPRESA_VER);
  });

  it('carga los datos y vaciar un dato opcional envía null, solo ese', async () => {
    entrar(RolUsuario.SUPER_ADMIN);
    const el = await abrir();
    const telefono = el.querySelector('#empresa-telefono') as HTMLInputElement;
    expect(telefono.value).toBe('2222-3333');
    expect(el.querySelector('img[alt="Logo principal"]')).not.toBeNull();

    telefono.value = '';
    telefono.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));

    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/empresa');
    expect(peticion.request.body).toEqual({ telefono: null });
    peticion.flush({ ...EMPRESA, telefono: null });
    await new Promise((resolve) => setTimeout(resolve));
    http.match(() => true);
  });

  it('una dirección de logo que no es web no se envía', async () => {
    entrar(RolUsuario.SUPER_ADMIN);
    const el = await abrir();
    const logo = el.querySelector('#empresa-logo2') as HTMLInputElement;
    logo.value = 'logo.png';
    logo.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));
    http.expectNone((r) => r.method === 'PATCH');
    expect(el.textContent).toContain('Escribe la dirección completa');
  });

  it('el administrador ve los datos pero no los edita', async () => {
    entrar(RolUsuario.ADMIN);
    const el = await abrir();
    expect(el.textContent).toContain('Solo el super administrador edita los datos de la empresa.');
    expect((el.querySelector('#empresa-nombre') as HTMLInputElement).disabled).toBe(true);
    expect(el.textContent).not.toContain('Guardar cambios');
  });

  it('las cuentas del formulario', () => {
    expect(esUrl('https://nova.gt/logo.png')).toBe(true);
    expect(esUrl('ftp://nova.gt')).toBe(false);
    expect(esUrl('nova.gt')).toBe(false);
    expect(empresaCambios(EMPRESA, empresaValue(EMPRESA))).toEqual({});
    expect(empresaCambios(EMPRESA, { ...empresaValue(EMPRESA), nombre: ' Nueva ', logo1: '' })).toEqual({ nombre: 'Nueva', logo1: null });
  });
});
