import type { Referencia } from '@nova/shared/models';

/** División territorial: catálogo de solo lectura del servidor. */
export type Departamento = Referencia;

/** El nombre de un municipio se repite entre departamentos. */
export interface Municipio extends Referencia {
  departamentoId: number;
}
