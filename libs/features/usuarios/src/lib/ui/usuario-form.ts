/** Formulario de un usuario: lo comparten el alta y la edición. */
import { signal } from '@angular/core';
import { disabled, email, form, maxLength, minLength, required, validate } from '@angular/forms/signals';
import type { RolUsuario } from '@nova/core/auth';
import type { UsuarioBody, UsuarioCambios, UsuarioDetalle, UsuarioGuardado } from '../data-access/usuarios.models';

export interface UsuarioValue {
  nombre: string;
  correo: string;
  telefono: string;
  rol: RolUsuario | null;
  /** Solo en el alta: a un usuario existente se le cambia en su propio diálogo. */
  contrasena: string;
}

export function usuarioValue(usuario: UsuarioGuardado | null): UsuarioValue {
  return {
    nombre: usuario?.nombre ?? '',
    correo: usuario?.correo ?? '',
    telefono: usuario?.telefono ?? '',
    rol: usuario?.rol ?? null,
    contrasena: '',
  };
}

/**
 * `editando` decide si se pide la contraseña; `propio` es verdadero cuando el usuario
 * es quien está en sesión: el servidor no deja cambiarse el propio rol. `soloLectura`
 * es para quien puede ver al usuario pero no editarlo (el administrador).
 */
export function usuarioForm(
  editando: boolean,
  propio: () => boolean = () => false,
  soloLectura: () => boolean = () => false,
) {
  const model = signal<UsuarioValue>(usuarioValue(null));
  const f = form(model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
    );
    maxLength(p.nombre, 160, { message: 'Máximo 160 caracteres' });
    required(p.correo, { message: 'El correo es obligatorio' });
    email(p.correo, { message: 'Correo no válido' });
    maxLength(p.correo, 190, { message: 'Máximo 190 caracteres' });
    maxLength(p.telefono, 30, { message: 'Máximo 30 caracteres' });
    required(p.rol, { message: 'Elige un rol' });
    disabled(p.rol, () => editando && propio());
    for (const campo of [p.nombre, p.correo, p.telefono, p.rol]) disabled(campo, () => soloLectura());
    // En la edición el campo no existe: no se valida ni se envía.
    required(p.contrasena, { message: 'La contraseña es obligatoria', when: () => !editando });
    minLength(p.contrasena, 8, { message: 'Mínimo 8 caracteres', when: () => !editando });
    maxLength(p.contrasena, 200, { message: 'Máximo 200 caracteres' });
  });
  return { model, f };
}

/** Los campos ya pasaron la validación: `rol` no puede ser null. */
export function usuarioBody(value: UsuarioValue): UsuarioBody {
  const telefono = value.telefono.trim();
  return {
    nombre: value.nombre.trim(),
    correo: value.correo.trim(),
    ...(telefono ? { telefono } : {}),
    rol: value.rol as RolUsuario,
    contrasena: value.contrasena,
  };
}

/** Solo lo que cambió; un teléfono vaciado se envía como `null` para quitarlo. */
export function usuarioCambios(original: UsuarioDetalle, value: UsuarioValue): UsuarioCambios {
  const cambios: UsuarioCambios = {};
  const nombre = value.nombre.trim();
  const correo = value.correo.trim();
  const telefono = value.telefono.trim();
  if (nombre !== original.nombre) cambios.nombre = nombre;
  if (correo !== original.correo) cambios.correo = correo;
  if (telefono !== (original.telefono ?? '')) cambios.telefono = telefono || null;
  if (value.rol && value.rol !== original.rol) cambios.rol = value.rol;
  return cambios;
}
