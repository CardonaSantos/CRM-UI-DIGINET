import { inject } from '@angular/core';
import { AppConfirm, AppToast } from '@nova/app';
import { injectRechazar, injectSolicitarAutorizacion } from '../data-access/desinstalaciones.queries';

/** Pedir y rechazar una baja: un diálogo de un solo dato. Se usa desde un inyector. */
export function injectRespuestasBaja() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const solicitud = injectSolicitarAutorizacion();
  const rechazo = injectRechazar();

  return {
    async solicitar(desinstalacionId: number, cliente: string): Promise<void> {
      const motivo = await confirm.askReason({
        title: `¿Pedir autorización para retirar a ${cliente}?`,
        description: 'El servicio sigue activo hasta que alguien la apruebe.',
        label: 'Motivo de la solicitud',
        optional: true,
        maxLength: 500,
        confirmLabel: 'Pedir autorización',
        action: (motivo) => solicitud.mutateAsync({ id: desinstalacionId, motivo: motivo.trim() || undefined }),
      });
      if (motivo !== null) toast.success('Autorización pedida');
    },
    async rechazar(autorizacionId: number, cliente: string): Promise<void> {
      const motivo = await confirm.askReason({
        title: `¿Rechazar la baja de ${cliente}?`,
        description: 'La desinstalación quedará cancelada y el servicio sigue activo.',
        confirmLabel: 'Rechazar baja',
        cancelLabel: 'Volver',
        tone: 'danger',
        minLength: 5,
        maxLength: 500,
        action: (comentario) => rechazo.mutateAsync({ id: autorizacionId, comentario }),
      });
      if (motivo !== null) toast.success('Baja rechazada');
    },
  };
}
