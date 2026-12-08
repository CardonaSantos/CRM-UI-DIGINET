import { TestBed } from '@angular/core/testing';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppConfirm } from './app-confirm';

describe('AppConfirm.askReason', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  const enviar = async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
    const form = document.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));
  };

  it('un motivo obligatorio no se confirma vacío', async () => {
    const action = vi.fn(() => Promise.resolve());
    void TestBed.inject(AppConfirm).askReason({ title: 'Eliminar', action });
    await enviar();

    expect(action).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Este dato es obligatorio');
  });

  it('con `optional` se confirma sin escribir nada y devuelve texto vacío', async () => {
    const action = vi.fn(() => Promise.resolve());
    const motivo = TestBed.inject(AppConfirm).askReason({ title: 'Eliminar', optional: true, action });
    await enviar();

    expect(action).toHaveBeenCalledWith('');
    await expect(motivo).resolves.toBe('');
  });
});
