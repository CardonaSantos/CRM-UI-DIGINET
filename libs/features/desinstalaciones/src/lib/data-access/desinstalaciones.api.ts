import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import { type NuevaEvidencia, formularioEvidencia } from '@nova/core/operaciones';
import { toHttpParams } from '@nova/shared/util';
import type { Aprobacion, SolicitudesPagina } from './autorizaciones.models';
import type { CambiosCostos, CambiosDatos, ContextoDesinstalacion, DesinstalacionCreada, NuevaDesinstalacion, TecnicoPorAsignar } from './alta.models';
import type { CierreDesinstalacion, DesinstalacionDetalle, DesinstalacionesContadores, DesinstalacionesFiltros, DesinstalacionesPagina, DesinstalacionesQuery } from './desinstalaciones.models';

@Injectable({ providedIn: 'root' })
export class DesinstalacionesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/cliente-desinstalaciones`;

  lista(query: DesinstalacionesQuery) {
    return this.http.get<DesinstalacionesPagina>(this.url, { params: toHttpParams(query) });
  }

  contadores(filtros: DesinstalacionesFiltros) {
    return this.http.get<DesinstalacionesContadores>(`${this.url}/contadores`, { params: toHttpParams(filtros) });
  }

  detalle(id: number) {
    return this.http.get<DesinstalacionDetalle>(`${this.url}/${id}`);
  }

  contexto(clienteId: number) {
    return this.http.get<ContextoDesinstalacion>(`${this.url}/contexto-creacion/${clienteId}`);
  }

  crear(nueva: NuevaDesinstalacion) {
    return this.http.post<DesinstalacionCreada>(this.url, nueva);
  }

  actualizar(id: number, cambios: CambiosDatos) {
    return this.http.patch<unknown>(`${this.url}/${id}`, cambios);
  }

  actualizarCostos(id: number, costos: CambiosCostos) {
    return this.http.patch<unknown>(`${this.url}/${id}/costos`, costos);
  }

  asignarTecnico(id: number, tecnico: TecnicoPorAsignar) {
    return this.http.post<unknown>(`${this.url}/${id}/tecnicos`, tecnico);
  }

  /** `asignacionId` es el id de la asignación, no el del usuario. */
  quitarTecnico(id: number, asignacionId: number) {
    return this.http.delete<unknown>(`${this.url}/${id}/tecnicos/${asignacionId}`);
  }

  /** La ruta solo admite la página. */
  autorizaciones(query: { page: number; limit: number }) {
    return this.http.get<SolicitudesPagina>(`${this.url}/autorizaciones/pendientes`, { params: toHttpParams(query) });
  }

  solicitarAutorizacion(id: number, motivoSolicitud: string | undefined) {
    return this.http.post<unknown>(`${this.url}/${id}/autorizaciones`, motivoSolicitud ? { motivoSolicitud } : {});
  }

  /** Corta el servicio. `autorizacionId` es el id de la solicitud, no de la desinstalación. */
  aprobar(autorizacionId: number, aprobacion: Aprobacion) {
    return this.http.patch<unknown>(`${this.url}/autorizaciones/${autorizacionId}/aprobar`, aprobacion, { context: passwordConfirmation() });
  }

  rechazar(autorizacionId: number, comentarioAutorizador: string) {
    return this.http.patch<unknown>(`${this.url}/autorizaciones/${autorizacionId}/rechazar`, { comentarioAutorizador });
  }

  /** `fechaProgramada` es un instante ISO. */
  reprogramar(id: number, fechaProgramada: string) {
    return this.http.patch<unknown>(`${this.url}/${id}/reprogramar`, { fechaProgramada });
  }

  completar(id: number, cierre: CierreDesinstalacion) {
    return this.http.patch<unknown>(`${this.url}/${id}/completar`, cierre);
  }

  /** El `motivo` del servidor es una categoría: la explicación va en `observaciones`. */
  cancelar(id: number, observaciones: string) {
    return this.http.patch<unknown>(`${this.url}/${id}/cancelar`, { observaciones });
  }

  fallar(id: number, resultado: string) {
    return this.http.patch<unknown>(`${this.url}/${id}/fallar`, { resultado });
  }

  subirEvidencia(id: number, evidencia: NuevaEvidencia) {
    return this.http.post<unknown>(`${this.url}/${id}/evidencias/upload`, formularioEvidencia(evidencia));
  }
}
