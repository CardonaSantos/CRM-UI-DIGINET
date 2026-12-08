import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { Breakpoints, KIT_ICONS } from '@nova/app';
import { AuthStore, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { ClientesApi } from '../data-access/clientes.api';
import type { Cliente, ClientesPagina } from '../data-access/clientes.models';
import { CLIENTES_ROUTES } from '../clientes.routes';

const URL_LISTA = '/api/internet-customer/customer-to-table';

const CLIENTE: Cliente = {
  id: 7,
  nombreCompleto: 'Ana Pérez',
  estadoCliente: 'ACTIVO',
  estadoCobranza: 'MOROSO',
  telefono: '5555-1234',
  dpi: '1234567890101',
  direccion: 'Zona 3',
  creadoEn: '2026-01-10T12:00:00.000Z',
  actualizadoEn: '2026-11-01T12:00:00.000Z',
  departamento: { id: 1, nombre: 'Guatemala' },
  municipio: { id: 2, nombre: 'Mixco' },
  sector: { id: 3, nombre: 'Lomas' },
  facturacionZona: {
    id: 4,
    nombre: 'Zona A',
    diaPago: 5,
    diaGeneracionFactura: 1,
    diaCorte: 12,
    corte: { modo: 'SOLO_LISTA', facturasVencidas: 2, diasGracia: null },
  },
  direccionIp: '10.0.0.7',
  asesor: { id: 9, nombre: 'Luis' },
  router: { id: 5, nombre: 'RB-1100' },
  excluidoDelCorte: false,
  cuentaPppoe: { usuario: 'ana.perez', estado: 'ACTIVA' },
  saldoPendiente: 250,
  facturasPendientes: 2,
  servicioInternet: {
    id: 6,
    nombre: '10 Mbps',
    velocidad: '10',
    precio: 125,
    estado: 'ACTIVO',
  },
  clasificacionCredito: {
    puntualidadPct: 40,
    promedioAtraso: 6,
    medianaAtraso: 5,
    rachaActual: 0,
    score: 35,
    clasificacion: 'NO_APROBABLE',
  },
};

const PAGINA: ClientesPagina = {
  data: [CLIENTE],
  meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
  resumen: { activos: 10, pagoPendiente: 3, atrasados: 2, morosos: 1 },
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Luis', correo: 'luis@nova.gt', rol, activo: true, empresaId: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;

describe('Clientes: lista', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'clientes', children: CLIENTES_ROUTES }], withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        {
          provide: Breakpoints,
          useValue: { isMobile: signal(false), isDesktop: signal(true) },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthStore).setSession({
      access_token: token(RolUsuario.SUPER_ADMIN),
      refresh_token: 'r1',
      expires_in: 1200,
    });
  });

  async function abrir(url = '/clientes') {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    const lista = http.expectOne((r) => r.url === URL_LISTA);
    // Los catálogos de los filtros no importan aquí: sin respuesta la página no queda estable.
    http.match((r) => r.url !== URL_LISTA).forEach((r) => r.flush([]));
    return { harness, lista, el: harness.routeNativeElement as HTMLElement };
  }

  it('pide la lista sin enviar orden por columna ni vacíos', async () => {
    const { lista } = await abrir('/clientes?sortBy=nombre&sortDir=desc');
    expect(lista.request.params.has('sortBy')).toBe(false);
    expect(lista.request.params.get('sortDir')).toBe('desc');
    expect(lista.request.params.has('zonaId')).toBe(false);
  });

  it('los filtros de la URL viajan al servidor', async () => {
    const { lista } = await abrir('/clientes?zonaId=4&conSaldo=true&pppoe=SIN_CUENTA&excluidoCorte=false');
    expect(lista.request.params.get('zonaId')).toBe('4');
    expect(lista.request.params.get('conSaldo')).toBe('true');
    expect(lista.request.params.get('pppoe')).toBe('SIN_CUENTA');
    expect(lista.request.params.get('excluidoCorte')).toBe('false');
  });

  it('muestra las columnas por defecto y deja las demás en «Columnas»', async () => {
    const { harness, lista, el } = await abrir();
    lista.flush(PAGINA);
    await harness.fixture.whenStable();
    const encabezados = [...el.querySelectorAll('th')].map((th) => th.textContent?.trim());
    for (const visible of ['Cliente', 'Teléfono', 'Zona', 'Plan', 'IP', 'Estado', 'Cobranza', 'Saldo'])
      expect(encabezados).toContain(visible);
    for (const oculta of ['ID', 'Router', 'Cuenta PPPoE', 'Día de corte', 'Asesor', 'DPI']) expect(encabezados).not.toContain(oculta);
    expect(el.textContent).toContain('Ana Pérez');
    expect(el.textContent).toContain('Moroso');
    expect(el.textContent).toMatch(/Q\s?250\.00/);
  });

  it('las cifras de la cartera salen del servidor', async () => {
    const { harness, lista, el } = await abrir();
    lista.flush(PAGINA);
    await harness.fixture.whenStable();
    expect(el.querySelector('nv-cliente-resumen')?.textContent).toMatch(/Activos\s*10/);
    expect(el.querySelector('nv-cliente-resumen')?.textContent).toMatch(/Morosos\s*1/);
  });

  it('excluir del corte, incluir y eliminar llaman a la ruta con lo que pide el servidor', () => {
    const api = TestBed.inject(ClientesApi);
    api.excluirDelCorte(7, 'Acuerdo de pago').subscribe();
    const excluir = http.expectOne('/api/internet-customer/7/exclusion-corte');
    expect(excluir.request.method).toBe('POST');
    expect(excluir.request.body).toEqual({ motivo: 'Acuerdo de pago' });

    api.incluirEnElCorte(7).subscribe();
    expect(http.expectOne((r) => r.method === 'DELETE' && r.url === '/api/internet-customer/7/exclusion-corte')).toBeTruthy();

    api.eliminar(7, { motivo: 'Se mudó' }).subscribe();
    const eliminar = http.expectOne('/api/internet-customer/delete-one-customer/7');
    expect(eliminar.request.method).toBe('DELETE');
    expect(eliminar.request.body).toEqual({ motivo: 'Se mudó' });
  });
});
