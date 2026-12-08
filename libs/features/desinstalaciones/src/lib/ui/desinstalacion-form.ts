import { type SchemaPathTree, min, required, validate } from '@angular/forms/signals';
import { type TecnicoAsignado, equipoNuevo } from '@nova/core/operaciones';
import type { CambiosCostos, CambiosDatos, CambiosDesinstalacion, NuevaDesinstalacion, TecnicoPorAsignar } from '../data-access/alta.models';
import type { DesinstalacionDetalle, MotivoDesinstalacion, TipoDesinstalacion } from '../data-access/desinstalaciones.models';

/** Alta y edición comparten formulario; la edición no toca cliente, acceso ni fecha. */
export interface DesinstalacionFormValue {
  clienteId: number | null;
  accesoId: number | null;
  tipo: TipoDesinstalacion;
  motivo: MotivoDesinstalacion | null;
  fecha: Date | null;
  retiraEquipo: boolean;
  observaciones: string;
  responsableId: number | null;
  apoyoIds: number[];
  costoDesinstalacion: number | null;
  costoTransporte: number | null;
  costoManoObra: number | null;
  costoOtros: number | null;
}

export const DESINSTALACION_VACIA: DesinstalacionFormValue = {
  clienteId: null,
  accesoId: null,
  tipo: 'COMPLETA',
  motivo: null,
  fecha: null,
  retiraEquipo: true,
  observaciones: '',
  responsableId: null,
  apoyoIds: [],
  costoDesinstalacion: null,
  costoTransporte: null,
  costoManoObra: null,
  costoOtros: null,
};

export function desinstalacionRules(p: SchemaPathTree<DesinstalacionFormValue>, alta: boolean): void {
  if (alta) {
    required(p.clienteId, { message: 'Elige el cliente' });
    required(p.accesoId, { message: 'Elige el servicio que se retira' });
    required(p.motivo, { message: 'Elige el motivo' });
    required(p.fecha, { message: 'Elige el día y la hora' });
  }
  validate(p.apoyoIds, ({ value, valueOf }) => (value().length && valueOf(p.responsableId) === null ? { kind: 'responsable', message: 'Elige primero al responsable' } : undefined));
  for (const campo of [p.costoDesinstalacion, p.costoTransporte, p.costoManoObra, p.costoOtros]) min(campo, 0, { message: 'No puede ser negativo' });
}

/** Lo vacío no viaja: la validación del servidor es estricta. */
export function desinstalacionNueva(v: DesinstalacionFormValue): NuevaDesinstalacion {
  const tecnicos = equipoNuevo(v.responsableId, v.apoyoIds);
  return {
    clienteId: v.clienteId as number,
    accesoInternetId: v.accesoId as number,
    tipo: v.tipo,
    motivo: v.motivo as MotivoDesinstalacion,
    fechaProgramada: (v.fecha as Date).toISOString(),
    requiereRetiroEquipo: v.retiraEquipo,
    observaciones: v.observaciones.trim() || undefined,
    tecnicos: tecnicos.length ? tecnicos : undefined,
  };
}

export function desinstalacionValue(d: DesinstalacionDetalle): DesinstalacionFormValue {
  return {
    ...DESINSTALACION_VACIA,
    clienteId: d.cliente.id,
    accesoId: d.accesoInternet?.id ?? null,
    tipo: d.tipo,
    motivo: d.motivo,
    retiraEquipo: d.requiereRetiroEquipo,
    observaciones: d.observaciones ?? '',
    responsableId: d.tecnicos.find((t) => t.esResponsable)?.tecnicoId ?? null,
    apoyoIds: d.tecnicos.flatMap((t) => (!t.esResponsable && t.tecnicoId !== null ? [t.tecnicoId] : [])),
    costoDesinstalacion: d.costos.costoDesinstalacion,
    costoTransporte: d.costos.costoTransporte,
    costoManoObra: d.costos.costoManoObra,
    costoOtros: d.costos.costoOtros,
  };
}

/**
 * No hay ruta para modificar a un técnico: el que cambia de papel se quita y se vuelve a
 * asignar, conservando su tiempo y sus notas. Se compara con lo que hay hoy en el servidor,
 * para que reintentar tras un fallo a medias no repita lo ya hecho.
 */
export function cambiosDeEquipo(actuales: readonly TecnicoAsignado[], v: DesinstalacionFormValue): Pick<CambiosDesinstalacion, 'quitar' | 'asignar'> {
  const quedan = equipoNuevo(v.responsableId, v.apoyoIds);
  const sigueIgual = (t: TecnicoAsignado) =>
    // Quien ya no tiene usuario no se puede elegir en el formulario: solo sale si ocupaba el puesto de otro.
    t.tecnicoId === null ? !(t.esResponsable && v.responsableId !== null) : quedan.some((q) => q.tecnicoId === t.tecnicoId && q.esResponsable === t.esResponsable);
  const quitar = actuales.filter((t) => !sigueIgual(t)).map((t) => t.id);
  const asignar = quedan.flatMap((q): TecnicoPorAsignar[] => {
    const antes = actuales.find((t) => t.tecnicoId === q.tecnicoId);
    if (!antes) return [q];
    if (antes.esResponsable === q.esResponsable) return [];
    return [{ ...q, tiempoMinutos: antes.tiempoMinutos, observaciones: antes.observaciones }];
  });
  return { quitar, asignar };
}

/** Solo lo que cambió. `null` si no hay nada que guardar. */
export function desinstalacionCambios(original: DesinstalacionDetalle, actuales: readonly TecnicoAsignado[], v: DesinstalacionFormValue): CambiosDesinstalacion | null {
  const a = desinstalacionValue(original);
  const datos: CambiosDatos = {};
  if (v.tipo !== a.tipo) datos.tipo = v.tipo;
  if (v.motivo !== a.motivo && v.motivo) datos.motivo = v.motivo;
  if (v.retiraEquipo !== a.retiraEquipo) datos.requiereRetiroEquipo = v.retiraEquipo;
  if (v.observaciones.trim() !== a.observaciones.trim()) datos.observaciones = v.observaciones.trim() || null;
  const costos: CambiosCostos = {};
  // Un monto borrado es cero.
  for (const campo of ['costoDesinstalacion', 'costoTransporte', 'costoManoObra', 'costoOtros'] as const) if ((v[campo] ?? 0) !== (a[campo] ?? 0)) costos[campo] = v[campo] ?? 0;
  const mismoEquipo = v.responsableId === a.responsableId && [...v.apoyoIds].sort().join() === [...a.apoyoIds].sort().join();
  const equipo = mismoEquipo ? { quitar: [], asignar: [] } : cambiosDeEquipo(actuales, v);
  const cambios: CambiosDesinstalacion = {
    datos: Object.keys(datos).length ? datos : undefined,
    costos: Object.keys(costos).length ? costos : undefined,
    ...equipo,
  };
  return cambios.datos || cambios.costos || cambios.quitar.length || cambios.asignar.length ? cambios : null;
}
