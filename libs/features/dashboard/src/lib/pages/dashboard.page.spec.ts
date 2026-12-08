import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, type TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { AuthStore } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { REALTIME_SOCKET_FACTORY } from '@nova/core/realtime';
import { barras, columnas } from '../ui/dashboard.charts';
import { DashboardPage } from './dashboard.page';
import { PanelTecnicoPage } from './panel-tecnico.page';

@Component({ template: '' })
class Vacia {}

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: string) =>
  `${b64({ alg: 'none' })}.${b64({
    sub: 1,
    nombre: 'Ana',
    correo: 'a@nova.gt',
    rol,
    activo: true,
    empresaId: 1,
    exp: Math.floor(Date.now() / 1000) + 3600,
  })}.x`;

const RESUMEN = {
  periodo: { desde: '2026-12-01', hasta: '2026-12-31', zonaHoraria: 'America/Guatemala' },
  clientes: {
    resumen: { totalEnSistema: 4000, carteraActual: 3500 },
    servicio: { activos: 3300, suspendidos: 100, pendientesActivacion: 20, enInstalacion: 5, desinstalados: 500 },
    cobranza: { alDia: 2980, pagoPendiente: 187, atrasados: 91, morosos: 245 },
  },
  facturacion: {
    facturasEmitidasMes: 12,
    facturasPagadasMes: 7,
    montoFacturadoMes: 1000,
    montoCobradoMes: 600,
    montoPendienteMes: 400,
  },
};

const listeners = new Map<string, (payload: never) => void>();

describe('Dashboard', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    listeners.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'inicio', component: DashboardPage },
          { path: 'tecnico/inicio', component: PanelTecnicoPage },
          { path: '**', component: Vacia },
        ]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        {
          provide: REALTIME_SOCKET_FACTORY,
          useValue: async () => ({
            active: true,
            on: (event: string, handler: (payload: never) => void) => listeners.set(event, handler),
            connect: () => undefined,
            disconnect: () => undefined,
          }),
        },
      ],
    });
    TestBed.inject(AuthStore).setSession({ access_token: token('ADMIN'), refresh_token: 'r1', expires_in: 1200 });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrir(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  /** Peticiones pendientes, con su query string. */
  const pedidas = () => http.match(() => true);
  const urls = (reqs: TestRequest[]) => reqs.map((r) => r.request.urlWithParams).sort();

  it('resumen pide lo de hoy y pinta cifras que enlazan a la lista filtrada', async () => {
    const harness = await abrir('/inicio');
    const reqs = pedidas();
    expect(urls(reqs)).toEqual([
      '/api/dashboard/cobros',
      '/api/dashboard/facturacion-mensual?meses=6',
      '/api/dashboard/resumen',
      '/api/dashboard/tickets-actividad?preset=7D',
      '/api/ticket-metrica/resumen',
      '/api/ticket-soporte?bandeja=EN_PROCESO&limit=10',
      '/api/ticket-soporte?bandeja=EN_REVISION&limit=10',
    ]);

    reqs.find((r) => r.request.url === '/api/dashboard/resumen')?.flush(RESUMEN);
    const el = harness.routeNativeElement as HTMLElement;
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(el.querySelector('a[href="/clientes?estadoCobranza=MOROSO"]')?.textContent).toContain('245');
    });
    expect(el.textContent).toContain('12 emitidas · 7 pagadas');

    // El evento solo invalida: se vuelve a pedir por HTTP.
    await vi.waitFor(() => expect(listeners.has('facturacion:cambiada')).toBe(true));
    listeners.get('facturacion:cambiada')?.({} as never);
    await vi.waitFor(() => expect(urls(pedidas())).toContain('/api/dashboard/resumen'));
  });

  it.each([
    [
      '/inicio?tab=finanzas&meses=6',
      ['/api/dashboard/cobrado-por-metodo?meses=6', '/api/dashboard/deuda-antiguedad', '/api/dashboard/facturacion-mensual?meses=6'],
    ],
    [
      '/inicio?tab=clientes&agrupar=SECTOR',
      [
        '/api/dashboard/clientes-por-plan',
        '/api/dashboard/clientes-por-ubicacion?agrupar=SECTOR',
        '/api/dashboard/evolucion-cartera?meses=12',
      ],
    ],
    [
      '/inicio?tab=operacion&preset=30D&desde=2026-11-01',
      [
        '/api/dashboard/instalaciones-historicas',
        '/api/dashboard/instalaciones-mes',
        '/api/dashboard/tickets-actividad?preset=30D',
      ],
    ],
    // Rango propio sin las dos fechas: no se pide (sería un 400).
    [
      '/inicio?tab=operacion&preset=CUSTOM&desde=2026-11-01',
      ['/api/dashboard/instalaciones-historicas', '/api/dashboard/instalaciones-mes'],
    ],
  ])('%s pide solo lo suyo', async (url, esperadas) => {
    await abrir(url);
    expect(urls(pedidas())).toEqual(esperadas);
  });

  it('el panel del técnico no pide nada del panel general', async () => {
    await abrir('/tecnico/inicio');
    expect(urls(pedidas())).toEqual(['/api/dashboard/panel-tecnico']);
  });
});

describe('gráficas del dashboard', () => {
  const entrada = { source: [], categoria: 'nombre', series: [{ campo: 'a', nombre: 'A' }] };

  it('una serie no lleva leyenda; dos sí', () => {
    expect(columnas(entrada)).not.toHaveProperty('legend');
    expect(columnas({ ...entrada, series: [...entrada.series, { campo: 'b', nombre: 'B' }] })).toHaveProperty('legend');
  });

  it('las barras horizontales conservan el orden del servidor', () => {
    expect(barras(entrada)).toMatchObject({ yAxis: { type: 'category', inverse: true } });
  });
});
