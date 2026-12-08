import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  CorteBody,
  ZonaBody,
  ZonaCambios,
  ZonaFacturacion,
  ZonaFacturacionGuardada,
  ZonasQuery,
} from './zonas.models';

@Injectable({ providedIn: 'root' })
export class ZonasFacturacionApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/facturacion-zona`;

  listar(query: ZonasQuery) {
    return this.http.get<Paginated<ZonaFacturacion>>(this.url, { params: toHttpParams(query) });
  }

  obtener(id: number) {
    return this.http.get<ZonaFacturacion>(`${this.url}/${id}`);
  }

  crear(body: ZonaBody) {
    return this.http.post<ZonaFacturacionGuardada>(this.url, body);
  }

  actualizar(id: number, cambios: ZonaCambios) {
    return this.http.patch<ZonaFacturacionGuardada>(`${this.url}/${id}`, cambios);
  }

  configurarCorte(id: number, body: CorteBody) {
    return this.http.patch<ZonaFacturacionGuardada>(`${this.url}/${id}/corte`, body, {
      context: passwordConfirmation(),
    });
  }

  eliminar(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
