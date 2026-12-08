import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type { Sector, SectorBody, SectorGuardado, SectoresQuery } from './sectores.models';

@Injectable({ providedIn: 'root' })
export class SectoresApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/sector`;

  list(query: SectoresQuery) {
    return this.http.get<Paginated<Sector>>(this.url, { params: toHttpParams(query) });
  }

  create(body: SectorBody) {
    return this.http.post<SectorGuardado>(this.url, body);
  }

  update(id: number, cambios: Partial<SectorBody>) {
    return this.http.patch<SectorGuardado>(`${this.url}/${id}`, cambios);
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
