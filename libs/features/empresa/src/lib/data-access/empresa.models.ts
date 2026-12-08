/** `GET /empresa` y la respuesta de `PATCH /empresa`. */
export interface Empresa {
  id: number;
  nombre: string;
  nit: string | null;
  direccion: string | null;
  telefono: string | null;
  pbx: string | null;
  correo: string | null;
  sitioWeb: string | null;
  logo1: string | null;
  logo2: string | null;
  logo3: string | null;
  actualizadaEn: string;
}

/** Los datos editables; todos salvo `nombre` aceptan `null` para quitarlos. */
export type EmpresaCampo = Exclude<keyof Empresa, 'id' | 'actualizadaEn'>;

/** Solo lo que cambió: el servidor rechaza `id` y fechas. */
export type EmpresaCambios = { [K in EmpresaCampo]?: K extends 'nombre' ? string : string | null };
