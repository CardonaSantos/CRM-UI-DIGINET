import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIcons } from '@ng-icons/core';
import { formatDuration, formatMonthYear, formatPeriodKey, formatStat } from './core/format';
import { AppItemList, type AppListItem } from './display/app-item-list';
import { AppStatCard } from './display/app-stat-card';
import { AppStatGroup, type AppStatItem } from './display/app-stat-group';
import { AppDataReady, AppDataState, type AppQueryLike } from './feedback/app-data-state';
import { KIT_ICONS } from './icons';
import { AppGrid, AppSpan } from './layout/app-stack';
import { AppCard } from './surfaces/app-card';

beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([]), provideIcons(KIT_ICONS)] }));

describe('formatos de dashboard', () => {
  it('un mes YYYY-MM no se corre al anterior', () => {
    expect(formatMonthYear('2026-11')).toMatch(/^Noviembre/);
  });

  it('etiqueta las claves de serie que manda el servidor', () => {
    expect(formatPeriodKey('2026-11-30')).toMatch(/^30\/11$/);
    expect(formatPeriodKey('2026-11')).toMatch(/nov/i);
    expect(formatPeriodKey('2026-Q4')).toBe('T4 2026');
    expect(formatPeriodKey('2026')).toBe('2026');
  });

  it('duración en minutos; sin dato no es cero', () => {
    expect(formatDuration(null)).toBe('—');
    expect(formatDuration(0)).toBe('0 min');
    expect(formatDuration(135)).toBe('2 h 15 min');
    expect(formatDuration(4560)).toBe('3 d 4 h');
    expect(formatStat(null, 'money')).toBe('—');
  });
});

@Component({
  imports: [AppStatCard, AppStatGroup, AppItemList, AppGrid, AppSpan],
  template: `
    <app-grid [cols]="{ base: 1, xl: 4 }">
      <app-stat-card id="chica" [compact]="true" title="Activos" [value]="4" />
      <app-stat-card [appSpan]="{ xl: 2 }" title="Morosos" [value]="12" link="/clientes" [queryParams]="{ estadoCobranza: 'MOROSO' }" />
      <app-stat-group [items]="stats" />
      <app-item-list ariaLabel="Mayores morosos" [items]="rows" />
    </app-grid>
  `,
})
class BlocksHost {
  stats: AppStatItem[] = [
    { label: 'Al día', value: 3, link: '/clientes', queryParams: { estadoCobranza: 'AL_DIA' } },
    { label: 'Sin dato', value: null, format: 'money' },
  ];
  rows: AppListItem[] = [{ id: 1, title: 'Ana López', value: '4 facturas', link: '/clientes/1' }];
}

describe('piezas de dashboard', () => {
  it('tarjeta y cifras enlazan a la lista filtrada; sin enlace no hay <a>', async () => {
    const fixture = TestBed.createComponent(BlocksHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const hrefs = [...el.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/clientes?estadoCobranza=MOROSO', '/clientes?estadoCobranza=AL_DIA', '/clientes/1']);
    expect(el.querySelector('app-stat-group')?.textContent).toContain('—');
    expect(el.querySelectorAll('app-stat-card')[1]?.classList).toContain('xl:col-span-2');
    // La compacta usa menos relleno que la normal.
    expect(el.querySelector('#chica')?.classList).toContain('px-3');
    expect(el.querySelectorAll('app-stat-card')[1]?.classList).toContain('p-4');
  });
});

@Component({
  imports: [AppDataState, AppDataReady],
  template: `
    <app-data-state [query]="query">
      <ng-template appDataReady let-data><p class="ready">{{ data[0] }}</p></ng-template>
    </app-data-state>
  `,
})
class StaleHost {
  data = signal<string[] | undefined>(['anterior']);
  failed = signal(true);
  query: AppQueryLike = {
    isPending: () => false,
    isError: () => this.failed(),
    error: () => new Error('caído'),
    data: () => this.data(),
    refetch: () => this.failed.set(false),
  };
}

describe('app-data-state con datos anteriores', () => {
  it('conserva el contenido, avisa y permite reintentar', async () => {
    const fixture = TestBed.createComponent(StaleHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.ready')?.textContent).toBe('anterior');
    expect(el.textContent).toContain('No se pudo actualizar');

    el.querySelector<HTMLButtonElement>('button')?.click();
    await fixture.whenStable();
    expect(el.textContent).not.toContain('No se pudo actualizar');
  });

  it('sin datos anteriores muestra el error completo', async () => {
    const fixture = TestBed.createComponent(StaleHost);
    fixture.componentInstance.data.set(undefined);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.ready')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('No se pudo cargar la información');
  });
});

@Component({
  imports: [AppCard],
  template: `<app-card title="Rutas" link="/rutas-cobro">x</app-card><app-card title="Sin enlace">y</app-card>`,
})
class CardHost {}

describe('app-card con enlace', () => {
  it('pinta "Ver todos" solo si tiene destino', async () => {
    const fixture = TestBed.createComponent(CardHost);
    await fixture.whenStable();
    const links = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a')];
    expect(links.map((a) => [a.getAttribute('href'), a.textContent?.trim()])).toEqual([['/rutas-cobro', 'Ver todos']]);
  });
});

@Component({
  imports: [AppStatGroup],
  template: `<app-stat-group [items]="items" [bar]="true" />`,
})
class BarHost {
  items: AppStatItem[] = [
    { label: 'Al día', value: 30, barTone: 'success' },
    { label: 'Morosos', value: 10, barTone: 'danger' },
    { label: 'Sin casos', value: 0, barTone: 'info' },
  ];
}

describe('barra de proporción', () => {
  it('un tramo por cifra mayor que cero, con el ancho según su valor; las cifras siguen en texto', async () => {
    const fixture = TestBed.createComponent(BarHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const tramos = [...el.querySelectorAll<HTMLElement>('[data-slot="stat-bar"] > span')];
    expect(tramos.map((s) => s.style.flexGrow)).toEqual(['30', '10']);
    expect(el.querySelector('ul')?.textContent).toContain('Sin casos');
  });
});
