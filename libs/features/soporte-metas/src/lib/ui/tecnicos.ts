import { computed } from '@angular/core';
import { RolUsuario } from '@nova/core/auth';
import { injectUsuariosOpciones } from '@nova/core/catalogs';

/** A quién se le fija una meta: solo usuarios con rol técnico. */
export function injectTecnicosDeMeta() {
  const usuarios = injectUsuariosOpciones();
  return {
    isLoading: computed(() => usuarios.isLoading()),
    opciones: computed(() =>
      (usuarios.data() ?? []).filter((u) => u.rol === RolUsuario.TECNICO).map((u) => ({ value: u.id, label: u.nombre })),
    ),
  };
}
