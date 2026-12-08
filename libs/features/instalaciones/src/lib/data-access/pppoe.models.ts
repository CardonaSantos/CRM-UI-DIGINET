import type { Referencia } from '@nova/shared/models';

/** Una cuenta PPPoE del cliente, para reutilizar su acceso en otra instalación. */
export interface CuentaDelCliente {
  cuentaPppoeId: number;
  accesoInternetId: number;
  usuario: string;
  estadoCuenta: string;
  estadoAcceso: 'PENDIENTE' | 'CONFIGURANDO' | 'ACTIVO' | 'SUSPENDIDO' | 'BAJA';
  servicioInternet: Referencia | null;
  router: Referencia;
}

export interface CuentaPppoe {
  cuentaPppoeId: number;
  usuario: string;
  estadoCuenta: string;
  ultimoError: string | null;
  router: Referencia;
  perfilHomologacion: { id: number; codigoPerfil: string };
  /** El servidor decide si la primera activación toca y a qué instalación. */
  acciones: { activar: { habilitada: boolean; motivo: string | null; flujo: string | null; instalacionId: number | null } };
}

export interface CredencialPppoe {
  cuentaPppoeId: number;
  usuario: string;
  contrasena: string;
}

export interface CredencialesInstalacion {
  credenciales: CredencialPppoe[];
}
