import type { AppToast } from '@nova/app';
import type { Descarte } from '../data-access/instalaciones.models';

/** El resultado, avisando si la cuenta PPPoE quedó en el router. */
export function avisarDescarte(toast: AppToast, mensaje: string, { pppoe }: Descarte): void {
  if (pppoe === 'EN_ROUTER') toast.warning(mensaje, 'La cuenta PPPoE ya está en el router: dala de baja desde PPPoE.');
  else toast.success(mensaje, pppoe === 'LIBERADA' ? 'La cuenta PPPoE preparada se dio de baja.' : undefined);
}
