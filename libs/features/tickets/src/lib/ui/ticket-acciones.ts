import { inject } from '@angular/core';
import { AppConfirm, type AppPageAction, AppToast } from '@nova/app';
import { type AccionTicket, type TicketDetalle, injectMoverTicket } from '@nova/core/tickets';

type Directa = 'INICIAR' | 'ENVIAR_REVISION' | 'DEVOLVER' | 'REABRIR';

const BOTON: Record<AccionTicket, { label: string; icon: string }> = {
  INICIAR: { label: 'Iniciar atención', icon: 'lucidePlay' },
  ENVIAR_REVISION: { label: 'Enviar a revisión', icon: 'lucideSend' },
  DEVOLVER: { label: 'Devolver a abierto', icon: 'lucideUndo2' },
  RESOLVER: { label: 'Resolver', icon: 'lucideCheck' },
  CANCELAR: { label: 'Cancelar ticket', icon: 'lucideBan' },
  REABRIR: { label: 'Reabrir', icon: 'lucideRotateCcw' },
};

const PREGUNTA: Record<Directa, { verbo: string; description: string; hecho: string }> = {
  INICIAR: { verbo: 'Iniciar la atención del', description: 'Quedará en proceso y arranca el reloj.', hecho: 'Atención iniciada' },
  ENVIAR_REVISION: { verbo: 'Enviar a revisión el', description: 'El reloj se detiene.', hecho: 'Enviado a revisión' },
  DEVOLVER: { verbo: 'Devolver a abierto el', description: 'El reloj se detiene.', hecho: 'Devuelto a abierto' },
  REABRIR: { verbo: 'Reabrir el', description: 'Volverá a los tickets activos.', hecho: 'Ticket reabierto' },
};

/** La acción que se destaca: la primera de esta lista que el servidor permita. */
export function accionPrincipal(t: Pick<TicketDetalle, 'estado' | 'acciones'>): AccionTicket | undefined {
  const orden: AccionTicket[] = t.estado === 'ABIERTA' ? ['INICIAR', 'RESOLVER', 'ENVIAR_REVISION'] : ['RESOLVER', 'ENVIAR_REVISION', 'REABRIR'];
  return orden.find((a) => t.acciones.includes(a));
}

/** Los botones de estado salen de `acciones`; cada uno confirma antes de enviar. `resolver` abre su formulario. */
export function injectTicketAcciones(resolver: () => void) {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const mover = injectMoverTicket();

  async function directa(id: number, accion: Directa): Promise<void> {
    const p = PREGUNTA[accion];
    if (!(await confirm.ask({ title: `¿${p.verbo} ticket #${id}?`, description: p.description, confirmLabel: BOTON[accion].label }))) return;
    // El rechazo ya lo muestra el interceptor.
    await mover.mutateAsync({ id, movimiento: { accion } }).then(
      () => toast.success(p.hecho),
      () => undefined,
    );
  }

  async function cancelar(id: number): Promise<void> {
    const motivo = await confirm.askReason({
      title: `Cancelar el ticket #${id}`,
      description: 'Queda cerrado sin resolver.',
      confirmLabel: 'Cancelar ticket',
      cancelLabel: 'Volver',
      tone: 'danger',
      maxLength: 500,
      action: (texto) => mover.mutateAsync({ id, movimiento: { accion: 'CANCELAR', body: { motivo: texto } } }),
    });
    if (motivo !== null) toast.success('Ticket cancelado');
  }

  function ejecutar(id: number, accion: AccionTicket): void {
    if (accion === 'RESOLVER') resolver();
    else if (accion === 'CANCELAR') void cancelar(id);
    else void directa(id, accion);
  }

  /** La principal primero y «Cancelar» al final. */
  return (t: Pick<TicketDetalle, 'id' | 'estado' | 'acciones'>): AppPageAction[] => {
    const principal = accionPrincipal(t);
    const peso = (a: AccionTicket) => (a === principal ? 0 : a === 'CANCELAR' ? 2 : 1);
    return [...t.acciones]
      .sort((a, b) => peso(a) - peso(b))
      .map((accion) => ({
        ...BOTON[accion],
        primary: accion === principal,
        variant: accion === principal ? 'primary' : 'outline',
        tone: accion === 'CANCELAR' ? 'danger' : 'default',
        run: () => ejecutar(t.id, accion),
      }));
  };
}
