import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import type { Empresa, EmpresaCambios } from './empresa.models';

/** `/empresa`: un solo registro, sin id; se crea al instalar. */
@Injectable({ providedIn: 'root' })
export class EmpresaApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/empresa`;

  obtener() {
    return this.http.get<Empresa>(this.url);
  }

  actualizar(cambios: EmpresaCambios) {
    return this.http.patch<Empresa>(this.url, cambios);
  }
}
