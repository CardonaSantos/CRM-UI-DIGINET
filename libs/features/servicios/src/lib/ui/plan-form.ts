import type { EstadoServicio, PlanBody, PlanCambios, PlanInternet } from '../data-access/servicios.models';

export interface PlanAltaValue {
  nombre: string;
  velocidad: string;
  precio: number | null;
}

export interface PlanEdicionValue {
  nombre: string;
  velocidad: string;
  estado: EstadoServicio;
}

export const PLAN_VACIO: PlanAltaValue = { nombre: '', velocidad: '', precio: null };

export function planBody({ nombre, velocidad, precio }: PlanAltaValue): PlanBody {
  const texto = velocidad.trim();
  return { nombre: nombre.trim(), precio: precio ?? 0, ...(texto && { velocidad: texto }) };
}

export function planEdicionValue(plan: PlanInternet | null): PlanEdicionValue {
  return { nombre: plan?.nombre ?? '', velocidad: plan?.velocidad ?? '', estado: plan?.estado ?? 'ACTIVO' };
}

/** Solo lo que cambió; `velocidad: null` la quita. El precio va aparte. */
export function planCambios(plan: PlanInternet, value: PlanEdicionValue): PlanCambios {
  const nombre = value.nombre.trim();
  const velocidad = value.velocidad.trim() || null;
  const cambios: PlanCambios = {};
  if (nombre !== plan.nombre) cambios.nombre = nombre;
  if (velocidad !== plan.velocidad) cambios.velocidad = velocidad;
  if (value.estado !== plan.estado) cambios.estado = value.estado;
  return cambios;
}
