import { inject } from '@angular/core';
import type { Route } from '@angular/router';
import { Authorization, CRM_PERMISSION as P, anonymousGuard, authGuard, permissionGuard } from '@nova/core/auth';
import { ForbiddenPage, NAV, PendingPage, ShellLayout, filterNav, firstNavPath } from '@nova/core/layout';

/** "/" lleva a la primera sección que el rol puede ver (técnicos → su inicio). */
const homeRedirect = () => firstNavPath(filterNav(NAV, inject(Authorization).can)) ?? '/perfil';

export const appRoutes: Route[] = [
  {
    path: 'login',
    title: 'DIGINET CRM',
    canMatch: [anonymousGuard],
    loadComponent: () => import('@nova/features/auth').then((m) => m.LoginPage),
  },
  {
    path: '',
    component: ShellLayout,
    canMatch: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: homeRedirect },
      // `/inicio` y `/tecnico/inicio`, cada una con su permiso.
      { path: '', loadChildren: () => import('@nova/features/dashboard').then((m) => m.DASHBOARD_ROUTES) },
      {
        path: 'sectores',
        canMatch: [permissionGuard],
        data: { permission: P.SECTORES_VER },
        loadChildren: () => import('@nova/features/sectores').then((m) => m.SECTORES_ROUTES),
      },
      {
        path: 'soporte/metas',
        canMatch: [permissionGuard],
        data: { permission: P.SOPORTE_METAS_VER },
        loadChildren: () => import('@nova/features/soporte-metas').then((m) => m.SOPORTE_METAS_ROUTES),
      },
      {
        path: 'soporte/categorias',
        canMatch: [permissionGuard],
        data: { permission: P.SOPORTE_CATEGORIAS_VER },
        loadChildren: () => import('@nova/features/soporte-categorias').then((m) => m.SOPORTE_CATEGORIAS_ROUTES),
      },
      {
        path: 'servicios',
        canMatch: [permissionGuard],
        data: { permission: P.SERVICIOS_VER },
        loadChildren: () => import('@nova/features/servicios').then((m) => m.SERVICIOS_ROUTES),
      },
      {
        path: 'rutas-cobro',
        canMatch: [permissionGuard],
        data: { permission: P.RUTAS_COBRO_VER },
        loadChildren: () => import('@nova/features/rutas-cobro').then((m) => m.RUTAS_COBRO_ROUTES),
      },
      // La bandeja de autorizaciones aún no está: va antes de `:id`.
      {
        path: 'desinstalaciones',
        canMatch: [permissionGuard],
        data: { permission: P.DESINSTALACIONES_VER },
        loadChildren: () => import('@nova/features/desinstalaciones').then((m) => m.DESINSTALACIONES_ROUTES),
      },
      // Cada pantalla de PPPoE con su permiso; las que faltan caen en la pendiente.
      { path: 'pppoe', loadChildren: () => import('@nova/features/pppoe').then((m) => m.PPPOE_ROUTES) },
      {
        path: 'creditos',
        loadChildren: () => import('@nova/features/creditos').then((m) => m.CREDITOS_ROUTES),
      },
      {
        path: 'notificaciones',
        loadChildren: () => import('@nova/features/notificaciones').then((m) => m.NOTIFICACIONES_ROUTES),
      },
      {
        path: 'reportes',
        loadChildren: () => import('@nova/features/reportes').then((m) => m.REPORTES_ROUTES),
      },
      {
        path: 'tareas',
        loadChildren: () => import('@nova/features/tareas').then((m) => m.TAREAS_ROUTES),
      },
      {
        path: 'tracking',
        loadChildren: () => import('@nova/features/tracking').then((m) => m.TRACKING_ROUTES),
      },
      {
        path: 'whatsapp',
        loadChildren: () => import('@nova/features/whatsapp').then((m) => m.WHATSAPP_ROUTES),
      },
      {
        path: 'contratos',
        canMatch: [permissionGuard],
        data: { permission: P.PLANTILLAS_CONTRATO_VER },
        loadChildren: () => import('@nova/features/contratos').then((m) => m.CONTRATOS_ROUTES),
      },
      {
        path: 'red/routers',
        canMatch: [permissionGuard],
        data: { permission: P.ROUTERS_ADMINISTRAR },
        loadChildren: () => import('@nova/features/routers').then((m) => m.ROUTERS_ROUTES),
      },
      // `/instalaciones` y `/instalaciones/tecnico`, cada una con su permiso.
      { path: 'instalaciones', loadChildren: () => import('@nova/features/instalaciones').then((m) => m.INSTALACIONES_ROUTES) },
      {
        path: 'cobranza',
        canMatch: [permissionGuard],
        data: { permission: P.COBRANZA_VER },
        loadChildren: () => import('@nova/features/cobranza').then((m) => m.COBRANZA_ROUTES),
      },
      {
        path: 'facturas',
        canMatch: [permissionGuard],
        data: { permission: P.PAGOS_GESTIONAR },
        loadChildren: () => import('@nova/features/facturacion').then((m) => m.FACTURAS_ROUTES),
      },
      {
        path: 'facturas-eliminadas',
        canMatch: [permissionGuard],
        data: { permission: P.REGISTROS_ELIMINADOS_VER },
        loadChildren: () => import('@nova/features/facturacion').then((m) => m.FACTURAS_ELIMINADAS_ROUTES),
      },
      {
        path: 'facturacion-zona',
        canMatch: [permissionGuard],
        data: { permission: P.FACTURACION_ZONA_VER },
        loadChildren: () => import('@nova/features/zonas-facturacion').then((m) => m.ZONAS_FACTURACION_ROUTES),
      },
      {
        path: 'usuarios',
        canMatch: [permissionGuard],
        data: { permission: P.USUARIOS_VER },
        loadChildren: () => import('@nova/features/usuarios').then((m) => m.USUARIOS_ROUTES),
      },
      {
        path: 'clientes',
        canMatch: [permissionGuard],
        data: { permission: P.CLIENTES_VER },
        loadChildren: () => import('@nova/features/clientes').then((m) => m.CLIENTES_ROUTES),
      },
      // `/tickets` y `/tickets/tecnico`, cada una con su permiso.
      { path: 'tickets', loadChildren: () => import('@nova/features/tickets').then((m) => m.TICKETS_ROUTES) },
      {
        path: 'empresa',
        canMatch: [permissionGuard],
        data: { permission: P.EMPRESA_VER },
        loadChildren: () => import('@nova/features/empresa').then((m) => m.EMPRESA_ROUTES),
      },
      {
        path: 'perfil',
        canMatch: [permissionGuard],
        data: { permission: P.PERFIL_VER },
        loadChildren: () => import('@nova/features/usuarios').then((m) => m.PERFIL_ROUTES),
      },
      {
        path: '_design',
        canMatch: [permissionGuard],
        data: { permission: P.PRUEBAS_VER },
        loadComponent: () => import('@nova/features/design').then((m) => m.DesignCatalogPage),
      },
      { path: 'forbidden', component: ForbiddenPage },
      // Rutas de NAV todavía no migradas (Fases 1–7).
      { path: '**', component: PendingPage },
    ],
  },
  // Sin sesión, cualquier otra URL termina en authGuard → /login.
];
