import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideIcons } from '@ng-icons/core';
import { QueryClient, provideTanStackQuery } from '@tanstack/angular-query';
import { KIT_ICONS, AppConfirm } from '@nova/app';
import { AuthStore, CRM_PERMISSION, ROLE_PERMISSIONS, RolUsuario } from '@nova/core/auth';
import { API_BASE_URL, PASSWORD_CONFIRMATION } from '@nova/core/http';
import type { MiPerfil, UsuarioDetalle } from '../data-access/usuarios.models';
import { perfilCambios, perfilForm, perfilValue } from '../ui/perfil-form';
import { nombreDispositivo } from '../ui/sesion-dispositivo';
import { injectUsuarioAcciones } from '../ui/usuario-acciones';
import { usuarioBody, usuarioCambios, usuarioForm, usuarioValue } from '../ui/usuario-form';
import { PERFIL_ROUTES, USUARIOS_ROUTES } from '../usuarios.routes';

@Component({ template: '' })
class Vacia {}

const FECHA = '2026-11-01T15:00:00.000Z';

const USUARIO: UsuarioDetalle = {
  id: 5,
  nombre: 'Ana Pérez',
  correo: 'ana@nova.gt',
  telefono: '5555-1234',
  rol: RolUsuario.OFICINA,
  estado: 'ACTIVO',
  avatarUrl: null,
  portadaUrl: null,
  sesionesActivas: 2,
  creadoEn: FECHA,
  actualizadoEn: FECHA,
  eliminadoEn: null,
};

const PERFIL: MiPerfil = {
  id: 1,
  nombre: 'Luis Gómez',
  correo: 'luis@nova.gt',
  telefono: null,
  rol: RolUsuario.SUPER_ADMIN,
  perfil: { bio: 'Hola', avatarUrl: null, portadaUrl: null, notificarWhatsApp: true, notificarPush: true, notificarSonido: false },
};

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '');
const token = (rol: RolUsuario, id = 1) =>
  `${b64({ alg: 'none' })}.${b64({
    sub: id,
    nombre: 'Luis',
    correo: 'luis@nova.gt',
    rol,
    activo: true,
    empresaId: 1,
    exp: Math.floor(Date.now() / 1000) + 3600,
  })}.x`;

