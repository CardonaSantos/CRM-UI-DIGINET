/** Formulario de la zona: lo comparten el alta y la edición. */
import { signal } from '@angular/core';
import { disabled, form, max, maxLength, min, required, validate } from '@angular/forms/signals';
import type { SchemaPath } from '@angular/forms/signals';
import type { ZonaBody, ZonaCambios, ZonaFacturacion } from '../data-access/zonas.models';

export interface ZonaValue {
  nombre: string;
  diaGeneracionFactura: number | null;
  diaPago: number | null;
  diaRecordatorio: number | null;
  diaSegundoRecordatorio: number | null;
  enviarRecordatorio: boolean;
  enviarRecordatorioGeneracion: boolean;
  enviarAvisoPago: boolean;
  enviarRecordatorio1: boolean;
  enviarRecordatorio2: boolean;
}

/** Una zona nueva no envía nada hasta que se elija: los avisos salen a clientes reales. */
export function zonaValue(zona: ZonaFacturacion | null): ZonaValue {
  return {
    nombre: zona?.nombre ?? '',
    diaGeneracionFactura: zona?.diaGeneracionFactura ?? null,
    diaPago: zona?.diaPago ?? null,
    diaRecordatorio: zona?.diaRecordatorio ?? null,
    diaSegundoRecordatorio: zona?.diaSegundoRecordatorio ?? null,
    enviarRecordatorio: zona?.enviarRecordatorio ?? false,
    enviarRecordatorioGeneracion: zona?.enviarRecordatorioGeneracion ?? false,
    enviarAvisoPago: zona?.enviarAvisoPago ?? false,
    enviarRecordatorio1: zona?.enviarRecordatorio1 ?? false,
    enviarRecordatorio2: zona?.enviarRecordatorio2 ?? false,
  };
}

function diaRules(path: SchemaPath<number | null>, opcional: () => boolean): void {
  required(path, { message: 'El día es obligatorio', when: () => !opcional() });
  min(path, 1, { message: 'Entre 1 y 31' });
  max(path, 31, { message: 'Entre 1 y 31' });
}

/** `original` es la zona que se edita (o null en el alta). */
export function zonaForm(original: () => ZonaFacturacion | null = () => null) {
  const model = signal<ZonaValue>(zonaValue(null));
  const nunca = () => false;
  const f = form(model, (p) => {
    required(p.nombre, { message: 'El nombre es obligatorio' });
    validate(p.nombre, ({ value }) =>
      value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null,
    );
    maxLength(p.nombre, 150, { message: 'Máximo 150 caracteres' });
    diaRules(p.diaGeneracionFactura, nunca);
    diaRules(p.diaPago, nunca);
    // Una zona anterior puede no tener días de recordatorio: no se obliga a ponerlos para editar otra cosa.
    diaRules(p.diaRecordatorio, () => original()?.diaRecordatorio === null);
    diaRules(p.diaSegundoRecordatorio, () => original()?.diaSegundoRecordatorio === null);
    // Con el general apagado el servidor no envía ningún aviso: los demás no se pueden tocar.
    for (const aviso of [p.enviarRecordatorioGeneracion, p.enviarAvisoPago, p.enviarRecordatorio1, p.enviarRecordatorio2]) {
      disabled(aviso, ({ valueOf }) => !valueOf(p.enviarRecordatorio));
    }
  });
  return { model, f };
}

/** Los días ya pasaron la validación: solo pueden faltar los de recordatorio de una zona anterior. */
export function zonaBody(value: ZonaValue): ZonaBody {
  return { ...value, nombre: value.nombre.trim() } as ZonaBody;
}

/** Solo lo que cambió; un día vacío no se envía (el servidor no admite quitarlo). */
export function zonaCambios(original: ZonaFacturacion, value: ZonaValue): ZonaCambios {
  const nuevo = { ...value, nombre: value.nombre.trim() };
  const cambios = Object.entries(nuevo).filter(
    ([campo, dato]) => dato !== null && dato !== original[campo as keyof ZonaValue],
  );
  return Object.fromEntries(cambios) as ZonaCambios;
}

/** Explica el ciclo con los días escritos, como lo calcula el servidor. */
export function resumenCiclo(generacion: number | null, pago: number | null): string | null {
  const validos = (dia: number | null): dia is number => dia !== null && dia >= 1 && dia <= 31;
  if (!validos(generacion) || !validos(pago)) return null;
  const mes = pago < generacion ? 'del mes siguiente' : 'del mismo mes';
  return `Se factura el día ${generacion} y se paga el día ${pago} ${mes}.`;
}
