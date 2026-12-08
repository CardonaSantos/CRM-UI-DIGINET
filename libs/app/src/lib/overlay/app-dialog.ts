import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, model } from '@angular/core';
import { HlmDialogImports } from '@nova/ui/dialog';
import { HlmSheetImports } from '@nova/ui/sheet';
import { Breakpoints } from '../core/breakpoints';
import { AppConfirm } from './app-confirm';
import { onOverlayState, requestClose } from './guard-close';

export type AppDialogSize = 'sm' | 'md' | 'lg' | 'xl';

const SIZE: Record<AppDialogSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
};

/**
 * Diálogo controlado: `[(open)]="editando"`. En móvil (< md) se muestra como
 * hoja inferior (guía §7.2). Slots: contenido y `[appDialogFooter]`.
 */
@Component({
  selector: 'app-dialog',
  imports: [HlmDialogImports, HlmSheetImports, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null', class: 'contents' },
  template: `
    <ng-template #header>
      <h2 class="font-heading text-lg leading-none font-semibold">{{ title() }}</h2>
      @if (description()) {
        <p class="text-muted-foreground text-sm">{{ description() }}</p>
      }
    </ng-template>
    <ng-template #body><ng-content /></ng-template>
    <ng-template #footer><ng-content select="[appDialogFooter]" /></ng-template>

    @if (bp.isMobile()) {
      <hlm-sheet #sheet="hlmSheet" side="bottom" [state]="state()" (stateChanged)="onState($event, sheet)">
        <hlm-sheet-content *hlmSheetPortal="let ctx" closeLabel="Cerrar" class="max-h-[92dvh] gap-0 rounded-t-xl p-0">
          <hlm-sheet-header class="border-b"><ng-container *ngTemplateOutlet="header" /></hlm-sheet-header>
          <div class="min-h-0 flex-1 overflow-y-auto p-4"><ng-container *ngTemplateOutlet="body" /></div>
          <div class="flex flex-col-reverse gap-2 border-t p-4 empty:hidden">
            <ng-container *ngTemplateOutlet="footer" />
          </div>
        </hlm-sheet-content>
      </hlm-sheet>
    } @else {
      <hlm-dialog #dialog="hlmDialog" [state]="state()" (stateChanged)="onState($event, dialog)">
        <hlm-dialog-content *hlmDialogPortal="let ctx" closeLabel="Cerrar" [class]="contentClass()">
          <div class="flex flex-col gap-1.5 pe-8"><ng-container *ngTemplateOutlet="header" /></div>
          <div class="-mx-4 max-h-[70vh] overflow-y-auto px-4"><ng-container *ngTemplateOutlet="body" /></div>
          <div class="flex justify-end gap-2 empty:hidden"><ng-container *ngTemplateOutlet="footer" /></div>
        </hlm-dialog-content>
      </hlm-dialog>
    }
  `,
})
export class AppDialog {
  protected readonly bp = inject(Breakpoints);

  readonly open = model(false);
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly size = input<AppDialogSize>('md');
  /** Con `true`, cerrar (X, Escape, fondo o `requestClose()`) pide confirmación. */
  readonly unsaved = input(false);
  private readonly confirm = inject(AppConfirm);

  /** Para el botón "Cancelar" de un formulario: `(click)="dlg.requestClose()"`. */
  requestClose(): void {
    void requestClose(this, this.confirm);
  }

  protected onState(state: 'open' | 'closed', overlay: { open(): void }): void {
    onOverlayState(state, this, overlay, this.confirm);
  }

  protected readonly state = computed(() => (this.open() ? 'open' : 'closed'));
  protected readonly contentClass = computed(() => `gap-4 ${SIZE[this.size()]}`);
}
