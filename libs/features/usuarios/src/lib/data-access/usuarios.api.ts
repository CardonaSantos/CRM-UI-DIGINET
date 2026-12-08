import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL, passwordConfirmation } from '@nova/core/http';
import type { Paginated } from '@nova/shared/models';
import { toHttpParams } from '@nova/shared/util';
import type {
  ContrasenaBody,
  ContrasenaCambiada,
  ImagenPerfil,
  MiPerfil,
  MiPerfilCambios,
  SesionAbierta,
  Usuario,
  UsuarioBody,
  UsuarioCambios,
  UsuarioDetalle,
  UsuarioGuardado,
  UsuariosQuery,
} from './usuarios.models';

/** `/usuarios` (administración) y `/usuarios/yo` (la cuenta propia). */
@Injectable({ providedIn: 'root' })
export class UsuariosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/usuarios`;

  listar(query: UsuariosQuery) {
    return this.http.get<Paginated<Usuario>>(this.url, { params: toHttpParams(query) });
  }

  obtener(id: number) {
    return this.http.get<UsuarioDetalle>(`${this.url}/${id}`);
  }

  crear(body: UsuarioBody) {
    return this.http.post<UsuarioGuardado>(this.url, body);
  }

  actualizar(id: number, cambios: UsuarioCambios) {
    return this.http.patch<UsuarioGuardado>(`${this.url}/${id}`, cambios);
  }

  activar(id: number) {
    return this.http.post<UsuarioGuardado>(`${this.url}/${id}/activar`, {});
  }

  desactivar(id: number) {
    return this.http.post<UsuarioGuardado>(`${this.url}/${id}/desactivar`, {});
  }

  eliminar(id: number) {
    return this.http.delete<UsuarioGuardado>(`${this.url}/${id}`);
  }

  /** Vuelve desactivado. Con `correo` si el suyo ya lo usa otra cuenta. */
  restaurar(id: number, correo?: string) {
    return this.http.post<UsuarioGuardado>(`${this.url}/${id}/restaurar`, correo ? { correo } : {});
  }

  /** Cierra todas las sesiones del afectado. */
  cambiarContrasena(id: number, body: ContrasenaBody) {
    return this.http.patch<ContrasenaCambiada>(`${this.url}/${id}/contrasena`, body, {
      context: passwordConfirmation(),
    });
  }

  // ── Cuenta propia ──────────────────────────────────────────────────────────

  miPerfil() {
    return this.http.get<MiPerfil>(`${this.url}/yo`);
  }

  actualizarMiPerfil(cambios: MiPerfilCambios) {
    return this.http.patch<MiPerfil>(`${this.url}/yo`, cambios);
  }

  /** Cierra las demás sesiones y conserva esta. */
  cambiarMiContrasena(body: ContrasenaBody) {
    return this.http.patch<ContrasenaCambiada>(`${this.url}/yo/contrasena`, body, {
      context: passwordConfirmation(),
    });
  }

  subirImagen(tipo: ImagenPerfil, archivo: File) {
    const datos = new FormData();
    datos.append('imagen', archivo);
    return this.http.put<MiPerfil>(`${this.url}/yo/${tipo}`, datos);
  }

  quitarImagen(tipo: ImagenPerfil) {
    return this.http.delete<MiPerfil>(`${this.url}/yo/${tipo}`);
  }
}

/** Las sesiones abiertas de la cuenta, en `/auth/sesiones`. */
@Injectable({ providedIn: 'root' })
export class SesionesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/auth/sesiones`;

  listar() {
    return this.http.get<SesionAbierta[]>(this.url);
  }

  cerrar(id: string) {
    return this.http.delete<{ revocada: boolean }>(`${this.url}/${id}`);
  }

  cerrarOtras() {
    return this.http.post<{ revocadas: number }>(`${this.url}/cerrar-otras`, {});
  }
}
