import type { Ejecucion } from './operaciones.models';

export const USUARIO_PPPOE_MAXIMO = 128;
export const CLAVE_PPPOE_MAXIMA = 512;

export interface NuevaPrealta {
  clienteId: number;
  servicioInternetId: number;
  mikrotikRouterId: number;
}

export interface Prealta {
  cuentaPppoeId: number;
  usuario: string;
  /** `false`: el cliente ya la tenía preparada. */
  creada: boolean;
}

export interface Provisionamiento {
  cuentaPppoeId: number;
  completada: boolean;
  creacionSecret: Ejecucion | null;
  activacion: Ejecucion | null;
}

export interface Activacion {
  contrasenaActual: string;
  motivo?: string;
}

/** La contraseña es la que tiene hoy el usuario en el router; se manda tal cual. */
export interface DatosAdopcion {
  clienteId: number;
  perfilHomologacionId: number;
  usuarioPppoe: string;
  passwordPppoe: string;
}

export interface Verificacion {
  encontrado: boolean;
  passwordCoincide: boolean | null;
  perfilEsperado: string;
  perfilEncontrado: string | null;
  perfilCoincide: boolean | null;
  servicioEncontrado: string | null;
  servicioCompatible: boolean | null;
  estadoRemoto: 'ACTIVA' | 'SUSPENDIDA' | null;
  puedeAdoptar: boolean;
  advertencias: string[];
}

export interface Adopcion {
  cuentaPppoeId: number;
  usuarioPppoe: string;
}
