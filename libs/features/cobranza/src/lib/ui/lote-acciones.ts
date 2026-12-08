import { inject } from '@angular/core';
import { AppConfirm, AppToast, formatDate, formatMoney } from '@nova/app';
import { injectAprobarLote, injectCancelarLote, injectExcluirRenglon, injectReintentarRenglon } from '../data-access/cobranza.queries';
import type { LoteCorte, RenglonCorte } from '../data-access/lotes.models';
import { cuentas } from './lote-datos';

const clientes = (n: number) => `${n} ${n === 1 ? 'cliente' : 'clientes'}`;
const lote = (l: LoteCorte) => `${l.zona.nombre}, jornada del ${formatDate(l.fechaOperativa)}`;

/** Lo que se puede hacer con un lote y con sus clientes, cada cosa con su motivo o contraseña. */
export function injectLoteAcciones() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const aprobar = injectAprobarLote();
  const cancelar = injectCancelarLote();
  const excluir = injectExcluirRenglon();
  const reintentar = injectReintentarRenglon();

  return {
    async aprobar(l: LoteCorte): Promise<void> {
      const ok = await confirm.askPassword({
        title: `¿Aprobar el corte de ${clientes(cuentas(l.renglones).porCortar)}?`,
        description: `${lote(l)} · ${formatMoney(l.renglones.montoVencido)} vencidos. Se les corta el internet en el siguiente repaso, entre las 10:00 y las 18:00.`,
        confirmLabel: 'Aprobar corte',
        tone: 'danger',
        action: (contrasenaActual) => aprobar.mutateAsync({ id: l.id, contrasenaActual }),
      });
      if (ok !== null) toast.success('Corte aprobado');
    },

    async cancelar(l: LoteCorte): Promise<void> {
      const motivo = await confirm.askReason({
        title: '¿Cancelar el lote de corte?',
        description: `${lote(l)}. No se corta a quien falte; los clientes pueden volver a salir en otro lote.`,
        confirmLabel: 'Cancelar lote',
        cancelLabel: 'Volver',
        tone: 'danger',
        minLength: 5,
        maxLength: 500,
        action: (motivo) => cancelar.mutateAsync({ id: l.id, motivo }),
      });
      if (motivo !== null) toast.success('Lote cancelado');
    },

    async excluir(l: LoteCorte, r: RenglonCorte): Promise<void> {
      const motivo = await confirm.askReason({
        title: `¿Sacar a ${r.cliente.nombre} del lote?`,
        description: 'No se le corta con este lote. Si sigue moroso, vuelve a salir en el del día siguiente.',
        confirmLabel: 'Excluir del lote',
        minLength: 5,
        maxLength: 500,
        action: (motivo) => excluir.mutateAsync({ loteId: l.id, renglonId: r.id, motivo }),
      });
      if (motivo !== null) toast.success('Cliente excluido del lote');
    },

    async reintentar(l: LoteCorte, r: RenglonCorte): Promise<void> {
      const ok = await confirm.askPassword({
        title: `¿Reintentar el corte de ${r.cliente.nombre}?`,
        description: 'Vuelve a la cola y se corta en el siguiente repaso, entre las 10:00 y las 18:00.',
        confirmLabel: 'Reintentar corte',
        tone: 'danger',
        action: (contrasenaActual) => reintentar.mutateAsync({ loteId: l.id, renglonId: r.id, contrasenaActual }),
      });
      if (ok !== null) toast.success('Reintento pedido');
    },
  };
}
