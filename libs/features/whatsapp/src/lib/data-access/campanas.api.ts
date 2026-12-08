import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, skipErrorToast } from '@nova/core/http';
import type { ListQuery, Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  Campania,
  Destinatario,
  DestinatariosQuery,
  Envio,
  EnviosQuery,
  NuevaCampania,
  TarifasCampania,
} from './campanas.models';

@Injectable({ providedIn: 'root' })
export class CampanasApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/whatsapp-campaigns`;

  destinatarios(query: DestinatariosQuery) {
    return this.http.get<Destinatario[]>(
      `${this.base}/internet-customer/whatsapp-campaing`,
      { params: toHttpParams(query) },
    );
  }

  /** El costo es un extra: si falla, no se muestra y no se avisa. */
  tarifas() {
    return this.http.get<TarifasCampania>(`${this.url}/tarifas`, {
      context: skipErrorToast(),
    });
  }

  /** La más reciente primero. */
  lista(query: ListQuery) {
    return this.http.get<Paginated<Campania>>(this.url, {
      params: toHttpParams(query),
    });
  }

  detalle(id: number) {
    return this.http.get<Campania>(`${this.url}/${id}`);
  }

  envios(id: number, query: EnviosQuery) {
    return this.http.get<Paginated<Envio>>(`${this.url}/${id}/envios`, {
      params: toHttpParams(query),
    });
  }

  /** Envía solo lo pendiente de una campaña interrumpida. */
  reanudar(id: number) {
    return this.http.post<Campania>(`${this.url}/${id}/reanudar`, {});
  }

  /** Responde al registrarla; el envío sigue en segundo plano. */
  enviar(body: NuevaCampania) {
    return this.http.post<Campania>(`${this.url}/send-massive-message`, body);
  }
}
