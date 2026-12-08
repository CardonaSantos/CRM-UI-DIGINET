import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation, skipErrorToast } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { AccionCuenta, Ejecucion, OperacionDetalle, OperacionesContadores, OperacionesFiltros, OperacionesPagina, OperacionesQuery, Solicitud } from './operaciones.models';

/** El error se muestra dentro del diálogo, donde se puede releer: sin aviso emergente. */
const conContrasena = (contrasena: string | undefined) => (contrasena ? passwordConfirmation(skipErrorToast(new HttpContext())) : skipErrorToast(new HttpContext()));

@Injectable({ providedIn: 'root' })
export class OperacionesApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/pppoe-operaciones`;

  lista(query: OperacionesQuery) {
    return this.http.get<OperacionesPagina>(this.url, { params: toHttpParams(query) });
  }

  contadores(filtros: OperacionesFiltros) {
    return this.http.get<OperacionesContadores>(`${this.url}/contadores`, { params: toHttpParams(filtros) });
  }

  detalle(id: number) {
    return this.http.get<OperacionDetalle>(`${this.url}/${id}`);
  }

  /** La baja no lleva clave: la pone el servidor. */
  accionDeCuenta(cuentaId: number, accion: AccionCuenta, { motivo, contrasenaActual, claveIdempotencia }: Solicitud) {
    const body = accion === 'dar-de-baja' ? { motivo, contrasenaActual } : { motivo, contrasenaActual, claveIdempotencia };
    return this.http.post<Ejecucion>(`${this.base}/pppoe-cuentas/${cuentaId}/${accion}`, body, { context: conContrasena(contrasenaActual) });
  }

  reintentar(id: number, { motivo, contrasenaActual, claveIdempotencia }: Solicitud) {
    const body = { claveIdempotencia, motivo: motivo || undefined, contrasenaActual: contrasenaActual || undefined };
    return this.http.post<Ejecucion>(`${this.url}/${id}/reintentar`, body, { context: conContrasena(contrasenaActual) });
  }

  recuperar(id: number) {
    return this.http.post<Ejecucion>(`${this.url}/${id}/recuperar`, { confirmarAbandono: true });
  }

  cancelar(id: number, motivo: string) {
    return this.http.post<unknown>(`${this.url}/${id}/cancelar`, { motivo });
  }
}
