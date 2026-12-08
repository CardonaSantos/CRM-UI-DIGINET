import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  Jornada,
  JornadaDetalle,
  JornadasQuery,
  TecnicoEnVivo,
  PuntoRecorrido,
  PuntosQuery,
} from './tracking.models';

/** La web solo consulta: iniciar, reportar y cerrar el seguimiento es de la app del técnico. */
@Injectable({ providedIn: 'root' })
export class TrackingApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/real-time-location/tracking`;

  jornadas(query: JornadasQuery) {
    return this.http.get<Paginated<Jornada>>(`${this.url}/history`, {
      params: toHttpParams(query),
    });
  }

  enVivo() {
    return this.http.get<TecnicoEnVivo[]>(`${this.url}/realtime`);
  }

  jornada(id: number) {
    return this.http.get<JornadaDetalle>(`${this.url}/attendance/${id}`);
  }

  puntos(id: number, query: PuntosQuery) {
    return this.http.get<Paginated<PuntoRecorrido>>(
      `${this.url}/attendance/${id}/locations`,
      { params: toHttpParams(query) },
    );
  }
}
