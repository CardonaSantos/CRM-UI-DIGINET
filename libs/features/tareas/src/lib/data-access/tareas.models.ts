import type { ListQuery } from '@nova/shared/models';

export const ESTADOS_EJECUCION = ['EJECUTANDO', 'COMPLETADA', 'COMPLETADA_CON_ERRORES', 'FALLIDA'] as const;
export type EstadoEjecucion = (typeof ESTADOS_EJECUCION)[number];

export type OrigenEjecucion = 'PROGRAMADA' | 'MANUAL';

export type ValorResumen = string | number | boolean | null;

export interface ErrorElemento {
  referencia: string;
  codigo: string;
}

/** Lo que dejó el último intento. Nunca lleva datos personales. */
export interface ResumenEjecucion {
  datos: Record<string, ValorResumen>;
  erroresDetalle: ErrorElemento[];
  erroresOmitidos: number;
}

export interface Ejecucion {
  id: number;
  clave: string;
  tarea: string;
  facturacionZonaId: number | null;
  /** `YYYY-MM-DD` de Guatemala. */
  fechaOperativa: string;
  origen: OrigenEjecucion;
  ejecutadaPorId: number | null;
  estado: EstadoEjecucion;
  /** El proceso murió a la mitad: sigue «ejecutando» pero ya nadie la atiende. */
  abandonada: boolean;
  intentos: number;
  iniciadaEn: string;
  finalizadaEn: string | null;
  siguienteIntentoEn: string | null;
  procesados: number;
  errores: number;
  errorCodigo: string | null;
  errorMensaje: string | null;
  resumen: ResumenEjecucion | null;
}

export interface EjecucionesQuery extends ListQuery<'iniciadaEn' | 'fechaOperativa'> {
  desde?: string;
  hasta?: string;
  tarea?: string;
  estados?: EstadoEjecucion[];
  facturacionZonaId?: number;
}

export interface TareaManual {
  tarea: string;
  descripcion: string;
}

export interface ResultadoEjecutar {
  resultado: 'EJECUTADA' | 'OMITIDA';
  motivo: string | null;
  ejecucionId: number | null;
  estado: EstadoEjecucion | null;
  errorCodigo: string | null;
}
