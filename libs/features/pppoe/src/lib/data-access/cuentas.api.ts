import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { CredencialesCuenta, CuentaDetalle, CuentasContadores, CuentasFiltros, CuentasPagina, CuentasQuery, OperacionesDeCuentaPagina } from './cuentas.models';

@Injectable({ providedIn: 'root' })
export class CuentasApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/pppoe-cuentas`;

  lista(query: CuentasQuery) {
    return this.http.get<CuentasPagina>(this.url, { params: toHttpParams(query) });
  }

  contadores(filtros: Omit<CuentasFiltros, 'estadoCuenta'>) {
    return this.http.get<CuentasContadores>(`${this.url}/contadores`, { params: toHttpParams(filtros) });
  }

  detalle(id: number) {
    return this.http.get<CuentaDetalle>(`${this.url}/${id}`);
  }

  revelar(id: number) {
    return this.http.post<CredencialesCuenta>(`${this.url}/${id}/revelar-credenciales`, {});
  }

  operaciones(cuentaPppoeId: number, limit: number) {
    return this.http.get<OperacionesDeCuentaPagina>(`${this.base}/pppoe-operaciones`, { params: toHttpParams({ cuentaPppoeId, limit }) });
  }
}
