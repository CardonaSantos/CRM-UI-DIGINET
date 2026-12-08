import { type SchemaPath, type SchemaPathTree, maxLength, required, validate } from '@angular/forms/signals';
import { fromDayString, toDayString } from '@nova/shared/util';
import type { ClienteBody, ClienteCambios, ClienteEdicion, ContactoDatos, EstadoCliente } from '../data-access/clientes.models';
import { coordenadasTexto, leerCoordenadas } from '@nova/shared/util';

/** Los campos del cliente en el formulario. Los contactos adicionales van aparte: tienen su propio ciclo. */
export interface ClienteFormValue {
  nombre: string;
  apellidos: string;
  dpi: string;
  telefono: string;
  contactoReferenciaNombre: string;
  contactoReferenciaTelefono: string;
  observaciones: string;
  departamentoId: number | null;
  municipioId: number | null;
  sectorId: number | null;
  direccion: string;
  /** Un solo texto, como se copia de Google Maps. */
  coordenadas: string;
  zonaFacturacionId: number | null;
  servicioWifiId: number | null;
  servicesIds: number[];
  estado: EstadoCliente;
  asesorId: number | null;
  fechaInstalacion: Date | null;
  /** Solo en el alta: después la gestiona PPPoE. */
  ip: string;
  ssidRouter: string;
  contrasenaWifi: string;
  enviarRecordatorio: boolean;
}

export const CLIENTE_VACIO: ClienteFormValue = {
  nombre: '',
  apellidos: '',
  dpi: '',
  telefono: '',
  contactoReferenciaNombre: '',
  contactoReferenciaTelefono: '',
  observaciones: '',
  departamentoId: null,
  municipioId: null,
  sectorId: null,
  direccion: '',
  coordenadas: '',
  zonaFacturacionId: null,
  servicioWifiId: null,
  servicesIds: [],
  estado: 'ACTIVO',
  asesorId: null,
  fechaInstalacion: null,
  ip: '',
  ssidRouter: '',
  contrasenaWifi: '',
  enviarRecordatorio: true,
};

/** Un `DateTime` del servidor lleva la hora; para el usuario cuenta el día. */
const diaDe = (iso: string | null): Date | null => (iso ? fromDayString(iso.slice(0, 10)) : null);
/** Al mediodía, para que el cambio de zona horaria no mueva el día. */
const aInstante = (dia: Date): string => new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 12).toISOString();

export function clienteValue(c: ClienteEdicion | null): ClienteFormValue {
  if (!c) return CLIENTE_VACIO;
  return {
    nombre: c.nombre,
    apellidos: c.apellidos ?? '',
    dpi: c.dpi ?? '',
    telefono: c.telefono ?? '',
    contactoReferenciaNombre: c.contactoReferenciaNombre ?? '',
    contactoReferenciaTelefono: c.contactoReferenciaTelefono ?? '',
    observaciones: c.observaciones ?? '',
    departamentoId: c.departamento?.id ?? null,
    municipioId: c.municipio?.id ?? null,
    sectorId: c.sector?.id ?? null,
    direccion: c.direccion ?? '',
    coordenadas: coordenadasTexto(c.coordenadas),
    zonaFacturacionId: c.zonaFacturacion?.id ?? null,
    servicioWifiId: c.servicioWifi?.id ?? null,
    servicesIds: c.servicios.map((s) => s.id),
    estado: c.estado,
    asesorId: null,
    fechaInstalacion: diaDe(c.fechaInstalacion),
    ip: c.ip,
    ssidRouter: c.ssidRouter ?? '',
    contrasenaWifi: c.contrasenaWifi ?? '',
    enviarRecordatorio: c.enviarRecordatorio,
  };
}

const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;
const ipValida = (ip: string) => IPV4.test(ip) && ip.split('.').every((n) => Number(n) <= 255);

function textoRules(path: SchemaPath<string>, max: number): void {
  maxLength(path, max, { message: `Máximo ${max} caracteres` });
}

/** El alta pide ubicación, zona y plan; al editar basta el nombre, porque un cliente antiguo puede no tenerlos. */
export function clienteRules(p: SchemaPathTree<ClienteFormValue>, alta: boolean): void {
  required(p.nombre, { message: 'El nombre es obligatorio' });
  validate(p.nombre, ({ value }) => (value() && !value().trim() ? { kind: 'blank', message: 'El nombre es obligatorio' } : null));
  textoRules(p.nombre, 100);
  textoRules(p.apellidos, 100);
  textoRules(p.dpi, 20);
  textoRules(p.telefono, 30);
  textoRules(p.contactoReferenciaNombre, 100);
  textoRules(p.contactoReferenciaTelefono, 30);
  textoRules(p.observaciones, 500);
  textoRules(p.direccion, 255);
  textoRules(p.ssidRouter, 100);
  textoRules(p.contrasenaWifi, 100);
  validate(p.coordenadas, ({ value }) =>
    value().trim() && !leerCoordenadas(value())
      ? { kind: 'coordenadas', message: 'Pega las coordenadas como las copia Google Maps: 14.634915, -90.506882' }
      : null,
  );
  if (!alta) return;
  required(p.departamentoId, { message: 'Elige el departamento' });
  required(p.municipioId, { message: 'Elige el municipio' });
  required(p.zonaFacturacionId, { message: 'Elige la zona de facturación' });
  required(p.servicioWifiId, { message: 'Elige el plan' });
  validate(p.ip, ({ value }) =>
    value().trim() && !ipValida(value().trim()) ? { kind: 'ip', message: 'Escribe una IPv4 válida, por ejemplo 10.0.0.25' } : null,
  );
}

