import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type { Ejecucion, EjecucionesQuery, ResultadoEjecutar, TareaManual } from './tareas.models';

@Injectable({ providedIn: 'root' })
export class TareasApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/tareas-programadas`;

  ejecuciones(query: EjecucionesQuery) {
    return this.http.get<Paginated<Ejecucion>>(`${this.url}/ejecuciones`, { params: toHttpParams(query) });
  }

  manuales() {
    return this.http.get<TareaManual[]>(`${this.url}/manuales`);
  }

  /** Lanza la tarea de verdad: pide la contraseña del super administrador. */
  ejecutar(tarea: string, contrasenaActual: string) {
    return this.http.post<ResultadoEjecutar>(
      `${this.url}/${encodeURIComponent(tarea)}/ejecutar`,
      { contrasenaActual },
      { context: passwordConfirmation() },
    );
  }
}
