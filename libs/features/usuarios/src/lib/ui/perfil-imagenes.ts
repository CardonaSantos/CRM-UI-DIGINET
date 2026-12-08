import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { AppConfirm, AppGrid, AppImageUpload, AppSection, AppSpan, AppToast } from '@nova/app';
import type { ImagenPerfil, MiPerfil } from '../data-access/usuarios.models';
import { injectQuitarImagen, injectSubirImagen } from '../data-access/usuarios.queries';

const NOMBRE: Record<ImagenPerfil, string> = { avatar: 'foto', portada: 'portada' };

/** Foto y portada: se suben o se quitan al momento, sin pasar por "Guardar cambios". */
@Component({
  selector: 'nv-perfil-imagenes',
  imports: [AppSection, AppGrid, AppSpan, AppImageUpload],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-section title="Imágenes" description="Se guardan al elegirlas. Un error de tipo o tamaño no cambia lo que ya tienes.">
      <app-grid [cols]="{ base: 1, md: 3 }">
        <app-image-upload
          shape="avatar"
          label="foto"
          [name]="perfil().nombre"
          [src]="perfil().perfil.avatarUrl"
          [loading]="cargando() === 'avatar'"
          [disabled]="cargando() !== null"
          (picked)="subir('avatar', $event)"
          (removed)="quitar('avatar')"
        />
        <app-image-upload
          [appSpan]="{ md: 2 }"
          shape="banner"
          label="portada"
          [name]="perfil().nombre"
          [src]="perfil().perfil.portadaUrl"
          [loading]="cargando() === 'portada'"
          [disabled]="cargando() !== null"
          (picked)="subir('portada', $event)"
          (removed)="quitar('portada')"
        />
      </app-grid>
    </app-section>
  `,
})
export class PerfilImagenes {
  readonly perfil = input.required<MiPerfil>();

  private readonly confirm = inject(AppConfirm);
  private readonly toast = inject(AppToast);
  private readonly subirImagen = injectSubirImagen();
  private readonly quitarImagen = injectQuitarImagen();
  /** Cuál se está subiendo o quitando: mientras tanto no se toca la otra. */
  protected readonly cargando = signal<ImagenPerfil | null>(null);

  protected async subir(tipo: ImagenPerfil, archivo: File): Promise<void> {
    this.cargando.set(tipo);
    try {
      await this.subirImagen.mutateAsync({ tipo, archivo });
    } catch {
      return; // El toast con el motivo (`USUARIO_IMAGEN_INVALIDA`, tamaño…) ya salió.
    } finally {
      this.cargando.set(null);
    }
    this.toast.success(`Tu ${NOMBRE[tipo]} se actualizó`);
  }

  protected async quitar(tipo: ImagenPerfil): Promise<void> {
    const ok = await this.confirm.ask({
      title: `¿Quitar tu ${NOMBRE[tipo]}?`,
      confirmLabel: 'Quitar',
      tone: 'danger',
    });
    if (!ok) return;
    this.cargando.set(tipo);
    try {
      await this.quitarImagen.mutateAsync(tipo);
    } catch {
      return;
    } finally {
      this.cargando.set(null);
    }
    this.toast.success(`Se quitó tu ${NOMBRE[tipo]}`);
  }
}
