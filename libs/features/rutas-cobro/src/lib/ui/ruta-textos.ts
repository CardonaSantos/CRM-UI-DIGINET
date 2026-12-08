import { formatPeriodKey } from '@nova/app';

/** `202611` → `nov 2026`. */
export const mes = (periodo: string): string => formatPeriodKey(`${periodo.slice(0, 4)}-${periodo.slice(4, 6)}`);

export const cuantosClientes = (n: number): string => `${n} ${n === 1 ? 'cliente' : 'clientes'}`;

/** Para buscar sin que importen mayúsculas ni tildes. */
export const sinTildes = (texto: string): string => texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
