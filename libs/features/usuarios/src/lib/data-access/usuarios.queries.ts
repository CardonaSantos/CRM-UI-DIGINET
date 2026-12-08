import { inject } from '@angular/core';
import { QueryClient, injectMutation, injectQuery, keepPreviousData } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { SesionesApi, UsuariosApi } from './usuarios.api';
import type {
  ContrasenaBody,
  ImagenPerfil,
  MiPerfilCambios,
  UsuarioBody,
  UsuarioCambios,
  UsuariosQuery,
} from './usuarios.models';

export const usuariosKeys = {
  todas: ['usuarios'] as const,
  lista: (query: UsuariosQuery) => ['usuarios', 'lista', query] as const,
  detalle: (id: number) => ['usuarios', 'detalle', id] as const,
  miPerfil: ['usuarios', 'yo'] as const,
  sesiones: ['usuarios', 'sesiones'] as const,
};

export function injectUsuariosList(query: () => UsuariosQuery) {
  const api = inject(UsuariosApi);
  return injectQuery(() => ({
    queryKey: usuariosKeys.lista(query()),
    queryFn: () => lastValueFrom(api.listar(query())),
    placeholderData: keepPreviousData,
  }));
}

export function injectUsuario(id: () => number) {
  const api = inject(UsuariosApi);
  return injectQuery(() => ({ queryKey: usuariosKeys.detalle(id()), queryFn: () => lastValueFrom(api.obtener(id())) }));
}

/** Al terminar, bien o mal, se vuelve a pedir: un rechazo suele ser porque ya cambió. */
function injectUsuarioMutation<T, R>(mutationFn: (api: UsuariosApi, input: T) => Promise<R>) {
  const api = inject(UsuariosApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: usuariosKeys.todas }),
  }));
}

export function injectCrearUsuario() {
  return injectUsuarioMutation((api, body: UsuarioBody) => lastValueFrom(api.crear(body)));
}

export function injectActualizarUsuario() {
  return injectUsuarioMutation((api, { id, cambios }: { id: number; cambios: UsuarioCambios }) =>
    lastValueFrom(api.actualizar(id, cambios)),
  );
}

export function injectActivarUsuario() {
  return injectUsuarioMutation((api, id: number) => lastValueFrom(api.activar(id)));
}

export function injectDesactivarUsuario() {
  return injectUsuarioMutation((api, id: number) => lastValueFrom(api.desactivar(id)));
}

export function injectEliminarUsuario() {
  return injectUsuarioMutation((api, id: number) => lastValueFrom(api.eliminar(id)));
}

export function injectRestaurarUsuario() {
  return injectUsuarioMutation((api, { id, correo }: { id: number; correo?: string }) =>
    lastValueFrom(api.restaurar(id, correo)),
  );
}

export function injectCambiarContrasenaUsuario() {
  return injectUsuarioMutation((api, { id, body }: { id: number; body: ContrasenaBody }) =>
    lastValueFrom(api.cambiarContrasena(id, body)),
  );
}

// ── Cuenta propia ───────────────────────────────────────────────────────────

export function injectMiPerfil() {
  const api = inject(UsuariosApi);
  return injectQuery(() => ({ queryKey: usuariosKeys.miPerfil, queryFn: () => lastValueFrom(api.miPerfil()) }));
}

/** Guardar el perfil, la contraseña o una imagen refresca el perfil y las sesiones. */
function injectMiPerfilMutation<T, R>(mutationFn: (api: UsuariosApi, input: T) => Promise<R>) {
  const api = inject(UsuariosApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: usuariosKeys.todas }),
  }));
}

export function injectActualizarMiPerfil() {
  return injectMiPerfilMutation((api, cambios: MiPerfilCambios) => lastValueFrom(api.actualizarMiPerfil(cambios)));
}

export function injectCambiarMiContrasena() {
  return injectMiPerfilMutation((api, body: ContrasenaBody) => lastValueFrom(api.cambiarMiContrasena(body)));
}

export function injectSubirImagen() {
  return injectMiPerfilMutation((api, { tipo, archivo }: { tipo: ImagenPerfil; archivo: File }) =>
    lastValueFrom(api.subirImagen(tipo, archivo)),
  );
}

export function injectQuitarImagen() {
  return injectMiPerfilMutation((api, tipo: ImagenPerfil) => lastValueFrom(api.quitarImagen(tipo)));
}

// ── Sesiones ────────────────────────────────────────────────────────────────

export function injectSesiones() {
  const api = inject(SesionesApi);
  return injectQuery(() => ({ queryKey: usuariosKeys.sesiones, queryFn: () => lastValueFrom(api.listar()) }));
}

function injectSesionMutation<T, R>(mutationFn: (api: SesionesApi, input: T) => Promise<R>) {
  const api = inject(SesionesApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    onSettled: () => client.invalidateQueries({ queryKey: usuariosKeys.sesiones }),
  }));
}

export function injectCerrarSesion() {
  return injectSesionMutation((api, id: string) => lastValueFrom(api.cerrar(id)));
}

export function injectCerrarOtrasSesiones() {
  return injectSesionMutation((api, _: void) => lastValueFrom(api.cerrarOtras()));
}
