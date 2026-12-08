import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { HomologacionesPagina, HomologacionesQuery, NuevaHomologacion } from './homologaciones.models';

@Injectable({ providedIn: 'root' })
export class HomologacionesApi {
  private readonly http = inject(HttpClient);
  // La ruta del servidor se escribe así.
  private readonly url = `${inject(API_BASE_URL)}/ppoe-perfil-homologacion`;

  lista(query: HomologacionesQuery) {
    return this.http.get<HomologacionesPagina>(this.url, { params: toHttpParams(query) });
  }

  crear(body: NuevaHomologacion) {
    return this.http.post<unknown>(this.url, body);
  }

  cambiarCodigo(id: number, codigoPerfil: string) {
    return this.http.patch<unknown>(`${this.url}/${id}/codigo-perfil`, { codigoPerfil });
  }

  activar(id: number, activo: boolean) {
    return this.http.patch<unknown>(`${this.url}/${id}/${activo ? 'activar' : 'desactivar'}`, {});
  }
}
