import { inject } from '@angular/core';
import { AppConfirm, AppToast } from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { injectCancelarOperacion, injectRecuperar } from '../data-access/operaciones.queries';

/** Cerrar una operación atascada o cancelar una que no empezó. Ninguna habla con el router. */
export function injectGestosOperacion() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const recuperar = injectRecuperar();
  const cancelar = injectCancelarOperacion();
  const puede = inject(Authorization).can(CRM_PERMISSION.PPPOE_OPERACIONES_REINTENTAR);

  return {
    puede,
    recuperando: () => recuperar.isPending(),
    async recuperar(operacionId: number): Promise<void> {
      const ok = await confirm.ask({
        title: '¿Cerrar la operación atascada?',
        description: 'Úsalo solo si se quedó a medias. No repite órdenes en el router; después podrás reintentarla.',
        confirmLabel: 'Cerrar operación',
      });
      if (!ok) return;
      try {
        await recuperar.mutateAsync(operacionId);
      } catch {
        return; // El toast del servidor ya salió.
      }
      toast.success('Operación cerrada');
    },
    async cancelar(operacionId: number): Promise<void> {
      const motivo = await confirm.askReason({
        title: 'Cancelar la operación',
        description: 'Todavía no ha tocado el router.',
        confirmLabel: 'Cancelar operación',
        minLength: 5,
        maxLength: 500,
        action: (motivo) => cancelar.mutateAsync({ operacionId, motivo }),
      });
      if (motivo !== null) toast.success('Operación cancelada');
    },
  };
}
