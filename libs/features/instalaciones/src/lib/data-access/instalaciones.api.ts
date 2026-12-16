import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import { type NuevaEvidencia, formularioEvidencia } from '@nova/core/operaciones';
import { toHttpParams } from '@nova/shared/util';
import type { CambiosInstalacion, InstalacionCreada, NuevaInstalacion, Prealta } from './alta.models';
import type { HistorialPppoe } from './auditoria.models';
import type { CredencialesInstalacion, CuentaDelCliente, CuentaPppoe } from './pppoe.models';
import type { AsignadasPagina, AsignadasQuery, InstalacionTecnica } from './tecnico.models';
import type { Cierre, Descarte, InstalacionDetalle, InstalacionesContadores, InstalacionesFiltros, InstalacionesPagina, InstalacionesQuery, Reprogramacion } from './instalaciones.models';

@Injectable({ providedIn: 'root' })
export class InstalacionesApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/cliente-instalaciones`;
  private readonly urlCuentas = `${this.base}/pppoe-cuentas`;

  lista(query: InstalacionesQuery) {
    return this.http.get<InstalacionesPagina>(this.url, { params: toHttpParams(query) });
  }

  contadores(filtros: InstalacionesFiltros) {
    return this.http.get<InstalacionesContadores>(`${this.url}/contadores`, { params: toHttpParams(filtros) });
  }

  detalle(id: number) {
    return this.http.get<InstalacionDetalle>(`${this.url}/${id}`);
  }

  /** Solo para técnicos: el servidor toma quién es de la sesión. */
  misAsignadas(query: AsignadasQuery) {
    return this.http.get<AsignadasPagina>(`${this.url}/mis-asignadas`, { params: toHttpParams(query) });
  }

  detalleTecnico(id: number) {
    return this.http.get<InstalacionTecnica>(`${this.url}/${id}/tecnica`);
  }

  /** Marca el inicio del trabajo en campo; no toca el router. */
  iniciar(id: number) {
    return this.http.post<unknown>(`${this.url}/iniciar/${id}`, {});
  }

  crear(body: NuevaInstalacion) {
    return this.http.post<InstalacionCreada>(this.url, body);
  }

  actualizar(id: number, cambios: CambiosInstalacion) {
    return this.http.patch<unknown>(`${this.url}/${id}`, cambios);
  }

  reintentarPrealta(id: number, accesoInternetId: number, mikrotikRouterId: number) {
    return this.http.post<Prealta>(`${this.url}/${id}/accesos/${accesoInternetId}/prealta-pppoe/reintentar`, { mikrotikRouterId });
  }

  /** Crea y habilita la cuenta en el router. */
  activarPppoe(id: number, contrasenaActual: string) {
    return this.http.post<unknown>(`${this.url}/${id}/pppoe/activar`, { contrasenaActual }, { context: passwordConfirmation() });
  }

  /** La consulta queda en la bitácora. */
  revelarCredenciales(id: number) {
    return this.http.post<CredencialesInstalacion>(`${this.url}/${id}/credenciales-pppoe/revelar`, {});
  }

  cuentaPppoe(cuentaId: number) {
    return this.http.get<CuentaPppoe>(`${this.urlCuentas}/${cuentaId}`);
  }

  cuentasDelCliente(clienteId: number) {
    return this.http.get<{ data: CuentaDelCliente[] }>(this.urlCuentas, { params: toHttpParams({ clienteId, limit: 100 }) });
  }

  reprogramar(id: number, body: Reprogramacion) {
    return this.http.patch<unknown>(`${this.url}/reprogramar/${id}`, body);
  }

  completar(id: number, body: Cierre) {
    return this.http.post<unknown>(`${this.url}/completar/${id}`, body);
  }

  cancelar(id: number, motivo: string) {
    return this.http.post<Descarte>(`${this.url}/cancelar/${id}`, { motivo });
  }

  anular(id: number, body: { motivo: string; contrasenaActual: string }) {
    return this.http.post<Descarte>(`${this.url}/anular/${id}`, body, { context: passwordConfirmation() });
  }

  eliminar(id: number, contrasenaActual: string) {
    return this.http.post<Descarte>(`${this.url}/eliminar/${id}`, { contrasenaActual }, { context: passwordConfirmation() });
  }

  subirEvidencia(id: number, evidencia: NuevaEvidencia) {
    return this.http.post<unknown>(`${this.url}/${id}/evidencias/upload`, formularioEvidencia(evidencia));
  }

  historialPppoe(id: number, pagina: { page: number; limit: number }) {
    return this.http.get<HistorialPppoe>(`${this.url}/${id}/auditoria-pppoe`, { params: toHttpParams(pagina) });
  }
}
