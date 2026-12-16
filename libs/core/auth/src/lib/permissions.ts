/** Migrado literal desde POS-UI `Crm/CrmAuthRoutes/auth/crm-permissions.ts`. */
export const CRM_PERMISSION = {
  // Dashboard
  DASHBOARD_VER: 'dashboard.ver',
  DASHBOARD_TECNICO_VER: 'dashboard.tecnico.ver',

  // Clientes
  CLIENTES_VER: 'clientes.ver',
  CLIENTES_CREAR: 'clientes.crear',
  CLIENTES_EDITAR: 'clientes.editar',

  // Instalaciones
  INSTALACIONES_VER: 'instalaciones.ver',
  INSTALACIONES_CREAR: 'instalaciones.crear',
  INSTALACIONES_EDITAR: 'instalaciones.editar',
  /** Anular una completada o eliminar una creada por error. */
  INSTALACIONES_DESCARTAR: 'instalaciones.descartar',
  INSTALACIONES_TECNICO_VER: 'instalaciones.tecnico.ver',

  // PPPoE
  PPPOE_HOMOLOGACIONES_VER: 'pppoe.homologaciones.ver',

  // Soporte
  /** Lista general y alta de tickets: todos menos el técnico. */
  TICKETS_VER: 'tickets.ver',
  TICKETS_TECNICO_GESTIONAR: 'tickets.tecnico.gestionar',
  /** Metas y métricas: todos menos el técnico. */
  SOPORTE_METAS_VER: 'soporte.metas.ver',
  SOPORTE_CATEGORIAS_VER: 'soporte.categorias.ver',

  // Desinstalaciones
  DESINSTALACIONES_VER: 'desinstalaciones.ver',
  DESINSTALACIONES_CREAR: 'desinstalaciones.crear',
  DESINSTALACIONES_AUTORIZAR: 'desinstalaciones.autorizar',

  // Servicios
  SERVICIOS_VER: 'servicios.ver',

  // Facturación / zonas
  FACTURACION_ZONA_VER: 'facturacion-zona.ver',
  /** Modo de corte por mora: el servidor lo deja solo a SUPER_ADMIN y ADMIN. */
  FACTURACION_ZONA_CORTE: 'facturacion-zona.corte',
  PAGOS_GESTIONAR: 'pagos.gestionar',
  /** Editar, anular, reactivar y eliminar facturas y pagos: todos menos cobrador y técnico. */
  FACTURAS_ADMINISTRAR: 'facturas.administrar',
  SECTORES_VER: 'sectores.ver',

  // WhatsApp
  BOT_VER: 'bot.ver',
  WHATSAPP_PLANTILLAS_VER: 'whatsapp.plantillas.ver',
  WHATSAPP_PLANTILLAS_ADMINISTRAR: 'whatsapp.plantillas.administrar',
  WHATSAPP_CAMPANAS_VER: 'whatsapp.campanas.ver',

  // Contratos
  PLANTILLAS_CONTRATO_VER: 'plantillas-contrato.ver',
  PLANTILLAS_CONTRATO_ADMINISTRAR: 'plantillas-contrato.administrar',

  // Cobros
  RUTAS_COBRO_VER: 'rutas-cobro.ver',
  RUTAS_ASIGNADAS_VER: 'rutas-asignadas.ver',

  /** Casos y lotes de corte por mora: verlos y operarlos. */
  COBRANZA_VER: 'cobranza.ver',

  // Red
  ROUTERS_ADMINISTRAR: 'routers.administrar',

  // Créditos
  CREDITOS_VER: 'creditos.ver',
  CREDITOS_CREAR: 'creditos.crear',
  /** Quitar archivos o todo el expediente de un cliente: oficina hacia arriba, no el cobrador. */
  CREDITOS_EXPEDIENTE_QUITAR: 'creditos.expediente-quitar',
  /** Guardar o quitar el contrato de un crédito: oficina hacia arriba. */
  CREDITOS_CONTRATO_GESTIONAR: 'creditos.contrato-gestionar',
  /** Crear, editar y activar plantillas legales: solo administración. */
  CREDITOS_PLANTILLAS_ADMINISTRAR: 'creditos.plantillas-administrar',
  /** Eliminar el pago de un crédito: solo administración, con su contraseña. */
  CREDITOS_ELIMINAR_PAGO: 'creditos.eliminar-pago',

  // Eliminados
  REGISTROS_ELIMINADOS_VER: 'registros-eliminados.ver',

  // Reportes
  REPORTES_VER: 'reportes.ver',

  // Empresa
  EMPRESA_VER: 'empresa.ver',
  /** Guardar los datos de la empresa: solo el super administrador. */
  EMPRESA_EDITAR: 'empresa.editar',

  // Perfil
  PERFIL_VER: 'perfil.ver',
  /** Bandeja y campana: cualquier sesión (el servidor reparte a cada quien lo suyo). */
  NOTIFICACIONES_VER: 'notificaciones.ver',

  // Tareas programadas
  TAREAS_VER: 'tareas.ver',
  /** Lanzar una tarea a mano: solo el super administrador, con su contraseña. */
  TAREAS_EJECUTAR: 'tareas.ejecutar',

  // Usuarios
  USUARIOS_VER: 'usuarios.ver',
  USUARIOS_CREAR: 'usuarios.crear',
  /** Editar, activar, desactivar, eliminar y restaurar: solo el super administrador. */
  USUARIOS_EDITAR: 'usuarios.editar',
  /** Poner una contraseña nueva a otro usuario: solo el super administrador. */
  USUARIOS_CONTRASENA: 'usuarios.contrasena',

  // Desarrollo / diagnóstico
  PRUEBAS_VER: 'pruebas.ver',

  //   nuevos

  // PPPoE / infraestructura sensible
  PPPOE_AUDITORIA_VER: 'pppoe.auditoria.ver',

  PPPOE_OPERACIONES_VER: 'pppoe.operaciones.ver',

  PPPOE_OPERACIONES_REINTENTAR: 'pppoe.operaciones.reintentar',

  PPPOE_DIAGNOSTICO_SENSIBLE_VER: 'pppoe.diagnostico-sensible.ver',

  PPPOE_CREDENCIALES_REVELAR: 'pppoe.credenciales.revelar',

  // PPPoE / administración

  PPPOE_ACTIVAR_INICIAL: 'pppoe.activar-inicial',

  PPPOE_ADMINISTRACION_VER: 'pppoe.administracion.ver',

  PPPOE_PREALTA_REINTENTAR: 'pppoe.prealta.reintentar',

  PPPOE_SUSPENDER: 'pppoe.suspender',

  PPPOE_REACTIVAR: 'pppoe.reactivar',

  // REAL TIME LOCATION
  // Tracking / ubicación
  REAL_TIME_LOCATION_VER: 'real-time-location.ver',
} as const;

export type CrmPermission =
  (typeof CRM_PERMISSION)[keyof typeof CRM_PERMISSION];
