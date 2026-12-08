/** Formulario de "Mi perfil": datos personales y avisos. Correo y rol no se editan. */
import { signal } from '@angular/core';
import { form, maxLength, required, validate } from '@angular/forms/signals';
import type { MiPerfil, MiPerfilCambios } from '../data-access/usuarios.models';

export interface PerfilValue {
  nombre: string;
  telefono: string;
  bio: string;
  notificarWhatsApp: boolean;
  notificarPush: boolean;
  notificarSonido: boolean;
}

/** Sin perfil guardado el servidor ya manda los avisos en `true`. */
export function perfilValue(perfil: MiPerfil | null): PerfilValue {
  return {
    nombre: perfil?.nombre ?? '',
    telefono: perfil?.telefono ?? '',
    bio: perfil?.perfil.bio ?? '',
    notificarWhatsApp: perfil?.perfil.notificarWhatsApp ?? true,
    notificarPush: perfil?.perfil.notificarPush ?? true,
    notificarSonido: perfil?.perfil.notificarSonido ?? true,
  };
}

export function perfilForm() {
  const model = signal<PerfilValue>(perfilValue(null));
  const f = form(model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
    );
    maxLength(p.nombre, 160, { message: 'Máximo 160 caracteres' });
    maxLength(p.telefono, 30, { message: 'Máximo 30 caracteres' });
    maxLength(p.bio, 2000, { message: 'Máximo 2000 caracteres' });
  });
  return { model, f };
}

/** Solo lo que cambió; un teléfono o una biografía vaciados se envían como `null`. */
export function perfilCambios(original: MiPerfil, value: PerfilValue): MiPerfilCambios {
  const cambios: MiPerfilCambios = {};
  const nombre = value.nombre.trim();
  const telefono = value.telefono.trim();
  const bio = value.bio.trim();
  if (nombre !== original.nombre) cambios.nombre = nombre;
  if (telefono !== (original.telefono ?? '')) cambios.telefono = telefono || null;
  if (bio !== (original.perfil.bio ?? '')) cambios.bio = bio || null;
  for (const aviso of ['notificarWhatsApp', 'notificarPush', 'notificarSonido'] as const) {
    if (value[aviso] !== original.perfil[aviso]) cambios[aviso] = value[aviso];
  }
  return cambios;
}
