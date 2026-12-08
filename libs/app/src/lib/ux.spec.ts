import { Location } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, max } from '@angular/forms/signals';
import { Router, provideRouter } from '@angular/router';
import { AppNumberInput } from './form/app-number-input';
import { type AppUnsavedChanges, injectUnsavedChanges, unsavedChangesGuard } from './form/unsaved-changes';
import { AppConfirm } from './overlay/app-confirm';
import { AppNavigationHistory } from './page/navigation-history';

@Component({ template: '' })
class Blank {}

describe('AppNavigationHistory (volver)', () => {
  async function setup() {
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: '**', component: Blank }])] });
    const history = TestBed.inject(AppNavigationHistory);
    const router = TestBed.inject(Router);
    const location = TestBed.inject(Location);
    const back = vi.spyOn(location, 'back').mockImplementation(() => undefined);
    return { history, router, back };
  }

  it('vuelve a la lista tal como estaba, aunque se haya filtrado con replaceUrl', async () => {
    const { history, router, back } = await setup();
    await router.navigateByUrl('/clientes');
    await router.navigateByUrl('/clientes?estado=MOROSO', { replaceUrl: true });
    await router.navigateByUrl('/clientes/5');

    history.back('/clientes');
    expect(back).toHaveBeenCalled();
  });

  it('si se entró directo (o desde el login) usa la ruta de respaldo', async () => {
    const { history, router, back } = await setup();
    await router.navigateByUrl('/login');
    await router.navigateByUrl('/clientes/5');
    const navigate = vi.spyOn(router, 'navigateByUrl');

    history.back('/clientes');
    expect(back).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith('/clientes', { replaceUrl: true });
  });
});

describe('salir con cambios', () => {
  const ask = vi.fn<() => Promise<boolean>>();
  let dirty = false;

  function create(): AppUnsavedChanges {
    ask.mockReset();
    TestBed.configureTestingModule({ providers: [{ provide: AppConfirm, useValue: { ask } }] });
    return TestBed.runInInjectionContext(() => injectUnsavedChanges(() => dirty));
  }
  const guard = (unsaved?: AppUnsavedChanges) =>
    TestBed.runInInjectionContext(() => unsavedChangesGuard({ unsaved }, null as never, null as never, null as never));
  const beforeUnload = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };

  it('sin cambios deja salir sin preguntar', async () => {
    const unsaved = create();
    dirty = false;
    expect(await guard(unsaved)).toBe(true);
    expect(beforeUnload()).toBe(false);
    expect(ask).not.toHaveBeenCalled();
  });

  it('con cambios pregunta y avisa al cerrar la pestaña, hasta que se guarda', async () => {
    const unsaved = create();
    dirty = true;
    ask.mockResolvedValue(false);
    expect(await guard(unsaved)).toBe(false);
    expect(beforeUnload()).toBe(true);

    unsaved.markSaved();
    expect(await guard(unsaved)).toBe(true);
    expect(beforeUnload()).toBe(false);
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it('una página sin `unsaved` no se bloquea', () => {
    create();
    expect(guard(undefined)).toBe(true);
  });
});

@Component({
  imports: [FormField, AppNumberInput],
  template: `<app-number-input [formField]="f.dias" [decimals]="0" />`,
})
class NumberHost {
  model = signal({ dias: null as number | null });
  f = form(this.model, (p) => max(p.dias, 31, { message: 'Máximo 31' }));
}

describe('app-number-input', () => {
  it('solo admite dígitos, vacío es null y respeta el max del esquema', async () => {
    const fixture = TestBed.createComponent(NumberHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const type = (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
    };

    type('4a5');
    expect(host.model().dias).toBe(45);
    expect(input.value).toBe('45');
    expect(host.f.dias().errors()[0]?.message).toBe('Máximo 31');

    type('');
    expect(host.model().dias).toBeNull();
  });
});
