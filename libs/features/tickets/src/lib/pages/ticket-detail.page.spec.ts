import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS } from '@nova/app';
import { Authorization } from '@nova/core/auth';
import { API_BASE_URL } from '@nova/core/http';
import { REALTIME_SOCKET_FACTORY } from '@nova/core/realtime';
import type { TicketDetalle } from '@nova/core/tickets';
import { accionPrincipal } from '../ui/ticket-acciones';
import { TICKET_VACIO, ticketCambios, ticketValor } from '../ui/ticket-form';
import { resolverBody } from '../ui/ticket-resolver';
import { TicketDetailPage } from './ticket-detail.page';

@Component({ template: '' })
class Vacia {}

const TICKET: TicketDetalle = {
  id: 12,
  titulo: 'Sin internet',
  descripcion: 'Desde ayer',
  estado: 'EN_PROCESO',
  prioridad: 'ALTA',
  fijado: false,
  cliente: {
    id: 7, nombre: 'María Castillo', telefono: '5555-1234', direccion: 'Cantón La Libertad', sector: null, ubicacion: null,
    telefonoReferencia: null, municipio: 'Jacaltenango', departamento: 'Huehuetenango', observaciones: null, archivos: [],
  },
  tecnico: { id: 3, nombre: 'Carlos Méndez', avatarUrl: null },
  apoyos: [{ id: 4, nombre: 'Pedro', avatarUrl: null }],
  etiquetas: [{ id: 1, nombre: 'Fibra' }],
  creadoPor: null,
  abiertoEn: '2026-12-01T15:00:00.000Z',
  cerradoEn: null,
  ultimaActividadEn: '2026-12-02T18:20:00.000Z',
  totalComentarios: 1,
  totalImagenes: 0,
  fechas: { asignadoEn: '2026-12-01T15:05:00.000Z', iniciadoEn: null, entregadoEn: null },
  cancelacion: null,
  resumen: null,
  tiempoTrabajado: { minutos: 135, corriendoDesde: null },
  acciones: ['ENVIAR_REVISION'],
  puedeEditar: false,
  puedeAsignar: false,
};

describe('Detalle de ticket', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'tickets/:id', component: TicketDetailPage }, { path: '**', component: Vacia }], withComponentInputBinding()),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: Authorization, useValue: { can: () => false } },
        { provide: REALTIME_SOCKET_FACTORY, useValue: () => new Promise(() => undefined) },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  const esperar = () => new Promise((resolve) => setTimeout(resolve, 20));

  async function abrir(ticket: TicketDetalle) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tickets/12');
    http.expectOne('/api/ticket-soporte/12').flush(ticket);
    await esperar();
    harness.fixture.detectChanges();
    http.expectOne('/api/ticket-soporte/12/actividad?page=1&limit=30&sortDir=desc').flush({
      data: [
        { tipo: 'COMENTARIO', id: 1, texto: 'Voy en camino', editadoEn: null, imagenes: [], eliminado: null, fecha: '2026-12-02T11:00:00Z', autor: { id: 3, nombre: 'Carlos Méndez', avatarUrl: null }, puedeEditar: true, puedeEliminar: true },
        { tipo: 'EVENTO', id: 1, evento: 'CREADO', texto: null, fecha: '2026-12-01T15:00:00Z', autor: { id: null, nombre: 'Bot', avatarUrl: null }, puedeEditar: false, puedeEliminar: false },
      ],
      meta: { total: 2, page: 1, limit: 30, totalPages: 1 },
    });
    await esperar();
    harness.fixture.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('muestra el resumen, el tiempo y la actividad de lo más antiguo a lo más nuevo', async () => {
    const el = await abrir(TICKET);
    expect(el.textContent).toContain('Sin internet');
    expect(el.textContent).toContain('2 h 15 min');
    expect(el.textContent).toContain('Creado por');
    const texto = el.querySelector('app-activity-feed')?.textContent ?? '';
    expect(texto.indexOf('Creó el ticket')).toBeLessThan(texto.indexOf('Voy en camino'));
  });

  it('solo pinta los botones que manda el servidor; sin permiso no se edita', async () => {
    const el = await abrir(TICKET);
    const botones = el.textContent ?? '';
    expect(botones).toContain('Enviar a revisión');
    expect(botones).not.toContain('Resolver');
    expect(botones).not.toContain('Cancelar ticket');
    expect(botones).not.toContain('Editar');
  });

  async function conformidad(conformidades: unknown[]) {
    const el = await abrir(TICKET);
    await TestBed.inject(Router).navigateByUrl('/tickets/12?tab=conformidad');
    await esperar();
    TestBed.inject(ApplicationRef).tick();
    http.expectOne('/api/ticket-soporte-conformidad/tickets/12/historial').flush({ conformidades });
    await esperar();
    TestBed.inject(ApplicationRef).tick();
    return el.textContent ?? '';
  }

  it('sin conformidad ofrece solicitarla', async () => {
    const texto = await conformidad([]);
    expect(texto).toContain('Sin solicitud de conformidad');
    expect(texto).toContain('Solicitar conformidad');
  });

  it('con una pendiente de otro técnico no ofrece firmar ni pedir otra', async () => {
    const texto = await conformidad([
      { id: 5, tecnicoAsignadoId: 3, resultado: 'PENDIENTE', creadoEn: '2026-12-02T10:00:00Z', respondidoEn: null, tecnicoAsignado: { id: 3, nombre: 'Carlos Méndez' }, creadoPor: null, firmas: [] },
    ]);
    expect(texto).toContain('la firma Carlos Méndez');
    expect(texto).not.toContain('Guardar mi firma');
    expect(texto).not.toContain('Solicitar otra');
  });

  it('un comentario vacío no se puede enviar', async () => {
    const el = await abrir(TICKET);
    const boton = [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Comentar') as HTMLButtonElement;
    expect(boton.disabled).toBe(true);
  });

  it('destaca la acción que toca en cada estado', () => {
    expect(accionPrincipal({ estado: 'ABIERTA', acciones: ['INICIAR', 'RESOLVER', 'CANCELAR'] })).toBe('INICIAR');
    expect(accionPrincipal({ estado: 'ABIERTA', acciones: ['ENVIAR_REVISION', 'RESOLVER'] })).toBe('RESOLVER');
    expect(accionPrincipal({ estado: 'EN_REVISION', acciones: ['INICIAR', 'DEVOLVER', 'RESOLVER'] })).toBe('RESOLVER');
    expect(accionPrincipal({ estado: 'EN_PROCESO', acciones: ['ENVIAR_REVISION'] })).toBe('ENVIAR_REVISION');
    expect(accionPrincipal({ estado: 'CANCELADA', acciones: ['REABRIR'] })).toBe('REABRIR');
  });

  it('al editar viaja solo lo cambiado y `null` quita el dato', () => {
    const antes = ticketValor(TICKET);
    expect(ticketCambios(antes, { ...antes })).toBeNull();
    expect(ticketCambios(antes, { ...antes, apoyoIds: [3, 4] })).toBeNull();
    expect(ticketCambios(antes, { ...antes, descripcion: ' ', clienteId: null, tecnicoId: 4 })).toEqual({
      descripcion: null,
      clienteId: null,
      tecnicoId: 4,
      apoyoIds: [],
    });
    expect(resolverBody({ solucionId: null, resueltoComo: '  ', notasInternas: '' })).toEqual({});
    expect(TICKET_VACIO.titulo).toBe('');
  });
});
