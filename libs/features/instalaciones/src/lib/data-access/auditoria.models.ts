import type { EstadoOperacion, TipoOperacion } from '@nova/core/operaciones';
import type { Paginated } from '@nova/shared/models';

interface Persona {
  nombre: string;
}

/** Una operación contra el router, o un hecho suelto de la cuenta. */
export type RegistroPppoe =
  | {
      tipoRegistro: 'OPERACION';
      fecha: string;
      operacion: { id: number; tipo: TipoOperacion; estado: EstadoOperacion; numeroIntento: number; errorMensaje: string | null };
      actores: { iniciadoPor: Persona | null };
    }
  | {
      tipoRegistro: 'AUDITORIA';
      fecha: string;
      auditoria: { id: number; descripcion: string; operadorNombreSnapshot: string | null; operador: Persona | null };
    };

export type HistorialPppoe = Paginated<RegistroPppoe>;
