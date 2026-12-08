import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { BoletaTicket, HistorialConformidad } from './boleta-conformidad.models';

@Injectable({ providedIn: 'root' })
export class BoletaConformidadApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  boleta(ticketId: number) {
    return this.http.get<BoletaTicket>(`${this.base}/ticket-soporte/${ticketId}/boleta`);
  }

  historial(ticketId: number) {
    return this.http.get<HistorialConformidad>(`${this.base}/ticket-soporte-conformidad/tickets/${ticketId}/historial`);
  }

  solicitar(ticketId: number) {
    return this.http.post<{ id: number }>(`${this.base}/ticket-soporte-conformidad/tickets/${ticketId}`, {});
  }

  firmarTecnico(conformidadId: number, firma: File) {
    const form = new FormData();
    form.append('firma', firma);
    return this.http.post<{ firmaId: number }>(`${this.base}/ticket-soporte-conformidad/${conformidadId}/firma-tecnico`, form);
  }
}
