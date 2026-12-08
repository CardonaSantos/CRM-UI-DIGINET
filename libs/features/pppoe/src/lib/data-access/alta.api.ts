import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation, skipErrorToast } from '@nova/core/http';
import type { Activacion, Adopcion, DatosAdopcion, NuevaPrealta, Prealta, Provisionamiento, Verificacion } from './alta.models';

@Injectable({ providedIn: 'root' })
export class AltaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/pppoe-cuentas`;

  prealta(body: NuevaPrealta) {
    return this.http.post<Prealta>(`${this.url}/prealta`, body);
  }

  /** Primera activación; el rechazo se lee dentro del diálogo. */
  provisionar(cuentaId: number, body: Activacion) {
    return this.http.post<Provisionamiento>(`${this.url}/${cuentaId}/provisionar`, body, { context: passwordConfirmation(skipErrorToast(new HttpContext())) });
  }

  /** Solo lee el router; el resultado, bueno o malo, se queda en la pantalla. */
  verificar(body: DatosAdopcion) {
    return this.http.post<Verificacion>(`${this.url}/adopcion/verificar`, body, { context: skipErrorToast() });
  }

  adoptar(body: DatosAdopcion) {
    return this.http.post<Adopcion>(`${this.url}/adopcion`, body);
  }
}
