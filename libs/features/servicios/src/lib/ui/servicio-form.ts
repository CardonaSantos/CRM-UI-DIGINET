import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import type { EstadoServicio, ServicioAdicional, ServicioBody, ServicioCambios } from '../data-access/servicios.models';
import { descripcionRules, nombreRules, precioRules } from './formulario';

/** El alta no envía `estado`: nace activo. */
export interface ServicioValue {
  nombre: string;
  descripcion: string;
  precio: number | null;
  tipoServicioId: number | null;
  estado: EstadoServicio;
}

export function servicioValue(servicio: ServicioAdicional | null): ServicioValue {
  return {
    nombre: servicio?.nombre ?? '',
    descripcion: servicio?.descripcion ?? '',
    precio: servicio?.precio ?? null,
    tipoServicioId: servicio?.tipo?.id ?? null,
    estado: servicio?.estado ?? 'ACTIVO',
  };
}

/** Formulario de alta y de edición. Llamar en contexto de inyección. */
export function servicioForm() {
  const model = signal<ServicioValue>(servicioValue(null));
  const f = form(model, (p) => {
    nombreRules(p.nombre);
    descripcionRules(p.descripcion);
    precioRules(p.precio);
  });
  return { model, f };
}

export function servicioBody({ nombre, descripcion, precio, tipoServicioId }: ServicioValue): ServicioBody {
  const texto = descripcion.trim();
  return {
    nombre: nombre.trim(),
    precio: precio ?? 0,
    ...(texto && { descripcion: texto }),
    ...(tipoServicioId !== null && { tipoServicioId }),
  };
}

/** Solo lo que cambió; `null` quita la descripción o el tipo. */
export function servicioCambios(servicio: ServicioAdicional, value: ServicioValue): ServicioCambios {
  const nombre = value.nombre.trim();
  const descripcion = value.descripcion.trim() || null;
  const cambios: ServicioCambios = {};
  if (nombre !== servicio.nombre) cambios.nombre = nombre;
  if (descripcion !== servicio.descripcion) cambios.descripcion = descripcion;
  if (value.precio !== null && value.precio !== servicio.precio) cambios.precio = value.precio;
  if (value.tipoServicioId !== (servicio.tipo?.id ?? null)) cambios.tipoServicioId = value.tipoServicioId;
  if (value.estado !== servicio.estado) cambios.estado = value.estado;
  return cambios;
}
