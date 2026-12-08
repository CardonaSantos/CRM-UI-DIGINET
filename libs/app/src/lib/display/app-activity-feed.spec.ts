import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppActivityFeed, type AppActivityItem } from './app-activity-feed';

const comentario = {
  kind: 'comment',
  author: 'Pedro',
  date: '2026-12-01T10:00:00Z',
  edited: false,
  deleted: false,
  canEdit: true,
  canDelete: true,
} as const;

@Component({
  imports: [AppActivityFeed],
  template: `<app-activity-feed [items]="items" [(editing)]="editando" (imageRemoved)="quitadas.push($event)" />`,
})
class Host {
  readonly editando = signal<number | null>(null);
  readonly quitadas: { id: number; imageId: number }[] = [];
  readonly items: AppActivityItem[] = [
    { kind: 'event', key: 'e1', author: 'Ana', date: '2026-12-01T09:00:00Z', title: 'Creó el ticket', icon: 'lucidePlus', tone: 'info' },
    { ...comentario, key: 'c1', id: 1, text: 'Revisado', images: [{ id: 7, src: 'a.jpg', title: 'Foto A' }] },
    // Solo una imagen y sin texto: quitarla dejaría el comentario vacío.
    { ...comentario, key: 'c2', id: 2, text: '', images: [{ id: 8, src: 'b.jpg', title: 'Foto B' }] },
  ];
}

describe('app-activity-feed', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  async function montar() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('las fotos se quitan al editar, y solo si el comentario no queda vacío', async () => {
    const { fixture, el } = await montar();
    expect(el.querySelector('[aria-label="Quitar Foto A"]')).toBeNull();
    fixture.componentInstance.editando.set(2);
    await fixture.whenStable();
    expect(el.querySelector('[aria-label="Quitar Foto B"]')).toBeNull();
    fixture.componentInstance.editando.set(1);
    await fixture.whenStable();
    (el.querySelector('[aria-label="Quitar Foto A"]') as HTMLButtonElement).click();
    expect(fixture.componentInstance.quitadas).toEqual([{ id: 1, imageId: 7 }]);
  });

  it('al editar parte del texto actual y no deja guardar sin cambios', async () => {
    const { fixture, el } = await montar();
    fixture.componentInstance.editando.set(1);
    await fixture.whenStable();
    const area = el.querySelector('textarea') as HTMLTextAreaElement;
    const guardar = () => [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Guardar') as HTMLButtonElement;
    expect(area.value).toBe('Revisado');
    expect(guardar().disabled).toBe(true);
    area.value = 'Revisado y probado';
    area.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(guardar().disabled).toBe(false);
  });
});
