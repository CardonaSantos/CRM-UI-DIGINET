import '@angular/compiler';
import '@analogjs/vitest-angular/setup-snapshots';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

setupTestBed();

// jsdom no implementa estos (los usan spartan, app-chart y `@defer (on viewport)`).
class ObserverStub {
  observe(): void {
    /* noop */
  }
  unobserve(): void {
    /* noop */
  }
  disconnect(): void {
    /* noop */
  }
}
globalThis.ResizeObserver ??= ObserverStub;
globalThis.IntersectionObserver ??=
  ObserverStub as unknown as typeof IntersectionObserver;
