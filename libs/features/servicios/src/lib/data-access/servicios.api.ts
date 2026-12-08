import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  CambioPrecio,
  PlanBody,
  PlanCambios,
  PlanGuardado,
  PlanInternet,
  PlanInternetDetalle,
  PlanesQuery,
  PrecioBody,
  ServicioAdicional,
  ServicioBody,
  ServicioCambios,
  ServicioGuardado,
  ServiciosQuery,
  TipoServicio,
  TipoServicioBody,
} from './servicios.models';

@Injectable({ providedIn: 'root' })
export class ServiciosApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly planesUrl = `${this.base}/servicio-internet`;
  private readonly adicionalesUrl = `${this.base}/servicio`;
  private readonly tiposUrl = `${this.base}/tipo-servicio`;

  planes(query: PlanesQuery) {
    return this.http.get<Paginated<PlanInternet>>(this.planesUrl, { params: toHttpParams(query) });
  }

  plan(id: number) {
    return this.http.get<PlanInternetDetalle>(`${this.planesUrl}/${id}`);
  }

  crearPlan(body: PlanBody) {
    return this.http.post<PlanGuardado>(this.planesUrl, body);
  }

  actualizarPlan(id: number, cambios: PlanCambios) {
    return this.http.patch<PlanGuardado>(`${this.planesUrl}/${id}`, cambios);
  }

  cambiarPrecio(id: number, body: PrecioBody) {
    return this.http.patch<CambioPrecio>(`${this.planesUrl}/${id}/precio`, body, { context: passwordConfirmation() });
  }

  eliminarPlan(id: number) {
    return this.http.delete<void>(`${this.planesUrl}/${id}`);
  }

  adicionales(query: ServiciosQuery) {
    return this.http.get<Paginated<ServicioAdicional>>(this.adicionalesUrl, { params: toHttpParams(query) });
  }

  adicional(id: number) {
    return this.http.get<ServicioAdicional>(`${this.adicionalesUrl}/${id}`);
  }

  crearAdicional(body: ServicioBody) {
    return this.http.post<ServicioGuardado>(this.adicionalesUrl, body);
  }

  actualizarAdicional(id: number, cambios: ServicioCambios) {
    return this.http.patch<ServicioGuardado>(`${this.adicionalesUrl}/${id}`, cambios);
  }

  eliminarAdicional(id: number) {
    return this.http.delete<void>(`${this.adicionalesUrl}/${id}`);
  }

  tipos() {
    return this.http.get<TipoServicio[]>(this.tiposUrl);
  }

  crearTipo(body: TipoServicioBody) {
    return this.http.post<TipoServicio>(this.tiposUrl, body);
  }
}
