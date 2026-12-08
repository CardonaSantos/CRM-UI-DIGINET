import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { AppConfirm, KIT_ICONS } from '@nova/app';
import { AuthStore, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { CLIENTES_ROUTES } from '../clientes.routes';
import type { ClienteEdicion } from '../data-access/clientes.models';
import { datosDeSoloLectura } from './cliente-edit.page';

@Component({ template: '' })
class Vacia {}

const EDICION: ClienteEdicion = {
  id: 7,
  nombre: 'Ana',
  apellidos: 'Pérez',
  telefono: '5555-1234',
  direccion: null,
  dpi: null,
  enviarRecordatorio: true,
  observaciones: null,
  contactoReferenciaNombre: null,
  contactoReferenciaTelefono: null,
  contactos: [
    {
      id: 31,
      clienteId: 7,
      nombre: 'Rosa López',
      telefono: '4444-0000',
      relacion: 'FAMILIAR',
      whatsapp: true,
      nota: null,
      creadoEn: '2026-11-01T12:00:00.000Z',
      actualizadoEn: '2026-11-01T12:00:00.000Z',
    },
  ],
  estado: 'ACTIVO',
  estadoCobranza: 'MOROSO',
  coordenadas: [],
  ip: '10.0.0.7',
  gateway: '10.0.0.1',
  mascara: '255.255.255.0',
  contrasenaWifi: null,
  ssidRouter: null,
  fechaInstalacion: null,
  departamento: { id: 1, nombre: 'Guatemala' },
  municipio: { id: 2, nombre: 'Mixco' },
  sector: null,
  zonaFacturacion: { id: 4, nombre: 'Zona A' },
  servicioWifi: { id: 6, nombre: '10 Mbps', velocidad: '10' },
  servicios: [],
  mikrotik: { id: 5, nombre: 'RB-1100' },
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Luis', correo: 'luis@nova.gt', rol, activo: true, empresaId: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;

describe('Clientes: alta y edición', () => {
  let http: HttpTestingController;
  const confirmar = vi.fn(() => Promise.resolve(true));

  beforeEach(() => {
    confirmar.mockClear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'clientes', children: CLIENTES_ROUTES },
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
    TestBed.inject(AuthStore).setSession({ access_token: token(RolUsuario.SUPER_ADMIN), refresh_token: 'r1', expires_in: 1200 });
  });

  /** Los catálogos de los combos no importan aquí: se contestan vacíos para que la página quede estable. */
  const catalogos = () => http.match((r) => !r.url.includes('internet-customer')).forEach((r) => r.flush([]));
  const enviar = async (el: HTMLElement) => {
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));
  };

  it('el alta avisa que genera la primera factura y no envía un formulario incompleto', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/nuevo');
    catalogos();
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.textContent).toContain('primera factura');
    expect(el.textContent).toContain('Contactos adicionales');

    await enviar(el);
    harness.fixture.detectChanges();

    expect(http.match((r) => r.method === 'POST')).toHaveLength(0);
    expect(el.textContent).toContain('El nombre es obligatorio');
    expect(el.textContent).toContain('Elige el departamento');
    expect(el.textContent).toContain('Elige el plan');
  });

  it('en el alta, los contactos se anotan en la lista sin llamar al servidor', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/nuevo');
    catalogos();
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const agregar = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Agregar contacto')) as HTMLButtonElement;
    agregar.click();
    await new Promise((resolve) => setTimeout(resolve, 50));
    const escribir = (id: string, valor: string) => {
      const campo = document.querySelector(id) as HTMLInputElement;
      campo.value = valor;
      campo.dispatchEvent(new Event('input'));
    };
    escribir('#contacto-nombre', 'Rosa López');
    escribir('#contacto-telefono', '4444-0000');
    const dialogo = document.querySelector('#contacto-nombre')?.closest('form') as HTMLFormElement;
    dialogo.dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    harness.fixture.detectChanges();

    expect(el.textContent).toContain('Rosa López');
    expect(el.textContent).toContain('1 de 10');
    expect(http.match((r) => r.url.includes('/contactos'))).toHaveLength(0);
  });

  it('la coordenada mal pegada se marca en su campo', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/nuevo');
    catalogos();
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const campo = el.querySelector('#cliente-coordenadas') as HTMLInputElement;
    campo.value = 'a ver dónde queda';
    campo.dispatchEvent(new Event('input'));

    await enviar(el);
    harness.fixture.detectChanges();

    expect(el.textContent).toContain('Pega las coordenadas como las copia Google Maps');
  });

  it('la edición llena el formulario, muestra lo que no se edita y envía solo lo que cambió', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/7/editar');
    http.expectOne('/api/internet-customer/get-customer-to-edit/7').flush(EDICION);
    // Con el cliente cargado, el formulario pide municipios y sectores: se contestan también.
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      harness.fixture.detectChanges();
      catalogos();
    }
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;

    const nombre = el.querySelector('#cliente-nombre') as HTMLInputElement;
    expect(nombre.value).toBe('Ana');
    expect(el.textContent).toContain('10.0.0.7');
    expect(el.textContent).toContain('RB-1100');
    expect(el.textContent).toContain('Rosa López');
    expect(el.textContent).toContain('PPPoE');

    nombre.value = 'Ana María';
    nombre.dispatchEvent(new Event('input'));
    await enviar(el);

    expect(confirmar).toHaveBeenCalledOnce();
    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/internet-customer/update-customer/7');
    expect(peticion.request.body).toEqual({ nombre: 'Ana María' });
  });

  it('si no se confirma, la edición no envía nada', async () => {
    confirmar.mockResolvedValueOnce(false);
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/clientes/7/editar');
    http.expectOne('/api/internet-customer/get-customer-to-edit/7').flush(EDICION);
    for (let i = 0; i < 3; i++) {
      await new Promise((resolve) => setTimeout(resolve));
      harness.fixture.detectChanges();
      catalogos();
    }
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const nombre = el.querySelector('#cliente-nombre') as HTMLInputElement;
    nombre.value = 'Ana María';
    nombre.dispatchEvent(new Event('input'));
    await enviar(el);

    expect(confirmar).toHaveBeenCalledOnce();
    expect(http.match((r) => r.method === 'PATCH')).toHaveLength(0);
  });

  it('los datos de solo lectura traen cobranza, IP y router', () => {
    expect(datosDeSoloLectura(EDICION).map((d) => [d.label, d.value])).toEqual([
      ['Cobranza', 'Moroso'],
      ['IP', '10.0.0.7'],
      ['Puerta de enlace', '10.0.0.1'],
      ['Máscara', '255.255.255.0'],
      ['Router', 'RB-1100'],
    ]);
  });
});
