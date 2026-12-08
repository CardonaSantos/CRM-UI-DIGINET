import { inject } from '@angular/core';
import { CLIENTES_KEY } from '@nova/core/facturacion';
import { QueryClient, injectMutation } from '@tanstack/angular-query';
import { lastValueFrom } from 'rxjs';
import { AltaApi } from './alta.api';
import type { Activacion, DatosAdopcion, NuevaPrealta } from './alta.models';

/** Las solicitudes llevan contraseñas o cambian el router: no se guardan y todo se vuelve a pedir. */
function injectCambio<T, R>(mutationFn: (api: AltaApi, input: T) => Promise<R>) {
  const api = inject(AltaApi);
  const client = inject(QueryClient);
  return injectMutation(() => ({
    mutationFn: (input: T) => mutationFn(api, input),
    gcTime: 0,
    onSettled: () => {
      void client.invalidateQueries({ queryKey: ['pppoe'] });
      void client.invalidateQueries({ queryKey: CLIENTES_KEY });
    },
  }));
}

export function injectPrealta() {
  return injectCambio((api, body: NuevaPrealta) => lastValueFrom(api.prealta(body)));
}

export function injectProvisionar() {
  return injectCambio((api, { cuentaId, body }: { cuentaId: number; body: Activacion }) => lastValueFrom(api.provisionar(cuentaId, body)));
}

export function injectAdoptar() {
  return injectCambio((api, body: DatosAdopcion) => lastValueFrom(api.adoptar(body)));
}

/** Verificar no guarda nada: no hay que volver a pedir datos. */
export function injectVerificar() {
  const api = inject(AltaApi);
  return injectMutation(() => ({
    mutationFn: (body: DatosAdopcion) => lastValueFrom(api.verificar(body)),
    gcTime: 0,
  }));
}
