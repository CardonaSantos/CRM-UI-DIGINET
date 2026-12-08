import { type SchemaPathTree, disabled, maxLength, pattern, required, validate } from '@angular/forms/signals';
import type { VariableDocumento } from '../data-access/creditos.models';
import { MAXIMOS, type PlantillaValor, variablesDesconocidas } from './plantilla-legal-datos';

/** `soloLectura` apaga todos los campos (quien no administra); `esEdicion`, el tipo, que no se cambia. */
export const plantillaLegalReglas =
  (catalogo: () => readonly VariableDocumento[] | undefined, soloLectura: () => boolean, esEdicion: () => boolean) =>
  (p: SchemaPathTree<PlantillaValor>) => {
    required(p.nombre, { message: 'Escribe el nombre' });
    pattern(p.nombre, /\S/, { message: 'Escribe el nombre' });
    maxLength(p.nombre, MAXIMOS.nombre, { message: `Máximo ${MAXIMOS.nombre} caracteres` });
    required(p.version, { message: 'Escribe la versión' });
    pattern(p.version, /\S/, { message: 'Escribe la versión' });
    maxLength(p.version, MAXIMOS.version, { message: `Máximo ${MAXIMOS.version} caracteres` });
    required(p.contenido, { message: 'Escribe el texto' });
    pattern(p.contenido, /\S/, { message: 'Escribe el texto' });
    maxLength(p.contenido, MAXIMOS.contenido, { message: `Máximo ${MAXIMOS.contenido} caracteres` });
    validate(p.contenido, ({ value }) => {
      const mal = variablesDesconocidas(value(), catalogo());
      return mal.length ? { kind: 'variables', message: `Variables que no existen: ${mal.map((c) => `{{${c}}}`).join(', ')}` } : null;
    });
    disabled(p.nombre, soloLectura);
    disabled(p.version, soloLectura);
    disabled(p.contenido, soloLectura);
    disabled(p.tipo, () => soloLectura() || esEdicion());
  };
