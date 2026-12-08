import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, skipErrorToast } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { Paginated } from '@nova/shared/models';
import type {
  ClienteParaRuta,
  ClientesParaRutaQuery,
  CobroDeRuta,
  CobroRegistrado,
  EstadoRuta,
  PagosDeRuta,
  PagosDeRutaQuery,
  RutaBody,
  RutaCambios,
  RutaDetalle,
  RutaEnCobro,
  RutaGuardada,
  RutasAsignadas,
  RutasContadores,
  RutasContadoresQuery,
  RutasPagina,
  RutasQuery,
} from './rutas-cobro.models';

@Injectable({ providedIn: 'root' })
export class RutasCobroApi {
  private readonly http = inject(HttpClient);
  private readonly raiz = inject(API_BASE_URL);
  private readonly base = `${this.raiz}/ruta-cobro`;

  list(query: RutasQuery) {
    return this.http.get<RutasPagina>(this.base, { params: toHttpParams(query) });
  }

  contadores(query: RutasContadoresQuery) {
    return this.http.get<RutasContadores>(`${this.base}/contadores`, { params: toHttpParams(query) });
  }

  /** La página muestra su propio error: al eliminar la ruta, el aviso en vivo puede pedirla una vez más. */
  detalle(id: number) {
    return this.http.get<RutaDetalle>(`${this.base}/${id}`, { context: skipErrorToast() });
  }

  pagos(id: number, query: PagosDeRutaQuery) {
    return this.http.get<PagosDeRuta>(`${this.base}/${id}/pagos`, { params: toHttpParams(query) });
  }

  clientesParaRuta(query: ClientesParaRutaQuery) {
    return this.http.get<Paginated<ClienteParaRuta>>(`${this.raiz}/internet-customer/get-customers-ruta`, { params: toHttpParams(query) });
  }

  crear(body: RutaBody) {
    return this.http.post<RutaGuardada>(this.base, body);
  }

  actualizar(id: number, cambios: RutaCambios) {
    return this.http.patch<RutaGuardada>(`${this.base}/${id}`, cambios);
  }

  asignadas() {
    return this.http.get<RutasAsignadas>(`${this.base}/rutas-cobros-asignadas`);
  }

  enCobro(id: number) {
    return this.http.get<RutaEnCobro>(`${this.base}/get-one-ruta-cobro/${id}`, { context: skipErrorToast() });
  }

  cobrar(cobro: CobroDeRuta) {
    return this.http.post<CobroRegistrado>(`${this.raiz}/facturacion/create-new-payment-for-ruta`, cobro);
  }

  excel(id: number) {
    return this.http.get(`${this.base}/${id}/excel`, { responseType: 'blob' });
  }

  cerrar(id: number) {
    return this.http.patch<unknown>(`${this.base}/${id}/cerrar`, {});
  }

  cambiarEstado(id: number, estado: EstadoRuta) {
    return this.http.patch<unknown>(`${this.base}/${id}`, { estado });
  }

  eliminar(id: number) {
    return this.http.delete<unknown>(`${this.base}/${id}`);
  }
}
