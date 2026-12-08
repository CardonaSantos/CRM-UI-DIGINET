import type { AppKeyValueItem } from '@nova/app';
import type { Evidencia } from '@nova/core/operaciones';
import type { AccesoTecnico, EvidenciaTecnica, InstalacionTecnica } from '../data-access/tecnico.models';

const conValor = (items: AppKeyValueItem[]) => items.filter((i) => i.value !== null && i.value !== undefined && i.value !== '');

export function datosClienteTecnico({ cliente, ubicacion }: InstalacionTecnica): AppKeyValueItem[] {
  return conValor([
    { label: 'Dirección', value: ubicacion.direccion ?? cliente.direccion, wide: true },
    { label: 'Referencia', value: ubicacion.referencia, wide: true },
    { label: 'Sector', value: [cliente.sector, cliente.municipio].filter(Boolean).join(', ') },
    { label: 'DPI', value: cliente.dpi },
    { label: 'Notas del cliente', value: cliente.observaciones, wide: true },
  ]);
}

export function datosTrabajoTecnico({ estado, trabajo }: InstalacionTecnica): AppKeyValueItem[] {
  return conValor([
    { label: 'Descripción', value: trabajo.descripcion, wide: true },
    { label: estado === 'CANCELADA' ? 'Motivo de la cancelación' : 'Motivo', value: trabajo.motivo, wide: true },
    { label: 'Observaciones', value: trabajo.observaciones, wide: true },
    { label: 'Resultado', value: trabajo.resultado, wide: true },
  ]);
}

export function datosCobro({ cobro }: InstalacionTecnica): AppKeyValueItem[] {
  return [
    { label: 'Instalación', value: cobro.costoInstalacion, kind: 'money' },
    { label: 'Ya cobrado', value: cobro.montoCobradoCliente, kind: 'money' },
    { label: 'Por cobrar', value: cobro.pendienteCobrar, kind: 'money' },
    ...(cobro.notas ? [{ label: 'Notas', value: cobro.notas, wide: true }] : []),
  ];
}

export function datosAcceso({ tecnologia, metodoAutenticacion, cuentaPppoe: cuenta, configuracionTecnica: c }: AccesoTecnico): AppKeyValueItem[] {
  return conValor([
    { label: 'Conexión', value: `${tecnologia.replaceAll('_', ' ')} · ${metodoAutenticacion.replaceAll('_', ' ')}`, wide: true },
    { label: 'Usuario PPPoE', value: cuenta?.usuario },
    { label: 'Router', value: cuenta?.routerNombre },
    { label: 'Perfil', value: cuenta?.codigoPerfil },
    { label: 'Red Wi-Fi', value: c?.ssid },
    { label: 'IP', value: c?.red.ipv4 },
    { label: 'Puerta de enlace', value: c?.red.gateway },
    { label: 'Potencia óptica (dBm)', value: c?.potenciaOpticaRxDbm },
    { label: 'Señal (dBm)', value: c?.senalInalambricaDbm },
    { label: 'Notas técnicas', value: c?.observaciones, wide: true },
  ]);
}

/** Las evidencias llegan planas aquí; la galería usa la forma de la oficina. */
export function evidenciasDe(evidencias: readonly EvidenciaTecnica[]): Evidencia[] {
  return evidencias.map(({ id, tipo, descripcion, orden, creadoEn, mediaId, url, mimeType }) => ({
    id,
    tipo,
    descripcion,
    orden,
    creadoEn,
    media: { id: mediaId, cdnUrl: url, mimeType },
  }));
}

export function enlaceLlamada(telefono: string): string {
  return `tel:${telefono.replace(/[^\d+]/g, '')}`;
}
