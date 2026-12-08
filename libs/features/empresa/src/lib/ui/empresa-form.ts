/** Formulario de la empresa. Los campos opcionales vacíos se envían como `null`. */
import { signal } from '@angular/core';
import { disabled, email, form, maxLength, required, validate } from '@angular/forms/signals';
import type { Empresa, EmpresaCambios, EmpresaCampo } from '../data-access/empresa.models';

export type EmpresaValue = Record<EmpresaCampo, string>;

const OPCIONALES = ['nit', 'direccion', 'telefono', 'pbx', 'correo', 'sitioWeb', 'logo1', 'logo2', 'logo3'] as const;

export function empresaValue(empresa: Empresa | null): EmpresaValue {
  return {
    nombre: empresa?.nombre ?? '',
    nit: empresa?.nit ?? '',
    direccion: empresa?.direccion ?? '',
    telefono: empresa?.telefono ?? '',
    pbx: empresa?.pbx ?? '',
    correo: empresa?.correo ?? '',
    sitioWeb: empresa?.sitioWeb ?? '',
    logo1: empresa?.logo1 ?? '',
    logo2: empresa?.logo2 ?? '',
    logo3: empresa?.logo3 ?? '',
  };
}

/** Una dirección web completa (http o https), como la exige el servidor. */
export function esUrl(texto: string): boolean {
  try {
    const url = new URL(texto);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function empresaForm(soloLectura: () => boolean = () => false) {
  const model = signal<EmpresaValue>(empresaValue(null));
  const f = form(model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
    );
    maxLength(p.nombre, 150, { message: 'Máximo 150 caracteres' });
    maxLength(p.nit, 50, { message: 'Máximo 50 caracteres' });
    maxLength(p.direccion, 255, { message: 'Máximo 255 caracteres' });
    maxLength(p.telefono, 50, { message: 'Máximo 50 caracteres' });
    maxLength(p.pbx, 50, { message: 'Máximo 50 caracteres' });
    maxLength(p.correo, 255, { message: 'Máximo 255 caracteres' });
    email(p.correo, { message: 'Correo no válido' });
    for (const campo of [p.sitioWeb, p.logo1, p.logo2, p.logo3]) {
      maxLength(campo, 2048, { message: 'Máximo 2048 caracteres' });
      validate(campo, ({ value }) =>
        value().trim() && !esUrl(value().trim()) ? { kind: 'url', message: 'Escribe la dirección completa, con https://' } : null,
      );
    }
    for (const campo of [p.nombre, p.nit, p.direccion, p.telefono, p.pbx, p.correo, p.sitioWeb, p.logo1, p.logo2, p.logo3]) {
      disabled(campo, () => soloLectura());
    }
  });
  return { model, f };
}

/** Solo lo que cambió; un dato opcional vaciado se envía como `null` para quitarlo. */
export function empresaCambios(original: Empresa, value: EmpresaValue): EmpresaCambios {
  const cambios: EmpresaCambios = {};
  const nombre = value.nombre.trim();
  if (nombre !== original.nombre) cambios.nombre = nombre;
  for (const campo of OPCIONALES) {
    const nuevo = value[campo].trim();
    if (nuevo !== (original[campo] ?? '')) cambios[campo] = nuevo || null;
  }
  return cambios;
}
