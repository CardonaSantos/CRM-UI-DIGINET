import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Paginated, Referencia } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  CategoriasQuery,
  EtiquetaBody,
  EtiquetaTicket,
  SolucionBody,
  SolucionGuardada,
  SolucionTicket,
} from './categorias.models';

/** Etiquetas y soluciones tienen las mismas cuatro rutas. */
function recurso<Fila, Body, Guardado>(http: HttpClient, url: string) {
  return {
    list: (query: CategoriasQuery) => http.get<Paginated<Fila>>(url, { params: toHttpParams(query) }),
    create: (body: Body) => http.post<Guardado>(url, body),
    update: (id: number, cambios: Partial<Body>) => http.patch<Guardado>(`${url}/${id}`, cambios),
    remove: (id: number) => http.delete<void>(`${url}/${id}`),
  };
}

@Injectable({ providedIn: 'root' })
export class CategoriasApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  readonly etiquetas = recurso<EtiquetaTicket, EtiquetaBody, Referencia>(this.http, `${this.base}/ticket-etiqueta`);
  readonly soluciones = recurso<SolucionTicket, SolucionBody, SolucionGuardada>(this.http, `${this.base}/ticket-solucion`);
}
