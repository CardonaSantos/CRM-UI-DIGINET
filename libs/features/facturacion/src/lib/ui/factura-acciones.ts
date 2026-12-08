import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppConfirm, AppToast, formatMoney } from '@nova/app';
import type { FacturaDetalle, Pago } from '../data-access/facturacion.models';
import { injectActualizarFactura, injectEliminarFactura, injectEliminarPago } from '../data-access/facturacion.queries';
import { nombreCliente, periodoTexto } from './factura-detalle-datos';

const descripcion = (f: FacturaDetalle) => `${nombreCliente(f.cliente)} · ${periodoTexto(f.periodo)} · ${formatMoney(f.montoPago)}`;

/** Lo que cambia una factura desde su detalle, cada cosa con su confirmación. */
export function injectFacturaAcciones() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const router = inject(Router);
  const actualizar = injectActualizarFactura();
  const eliminar = injectEliminarFactura();
  const eliminarPago = injectEliminarPago();

  return {
    async anular(f: FacturaDetalle, anulada: boolean): Promise<void> {
      const seguro = await confirm.ask({
        title: anulada ? `¿Anular la factura #${f.id}?` : `¿Reactivar la factura #${f.id}?`,
        description: `${descripcion(f)}. ${anulada ? 'Deja de cobrarse; se puede reactivar.' : 'Vuelve a cobrarse.'}`,
        confirmLabel: anulada ? 'Anular factura' : 'Reactivar factura',
        tone: anulada ? 'danger' : 'primary',
      });
      if (!seguro) return;
      try {
        await actualizar.mutateAsync({ id: f.id, cambios: { anulada } });
      } catch {
        return; // el aviso ya salió
      }
      toast.success(anulada ? 'Factura anulada' : 'Factura reactivada');
    },

    async eliminar(f: FacturaDetalle): Promise<void> {
      const motivo = await confirm.askReason({
        title: `¿Eliminar la factura #${f.id}?`,
        description: `${descripcion(f)}. Queda en «Facturas eliminadas» con tu nombre y el motivo.`,
        confirmLabel: 'Eliminar factura',
        tone: 'danger',
        action: (motivo) => eliminar.mutateAsync({ id: f.id, motivo }),
      });
      if (motivo === null) return;
      toast.success('Factura eliminada');
      await router.navigate(['/facturas'], { replaceUrl: true });
    },

    async eliminarPago(pago: Pago): Promise<void> {
      const motivo = await confirm.askReason({
        title: `¿Eliminar el pago de ${formatMoney(pago.montoPagado)}?`,
        description: 'La factura recupera ese saldo y el número de boleta queda libre.',
        confirmLabel: 'Eliminar pago',
        tone: 'danger',
        action: (motivo) => eliminarPago.mutateAsync({ pagoId: pago.id, motivo }),
      });
      if (motivo !== null) toast.success('Pago eliminado');
    },
  };
}
