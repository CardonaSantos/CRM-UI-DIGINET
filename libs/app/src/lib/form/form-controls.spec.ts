import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { KIT_ICONS } from '../icons';
import { AppCheckbox, AppSwitch } from './app-checkbox';
import { AppField } from './app-field';
import { AppImageUpload } from './app-image-upload';
import { AppMoneyInput, AppPhoneInput, AppSearchInput } from './app-special-inputs';
import { AppTextarea } from './app-textarea';

@Component({
  imports: [FormField, AppField, AppTextarea, AppCheckbox, AppSwitch, AppMoneyInput, AppPhoneInput],
  template: `
    <app-field label="Notas" for="n" [field]="f.notas"><app-textarea inputId="n" [formField]="f.notas" /></app-field>
    <app-checkbox label="Acepto" [formField]="f.acepta" />
    <app-switch label="Activo" [formField]="f.activo" />
    <app-money-input inputId="m" [formField]="f.monto" />
    <app-phone-input inputId="t" [formField]="f.telefono" />
  `,
})
class FormHost {
  model = signal({ notas: '', acepta: false, activo: true, monto: null as number | null, telefono: '' });
  f = form(this.model, (p) => required(p.notas, { message: 'Escribe algo' }));
}

function type(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  el.value = value;
  el.dispatchEvent(new Event('input'));
}

describe('controles de formulario del kit', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  it('app-textarea enlaza el valor y app-field muestra el error al tocarlo', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const textarea = el.querySelector('textarea') as HTMLTextAreaElement;
    textarea.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('Escribe algo');

    type(textarea, 'Portón negro');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().notas).toBe('Portón negro');
    expect(el.querySelector('[role="alert"]')).toBeNull();
  });

  it('app-textarea inserta donde está la selección', () => {
    const fixture = TestBed.createComponent(AppTextarea);
    fixture.componentRef.setInput('maxLength', 20);
    fixture.componentRef.setInput('value', 'Hola ___.');
    fixture.detectChanges();
    const area = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
    area.setSelectionRange(5, 8);
    fixture.componentInstance.insert('[nombre]');
    expect(fixture.componentInstance.value()).toBe('Hola [nombre].');
    fixture.componentInstance.insert('x'.repeat(20));
    expect(fixture.componentInstance.value()).toBe('Hola [nombre].');
  });

  it('app-checkbox y app-switch implementan FormCheckboxControl', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const [checkbox, sw] = fixture.nativeElement.querySelectorAll('[role="checkbox"], [role="switch"]');
    (checkbox as HTMLElement).click();
    (sw as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.model().acepta).toBe(true);
    expect(fixture.componentInstance.model().activo).toBe(false);
  });

  it('app-money-input guarda número y muestra separadores al salir', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#m') as HTMLInputElement;
    type(input, '1250.456');
    input.dispatchEvent(new Event('blur'));
    await fixture.whenStable();
    expect(fixture.componentInstance.model().monto).toBe(1250.46);
    expect(input.value).toBe('1,250.46');
  });

  it('app-money-input no reformatea mientras se escribe tecla por tecla', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#m') as HTMLInputElement;
    for (const tecla of ['1', '2', '5']) {
      type(input, input.value + tecla);
      await fixture.whenStable();
    }
    expect(fixture.componentInstance.model().monto).toBe(125);
    expect(input.value).toBe('125');
  });

  it('app-phone-input guarda solo 8 dígitos y muestra 5555-1234', async () => {
    const fixture = TestBed.createComponent(FormHost);
    await fixture.whenStable();
    const input = fixture.nativeElement.querySelector('#t') as HTMLInputElement;
    type(input, '(502) 5555 12345');
    await fixture.whenStable();
    expect(fixture.componentInstance.model().telefono).toBe('50255551');
    expect(input.value).toBe('5025-5551');
  });
});

@Component({
  imports: [AppSearchInput],
  template: `<app-search-input [debounce]="200" (searched)="last = $event" />`,
})
class SearchHost {
  last = '';
}

describe('app-search-input', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  it('emite el texto después del debounce, y de inmediato con Enter', async () => {
    vi.useFakeTimers();
    const fixture = TestBed.createComponent(SearchHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    type(input, ' fibra ');
    expect(fixture.componentInstance.last).toBe('');
    vi.advanceTimersByTime(250);
    expect(fixture.componentInstance.last).toBe('fibra');

    type(input, 'olt');
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(fixture.componentInstance.last).toBe('olt');
    vi.useRealTimers();
  });
});

@Component({
  imports: [AppImageUpload],
  template: `<app-image-upload label="foto" name="Ana Pérez" [src]="src" [crop]="crop" (picked)="elegido = $event" (removed)="quitado = true" />`,
})
class ImageHost {
  src: string | null = null;
  crop = false;
  elegido: File | null = null;
  quitado = false;
}

describe('app-image-upload', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideIcons(KIT_ICONS)] }));

  function elegir(fixture: { nativeElement: HTMLElement }, archivo: File) {
    const input = fixture.nativeElement.querySelector('input[type=file]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: [archivo], configurable: true });
    input.dispatchEvent(new Event('change'));
  }

  it('sin imagen muestra las iniciales y "Subir"; solo emite archivos del tipo y tamaño permitidos', async () => {
    const fixture = TestBed.createComponent(ImageHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('AP');
    expect(el.textContent).toContain('Subir foto');
    expect(el.textContent).toContain('JPG, PNG, WEBP');

    elegir(fixture, new File(['x'], 'doc.pdf', { type: 'application/pdf' }));
    expect(fixture.componentInstance.elegido).toBeNull();

    const grande = new File(['x'], 'grande.png', { type: 'image/png' });
    Object.defineProperty(grande, 'size', { value: 6 * 1024 * 1024 });
    elegir(fixture, grande);
    expect(fixture.componentInstance.elegido).toBeNull();

    const buena = new File(['x'], 'yo.png', { type: 'image/png' });
    elegir(fixture, buena);
    expect(fixture.componentInstance.elegido).toBe(buena);
  });

  it('con recorte, elegir una imagen no la emite: primero se encuadra', async () => {
    const fixture = TestBed.createComponent(ImageHost);
    fixture.componentInstance.crop = true;
    await fixture.whenStable();
    elegir(fixture, new File(['x'], 'yo.png', { type: 'image/png' }));
    await fixture.whenStable();
    expect(fixture.componentInstance.elegido).toBeNull();
  });

  it('con imagen ofrece "Cambiar" y "Quitar"', async () => {
    const fixture = TestBed.createComponent(ImageHost);
    fixture.componentInstance.src = 'https://cdn/yo.png';
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('img')?.getAttribute('alt')).toBe('foto de Ana Pérez');
    expect(el.textContent).toContain('Cambiar foto');
    const quitar = Array.from(el.querySelectorAll('button')).find((b) => b.textContent?.includes('Quitar')) as HTMLElement;
    quitar.click();
    expect(fixture.componentInstance.quitado).toBe(true);
  });
});
