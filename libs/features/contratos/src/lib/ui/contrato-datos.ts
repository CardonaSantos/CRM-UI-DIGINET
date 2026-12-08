import type { DocumentoContrato } from '../data-access/contratos.models';

/** Solo los costos que se cobran, y lo que se paga al empezar (con la primera mensualidad). */
export function costosContrato(d: DocumentoContrato) {
  const i = d.instalacion;
  const lineas = [
    { nombre: 'Instalación', monto: i.costoInstalacion },
    { nombre: 'Materiales', monto: i.costoMateriales },
    { nombre: 'Mano de obra', monto: i.costoManoObra },
    { nombre: 'Otros', monto: i.costoOtros },
  ].filter((linea) => linea.monto > 0);
  const total = lineas.reduce((suma, linea) => suma + linea.monto, 0);
  return { lineas, total, inicial: total + (d.servicio?.precio ?? 0) };
}