describe('Usuarios y perfil', () => {
  let http: HttpTestingController;
  const confirmar = vi.fn(() => Promise.resolve(true));

  function entrar(rol: RolUsuario, id = 1) {
    TestBed.inject(AuthStore).setSession({ access_token: token(rol, id), refresh_token: 'r1', expires_in: 1200 });
  }

  beforeEach(() => {
    confirmar.mockClear();
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'usuarios', children: USUARIOS_ROUTES },
            { path: 'perfil', children: PERFIL_ROUTES },
            { path: '**', component: Vacia },
          ],
          withComponentInputBinding(),
        ),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideIcons(KIT_ICONS),
        provideTanStackQuery(() => new QueryClient({ defaultOptions: { queries: { retry: false } } })),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: AppConfirm, useValue: { ask: confirmar } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function abrir(url: string) {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  it('la lista pide por nombre, con los filtros y la búsqueda de la URL', async () => {
    entrar(RolUsuario.SUPER_ADMIN);
    await abrir('/usuarios?roles=TECNICO&roles=COBRADOR&estados=INACTIVO&search=ana');
    expect(http.match(() => true).map((r) => r.request.urlWithParams)).toEqual([
      '/api/usuarios?roles=TECNICO&roles=COBRADOR&estados=INACTIVO&page=1&limit=10&search=ana&sortBy=nombre&sortDir=asc',
    ]);
  });

  it('la edición carga al usuario por su id y vaciar el teléfono envía null', async () => {
    entrar(RolUsuario.SUPER_ADMIN);
    const harness = await abrir('/usuarios/5/editar');
    http.expectOne('/api/usuarios/5').flush(USUARIO);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    const telefono = el.querySelector('#usuario-telefono') as HTMLInputElement;
    expect(telefono.value).toBe('5555-1234');
    expect(el.textContent).toContain('Sesiones abiertas');

    telefono.value = '';
    telefono.dispatchEvent(new Event('input'));
    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));

    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/usuarios/5');
    expect(peticion.request.body).toEqual({ telefono: null });
  });

  it('el administrador ve al usuario pero no lo edita', async () => {
    entrar(RolUsuario.ADMIN);
    const harness = await abrir('/usuarios/5/editar');
    http.expectOne('/api/usuarios/5').flush(USUARIO);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.textContent).toContain('Solo el super administrador edita usuarios.');
    expect((el.querySelector('#usuario-nombre') as HTMLInputElement).disabled).toBe(true);
    expect(el.textContent).not.toContain('Guardar cambios');
    expect(el.textContent).not.toContain('Cambiar contraseña');
  });

  it('el perfil carga /usuarios/yo y cambiar la contraseña la envía como confirmación', async () => {
    entrar(RolUsuario.SUPER_ADMIN);
    const harness = await abrir('/perfil');
    http.expectOne('/api/usuarios/yo').flush(PERFIL);
    await harness.fixture.whenStable();
    // Las sesiones son de otra pestaña: no se piden hasta abrirla.
    http.expectNone('/api/auth/sesiones');
    const el = harness.routeNativeElement as HTMLElement;
    expect((el.querySelector('#perfil-nombre') as HTMLInputElement).value).toBe('Luis Gómez');

    const escribir = (id: string, valor: string) => {
      const input = el.querySelector(`#${id}`) as HTMLInputElement;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    };
    escribir('mi-contrasena-actual', 'vieja-123');
    escribir('mi-contrasena-nueva', 'nueva-4567');
    escribir('mi-contrasena-repetida', 'nueva-4567');
    const forms = el.querySelectorAll('form');
    (forms[forms.length - 1] as HTMLFormElement).dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve));

    const peticion = http.expectOne((r) => r.method === 'PATCH');
    expect(peticion.request.url).toBe('/api/usuarios/yo/contrasena');
    expect(peticion.request.body).toEqual({ contrasenaActual: 'vieja-123', contrasenaNueva: 'nueva-4567' });
    expect(peticion.request.context.get(PASSWORD_CONFIRMATION)).toBe(true);
  });

  it('la pestaña de sesiones lista las de la cuenta, con esta primero', async () => {
    entrar(RolUsuario.TECNICO);
    const harness = await abrir('/perfil?tab=sesiones');
    http.expectOne('/api/usuarios/yo').flush(PERFIL);
    http.expectOne('/api/auth/sesiones').flush([
      {
        id: 's1', actual: true, plataforma: 'WEB', instalacionId: null, ip: '10.0.0.2',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537', creadaEn: FECHA,
        ultimaActividadEn: FECHA, expiraInactividadEn: FECHA, expiraAbsolutaEn: FECHA,
      },
    ]);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement as HTMLElement;
    expect(el.textContent).toContain('Chrome en Windows');
    expect(el.textContent).toContain('Esta sesión');
    // Con una sola sesión no hay "las demás".
    expect(el.textContent).not.toContain('Cerrar las demás');
  });

  it('el alta recorta y no envía el teléfono vacío', () => {
    const valor = { ...usuarioValue(null), nombre: ' Ana ', correo: ' ana@nova.gt ', rol: RolUsuario.TECNICO, contrasena: 'secreta-1' };
    expect(usuarioBody(valor)).toEqual({ nombre: 'Ana', correo: 'ana@nova.gt', rol: RolUsuario.TECNICO, contrasena: 'secreta-1' });
  });

  it('el alta pide contraseña de 8 caracteres y la edición no', () => {
    const alta = TestBed.runInInjectionContext(() => usuarioForm(false));
    alta.f().reset({ ...usuarioValue(null), nombre: 'Ana', correo: 'ana@nova.gt', rol: RolUsuario.TECNICO, contrasena: 'corta' });
    expect(alta.f.contrasena().errors().map((e) => e.message)).toEqual(['Mínimo 8 caracteres']);

    const edicion = TestBed.runInInjectionContext(() => usuarioForm(true));
    edicion.f().reset(usuarioValue(USUARIO));
    expect(edicion.f().valid()).toBe(true);
  });

  it('nadie cambia su propio rol, y el que solo mira no toca nada', () => {
    const propio = TestBed.runInInjectionContext(() => usuarioForm(true, () => true));
    expect(propio.f.rol().disabled()).toBe(true);
    expect(propio.f.nombre().disabled()).toBe(false);
    const lectura = TestBed.runInInjectionContext(() => usuarioForm(true, () => false, () => true));
    expect([lectura.f.nombre, lectura.f.correo, lectura.f.telefono, lectura.f.rol].every((c) => c().disabled())).toBe(true);
  });

  it('la edición envía solo lo cambiado', () => {
    expect(usuarioCambios(USUARIO, usuarioValue(USUARIO))).toEqual({});
    expect(
      usuarioCambios(USUARIO, { ...usuarioValue(USUARIO), correo: 'nueva@nova.gt', rol: RolUsuario.TECNICO }),
    ).toEqual({ correo: 'nueva@nova.gt', rol: RolUsuario.TECNICO });
  });

  it('el perfil envía solo lo cambiado y quita con null', () => {
    expect(perfilCambios(PERFIL, perfilValue(PERFIL))).toEqual({});
    expect(
      perfilCambios(PERFIL, { ...perfilValue(PERFIL), bio: '  ', telefono: '5555', notificarSonido: true }),
    ).toEqual({ bio: null, telefono: '5555', notificarSonido: true });
    expect(TestBed.runInInjectionContext(() => perfilForm()).f().valid()).toBe(false);
  });

  it('el menú de un usuario depende del permiso, del estado y de si es la propia cuenta', () => {
    entrar(RolUsuario.SUPER_ADMIN, 1);
    const acciones = TestBed.runInInjectionContext(() => injectUsuarioAcciones());
    const visibles = (usuario: UsuarioDetalle) =>
      acciones.menu(usuario, () => undefined).filter((i) => !i.hidden).map((i) => i.label);

    expect(visibles(USUARIO)).toEqual(['Ver o editar', 'Desactivar', 'Cambiar contraseña', 'Eliminar']);
    expect(visibles({ ...USUARIO, estado: 'INACTIVO' })).toEqual(['Ver o editar', 'Activar', 'Cambiar contraseña', 'Eliminar']);
    expect(visibles({ ...USUARIO, estado: 'ELIMINADO' })).toEqual(['Ver o editar', 'Restaurar']);
    // La propia: ni desactivar, ni eliminar, ni cambiarse la contraseña aquí.
    expect(visibles({ ...USUARIO, id: 1 })).toEqual(['Ver o editar']);
  });

  it('el administrador no ve acciones de escritura en el menú', () => {
    entrar(RolUsuario.ADMIN, 2);
    const acciones = TestBed.runInInjectionContext(() => injectUsuarioAcciones());
    expect(acciones.menu(USUARIO, () => undefined).filter((i) => !i.hidden).map((i) => i.label)).toEqual(['Ver o editar']);
  });

  it('solo el super administrador crea y edita; el administrador solo ve', () => {
    const tiene = (rol: RolUsuario, permiso: string) => (ROLE_PERMISSIONS[rol] as readonly string[]).includes(permiso);
    for (const permiso of [CRM_PERMISSION.USUARIOS_CREAR, CRM_PERMISSION.USUARIOS_EDITAR, CRM_PERMISSION.USUARIOS_CONTRASENA]) {
      expect(Object.values(RolUsuario).filter((rol) => tiene(rol, permiso))).toEqual([RolUsuario.SUPER_ADMIN]);
    }
    const ven = Object.values(RolUsuario).filter((rol) => tiene(rol, CRM_PERMISSION.USUARIOS_VER));
    expect(ven.sort()).toEqual([RolUsuario.ADMIN, RolUsuario.SUPER_ADMIN].sort());
  });

  it('una sesión se nombra por el navegador y el sistema, o como app', () => {
    const web = (userAgent: string | null) => nombreDispositivo({ plataforma: 'WEB', userAgent });
    expect(web('Mozilla/5.0 (Windows NT 10.0; Win64) Chrome/120 Safari/537')).toBe('Chrome en Windows');
    expect(web('Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537 Edg/120')).toBe('Edge en Windows');
    expect(web('Mozilla/5.0 (iPhone; CPU iPhone OS 17) AppleWebKit Version/17 Safari/604')).toBe('Safari en iOS');
    expect(web(null)).toBe('Navegador');
    expect(nombreDispositivo({ plataforma: 'ANDROID', userAgent: 'okhttp/4' })).toBe('App Android');
  });
});
