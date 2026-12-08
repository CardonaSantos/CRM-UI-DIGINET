import { type WritableSignal, effect, untracked } from '@angular/core';
import {
  type SchemaPath,
  applyEach,
  form,
  maxLength,
  validate,
} from '@angular/forms/signals';
import { LIMITES_PLANTILLA } from '../data-access/whatsapp.models';
import {
  type PlantillaValue,
  nombreMeta,
  problemaVariables,
  variables,
} from './plantilla-datos';

const error = (message: string) => ({ kind: 'plantilla', message });

function obligatorio(
  campo: SchemaPath<string>,
  message: string,
  aplica: () => boolean = () => true,
) {
  validate(campo, ({ value }) =>
    aplica() && !value().trim() ? error(message) : null,
  );
}

function maximo(campo: SchemaPath<string>, limite: number) {
  maxLength(campo, limite, { message: `Máximo ${limite} caracteres` });
}

function sinVariables(campo: SchemaPath<string>, message: string) {
  validate(campo, ({ value }) =>
    value().includes('{{') ? error(message) : null,
  );
}

/** Mantiene un ejemplo por cada variable del cuerpo. Se llama al crear la página. */
export function plantillaForm(model: WritableSignal<PlantillaValue>) {
  effect(() => {
    const total = variables(model().cuerpo).length;
    untracked(() => {
      const { ejemplos } = model();
      if (ejemplos.length === total) return;
      model.update((v) => ({
        ...v,
        ejemplos: Array.from({ length: total }, (_, i) => ejemplos[i] ?? ''),
      }));
    });
  });

  return form(model, (p) => {
    validate(p.name, ({ value }) =>
      nombreMeta(value())
        ? null
        : error('Escribe un nombre con letras o números'),
    );

    obligatorio(
      p.encabezadoTexto,
      'Escribe el encabezado',
      () => model().encabezado === 'TEXT',
    );
    maximo(p.encabezadoTexto, LIMITES_PLANTILLA.encabezado);
    sinVariables(p.encabezadoTexto, 'El encabezado no lleva variables');
    obligatorio(
      p.imagen,
      'Sube la imagen de ejemplo',
      () => model().encabezado === 'IMAGE',
    );

    obligatorio(p.cuerpo, 'Escribe el mensaje');
    maximo(p.cuerpo, LIMITES_PLANTILLA.cuerpo);
    validate(p.cuerpo, ({ value }) => {
      const problema = problemaVariables(value());
      return problema ? error(problema) : null;
    });
    applyEach(p.ejemplos, (ejemplo) =>
      obligatorio(ejemplo, 'Escribe un ejemplo'),
    );

    maximo(p.pie, LIMITES_PLANTILLA.pie);
    sinVariables(p.pie, 'El pie no lleva variables');

    applyEach(p.botones, (boton) => {
      obligatorio(boton.text, 'Escribe el texto del botón');
      maximo(boton.text, LIMITES_PLANTILLA.boton);
      validate(boton.valor, ({ value, valueOf }) => {
        const tipo = valueOf(boton.type);
        if (tipo === 'URL' && !/^https?:\/\/\S+\.\S+$/.test(value().trim())) {
          return error('Escribe la dirección completa, con https://');
        }
        if (tipo === 'PHONE_NUMBER' && value().replace(/\D/g, '').length < 8) {
          return error('Escribe el teléfono con su código de país');
        }
        return null;
      });
    });
  });
}

export type PlantillaForm = ReturnType<typeof plantillaForm>;
