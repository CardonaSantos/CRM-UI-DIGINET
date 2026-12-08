import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppListButton } from './app-list-button';

@Component({
  imports: [AppListButton],
  template: `<app-list-button [highlight]="true" (click)="clics = clics + 1"><b>Corte por mora</b></app-list-button>`,
})
class Host {
  clics = 0;
}

describe('app-list-button', () => {
  it('muestra su contenido, se marca como pendiente y escucha el clic', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const boton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(boton.textContent).toContain('Corte por mora');
    expect(boton.className).toContain('bg-primary-soft');
    boton.click();
    expect(fixture.componentInstance.clics).toBe(1);
  });
});
