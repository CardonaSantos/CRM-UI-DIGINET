import { inject } from '@angular/core';
import { AppConfirm, AppToast, formatDate } from '@nova/app';
import type { MetaTicket } from '../data-access/soporte-metas.models';
import { injectCancelarMeta } from '../data-access/soporte-metas.queries';

/** Cancelar una meta, desde la lista o desde su página: pregunta, envía y avisa. */
export function injectCancelacionDeMeta() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const cancelar = injectCancelarMeta();

  return {
    isPending: cancelar.isPending,
    async pedir(meta: MetaTicket): Promise<void> {
      const ok = await confirm.ask({
        title: `¿Cancelar la meta de ${meta.tecnico.nombre}?`,
        description: `Del ${formatDate(meta.fechaInicio)} al ${formatDate(meta.fechaFin)}. No se borra: queda cancelada, libera sus fechas y ya no se puede editar.`,
        confirmLabel: 'Cancelar meta',
        cancelLabel: 'Volver',
        tone: 'danger',
      });
      if (ok) cancelar.mutate(meta.id, { onSuccess: () => toast.success('Meta cancelada') });
    },
  };
}
