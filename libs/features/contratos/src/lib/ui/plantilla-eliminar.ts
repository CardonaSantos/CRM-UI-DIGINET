import { inject } from '@angular/core';
import { AppConfirm, AppToast } from '@nova/app';
import type { PlantillaResumen } from '../data-access/contratos.models';
import { injectEliminarPlantilla } from '../data-access/contratos.queries';

/** Eliminar, igual desde la lista que desde la ficha. `true` si se eliminó. */
export function injectEliminacion() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const eliminar = injectEliminarPlantilla();

  return {
    async eliminar(plantilla: PlantillaResumen): Promise<boolean> {
      const ok = await confirm.ask({
        title: `¿Eliminar «${plantilla.nombre}»?`,
        description:
          'No se puede recuperar, y los contratos no se guardan: ya no podrás volver a imprimir con este texto.',
        confirmLabel: 'Eliminar plantilla',
        tone: 'danger',
      });
      if (!ok) return false;
      try {
        await eliminar.mutateAsync(plantilla.id);
      } catch {
        return false; // El interceptor ya mostró el motivo.
      }
      toast.success('Plantilla eliminada');
      return true;
    },
  };
}
