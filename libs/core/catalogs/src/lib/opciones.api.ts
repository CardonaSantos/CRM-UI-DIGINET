import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Referencia } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type { HomologacionOpcion, PlanOpcion, RouterOpcion, SectorOpcion, ServicioOpcion, UsuarioOpcion, ZonaOpcion } from './opciones.models';

@Injectable({ providedIn: 'root' })
export class OpcionesApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  zonas() {
    return this.http.get<ZonaOpcion[]>(`${this.base}/facturacion-zona/opciones-filtro`);
  }

  sectores(municipioId: number | null) {
    return this.http.get<SectorOpcion[]>(`${this.base}/sector/opciones-filtro`, {
      params: toHttpParams({ municipioId }),
    });
  }

  planes() {
    return this.http.get<PlanOpcion[]>(`${this.base}/servicio-internet/opciones-filtro`);
  }

  /** Servicios adicionales que se pueden contratar. */
  servicios() {
    return this.http.get<ServicioOpcion[]>(`${this.base}/servicio/opciones-filtro`);
  }

  usuarios() {
    return this.http.get<UsuarioOpcion[]>(`${this.base}/usuarios/opciones`);
  }

  /** Todos los clientes, sin búsqueda en el servidor: el combo necesita `[limit]`. */
  clientes() {
    return this.http.get<Referencia[]>(`${this.base}/internet-customer/get-customers-to-ticket`);
  }

  homologaciones() {
    // La ruta del servidor se escribe así.
    return this.http.get<HomologacionOpcion[]>(`${this.base}/ppoe-perfil-homologacion/select`);
  }

  /** El servidor devuelve cada router completo; aquí solo interesa elegirlo. */
  routers() {
    return this.http.get<RouterOpcion[]>(`${this.base}/mikro-tik`);
  }
}
