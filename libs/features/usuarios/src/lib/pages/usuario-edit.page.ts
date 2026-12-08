import { ChangeDetectionStrategy, Component, computed, effect, inject, input, numberAttribute, untracked } from '@angular/core';
import { submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { lucideKeyRound, lucideTrash2, lucideUndo2, lucideUserCheck, lucideUserX } from '@ng-icons/lucide';
import {
  AppConfirm,
  confirmSave,
  AppAlert,
  AppAvatar,
  AppBadge,
  AppButton,
  AppDataReady,
  AppDataState,
  AppFormActions,
  AppGrid,
  AppKeyValue,
  AppNavigationHistory,
  AppPage,
  AppSection,
  AppSpan,
  AppToast,
  formatDateTime,
  formatNumber,
  injectUnsavedChanges,
  serverFieldErrors,
} from '@nova/app';
import { Authorization, CRM_PERMISSION } from '@nova/core/auth';
import { toApiError } from '@nova/shared/util';
import {
  ESTADO_USUARIO,
  ROL_USUARIO,
  USUARIO_CAMBIADO,
  USUARIO_DESAPARECIDO,
  type UsuarioDetalle,
} from '../data-access/usuarios.models';
import { injectActualizarUsuario, injectUsuario } from '../data-access/usuarios.queries';
import { injectUsuarioAcciones } from '../ui/usuario-acciones';
import { UsuarioCampos } from '../ui/usuario-campos';
import { UsuarioDialogos } from '../ui/usuario-dialogos';
import { usuarioCambios, usuarioForm, usuarioValue } from '../ui/usuario-form';

const LISTA = '/usuarios';

@Component({
  selector: 'nv-usuario-edit-page',
  imports: [
    AppPage,
    AppGrid,
    AppSpan,
    AppSection,
    AppAlert,
    AppAvatar,
    AppBadge,
    AppButton,
    AppDataState,
    AppDataReady,
    AppFormActions,
    AppKeyValue,
    UsuarioCampos,
    UsuarioDialogos,
  ],
  providers: [provideIcons({ lucideKeyRound, lucideTrash2, lucideUndo2, lucideUserCheck, lucideUserX })],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-page [title]="titulo()" [backLink]="lista" [breadcrumbs]="migas()">
      <app-data-state [query]="usuario" loadingShape="block" [loadingLines]="6">
        <ng-template appDataReady let-detalle>
          <app-grid [cols]="{ base: 1, lg: 3 }">
            <!-- El formulario va primero: en móvil lo secundario queda debajo. -->
            <form class="flex flex-col gap-4" novalidate [appSpan]="{ lg: 2 }" (submit)="onSubmit($event)">
              @if (detalle.estado === 'ELIMINADO') {
                <app-alert tone="warning">Este usuario está eliminado: no se edita ni puede entrar. Restáuralo para volver a usarlo.</app-alert>
              } @else if (soloLectura()) {
                <app-alert tone="info">Solo el super administrador edita usuarios.</app-alert>
              }
              <nv-usuario-campos [f]="formulario.f" [editando]="true" [propio]="propio()" />
              @if (!soloLectura()) {
                <app-form-actions submitLabel="Guardar cambios" [loading]="actualizar.isPending()" (cancelled)="volver()" />
              }
            </form>
            <div class="flex min-w-0 flex-col gap-4">
              <app-section title="Estado">
                <div class="flex items-center gap-3">
                  <app-avatar size="lg" [name]="detalle.nombre" [src]="detalle.avatarUrl" />
                  <div class="flex flex-col items-start gap-1">
                    <app-badge [tone]="estadoDe(detalle).tone">{{ estadoDe(detalle).label }}</app-badge>
                    <app-badge [tone]="rolDe(detalle).tone">{{ rolDe(detalle).label }}</app-badge>
                  </div>
                </div>
                <app-key-value
                  [columns]="1"
                  [items]="[
                    { label: 'Sesiones abiertas', value: numero(detalle.sesionesActivas) },
                    { label: 'Creado', value: fecha(detalle.creadoEn) },
                    { label: 'Última actualización', value: fecha(detalle.actualizadoEn) },
                    { label: 'Eliminado', value: detalle.eliminadoEn ? fecha(detalle.eliminadoEn) : null },
                  ]"
                />
              </app-section>
              @if (acciones().length) {
                <app-section title="Acciones">
                  <div class="flex flex-col gap-2">
                    @for (accion of acciones(); track accion.label) {
                      <app-button [variant]="accion.tone === 'danger' ? 'danger' : 'outline'" [leftIcon]="accion.icon" (click)="accion.run()">
                        {{ accion.label }}
                      </app-button>
                    }
                  </div>
                </app-section>
              }
            </div>
          </app-grid>
        </ng-template>
      </app-data-state>
      <nv-usuario-dialogos [acciones]="accionesUsuario" />
    </app-page>
  `,
})
export class UsuarioEditPage {
  private readonly router = inject(Router);
  private readonly history = inject(AppNavigationHistory);
  private readonly toast = inject(AppToast);
  private readonly confirm = inject(AppConfirm);
  protected readonly actualizar = injectActualizarUsuario();
  protected readonly accionesUsuario = injectUsuarioAcciones();
  private readonly puedeEditar = inject(Authorization).can(CRM_PERMISSION.USUARIOS_EDITAR);

  /** `:id` de la ruta. */
  readonly id = input.required({ transform: numberAttribute });

  protected readonly usuario = injectUsuario(() => this.id());
  protected readonly lista = LISTA;
  protected readonly estadoDe = (u: UsuarioDetalle) => ESTADO_USUARIO[u.estado];
  protected readonly rolDe = (u: UsuarioDetalle) => ROL_USUARIO[u.rol];
  protected readonly numero = formatNumber;
  protected readonly fecha = formatDateTime;

  protected readonly titulo = computed(() => this.usuario.data()?.nombre || 'Usuario');
  protected readonly migas = computed(() => [
    { label: 'Usuarios', link: LISTA },
    { label: this.titulo() },
  ]);

  protected readonly propio = computed(() => {
    const usuario = this.usuario.data();
    return !!usuario && this.accionesUsuario.esPropio(usuario);
  });
  /** Un eliminado no se edita (el servidor responde 409); el administrador solo mira. */
  protected readonly soloLectura = computed(() => !this.puedeEditar || this.usuario.data()?.estado === 'ELIMINADO');

  /** Las mismas opciones del menú de la lista, como botones; "Eliminar" vuelve a la lista. */
  protected readonly acciones = computed(() => {
    const usuario = this.usuario.data();
    if (!usuario) return [];
    return this.accionesUsuario
      .menu(usuario)
      .filter((item) => !item.hidden)
      .map((item) =>
        item.label === 'Eliminar'
          ? { ...item, run: () => void this.eliminar(usuario) }
          : item,
      );
  });

  /** Los datos con los que se llenó el formulario: contra ellos se decide qué cambió. */
  private original: UsuarioDetalle | null = null;
  protected readonly formulario = usuarioForm(
    true,
    () => this.propio(),
    () => this.soloLectura(),
  );
  readonly unsaved = injectUnsavedChanges(() => this.formulario.f().dirty());

  constructor() {
    // Con cambios sin guardar, una recarga de datos no pisa lo escrito.
    effect(() => {
      const usuario = this.usuario.data();
      if (!usuario) return;
      untracked(() => {
        if (this.formulario.f().dirty()) return;
        this.original = usuario;
        this.formulario.f().reset(usuarioValue(usuario));
      });
    });
  }

  protected volver(): void {
    this.history.back(LISTA);
  }

  private async eliminar(usuario: UsuarioDetalle): Promise<void> {
    if (!(await this.accionesUsuario.eliminar(usuario))) return;
    this.unsaved.markSaved();
    await this.router.navigateByUrl(LISTA, { replaceUrl: true });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const { f, model } = this.formulario;
    void submit(f, async () => {
      const original = this.original;
      if (!original || this.soloLectura()) return undefined;
      const cambios = usuarioCambios(original, model());
      if (Object.keys(cambios).length) {
        if (!(await confirmSave(this.confirm, `del usuario «${original.nombre}»`))) return undefined;
        try {
          await this.actualizar.mutateAsync({ id: original.id, cambios });
        } catch (error) {
          const codigo = toApiError(error).codigo;
          if (USUARIO_DESAPARECIDO.includes(codigo)) {
            this.unsaved.markSaved();
            await this.router.navigateByUrl(LISTA, { replaceUrl: true });
          } else if (USUARIO_CAMBIADO.includes(codigo)) {
            // Alguien lo cambió antes: se muestra lo vigente y se descarta lo escrito.
            f().reset(usuarioValue(this.original));
          }
          return serverFieldErrors(f, error);
        }
        this.toast.success('Usuario guardado');
      }
      this.unsaved.markSaved();
      this.volver();
      return undefined;
    });
  }
}
