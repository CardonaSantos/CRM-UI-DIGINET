import { inject } from '@angular/core';
import { AppConfirm, AppToast } from '@nova/app';
import type { PlantillaLegalResumen } from '../data-access/creditos.models';
import { injectActivarPlantilla } from '../data-access/creditos.queries';

/** Activar o desactivar una plantilla, con su confirmación. */
export function injectPlantillaAcciones() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const activar = injectActivarPlantilla();

  return {
    async activar(p: PlantillaLegalResumen, activa: boolean): Promise<void> {
      const seguro = await confirm.ask({
        title: activa ? `¿Activar «${p.nombre}»?` : `¿Desactivar «${p.nombre}»?`,
        description: activa ? 'Vuelve a poder usarse para armar contratos y pagarés.' : 'Deja de ofrecerse para armar contratos y pagarés. Los contratos ya guardados no cambian.',
        confirmLabel: activa ? 'Activar plantilla' : 'Desactivar plantilla',
        tone: activa ? 'primary' : 'danger',
      });
      if (!seguro) return;
      try {
        await activar.mutateAsync({ id: p.id, activa });
      } catch {
        return; // el aviso ya salió
      }
      toast.success(activa ? 'Plantilla activada' : 'Plantilla desactivada');
    },
  };
}