/** Lo vacío no se envía. */
const opcional = <K extends string>(clave: K, valor: string): Partial<Record<K, string>> =>
  valor.trim() ? ({ [clave]: valor.trim() } as Record<K, string>) : {};

/** Solo lo que el servidor declara: un contacto anotado en la página lleva además un id local que no debe viajar. */
export function contactoBody({ nombre, telefono, relacion, whatsapp, nota }: ContactoDatos) {
  return { nombre, telefono, relacion, whatsapp, ...(nota?.trim() && { nota: nota.trim() }) };
}

/** `departamentoId`, `municipioId`, zona y plan ya están validados como obligatorios. */
export function clienteBody(v: ClienteFormValue, contactos: readonly ContactoDatos[]): ClienteBody {
  const coordenadas = leerCoordenadas(v.coordenadas);
  return {
    nombre: v.nombre.trim(),
    ...opcional('apellidos', v.apellidos),
    estado: v.estado as ClienteBody['estado'],
    ip: v.ip.trim(),
    ...opcional('telefono', v.telefono),
    ...opcional('direccion', v.direccion),
    ...opcional('dpi', v.dpi),
    ...opcional('observaciones', v.observaciones),
    ...opcional('contactoReferenciaNombre', v.contactoReferenciaNombre),
    ...opcional('contactoReferenciaTelefono', v.contactoReferenciaTelefono),
    ...(contactos.length && { contactos: contactos.map(contactoBody) }),
    ...(v.contrasenaWifi && { contrasenaWifi: v.contrasenaWifi }),
    ...opcional('ssidRouter', v.ssidRouter),
    ...(v.fechaInstalacion && { fechaInstalacion: aInstante(v.fechaInstalacion) }),
    zonaFacturacionId: v.zonaFacturacionId as number,
    servicioWifiId: v.servicioWifiId as number,
    departamentoId: v.departamentoId as number,
    municipioId: v.municipioId as number,
    ...(v.sectorId && { sectorId: v.sectorId }),
    ...(v.asesorId && { asesorId: v.asesorId }),
    servicesIds: v.servicesIds,
    ...(coordenadas && { coordenadas }),
  };
}

const mismoTexto = (original: string | null, nuevo: string) => (original ?? '').trim() === nuevo.trim();
const mismosIds = (a: readonly number[], b: readonly number[]) => a.length === b.length && [...a].sort().join() === [...b].sort().join();

/**
 * Solo lo que cambió: lo que no llega, el servidor lo conserva. Un texto vaciado se envía vacío y lo quita.
 * La IP, la puerta de enlace y el router no se editan aquí: los gestiona PPPoE.
 */
export function clienteCambios(o: ClienteEdicion, v: ClienteFormValue): ClienteCambios & { nombre: string } {
  const cambios: ClienteCambios & { nombre: string } = { nombre: v.nombre.trim() };
  const textos = [
    'apellidos',
    'dpi',
    'telefono',
    'direccion',
    'observaciones',
    'contactoReferenciaNombre',
    'contactoReferenciaTelefono',
    'ssidRouter',
  ] as const;
  for (const campo of textos) if (!mismoTexto(o[campo], v[campo])) cambios[campo] = v[campo].trim();
  if ((o.contrasenaWifi ?? '') !== v.contrasenaWifi) cambios.contrasenaWifi = v.contrasenaWifi;

  if (v.estado !== o.estado) cambios.estado = v.estado;
  if (v.enviarRecordatorio !== o.enviarRecordatorio) cambios.enviarRecordatorio = v.enviarRecordatorio;

  if (v.departamentoId !== (o.departamento?.id ?? null) && v.departamentoId) cambios.departamentoId = v.departamentoId;
  if (v.municipioId !== (o.municipio?.id ?? null) && v.municipioId) cambios.municipioId = v.municipioId;
  if (v.sectorId !== (o.sector?.id ?? null)) cambios.sectorId = v.sectorId;
  if (v.zonaFacturacionId !== (o.zonaFacturacion?.id ?? null) && v.zonaFacturacionId) cambios.zonaFacturacionId = v.zonaFacturacionId;
  if (v.servicioWifiId !== (o.servicioWifi?.id ?? null) && v.servicioWifiId) cambios.servicioWifiId = v.servicioWifiId;
  if (!mismosIds(v.servicesIds, o.servicios.map((s) => s.id))) cambios.servicesIds = v.servicesIds;
  if (v.asesorId) cambios.asesorId = v.asesorId;

  const dia = v.fechaInstalacion ? toDayString(v.fechaInstalacion) : null;
  if (dia !== (o.fechaInstalacion?.slice(0, 10) ?? null)) cambios.fechaInstalacion = v.fechaInstalacion ? aInstante(v.fechaInstalacion) : null;

  const coordenadas = leerCoordenadas(v.coordenadas);
  if (coordenadas && v.coordenadas.trim() !== coordenadasTexto(o.coordenadas)) cambios.coordenadas = coordenadas;
  return cambios;
}
