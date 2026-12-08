import { type SchemaPathTree, maxLength, min, required, validate } from '@angular/forms/signals';
import { equipoNuevo } from '@nova/core/operaciones';
import { leerCoordenadas } from '@nova/shared/util';
import type { CambiosInstalacion, CostosEditados, CostosNuevos, MetodoAutenticacion, NuevaInstalacion, TecnicoEditado, Tecnologia } from '../data-access/alta.models';
import type { InstalacionDetalle, TipoInstalacion } from '../data-access/instalaciones.models';

/** Alta y edición comparten formulario; la edición no toca cliente, plan, conexión ni fecha. */
export interface InstalacionFormValue {
  clienteId: number | null;
  tipo: TipoInstalacion;
  servicioInternetId: number | null;
  asesorId: number | null;
  modo: 'NUEVO' | 'EXISTENTE';
  tecnologia: Tecnologia;
  metodo: MetodoAutenticacion;
  routerId: number | null;
  accesoId: number | null;
  fecha: Date | null;
  direccion: string;
  coordenadas: string;
  descripcion: string;
  responsableId: number | null;
  apoyoIds: number[];
  costoInstalacion: number | null;
  costoMateriales: number | null;
  costoManoObra: number | null;
  costoOtros: number | null;
  montoCobrado: number | null;
  notasCostos: string;
}

export const INSTALACION_VACIA: InstalacionFormValue = {
  clienteId: null,
  tipo: 'NUEVA',
  servicioInternetId: null,
  asesorId: null,
  modo: 'NUEVO',
  tecnologia: 'FIBRA_GPON',
  metodo: 'PPPOE',
  routerId: null,
  accesoId: null,
  fecha: null,
  direccion: '',
  coordenadas: '',
  descripcion: '',
  responsableId: null,
  apoyoIds: [],
  costoInstalacion: null,
  costoMateriales: null,
  costoManoObra: null,
  costoOtros: null,
  montoCobrado: null,
  notasCostos: '',
};

/** Solo fibra con PPPoE prepara la cuenta sola, y para eso necesita plan y router. */
export const preparaCuenta = (v: Pick<InstalacionFormValue, 'modo' | 'tecnologia' | 'metodo'>) => v.modo === 'NUEVO' && v.tecnologia === 'FIBRA_GPON' && v.metodo === 'PPPOE';

export function instalacionRules(p: SchemaPathTree<InstalacionFormValue>, alta: boolean): void {
  if (alta) {
    required(p.clienteId, { message: 'Elige el cliente' });
    required(p.servicioInternetId, { message: 'La fibra con PPPoE necesita un plan', when: ({ valueOf }) => preparaCuenta({ modo: valueOf(p.modo), tecnologia: valueOf(p.tecnologia), metodo: valueOf(p.metodo) }) });
    required(p.routerId, { message: 'Elige el router', when: ({ valueOf }) => preparaCuenta({ modo: valueOf(p.modo), tecnologia: valueOf(p.tecnologia), metodo: valueOf(p.metodo) }) });
    required(p.accesoId, { message: 'Elige el acceso', when: ({ valueOf }) => valueOf(p.modo) === 'EXISTENTE' });
  }
  maxLength(p.direccion, 500, { message: 'Máximo 500 caracteres' });
  maxLength(p.descripcion, 500, { message: 'Máximo 500 caracteres' });
  maxLength(p.notasCostos, alta ? 1000 : 2000, { message: `Máximo ${alta ? 1000 : 2000} caracteres` });
  validate(p.coordenadas, ({ value }) => (!value().trim() || leerCoordenadas(value()) ? undefined : { kind: 'coordenadas', message: 'Pega latitud y longitud, como las copia Google Maps' }));
  validate(p.apoyoIds, ({ value, valueOf }) => (value().length && valueOf(p.responsableId) === null ? { kind: 'responsable', message: 'Elige primero al responsable' } : undefined));
  for (const campo of [p.costoInstalacion, p.costoMateriales, p.costoManoObra, p.costoOtros, p.montoCobrado]) min(campo, 0, { message: 'No puede ser negativo' });
}

const texto = (valor: string) => valor.trim() || undefined;

function coordenadas(valor: string): [number, number] | null {
  const par = leerCoordenadas(valor);
  return par ? [Number(par[0]), Number(par[1])] : null;
}

function costosNuevos(v: InstalacionFormValue): CostosNuevos | undefined {
  const costos: CostosNuevos = {
    costoInstalacion: v.costoInstalacion ?? undefined,
    costoMateriales: v.costoMateriales ?? undefined,
    costoManoObra: v.costoManoObra ?? undefined,
    costoOtros: v.costoOtros ?? undefined,
    montoCobradoCliente: v.montoCobrado ?? undefined,
    notas: texto(v.notasCostos),
  };
  return Object.values(costos).some((x) => x !== undefined) ? costos : undefined;
}

