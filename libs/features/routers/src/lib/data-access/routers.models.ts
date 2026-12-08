/** La contraseña del router entra, pero el servidor nunca la devuelve. */
export interface RouterMikrotik {
  id: number;
  nombre: string;
  host: string;
  sshPort: number;
  usuario: string;
  descripcion: string | null;
  activo: boolean;
  tieneCredencialSsh: boolean;
}

export interface RouterBody {
  empresaId: number;
  nombre: string;
  host: string;
  sshPort: number;
  usuario: string;
  password: string;
  descripcion?: string;
}

export interface RouterCambios {
  nombre?: string;
  host?: string;
  sshPort?: number;
  usuario?: string;
  password?: string;
  descripcion?: string | null;
}

export interface ContadoresCuentas {
  porEstado: Record<string, number>;
  total: number;
}

export const NOMBRE_MAXIMO = 160;
export const HOST_MAXIMO = 255;
export const USUARIO_MAXIMO = 160;
export const DESCRIPCION_MAXIMA = 2000;
