import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AppToast } from '@nova/app';
import { AuthStore, SESSION_STORAGE_KEY } from '@nova/core/auth';
import { passwordConfirmation, publicRequest, skipErrorToast } from './http-context';
import { safeEndpoint } from './interceptors';
import { provideCoreHttp } from './provide-core-http';
import { SessionService } from './session.service';

/** JWT sin firma: la UI solo lee sus claims. */
const jwt = (rol = 'ADMIN') => {
  const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
  return `${b64({ alg: 'none' })}.${b64({ sub: 1, nombre: 'Ana', correo: 'a@nova.gt', rol, activo: true, empresaId: 1 })}.x`;
};
const A1 = jwt('ADMIN');
const A2 = jwt('OFICINA');
const pair = (access: string, refresh: string, expiresIn = 1200) => ({
  access_token: access,
  refresh_token: refresh,
  expires_in: expiresIn,
});
const unauthorized = { status: 401, statusText: 'Unauthorized' };
const body401 = { codigo: 'NO_AUTENTICADO', message: 'La sesión expiró o fue revocada.' };

describe('safeEndpoint', () => {
  it('deja solo el pathname', () => {
    expect(safeEndpoint('https://api.nova.gt:3000/clientes/5?token=secreto')).toBe('/clientes/5');
    expect(safeEndpoint('/api/pppoe/1/suspender?x=1')).toBe('/api/pppoe/1/suspender');
  });
});

describe('interceptores y sesión', () => {
  let http: HttpClient;
  let ctrl: HttpTestingController;
  let store: AuthStore;
  const toast = { error: vi.fn(), warning: vi.fn() };
  const noop = { next: () => undefined, error: () => undefined };

  const bearer = (url: string) => ctrl.expectOne(url).request.headers.get('Authorization');
  /** Espera la petición que sale después de una promesa (renovación). */
  const wait = (url: string) => vi.waitFor(() => ctrl.expectOne(url));

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideCoreHttp('/api/'),
        provideHttpClientTesting(),
        provideRouter([{ path: '**', children: [] }]),
        { provide: AppToast, useValue: toast },
      ],
    });
    http = TestBed.inject(HttpClient);
    ctrl = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AuthStore);
    store.setSession(pair(A1, 'r1'));
  });

  afterEach(() => ctrl.verify());

  it('agrega el Bearer solo al backend y nunca a rutas públicas', () => {
    http.get('/api/clientes').subscribe();
    http.get('https://maps.googleapis.com/x').subscribe();
    http.post('/api/auth/login-user', {}, { context: publicRequest() }).subscribe();
    expect(bearer('/api/clientes')).toBe(`Bearer ${A1}`);
    expect(bearer('https://maps.googleapis.com/x')).toBeNull();
    expect(bearer('/api/auth/login-user')).toBeNull();
  });

  it('con el token por vencer renueva antes, una sola vez para todas', async () => {
    store.setSession(pair(A1, 'r1', 10));
    http.get('/api/a').subscribe();
    http.get('/api/b').subscribe();

    const refresh = await wait('/api/auth/refresh');
    expect(refresh.request.body).toEqual({ refresh_token: 'r1' });
    ctrl.expectNone('/api/a');
    refresh.flush(pair(A2, 'r2'));

    expect((await wait('/api/a')).request.headers.get('Authorization')).toBe(`Bearer ${A2}`);
    expect((await wait('/api/b')).request.headers.get('Authorization')).toBe(`Bearer ${A2}`);
    expect(JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) ?? '{}').refreshToken).toBe('r2');
    expect(store.role()).toBe('OFICINA');
  });

  it('ante un 401 renueva, reintenta y no muestra error', async () => {
    const next = vi.fn();
    http.get('/api/clientes').subscribe({ next });
    ctrl.expectOne('/api/clientes').flush(body401, unauthorized);

    (await wait('/api/auth/refresh')).flush(pair(A2, 'r2'));
    const retry = await wait('/api/clientes');
    expect(retry.request.headers.get('Authorization')).toBe(`Bearer ${A2}`);
    retry.flush([1]);

    expect(next).toHaveBeenCalledWith([1]);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('si el refresh se rechaza, cierra la sesión y va al login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    http.get('/api/clientes').subscribe(noop);
    ctrl.expectOne('/api/clientes').flush(body401, unauthorized);
    (await wait('/api/auth/refresh')).flush({ message: 'Refresh token inválido o expirado.' }, unauthorized);

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(toast.error.mock.calls[0][0]).toBe(body401.message);
    expect(store.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.anything());
  });

  it('sin conexión al renovar conserva la sesión', async () => {
    store.setSession(pair(A1, 'r1', 10));
    http.get('/api/clientes').subscribe(noop);
    (await wait('/api/auth/refresh')).error(new ProgressEvent('error'));

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(store.isAuthenticated()).toBe(true);
  });

  it('si otra pestaña ya renovó, usa su token sin gastar el refresh', async () => {
    store.setSession(pair(A1, 'r1', 10));
    const otra = { accessToken: A2, refreshToken: 'r2', expiresAt: Date.now() + 600_000 };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(otra));
    http.get('/api/clientes').subscribe();

    expect((await wait('/api/clientes')).request.headers.get('Authorization')).toBe(`Bearer ${A2}`);
    ctrl.expectNone('/api/auth/refresh');
  });

  it('contraseña incorrecta (401) no renueva ni cierra la sesión', () => {
    http.patch('/api/x/precio', {}, { context: passwordConfirmation() }).subscribe(noop);
    ctrl
      .expectOne('/api/x/precio')
      .flush({ codigo: 'NO_AUTENTICADO', message: 'No se pudo confirmar la identidad del usuario.' }, unauthorized);

    expect(store.isAuthenticated()).toBe(true);
    expect(toast.error.mock.calls[0][0]).toBe('No se pudo confirmar la identidad del usuario.');
  });

  it('logout revoca en el servidor y limpia el navegador', async () => {
    const done = TestBed.inject(SessionService).logout();
    const req = ctrl.expectOne('/api/auth/logout');
    expect(req.request.method).toBe('POST');
    req.flush({ revocada: true });
    await done;

    expect(store.isAuthenticated()).toBe(false);
    expect(localStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });

  it('un rechazo de negocio es una advertencia con el mensaje del servidor', () => {
    http.post('/api/pagos', {}).subscribe(noop);
    ctrl
      .expectOne('/api/pagos')
      .flush({ codigo: 'PAGO_BOLETA_DUPLICADA', message: 'La boleta ya existe.' }, { status: 409, statusText: 'Conflict' });

    expect(toast.warning).toHaveBeenCalledWith(
      'La boleta ya existe.',
      undefined,
      'PAGO_BOLETA_DUPLICADA:La boleta ya existe.',
    );
  });

  it('lee el error de una descarga que llega como Blob', async () => {
    http.get('/api/excel', { responseType: 'blob' }).subscribe(noop);
    const error = new Blob([JSON.stringify({ codigo: 'X', message: 'No hay datos.' })]);
    ctrl.expectOne('/api/excel').flush(error, { status: 404, statusText: 'Not Found' });

    await vi.waitFor(() => expect(toast.warning).toHaveBeenCalled());
    expect(toast.warning.mock.calls[0][0]).toBe('No hay datos.');
  });

  it('respeta SKIP_ERROR_TOAST', () => {
    http.get('/api/x', { context: skipErrorToast() }).subscribe(noop);
    ctrl.expectOne('/api/x').flush({}, { status: 500, statusText: 'Error' });
    expect(toast.error).not.toHaveBeenCalled();
  });
});
