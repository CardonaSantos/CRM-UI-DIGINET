import type { AppKeyValueItem } from '@nova/app';
import { ESTADO_PPPOE } from '@nova/core/catalogs';
import { ORIGEN_PPPOE, type RegistroAuditoria } from '../data-access/auditoria.models';

export const clienteDe = (r: RegistroAuditoria): string | null =>
  r.cliente ? [r.cliente.nombre, r.cliente.apellidos].filter(Boolean).join(' ') : null;

/** El nombre guardado en la bitácora; sin persona, quién lo disparó. */
export const quienDe = (r: RegistroAuditoria): string => r.operadorNombreSnapshot ?? r.operador?.nombre ?? ORIGEN_PPPOE[r.origen];

const estado = (valor: string): string => ESTADO_PPPOE[valor]?.label ?? valor;

/** «Activa → Suspendida»; `null` si el hecho no cambió el estado de la cuenta. */
export function cambioDeEstado({ estadoCuentaAnterior: antes, estadoCuentaNuevo: despues }: RegistroAuditoria): string | null {
  if (!despues || antes === despues) return null;
  return antes ? `${estado(antes)} → ${estado(despues)}` : estado(despues);
}

/** Solo lo que el registro trae: una bitácora llena de guiones no se lee. */
export function datosRegistro(r: RegistroAuditoria): AppKeyValueItem[] {
  const datos: AppKeyValueItem[] = [
    { label: 'Cuándo', value: r.creadoEn, kind: 'datetime' },
    { label: 'Quién', value: quienDe(r) },
    { label: 'Usuario PPPoE', value: r.usuarioPppoeSnapshot },
    { label: 'Estado de la cuenta', value: cambioDeEstado(r) },
    { label: 'Profile', value: r.perfilCodigoSnapshot },
    { label: 'Router', value: r.perfilHomologacion?.mikrotikRouter.nombre },
    { label: 'Plan', value: r.perfilHomologacion?.servicioInternet.nombre },
    { label: 'Desde la IP', value: r.ipOrigen },
    { label: 'Motivo', value: r.operacion?.motivo, wide: true },
    { label: 'Error', value: r.operacion?.errorMensaje, wide: true },
  ];
  return datos.filter((d) => !!d.value);
}
