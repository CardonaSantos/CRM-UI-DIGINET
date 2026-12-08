import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  API_BASE_URL,
  passwordConfirmation,
  skipErrorToast,
} from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type {
  ContadoresCuentas,
  RouterBody,
  RouterCambios,
  RouterMikrotik,
} from './routers.models';

@Injectable({ providedIn: 'root' })
export class RoutersApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly url = `${this.base}/mikro-tik`;

  lista() {
    return this.http.get<RouterMikrotik[]>(this.url);
  }

  detalle(id: number) {
    return this.http.get<RouterMikrotik>(`${this.url}/${id}`);
  }

  crear(body: RouterBody) {
    return this.http.post<RouterMikrotik>(this.url, body);
  }

  /** Cambiar la conexión pide la contraseña del operador. */
  actualizar(id: number, cambios: RouterCambios, contrasenaActual?: string) {
    return contrasenaActual === undefined
      ? this.http.patch<RouterMikrotik>(`${this.url}/${id}`, cambios)
      : this.http.patch<RouterMikrotik>(
          `${this.url}/${id}`,
          { ...cambios, contrasenaActual },
          { context: passwordConfirmation() },
        );
  }

  cambiarEstado(id: number, accion: 'desactivar' | 'reactivar') {
    return this.http.patch<unknown>(`${this.url}/${id}/${accion}`, {});
  }

  /** Para avisar antes de retirar; si falla, se avisa sin el número. */
  cuentasPppoe(mikrotikRouterId: number) {
    return this.http.get<ContadoresCuentas>(
      `${this.base}/pppoe-cuentas/contadores`,
      {
        params: toHttpParams({ mikrotikRouterId }),
        context: skipErrorToast(new HttpContext()),
      },
    );
  }
}
