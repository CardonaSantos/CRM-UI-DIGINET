import { inject } from '@angular/core';
import { AppConfirm, AppToast, formatMoney } from '@nova/app';
import type { Ruta } from '../data-access/rutas-cobro.models';
import { injectCambiarRuta, injectEliminarRuta } from '../data-access/rutas-cobro.queries';

const descripcion = (r: Ruta) => `«${r.nombre}» · ${r.totales.clientes} ${r.totales.clientes === 1 ? 'cliente' : 'clientes'}`;

/** Lo que cambia una ruta desde la lista o su detalle, cada cosa con su confirmación. */
export function injectRutaAcciones() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const cambiar = injectCambiarRuta();
  const eliminar = injectEliminarRuta();

  return {
    async cambiarEstado(r: Ruta, cerrar: boolean): Promise<void> {
      const seguro = await confirm.ask({
        title: cerrar ? '¿Cerrar la ruta?' : '¿Reabrir la ruta?',
        description: `${descripcion(r)}. ${cerrar ? 'Ya no se podrá cobrar en ella.' : 'Vuelve a admitir cobros.'}`,
        confirmLabel: cerrar ? 'Cerrar ruta' : 'Reabrir ruta',
      });
      if (!seguro) return;
      try {
        await cambiar.mutateAsync({ id: r.id, cerrar });
      } catch {
        return; // el aviso ya salió
      }
      toast.success(cerrar ? 'Ruta cerrada' : 'Ruta reabierta');
    },

    /** `true` si se eliminó. */
    async eliminar(r: Ruta): Promise<boolean> {
      const seguro = await confirm.ask({
        title: '¿Eliminar la ruta?',
        description: `${descripcion(r)}. Deja de aparecer; lo cobrado en ella (${formatMoney(r.totales.cobrado)}) se conserva en las facturas.`,
        confirmLabel: 'Eliminar ruta',
        tone: 'danger',
      });
      if (!seguro) return false;
      try {
        await eliminar.mutateAsync(r.id);
      } catch {
        return false;
      }
      toast.success('Ruta eliminada');
      return true;
    },
  };
}
