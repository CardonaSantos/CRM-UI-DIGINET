# dashboard

## `DashboardController`

Código: `src/modules/dashboard/presentation/http/dashboard.controller.ts`

### GET /dashboard/resumen

- Acceso: Roles: ROLES_SIN_TECNICO
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string }; clientes: { resumen: { totalEnSistema: number; carteraActual: number }; servicio: { activos: number; suspendidos: number; pendientesActivacion: number; enInstalacion: number; desinstalados: number }; cobranza: { alDia: number; pagoPendiente: number; atrasados: number; morosos: number } }; facturacion: { facturasEmitidasMes: number; facturasPagadasMes: number; montoFacturadoMes: number; montoCobradoMes: number; montoPendienteMes: number } }`

### GET /dashboard/instalaciones-mes

- Acceso: Roles: ROLES_SIN_TECNICO
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string }; totales: { instalaciones: number; desinstalaciones: number; balance: number }; actividadDiaria: { fecha: string; instalaciones: number; desinstalaciones: number }[] }`

### GET /dashboard/instalaciones-historicas

- Acceso: Roles: ROLES_SIN_TECNICO
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string; meses: number }; totales: { instalaciones: number; desinstalaciones: number; balance: number; promedioInstalacionesMes: number; promedioDesinstalacionesMes: number }; actividadMensual: { mes: string; instalaciones: number; desinstalaciones: number; balance: number }[] }`

### GET /dashboard/tickets-actividad

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `ActividadTicketsQueryDto`:
    - `preset?`: `'7D' | '30D' | '12M' | 'HISTORICO' | 'CUSTOM'` — IsEnum(PresetActividad)
    - `desde?`: `string` — Matches(FECHA)
    - `hasta?`: `string` — Matches(FECHA)
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string; preset: string; granularidad: string; puntos: number }; resumen: { creados: number; resueltos: number; pendientesActuales: number; urgentesPendientes: number; altosPendientes: number; pendientesMas48Horas: number }; tiempos: { promedioResolucionMinutos: null | number; promedioPrimeraAtencionMinutos: null | number }; prioridades: { creadosPeriodo: { BAJA: number; MEDIA: number; ALTA: number; URGENTE: number }; resueltosPeriodo: { BAJA: number; MEDIA: number; ALTA: number; URGENTE: number }; pendientesActuales: { BAJA: number; MEDIA: number; ALTA: number; URGENTE: number } }; comparativa: null | { periodoAnterior: { desde: string; hasta: string }; creados: { actual: number; anterior: number; variacionPorcentaje: null | number }; resueltos: { actual: number; anterior: number; variacionPorcentaje: null | number } }; actividad: { periodo: string; creados: number; resueltos: number; prioridades: { creados: { BAJA: number; MEDIA: number; ALTA: number; URGENTE: number }; resueltos: { BAJA: number; MEDIA: number; ALTA: number; URGENTE: number } } }[] }`

### GET /dashboard/cobros

- Acceso: Roles: ROLES_SIN_TECNICO
- Responde: `{ rutasActiva: { id: number; nombreRuta: string; cobrador: string; totalClientes: number }[]; morosoTop: { id: number; nombre: string; cantidad: number }[] }`

### GET /dashboard/panel-tecnico

- Acceso: cualquier sesión
- Responde: `{ tecnico: { id: number; nombre: string; correo: string; rol: string; activo: boolean }; periodo: { inicioMes: string; finMes: string; diasTranscurridos: number; zonaHoraria: string }; cargaActual: { ticketsPendientes: number; ticketsListosParaTrabajar: number; ticketsUrgentes: number; ticketsConMas48Horas: number; instalacionesPendientes: number; instalacionesProgramadasHoy: number; instalacionesAtrasadas: number }; productividadMes: { ticketsResueltos: number; instalacionesCompletadas: number; trabajosCompletados: number; diasConActividad: number; promedioTicketsPorDia: number; ritmoSemanalTickets: number; promedioTrabajosPorDiaActivo: number }; tiempos: { promedioResolucionTicketMinutos: null | number; promedioInstalacionMinutos: null | number }; resumenActividad: { diaMasProductivo: null | { fecha: string; etiqueta: string; tickets: number; instalaciones: number; total: number }; diaMenosProductivoConActividad: null | { fecha: string; etiqueta: string; tickets: number; instalaciones: number; total: number } }; actividadDiaria: { fecha: string; etiqueta: string; tickets: number; instalaciones: number; total: number }[] }`

## `GraficasController`

Código: `src/modules/dashboard/presentation/http/graficas.controller.ts`

### GET /dashboard/evolucion-cartera

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `MesesQueryDto`:
    - `meses?`: `number` — IsInt, Min(1), Max(36)
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string }; meses: ({ mes: string; tomadaEn: null | string; totalClientes: null | number; activos: null | number; suspendidos: null | number; pendientesActivacion: null | number; enInstalacion: null | number; desinstalados: null | number; alDia: null | number; pagoPendiente: null | number; atrasados: null | number; morosos: null | number; facturasConDeuda: null | number; clientesConDeuda: null | number; clientesConDeudaVencida: null | number; deuda: null | number; deudaVencida: null | number; deudaDesinstalados: null | number })[] }`

### GET /dashboard/facturacion-mensual

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `MesesQueryDto`:
    - `meses?`: `number` — IsInt, Min(1), Max(36)
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string }; meses: { mes: string; facturas: number; facturado: number; pagado: number; pendiente: number; cobrado: number; pagos: number }[]; totales: { facturas: number; facturado: number; pagado: number; pendiente: number; cobrado: number; pagos: number } }`

### GET /dashboard/cobrado-por-metodo

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `MesesQueryDto`:
    - `meses?`: `number` — IsInt, Min(1), Max(36)
- Responde: `{ periodo: { desde: string; hasta: string; zonaHoraria: string }; metodos: { metodo: string; nombre: string; pagos: number; monto: number }[]; meses: { mes: string }[]; totales: { pagos: number; monto: number } }`

### GET /dashboard/deuda-antiguedad

- Acceso: Roles: ROLES_SIN_TECNICO
- Responde: `{ corte: string; tramos: ({ facturas: number; clientes: number; monto: number; tramo: 'POR_VENCER' | 'DE_1_A_30' | 'DE_31_A_60' | 'DE_61_A_90' | 'MAS_DE_90' | 'SIN_FECHA'; nombre: string })[]; totales: { facturas: number; clientes: number; monto: number; vencido: number }; desinstalados: { facturas: number; clientes: number; monto: number } }`

### GET /dashboard/clientes-por-plan

- Acceso: Roles: ROLES_SIN_TECNICO
- Responde: `{ planes: { planId: number; nombre: string; precio: number; clientesFacturables: number; clientesSuspendidos: number; ingresoMensualEsperado: number }[]; activosSinFacturar: { sinPlan: number; sinZona: number; conFechaDeDesinstalacion: number }; totales: { clientesFacturables: number; clientesSuspendidos: number; ingresoMensualEsperado: number } }`

### GET /dashboard/clientes-por-ubicacion

- Acceso: Roles: ROLES_SIN_TECNICO
- Query `UbicacionQueryDto`:
    - `agrupar?`: `'ZONA' | 'SECTOR' | 'MUNICIPIO'` — IsEnum(AgrupacionUbicacion)
- Responde: `{ agrupar: string; corte: string; grupos: ({ id: null | number; nombre: string; clientes: number; clientesConDeudaVencida: number; deuda: number; deudaVencida: number })[]; totales: { clientes: number; clientesConDeudaVencida: number; deuda: number; deudaVencida: number } }`
