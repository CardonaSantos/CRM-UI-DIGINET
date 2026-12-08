import { type SchemaPathTree, maxLength, required, validate } from '@angular/forms/signals';
import type { ActualizarTicket, CrearTicket, TicketDetalle } from '@nova/core/tickets';
import type { PrioridadTicket } from '@nova/shared/models';

export interface TicketAltaValue {
  titulo: string;
  descripcion: string;
  clienteId: number | null;
  prioridad: PrioridadTicket;
  tecnicoId: number | null;
  apoyoIds: number[];
  etiquetaIds: number[];
  fijado: boolean;
  telefonoTemporal: string;
}

export const TICKET_VACIO: TicketAltaValue = {
  titulo: '',
  descripcion: '',
  clienteId: null,
  prioridad: 'MEDIA',
  tecnicoId: null,
  apoyoIds: [],
  etiquetaIds: [],
  fijado: false,
  telefonoTemporal: '',
};

const TELEFONO = /^\+?[\d\s\-()]+$/;

export function ticketReglas(p: SchemaPathTree<TicketAltaValue>): void {
  required(p.titulo, { message: 'El título es obligatorio' });
  validate(p.titulo, ({ value }) => (value() && !value().trim() ? { kind: 'blank', message: 'El título es obligatorio' } : null));
  maxLength(p.titulo, 300, { message: 'Máximo 300 caracteres' });
  maxLength(p.descripcion, 5000, { message: 'Máximo 5000 caracteres' });
  validate(p.telefonoTemporal, ({ value }) => {
    const texto = value().trim();
    if (!texto) return null;
    const digitos = texto.replace(/\D/g, '').length;
    return !TELEFONO.test(texto) || digitos < 7 || texto.length > 30
      ? { kind: 'telefono', message: 'Un teléfono válido: números, espacios, guiones o + al inicio' }
      : null;
  });
}

/** Solo viaja lo que se llenó; el técnico principal no se repite entre los de apoyo. */
export function ticketBody(v: TicketAltaValue): CrearTicket {
  const apoyos = v.apoyoIds.filter((id) => id !== v.tecnicoId);
  const descripcion = v.descripcion.trim();
  const telefono = v.telefonoTemporal.trim();
  return {
    titulo: v.titulo.trim(),
    prioridad: v.prioridad,
    ...(descripcion && { descripcion }),
    ...(v.clienteId !== null && { clienteId: v.clienteId }),
    ...(v.tecnicoId !== null && { tecnicoId: v.tecnicoId }),
    ...(apoyos.length && { apoyoIds: apoyos }),
    ...(v.etiquetaIds.length && { etiquetaIds: v.etiquetaIds }),
    ...(v.fijado && { fijado: true }),
    ...(telefono && { telefonoTemporal: telefono }),
  };
}

/** A quién le llega el WhatsApp de «ticket creado»; `null` si a nadie. */
export function avisoWhatsapp(v: TicketAltaValue): string | null {
  const telefono = !!v.telefonoTemporal.trim();
  if (v.clienteId !== null) return telefono ? 'El cliente y el número extra recibirán un aviso por WhatsApp.' : 'El cliente recibirá un aviso por WhatsApp.';
  return telefono ? 'El número extra recibirá un aviso por WhatsApp.' : null;
}

/** El formulario de edición, tal como está el ticket. */
export function ticketValor(t: TicketDetalle): TicketAltaValue {
  return {
    titulo: t.titulo ?? '',
    descripcion: t.descripcion ?? '',
    clienteId: t.cliente?.id ?? null,
    prioridad: t.prioridad,
    tecnicoId: t.tecnico?.id ?? null,
    apoyoIds: t.apoyos.map((a) => a.id),
    etiquetaIds: t.etiquetas.map((e) => e.id),
    fijado: t.fijado,
    telefonoTemporal: '',
  };
}

const mismos = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((id) => b.includes(id));

/** Solo lo cambiado; `null` quita el dato. Devuelve `null` si no cambió nada. */
export function ticketCambios(antes: TicketAltaValue, v: TicketAltaValue): ActualizarTicket | null {
  const cambios: ActualizarTicket = {};
  const apoyos = v.apoyoIds.filter((id) => id !== v.tecnicoId);
  if (v.titulo.trim() !== antes.titulo.trim()) cambios.titulo = v.titulo.trim();
  if (v.descripcion.trim() !== antes.descripcion.trim()) cambios.descripcion = v.descripcion.trim() || null;
  if (v.clienteId !== antes.clienteId) cambios.clienteId = v.clienteId;
  if (v.prioridad !== antes.prioridad) cambios.prioridad = v.prioridad;
  if (v.tecnicoId !== antes.tecnicoId) cambios.tecnicoId = v.tecnicoId;
  if (!mismos(apoyos, antes.apoyoIds)) cambios.apoyoIds = apoyos;
  if (!mismos(v.etiquetaIds, antes.etiquetaIds)) cambios.etiquetaIds = v.etiquetaIds;
  if (v.fijado !== antes.fijado) cambios.fijado = v.fijado;
  return Object.keys(cambios).length ? cambios : null;
}
