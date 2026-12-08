import { inject } from '@angular/core';
import { AppConfirm, AppToast } from '@nova/app';
import type { Plantilla } from '../data-access/whatsapp.models';
import { injectEliminarPlantillaWhatsapp } from '../data-access/whatsapp.queries';

export function injectEliminacionPlantilla() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const eliminar = injectEliminarPlantillaWhatsapp();

  return {
    async eliminar(plantilla: Plantilla): Promise<void> {
      const ok = await confirm.ask({
        title: `¿Eliminar «${plantilla.name}» de WhatsApp?`,
        description:
          'Se borra en todos sus idiomas y no se puede recuperar. Si los avisos automáticos (facturas, mora, suspensión o tickets) la usan, dejarán de enviarse.',
        confirmLabel: 'Eliminar plantilla',
        tone: 'danger',
      });
      if (!ok) return;
      try {
        await eliminar.mutateAsync(plantilla.name);
      } catch {
        return; // El interceptor ya mostró el motivo.
      }
      toast.success('Plantilla eliminada');
    },
  };
}
