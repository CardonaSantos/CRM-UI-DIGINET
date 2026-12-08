import { inject } from '@angular/core';
import { AppConfirm, AppToast } from '@nova/app';
import { lastValueFrom } from 'rxjs';
import { RoutersApi } from '../data-access/routers.api';
import type { RouterMikrotik } from '../data-access/routers.models';
import { injectEstadoRouter } from '../data-access/routers.queries';
import { avisoRetiro, nombreVisible } from './router-datos';

/** Retirar y reactivar, igual desde la lista que desde la edición. */
export function injectCambioEstado() {
  const api = inject(RoutersApi);
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const estado = injectEstadoRouter();

  async function enviar(
    id: number,
    accion: 'desactivar' | 'reactivar',
    hecho: string,
  ): Promise<void> {
    try {
      await estado.mutateAsync({ id, accion });
    } catch {
      return; // El interceptor ya mostró el motivo.
    }
    toast.success(hecho);
  }

  return {
    pendiente: estado.isPending,
    async retirar(router: RouterMikrotik): Promise<void> {
      const contadores = await lastValueFrom(api.cuentasPppoe(router.id)).catch(
        () => null,
      );
      const ok = await confirm.ask({
        title: `¿Retirar «${router.nombre}»?`,
        description: avisoRetiro(router.nombre, contadores),
        confirmLabel: 'Retirar router',
        tone: 'danger',
      });
      if (ok) await enviar(router.id, 'desactivar', 'Router retirado');
    },
    async reactivar(router: RouterMikrotik): Promise<void> {
      const ok = await confirm.ask({
        title: `¿Reactivar «${nombreVisible(router)}»?`,
        description: 'Vuelve a estar disponible para las operaciones PPPoE.',
        confirmLabel: 'Reactivar router',
      });
      if (ok) await enviar(router.id, 'reactivar', 'Router reactivado');
    },
  };
}
