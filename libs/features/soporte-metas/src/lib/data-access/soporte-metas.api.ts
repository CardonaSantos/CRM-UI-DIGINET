import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type { CambiosMeta, ContadoresMeta, CrearMeta, MetaTicket, MetasQuery } from './soporte-metas.models';

@Injectable({ providedIn: 'root' })
export class SoporteMetasApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/ticket-meta`;

  list(query: MetasQuery) {
    return this.http.get<Paginated<MetaTicket>>(this.url, { params: toHttpParams(query) });
  }

  contadores(query: MetasQuery) {
    return this.http.get<ContadoresMeta>(`${this.url}/contadores`, { params: toHttpParams(query) });
  }

  detalle(id: number) {
    return this.http.get<MetaTicket>(`${this.url}/${id}`);
  }

  crear(body: CrearMeta) {
    return this.http.post<MetaTicket>(this.url, body);
  }

  actualizar(id: number, cambios: CambiosMeta) {
    return this.http.patch<MetaTicket>(`${this.url}/${id}`, cambios);
  }

  cancelar(id: number) {
    return this.http.post<MetaTicket>(`${this.url}/${id}/cancelar`, {});
  }
}
