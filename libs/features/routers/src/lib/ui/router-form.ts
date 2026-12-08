import type { Signal, WritableSignal } from '@angular/core';
import {
  form,
  max,
  maxLength,
  min,
  pattern,
  required,
} from '@angular/forms/signals';
import {
  DESCRIPCION_MAXIMA,
  HOST_MAXIMO,
  NOMBRE_MAXIMO,
  USUARIO_MAXIMO,
} from '../data-access/routers.models';
import type { RouterValue } from './router-datos';

/** `exigeClave`: al crear; al editar, vacía significa «dejar la que está». */
export function routerForm(
  model: WritableSignal<RouterValue>,
  exigeClave: Signal<boolean> | (() => boolean),
) {
  return form(model, (p) => {
    required(p.nombre, { message: 'Escribe el nombre' });
    pattern(p.nombre, /\S/, { message: 'Escribe el nombre' });
    maxLength(p.nombre, NOMBRE_MAXIMO, {
      message: `Máximo ${NOMBRE_MAXIMO} caracteres`,
    });
    required(p.host, { message: 'Escribe la IP o el nombre del equipo' });
    pattern(p.host, /^\s*\S+\s*$/, { message: 'No puede llevar espacios' });
    maxLength(p.host, HOST_MAXIMO, {
      message: `Máximo ${HOST_MAXIMO} caracteres`,
    });
    required(p.sshPort, { message: 'Escribe el puerto' });
    min(p.sshPort, 1, { message: 'Entre 1 y 65535' });
    max(p.sshPort, 65535, { message: 'Entre 1 y 65535' });
    required(p.usuario, { message: 'Escribe el usuario' });
    pattern(p.usuario, /\S/, { message: 'Escribe el usuario' });
    maxLength(p.usuario, USUARIO_MAXIMO, {
      message: `Máximo ${USUARIO_MAXIMO} caracteres`,
    });
    required(p.password, {
      message: 'Escribe la contraseña del router',
      when: () => exigeClave(),
    });
    maxLength(p.descripcion, DESCRIPCION_MAXIMA, {
      message: `Máximo ${DESCRIPCION_MAXIMA} caracteres`,
    });
  });
}
