import { appColumns, numberColumn, statusColumn } from '@nova/app';
import { SENAL, type FilaVivo } from './en-vivo-datos';

const sin = { sortable: false };

export function enVivoColumns() {
  const col = appColumns<FilaVivo>();
  return [
    col.accessor((f) => f.nombre, { id: 'tecnico', header: 'Técnico', enableSorting: false, meta: { priority: 1 } }),
    statusColumn<FilaVivo>('senal', 'Señal', (f) => f.senal, SENAL, { ...sin, priority: 1 }),
    col.accessor((f) => f.hace, { id: 'hace', header: 'Último punto', enableSorting: false, meta: { priority: 2 } }),
    numberColumn<FilaVivo>('bateria', 'Batería (%)', (f) => f.bateria, { ...sin, priority: 3 }),
  ];
}