/** Lo vacío no viaja: la validación del servidor es estricta. */
export function instalacionNueva(v: InstalacionFormValue): NuevaInstalacion {
  const punto = coordenadas(v.coordenadas);
  const tecnicos = equipoNuevo(v.responsableId, v.apoyoIds);
  return {
    clienteId: v.clienteId as number,
    acceso:
      v.modo === 'EXISTENTE'
        ? { modo: 'EXISTENTE', accesoInternetId: v.accesoId as number }
        : { modo: 'NUEVO', tecnologia: v.tecnologia, metodoAutenticacion: v.metodo, mikrotikRouterId: preparaCuenta(v) ? (v.routerId ?? undefined) : undefined },
    tipo: v.tipo,
    servicioInternetId: v.servicioInternetId ?? undefined,
    asesorId: v.asesorId ?? undefined,
    descripcion: texto(v.descripcion),
    fechaProgramada: v.fecha?.toISOString(),
    direccionInstalacion: texto(v.direccion),
    coordenadas: punto ? `${punto[0]}, ${punto[1]}` : undefined,
    costos: costosNuevos(v),
    tecnicos: tecnicos.length ? tecnicos : undefined,
  };
}

export function instalacionValue(i: InstalacionDetalle): InstalacionFormValue {
  const { latitud, longitud } = i.ubicacion;
  return {
    ...INSTALACION_VACIA,
    clienteId: i.cliente.id,
    tipo: i.tipo,
    servicioInternetId: i.servicioInternet?.id ?? null,
    asesorId: i.participantes.asesor?.id ?? null,
    direccion: i.ubicacion.direccion ?? '',
    coordenadas: latitud === null || longitud === null ? '' : `${latitud}, ${longitud}`,
    descripcion: i.descripcion ?? '',
    responsableId: i.tecnicos.find((t) => t.esResponsable)?.tecnicoId ?? null,
    apoyoIds: i.tecnicos.flatMap((t) => (!t.esResponsable && t.tecnicoId !== null ? [t.tecnicoId] : [])),
    costoInstalacion: i.costos.costoInstalacion,
    costoMateriales: i.costos.costoMateriales,
    costoManoObra: i.costos.costoManoObra,
    costoOtros: i.costos.costoOtros,
    montoCobrado: i.costos.montoCobradoCliente,
    notasCostos: i.costos.notas ?? '',
  };
}

/** Quien sigue en el equipo conserva su rol, su tiempo y sus notas. */
function equipoEditado(original: InstalacionDetalle, v: InstalacionFormValue): TecnicoEditado[] {
  return equipoNuevo(v.responsableId, v.apoyoIds).map((t) => {
    const antes = original.tecnicos.find((x) => x.tecnicoId === t.tecnicoId);
    if (!antes) return t;
    const rol = t.esResponsable ? 'RESPONSABLE' : antes.rol === 'RESPONSABLE' ? 'APOYO' : antes.rol;
    return { ...t, rol, tiempoMinutos: antes.tiempoMinutos, observaciones: antes.observaciones };
  });
}

/** Solo lo que cambió. `null` si no hay nada que guardar. */
export function instalacionCambios(original: InstalacionDetalle, v: InstalacionFormValue): CambiosInstalacion | null {
  const a = instalacionValue(original);
  const cambios: CambiosInstalacion = {};
  if (v.tipo !== a.tipo) cambios.tipo = v.tipo;
  if (v.asesorId !== a.asesorId) cambios.asesorId = v.asesorId;
  if (v.descripcion.trim() !== a.descripcion) cambios.descripcion = v.descripcion.trim() || null;
  if (v.direccion.trim() !== a.direccion) cambios.direccionInstalacion = v.direccion.trim() || null;
  if (v.coordenadas.trim() !== a.coordenadas) {
    const punto = coordenadas(v.coordenadas);
    cambios.latitud = punto?.[0] ?? null;
    cambios.longitud = punto?.[1] ?? null;
  }
  const costos: CostosEditados = {};
  const montos = [
    ['costoInstalacion', 'costoInstalacion'],
    ['costoMateriales', 'costoMateriales'],
    ['costoManoObra', 'costoManoObra'],
    ['costoOtros', 'costoOtros'],
    ['montoCobrado', 'montoCobradoCliente'],
  ] as const;
  // Un monto borrado es cero: el servidor no admite `null` aquí.
  for (const [campo, destino] of montos) if ((v[campo] ?? 0) !== (a[campo] ?? 0)) costos[destino] = v[campo] ?? 0;
  if (v.notasCostos.trim() !== a.notasCostos) costos.notasCostos = v.notasCostos.trim() || null;
  if (Object.keys(costos).length) cambios.costos = costos;
  const mismoEquipo = v.responsableId === a.responsableId && [...v.apoyoIds].sort().join() === [...a.apoyoIds].sort().join();
  if (!mismoEquipo) cambios.tecnicos = equipoEditado(original, v);
  return Object.keys(cambios).length ? cambios : null;
}
