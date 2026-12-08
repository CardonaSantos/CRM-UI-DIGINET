import { inject } from '@angular/core';
import { AppConfirm, AppToast, formatDate, formatMoney } from '@nova/app';
import type { PagoCredito } from '../data-access/creditos.models';
import { injectEliminarPagoCredito, injectPagarMora } from '../data-access/creditos.queries';
import type { MoraFila } from './credito.columns';

/** Lo que cambia un crédito desde su detalle, cada cosa con su confirmación. */
export function injectCreditoAcciones(creditoId: () => number) {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const pagarMora = injectPagarMora(creditoId);
  const eliminarPago = injectEliminarPagoCredito(creditoId);

  return {
    async pagarMora(mora: MoraFila): Promise<void> {
      const seguro = await confirm.ask({
        title: `¿Marcar como pagada la mora de la cuota ${mora.numeroCuota}?`,
        description: `${mora.diasMora} días de mora · ${formatMoney(mora.interes)}. No mueve el saldo de la cuota.`,
        confirmLabel: 'Pagar mora',
      });
      if (!seguro) return;
      try {
        await pagarMora.mutateAsync(mora.id);
      } catch {
        return; // el aviso ya salió
      }
      toast.success('Mora pagada');
    },

    async eliminarPago(pago: PagoCredito): Promise<void> {
      const clave = await confirm.askPassword({
        title: `¿Eliminar el pago de ${formatMoney(pago.montoTotal)}?`,
        description: `Del ${formatDate(pago.fechaPago)}. Las cuotas recuperan ese saldo y no queda registro del pago.`,
        confirmLabel: 'Eliminar pago',
        tone: 'danger',
        action: (contrasenaActual) => eliminarPago.mutateAsync({ pagoId: pago.id, contrasenaActual }),
      });
      if (clave !== null) toast.success('Pago eliminado');
    },
  };
}
