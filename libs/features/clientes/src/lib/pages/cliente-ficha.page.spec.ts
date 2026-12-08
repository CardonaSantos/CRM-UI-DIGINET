import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { AuthStore, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { CLIENTES_ROUTES } from '../clientes.routes';
import type { ClienteFicha } from '../data-access/clientes.models';
import { datosZona, nombreFicha, ubicacionTexto } from '../ui/cliente-ficha-datos';

@Component({ template: '' })
class Vacia {}

const FICHA: ClienteFicha = {
  id: 7,
  nombre: 'Ana',
  apellidos: 'Pérez',
  telefono: '5555-1234',
  direccion: 'Zona 3',
  dpi: null,
  observaciones: null,
  contactoReferenciaNombre: 'Rosa',
  contactoReferenciaTelefono: '4444-0000',
  contactos: [],
  estadoCliente: 'ACTIVO',
  estadoCobranza: 'MOROSO',
  estadoServicioMikrotik: 'ACTIVO',
  servicioEstado: true,
  contrasenaWifi: 'secreta-123',
  ssidRouter: 'Casa Ana',
  fechaInstalacion: '2026-03-10T18:00:00.000Z',
  creadoEn: '2026-01-05T12:00:00.000Z',
  actualizadoEn: '2026-01-05T12:00:00.000Z',
  eliminadoEn: null,
  exclusionCorte: { excluido: false, motivo: null, excluidoPorId: null, excluidoEn: null },
  imagenes: [],
  asesor: null,
  servicio: { id: 6, nombre: 'Hogar 10', precio: 200, velocidad: '10' },
  municipio: { id: 2, nombre: 'Mixco' },
  departamento: { id: 1, nombre: 'Guatemala' },
  sector: null,
  empresa: null,
  mikrotik: { id: 5, nombre: 'RB-1100' },
  IP: { id: 1, direccion: '10.0.0.7', mascara: '255.255.255.0', gateway: '10.0.0.1' },
  ubicacion: { id: 1, latitud: 14.63, longitud: -90.5 },
  facturacionZona: {
    id: 4,
    nombre: 'Zona A',
    enviarRecordatorio: true,
    diaPago: 5,
    diaGeneracionFactura: 1,
    diaCorte: null,
    corte: { modo: 'CON_APROBACION', facturasVencidas: 2, diasGracia: 3 },
  },
  contratoServicioInternet: null,
  saldoCliente: { saldoPendiente: 400, totalPagos: 1000, ultimoPago: '2026-10-05T12:00:00.000Z' },
  ticketSoporte: [],
  facturaInternet: [],
  clienteServicio: [],
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario) =>
  `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Luis', correo: 'luis@nova.gt', rol, activo: true, empresaId: 1, exp: Math.floor(Date.now() / 1000) + 3600 })}.x`;

describe('datos de la ficha', () => {
  it('arma el nombre, las coordenadas, la zona y la red', () => {
    expect(nombreFicha(FICHA)).toBe('Ana Pérez');
    expect(nombreFicha({ nombre: 'Ana', apellidos: '' })).toBe('Ana');
    expect(ubicacionTexto(FICHA)).toBe('14.63, -90.5');
    expect(ubicacionTexto({ ...FICHA, ubicacion: null })).toBeNull();
    expect(datosZona(FICHA).find((d) => d.label === 'Corte')?.value).toBe('Con aprobación (2 facturas vencidas · 3 días de gracia)');
  });
});

const FACTURA = {
  id: 90,
  monto: 200,
  fechaEmision: '2026-11-01T12:00:00.000Z',
  fechaPagada: null,
  fechaVencimiento: '2026-11-10T12:00:00.000Z',
  pagada: false,
  estado: 'PARCIAL' as const,
  periodo: '202611',
  creador: null,
  pagos: [{ fechaPago: '2026-11-05T12:00:00.000Z', metodoPago: 'EFECTIVO', montoPagado: 50, cobrador: { id: 3, nombreCobrador: 'Luis Soto', rol: 'COBRADOR' } }],
};

const TICKET = {
  id: 12,
  titulo: 'Sin internet',
  descripcion: 'Se fue la luz y no volvió',
  estado: 'EN_PROCESO',
  prioridad: 'ALTA',
  fechaApertura: '2026-11-20T12:00:00.000Z',
  fechaCierre: null,
  fechaInicioAtencion: null,
  fechaResolucionTecnico: null,
  resumen: null,
  seguimientos: [{ id: 1, descripcion: 'Ya revisé el equipo', creadoEn: '2026-11-21T12:00:00.000Z', usuario: { id: 4, nombre: 'Pedro Gil', rol: 'TECNICO', perfil: { avatar: null } } }],
  etiquetas: [{ id: 1, nombre: 'Falla de red' }],
  creadoPro: null,
  tecnico: { id: 4, nombre: 'Pedro Gil' },
  acompanantes: [],
};

describe('Ficha del cliente', () => {
  let http: HttpTestingController;

  const abrir = async (url: string, rol = RolUsuario.SUPER_ADMIN) => {
    TestBed.inject(AuthStore).setSession({ access_token: token(rol), refresh_token: 'r1', expires_in: 1200 });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  };
  /** Con una pestaña que pide más datos, `whenStable` esperaría esa petición: se deja correr un turno. */
  const responderSinEsperar = async (harness: RouterTestingHarness) => {
    http.expectOne('/api/internet-customer/get-customer-details/7').flush(FICHA);
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.fixture.detectChanges();
  };
  const responder = async (harness: RouterTestingHarness, ficha: ClienteFicha = FICHA) => {
    http.expectOne('/api/internet-customer/get-customer-details/7').flush(ficha);
    await harness.fixture.whenStable();
    harness.fixture.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  };

  beforeEach(() => {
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
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  it('muestra el resumen del cliente, su estado y lo que debe', async () => {
    const el = await responder(await abrir('/clientes/7'));
    expect(el.textContent).toContain('Ana Pérez');
    expect(el.textContent).toContain('Moroso');
    expect(el.textContent).toMatch(/Q\s*400\.00/);
    expect(el.textContent).toContain('Mixco');
    expect(el.textContent).toContain('Hogar 10');
  });

  it('avisa si el cliente está eliminado o excluido del corte', async () => {
    const harness = await abrir('/clientes/7');
    const el = await responder(harness, {
      ...FICHA,
      eliminadoEn: '2026-11-01T12:00:00.000Z',
      exclusionCorte: { excluido: true, motivo: 'Convenio de pago', excluidoPorId: 1, excluidoEn: null },
    });
    expect(el.textContent).toContain('fue eliminado');
    expect(el.textContent).toContain('Excluido del corte por mora: Convenio de pago');
  });

  it('«Resumen» muestra la ubicación con el mapa y los atajos a Google Maps', async () => {
    const abrirVentana = vi.spyOn(window, 'open').mockReturnValue(null);
    const el = await responder(await abrir('/clientes/7'));
    expect(el.textContent).toContain('Coordenadas disponibles');
    expect(el.querySelector('app-map iframe')?.getAttribute('src')).toContain('q=14.63,-90.5');
    ([...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Iniciar ruta')) as HTMLButtonElement).click();
    expect(abrirVentana).toHaveBeenCalledWith(expect.stringContaining('destination=14.63,-90.5'), '_blank', 'noopener');
    abrirVentana.mockRestore();
  });

  it('«Resumen» sin coordenadas avisa y no pinta el mapa', async () => {
    const el = await responder(await abrir('/clientes/7'), { ...FICHA, ubicacion: null });
    expect(el.textContent).toContain('Sin coordenadas');
    expect(el.querySelector('app-map iframe')).toBeNull();
  });

  it('«Red» muestra la cuenta PPPoE y su estado, sin credenciales', async () => {
    const el = await responder(await abrir('/clientes/7?tab=red'), { ...FICHA, cuentaPppoe: { usuario: 'ana.perez', estado: 'ACTIVA' } });
    expect(el.textContent).toContain('ana.perez');
    expect(el.textContent).toContain('Activa');
    expect(el.textContent).not.toMatch(/contraseña de la cuenta/i);
  });

  it('«Red» muestra la IP pero no ofrece cambiarla', async () => {
    const el = await responder(await abrir('/clientes/7?tab=red'));
    expect(el.textContent).toContain('10.0.0.7');
    expect([...el.querySelectorAll('button')].some((b) => b.textContent?.includes('Cambiar IP'))).toBe(false);
  });

  it('«Red» sin ningún dato no muestra secciones vacías', async () => {
    const el = await responder(await abrir('/clientes/7?tab=red'), { ...FICHA, IP: null, mikrotik: null, ssidRouter: null, contrasenaWifi: null });
    expect(el.textContent).toContain('Sin datos de red');
    expect(el.textContent).not.toContain('Conexión');
    expect(el.textContent).not.toContain('Wi-Fi del cliente');
  });

  it('en «Red» la contraseña del Wi-Fi está oculta hasta pulsar el ojo', async () => {
    const harness = await abrir('/clientes/7?tab=red');
    const el = await responder(harness);
    expect(el.textContent).toContain('10.0.0.7');
    expect(el.textContent).not.toContain('secreta-123');
    (el.querySelector('button[aria-label="Mostrar"]') as HTMLButtonElement).click();
    harness.fixture.detectChanges();
    await harness.fixture.whenStable();
    expect(el.textContent).toContain('secreta-123');
  });

  it('«Facturas» muestra el resumen y la tabla con el saldo calculado de cada factura', async () => {
    const el = await responder(await abrir('/clientes/7?tab=facturas'), { ...FICHA, facturaInternet: [FACTURA] });
    expect(el.textContent).toContain('11/2026');
    expect(el.textContent).toContain('Pago parcial');
    expect(el.textContent).toMatch(/Q\s*200\.00/);
    expect(el.textContent).toMatch(/Q\s*150\.00/);
    expect(el.textContent).toContain('Efectivo');
    expect(el.querySelector('nv-cifras-strip')).not.toBeNull();
  });

  it('«Facturas»: pulsar una abre su detalle', async () => {
    const el = await responder(await abrir('/clientes/7?tab=facturas'), { ...FICHA, facturaInternet: [FACTURA] });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (el.querySelector('tbody tr') as HTMLElement).click();
    expect(navegar).toHaveBeenCalledWith(['/facturas', 90]);
  });

  it('«Facturas»: al técnico la fila no lo lleva a ninguna parte', async () => {
    const el = await responder(await abrir('/clientes/7?tab=facturas', RolUsuario.TECNICO), { ...FICHA, facturaInternet: [FACTURA] });
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (el.querySelector('tbody tr') as HTMLElement).click();
    expect(navegar).not.toHaveBeenCalled();
  });

  it('«Facturas» sin facturas explica cómo se generan', async () => {
    const el = await responder(await abrir('/clientes/7?tab=facturas'));
    expect(el.textContent).toContain('Todavía no tiene facturas');
  });

  it('«Tickets» lista el historial y al pulsar uno abre su página', async () => {
    const harness = await abrir('/clientes/7?tab=tickets');
    const el = await responder(harness, { ...FICHA, ticketSoporte: [TICKET] });
    expect(el.textContent).toContain('Sin internet');
    expect(el.textContent).toContain('En proceso');
    expect(el.textContent).toContain('Pedro Gil');
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (el.querySelector('tbody tr') as HTMLElement).click();
    expect(navegar).toHaveBeenCalledWith(['/tickets', 12]);
  });

  it('«Archivos» pinta una miniatura por imagen', async () => {
    const imagen = { id: 5, categoria: 'CLIENTE_INSTALACION', cdnUrl: 'https://cdn.nova.gt/a.jpg', descripcion: '', estado: 'LISTO', etiqueta: '', titulo: 'Fachada', customerId: 7 };
    const el = await responder(await abrir('/clientes/7?tab=archivos'), { ...FICHA, imagenes: [imagen] });
    expect(el.querySelectorAll('app-gallery img')).toHaveLength(1);
    expect(el.textContent).toContain('Instalación');
  });

  it('«Historial» pide la bitácora y cuenta cada cambio', async () => {
    const harness = await abrir('/clientes/7?tab=historial');
    await responderSinEsperar(harness);
    const req = http.expectOne((r) => r.url === '/api/internet-customer/7/historial-estado');
    expect(req.request.params.get('page')).toBe('1');
    req.flush({
      data: [
        { id: 1, tipoCambio: 'CAMBIO_ESTADO', estadoAnterior: 'ACTIVO', estadoNuevo: 'SUSPENDIDO', eliminadoAnterior: null, eliminadoNuevo: null, whatsappActivoAnterior: null, whatsappActivoNuevo: null, motivo: 'Mora', descripcion: null, cambiadoPor: { id: 1, nombre: 'Ana López' }, creadoEn: '2026-11-02T12:00:00.000Z' },
      ],
      meta: { total: 1, page: 1, limit: 15, totalPages: 1 },
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.fixture.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.textContent).toContain('Cambio de estado');
    expect(el.textContent).toContain('Activo → Suspendido');
    expect(el.textContent).toContain('Motivo: Mora');
    expect(el.textContent).toContain('Por Ana López');
  });

  it('«Comunicaciones» filtra por estado en el servidor', async () => {
    const harness = await abrir('/clientes/7?tab=comunicaciones');
    await responderSinEsperar(harness);
    const vacia = { data: [], meta: { total: 0, page: 1, limit: 15, totalPages: 0 } };
    http.expectOne((r) => r.url === '/api/internet-customer/7/comunicaciones').flush(vacia);
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.fixture.detectChanges();
    const el = harness.routeNativeElement as HTMLElement;
    ([...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Con problemas') as HTMLButtonElement).click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    const req = http.expectOne((r) => r.url === '/api/internet-customer/7/comunicaciones');
    expect(req.request.params.getAll('estados')).toEqual(['FALLIDA', 'NO_ENTREGABLE', 'OMITIDA', 'SIN_CONFIRMAR']);
    req.flush(vacia);
  });

  it('el técnico no ve Historial ni Comunicaciones', async () => {
    const el = await responder(await abrir('/clientes/7', RolUsuario.TECNICO));
    const pestanas = [...el.querySelectorAll('[role="tab"]')].map((t) => t.textContent?.trim());
    expect(pestanas.some((t) => t?.includes('Historial'))).toBe(false);
    expect(pestanas.some((t) => t?.includes('Comunicaciones'))).toBe(false);
    expect(pestanas.some((t) => t?.includes('Facturas'))).toBe(true);
  });
});
