import { inject, signal } from '@angular/core';
import { type AppMenuItem, AppConfirm, AppToast } from '@nova/app';
import { AuthStore, Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { toApiError } from '@nova/shared/util';
import { USUARIO_CORREO_EN_USO, type UsuarioGuardado } from '../data-access/usuarios.models';
import {
  injectActivarUsuario,
  injectDesactivarUsuario,
  injectEliminarUsuario,
  injectRestaurarUsuario,
} from '../data-access/usuarios.queries';

/**
 * Lo que se puede hacer con un usuario ajeno: lo comparten la lista y la ficha.
 * Cada llamada decide qué ofrecer según el permiso, el estado y si es la propia cuenta.
 * Los dos diálogos (contraseña y correo al restaurar) los abre `nv-usuario-dialogos`
 * con las señales de aquí.
 */
export function injectUsuarioAcciones() {
  const confirm = inject(AppConfirm);
  const toast = inject(AppToast);
  const authz = inject(Authorization);
  const sesion = inject(AuthStore);
  const activar = injectActivarUsuario();
  const desactivar = injectDesactivarUsuario();
  const eliminar = injectEliminarUsuario();
  const restaurar = injectRestaurarUsuario();

  /** Usuario al que se le cambia la contraseña / al que hay que pedirle un correo nuevo. */
  const cambiandoContrasena = signal<UsuarioGuardado | null>(null);
  const restaurando = signal<UsuarioGuardado | null>(null);

  const esPropio = (usuario: UsuarioGuardado) => usuario.id === sesion.user()?.id;
  const puedeEditar = () => authz.can(CRM_PERMISSION.USUARIOS_EDITAR);

  /** El toast del error ya salió solo: aquí solo se evita seguir. */
  async function ejecutar(accion: () => Promise<unknown>, exito: string): Promise<boolean> {
    try {
      await accion();
    } catch {
      return false;
    }
    toast.success(exito);
    return true;
  }

  async function activarUsuario(usuario: UsuarioGuardado): Promise<void> {
    await ejecutar(() => activar.mutateAsync(usuario.id), `${usuario.nombre} ya puede entrar`);
  }

  async function desactivarUsuario(usuario: UsuarioGuardado): Promise<void> {
    const ok = await confirm.ask({
      title: `¿Desactivar a ${usuario.nombre}?`,
      description: 'Se cierran todas sus sesiones y no podrá entrar hasta que lo actives de nuevo.',
      confirmLabel: 'Desactivar',
      tone: 'danger',
    });
    if (ok) await ejecutar(() => desactivar.mutateAsync(usuario.id), `${usuario.nombre} quedó desactivado`);
  }

  async function eliminarUsuario(usuario: UsuarioGuardado): Promise<boolean> {
    const ok = await confirm.ask({
      title: `¿Eliminar a ${usuario.nombre}?`,
      description: 'Sale de las listas y no puede entrar. Lo que registró se conserva y su correo queda libre; se puede restaurar.',
      confirmLabel: 'Eliminar usuario',
      tone: 'danger',
    });
    return ok && (await ejecutar(() => eliminar.mutateAsync(usuario.id), `${usuario.nombre} fue eliminado`));
  }

  /** Vuelve desactivado. Si su correo ya lo usa otra cuenta, pide uno nuevo. */
  async function restaurarUsuario(usuario: UsuarioGuardado): Promise<void> {
    const ok = await confirm.ask({
      title: `¿Restaurar a ${usuario.nombre}?`,
      description: 'Vuelve desactivado: actívalo cuando quieras que entre de nuevo.',
      confirmLabel: 'Restaurar',
    });
    if (!ok) return;
    try {
      await restaurar.mutateAsync({ id: usuario.id });
    } catch (error) {
      if (toApiError(error).codigo === USUARIO_CORREO_EN_USO) restaurando.set(usuario);
      return;
    }
    toast.success(`${usuario.nombre} fue restaurado, desactivado`);
  }

  /** Opciones del menú "⋯" de un usuario; `editar` solo en la lista. */
  function menu(usuario: UsuarioGuardado, editar?: () => void): readonly AppMenuItem[] {
    const eliminado = usuario.estado === 'ELIMINADO';
    const propio = esPropio(usuario);
    const edicion = puedeEditar();
    return [
      { label: 'Ver o editar', icon: 'lucidePencil', hidden: !editar, run: () => editar?.() },
      {
        label: 'Activar',
        icon: 'lucideUserCheck',
        hidden: !edicion || usuario.estado !== 'INACTIVO',
        run: () => void activarUsuario(usuario),
      },
      {
        label: 'Desactivar',
        icon: 'lucideUserX',
        hidden: !edicion || usuario.estado !== 'ACTIVO' || propio,
        run: () => void desactivarUsuario(usuario),
      },
      {
        label: 'Cambiar contraseña',
        icon: 'lucideKeyRound',
        // La propia se cambia en el perfil; a un eliminado no se le cambia.
        hidden: !authz.can(CRM_PERMISSION.USUARIOS_CONTRASENA) || eliminado || propio,
        run: () => cambiandoContrasena.set(usuario),
      },
      {
        label: 'Restaurar',
        icon: 'lucideUndo2',
        hidden: !edicion || !eliminado,
        run: () => void restaurarUsuario(usuario),
      },
      {
        label: 'Eliminar',
        icon: 'lucideTrash2',
        tone: 'danger',
        hidden: !edicion || eliminado || propio,
        run: () => void eliminarUsuario(usuario),
      },
    ];
  }

  return {
    cambiandoContrasena,
    restaurando,
    menu,
    esPropio,
    activar: activarUsuario,
    desactivar: desactivarUsuario,
    eliminar: eliminarUsuario,
    restaurar: restaurarUsuario,
  };
}

export type UsuarioAcciones = ReturnType<typeof injectUsuarioAcciones>;
