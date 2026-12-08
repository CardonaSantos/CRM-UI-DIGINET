import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type {
  ImagenSubida,
  NuevaPlantilla,
  PlantillaCreada,
  PlantillasPagina,
  PlantillasQuery,
} from './whatsapp.models';

@Injectable({ providedIn: 'root' })
export class PlantillasWhatsappApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/whatsapp-template`;

  lista(query: PlantillasQuery) {
    return this.http.get<PlantillasPagina>(this.url, {
      params: toHttpParams(query),
    });
  }

  crear(body: NuevaPlantilla) {
    return this.http.post<PlantillaCreada>(this.url, body);
  }

  /** Imagen de ejemplo del encabezado: Meta devuelve un identificador. */
  subirImagen(archivo: File) {
    const body = new FormData();
    body.append('file', archivo);
    return this.http.post<ImagenSubida>(`${this.url}/media-handle`, body);
  }

  /** Borra todos los idiomas de ese nombre. */
  eliminar(nombre: string) {
    return this.http.delete<{ name: string; eliminada: boolean }>(
      `${this.url}/meta/name/${encodeURIComponent(nombre)}`,
    );
  }
}
