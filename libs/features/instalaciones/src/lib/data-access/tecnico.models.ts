import type { Accion, RolTecnico, TipoEvidencia } from '@nova/core/operaciones';
import type { ListQuery, Paginated } from '@nova/shared/models';
import type { AccionesInstalacion, EstadoInstalacion, TipoInstalacion } from './instalaciones.models';

export interface UbicacionInstalacion {
  direccion: string | null;
  referencia: string | null;
  latitud: number | null;
  longitud: number | null;
}

export interface PlanTecnico {
  id: number;
  nombre: string;
  velocidad: string | null;
  precio: number | null;
}

/** Una instalación donde participa el técnico de la sesión. */
export interface InstalacionAsignada {
  id: number;
  tipo: TipoInstalacion;
  estado: EstadoInstalacion;
  agenda: { programadaPara: string | null; inicioReal: string | null; finalizacionReal: string | null };
  cliente: { id: number; nombreCompleto: string; telefono: string | null; direccion: string | null };
  ubicacion: UbicacionInstalacion;
  servicioInternet: PlanTecnico | null;
  cobro: { costoInstalacion: number; montoCobradoCliente: number; pendienteCobrar: number };
  miAsignacion: { rol: RolTecnico; esResponsable: boolean };
}

export type AsignadasPagina = Paginated<InstalacionAsignada>;

/** La lista no admite orden: siempre llega la más nueva primero. */
export interface AsignadasQuery extends ListQuery {
  estado?: EstadoInstalacion | null;
}

export interface CuentaTecnica {
  id: number;
  usuario: string;
  estado: string;
  codigoPerfil: string;
  routerNombre: string;
  ultimoError: string | null;
}

export interface ConfiguracionTecnica {
  potenciaOpticaRxDbm: number | null;
  senalInalambricaDbm: number | null;
  ssid: string | null;
  red: { ipv4: string | null; gateway: string | null };
  observaciones: string | null;
}

export interface AccesoTecnico {
  /** Id del acceso de internet. */
  id: number;
  tecnologia: string;
  metodoAutenticacion: string;
  estado: string;
  configuracionTecnica: ConfiguracionTecnica | null;
  cuentaPppoe: CuentaTecnica | null;
}

export interface Participante {
  asignacionId: number;
  nombre: string;
  rol: RolTecnico;
}

export interface EvidenciaTecnica {
  id: number;
  mediaId: number;
  tipo: TipoEvidencia;
  descripcion: string | null;
  orden: number;
  url: string | null;
  mimeType: string | null;
  creadoEn: string;
}

export interface EquipoInstalado {
  id: number;
  productoNombre: string | null;
  serial: string | null;
  descripcion: string | null;
  cantidad: number;
}

export type AccionesTecnico = Pick<AccionesInstalacion, 'reprogramar' | 'completar' | 'cancelar' | 'subirEvidencia' | 'revelarCredenciales' | 'reintentarPrealta'> & { iniciar: Accion };

/** `GET /cliente-instalaciones/:id/tecnica`: solo responde si el técnico está asignado. */
export interface InstalacionTecnica {
  id: number;
  tipo: TipoInstalacion;
  estado: EstadoInstalacion;
  agenda: { programadaPara: string | null; inicioReal: string | null; finalizacionReal: string | null; canceladaEn: string | null; servicioActivadoEn: string | null };
  trabajo: { descripcion: string | null; motivo: string | null; observaciones: string | null; resultado: string | null };
  cliente: {
    id: number;
    nombreCompleto: string;
    telefono: string | null;
    telefonoReferencia: string | null;
    dpi: string | null;
    direccion: string | null;
    observaciones: string | null;
    municipio: string | null;
    sector: string | null;
  };
  ubicacion: UbicacionInstalacion;
  servicioInternet: PlanTecnico | null;
  cobro: { costoInstalacion: number; montoCobradoCliente: number; pendienteCobrar: number; notas: string | null };
  participantes: Participante[];
  accesos: AccesoTecnico[];
  evidencias: EvidenciaTecnica[];
  equipos: EquipoInstalado[];
  acciones: AccionesTecnico;
}
