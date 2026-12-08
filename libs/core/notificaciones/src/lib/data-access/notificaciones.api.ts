import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type { Notificacion, NotificacionesQuery } from './notificaciones.models';

/** La bandeja de quien tiene la sesión: cada quien ve solo lo suyo. */
@Injectable({ providedIn: 'root' })
export class NotificacionesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/notificaciones`;

  lista(query: NotificacionesQuery) {
    return this.http.get<Paginated<Notificacion>>(this.url, { params: toHttpParams(query) });
  }

  contadores() {
    return this.http.get<{ noLeidas: number }>(`${this.url}/contadores`);
  }

  leer(id: number) {
    return this.http.post<{ notificacionId: number }>(`${this.url}/${id}/leer`, {});
  }

  leerTodas() {
    return this.http.post<{ marcadas: number }>(`${this.url}/leer-todas`, {});
  }

  descartar(id: number) {
    return this.http.delete<{ notificacionId: number }>(`${this.url}/${id}`);
  }

  descartarTodas() {
    return this.http.post<{ descartadas: number }>(`${this.url}/descartar-todas`, {});
  }
}
