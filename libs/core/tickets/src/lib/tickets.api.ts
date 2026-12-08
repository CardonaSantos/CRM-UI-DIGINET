import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  ActividadTicket,
  ActualizarTicket,
  ContadoresTicket,
  CrearTicket,
  MoverTicket,
  OpcionesTicket,
  ResueltosPorDia,
  ResumenMetricasTickets,
  Ticket,
  TicketDetalle,
  TicketsQuery,
} from './ticket.models';

const RUTA_ACCION: Record<MoverTicket['accion'], string> = {
  INICIAR: 'iniciar',
  ENVIAR_REVISION: 'enviar-revision',
  DEVOLVER: 'devolver',
  RESOLVER: 'resolver',
  CANCELAR: 'cancelar',
  REABRIR: 'reabrir',
};

@Injectable({ providedIn: 'root' })
export class TicketsApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  list(query: TicketsQuery) {
    return this.http.get<Paginated<Ticket>>(`${this.base}/ticket-soporte`, { params: toHttpParams(query) });
  }

  contadores(query: TicketsQuery) {
    return this.http.get<ContadoresTicket>(`${this.base}/ticket-soporte/contadores`, { params: toHttpParams(query) });
  }

  opciones() {
    return this.http.get<OpcionesTicket>(`${this.base}/ticket-soporte/opciones-filtro`);
  }

  crear(body: CrearTicket) {
    return this.http.post<{ ticketId: number; estado: string }>(`${this.base}/ticket-soporte`, body);
  }

  detalle(id: number) {
    return this.http.get<TicketDetalle>(`${this.base}/ticket-soporte/${id}`);
  }

  /** `desc`: la primera página trae lo más reciente. */
  actividad(id: number, page: number) {
    return this.http.get<Paginated<ActividadTicket>>(`${this.base}/ticket-soporte/${id}/actividad`, {
      params: toHttpParams({ page, limit: 30, sortDir: 'desc' }),
    });
  }

  actualizar(id: number, body: ActualizarTicket) {
    return this.http.patch<{ ticketId: number }>(`${this.base}/ticket-soporte/${id}`, body);
  }

  mover(id: number, movimiento: MoverTicket) {
    const body = 'body' in movimiento ? movimiento.body : {};
    return this.http.post<{ ticketId: number; estado: string }>(`${this.base}/ticket-soporte/${id}/${RUTA_ACCION[movimiento.accion]}`, body);
  }

  comentar(id: number, texto: string, imagenes: readonly File[]) {
    const form = new FormData();
    if (texto) form.append('texto', texto);
    for (const imagen of imagenes) form.append('imagenes', imagen);
    return this.http.post<{ comentarioId: number }>(`${this.base}/ticket-soporte/${id}/comentarios`, form);
  }

  editarComentario(id: number, comentarioId: number, texto: string) {
    return this.http.patch<{ comentarioId: number }>(`${this.base}/ticket-soporte/${id}/comentarios/${comentarioId}`, { texto });
  }

  eliminarComentario(id: number, comentarioId: number) {
    return this.http.delete<{ comentarioId: number }>(`${this.base}/ticket-soporte/${id}/comentarios/${comentarioId}`);
  }

  quitarImagen(id: number, comentarioId: number, imagenId: number) {
    return this.http.delete<{ imagenId: number }>(`${this.base}/ticket-soporte/${id}/comentarios/${comentarioId}/imagenes/${imagenId}`);
  }

  resueltosPorDia(mes?: string) {
    return this.http.get<ResueltosPorDia>(`${this.base}/ticket-metrica/resueltos-por-dia`, {
      params: toHttpParams({ mes }),
    });
  }

  /** `mes` es `YYYY-MM`; sin él, el mes en curso. */
  resumenMetricas(mes?: string) {
    return this.http.get<ResumenMetricasTickets>(`${this.base}/ticket-metrica/resumen`, {
      params: toHttpParams({ mes }),
    });
  }
}
