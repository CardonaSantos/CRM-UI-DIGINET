import type { Referencia } from '@nova/shared/models';

/** Catálogos de solo lectura que los filtros y formularios piden al servidor. */
export interface ZonaOpcion extends Referencia {
  clientesCount: number;
  facturasCount: number;
}

export interface SectorOpcion extends Referencia {
  municipioId: number;
  clientes: number;
}

export interface PlanOpcion extends Referencia {
  velocidad: string | null;
  precio: number;
  estado: 'ACTIVO' | 'INACTIVO';
}

export interface UsuarioOpcion extends Referencia {
  rol: string;
}

export interface RouterOpcion extends Referencia {
  activo: boolean;
}

export interface ServicioOpcion extends Referencia {
  precio: number;
  estado: 'ACTIVO' | 'INACTIVO';
}

/** Perfil activo de un router para un plan: sin él no se puede preparar la cuenta PPPoE. */
export interface HomologacionOpcion {
  id: number;
  codigoPerfil: string;
  mikrotikRouterId: number;
  servicioInternetId: number;
  mikrotikRouter: Referencia;
}
