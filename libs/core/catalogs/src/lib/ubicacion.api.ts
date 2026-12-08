import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '@nova/core/http';
import { toHttpParams } from '@nova/shared/util';
import type { Departamento, Municipio } from './ubicacion.models';

@Injectable({ providedIn: 'root' })
export class UbicacionApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  departamentos() {
    return this.http.get<Departamento[]>(`${this.base}/ubicacion/departamentos`);
  }

  municipios(departamentoId: number) {
    return this.http.get<Municipio[]>(`${this.base}/ubicacion/municipios`, {
      params: toHttpParams({ departamentoId }),
    });
  }
}
