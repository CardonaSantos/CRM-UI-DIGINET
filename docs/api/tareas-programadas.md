# tareas-programadas

## `TareasProgramadasController`

Código: `src/modules/tareas-programadas/presentation/http/tareas-programadas.controller.ts`

### GET /tareas-programadas/ejecuciones

- Acceso: Roles: ROLES_ADMINISTRACION
- Query `ListarEjecucionesTareaQueryDto`:
    - `desde?`: `string` — Matches(FECHA), IsDateString
    - `hasta?`: `string` — Matches(FECHA), IsDateString
    - `tarea?`: `string` — MaxLength(60), Matches(NOMBRE_TAREA)
    - `estados?`: `('EJECUTANDO' | 'COMPLETADA' | 'COMPLETADA_CON_ERRORES' | 'FALLIDA')[]` — ComoArreglo, IsEnum(EstadoEjecucionTarea)
    - `facturacionZonaId?`: `number` — IsInt, Min(1)
    - `sortBy?`: `'iniciadaEn' | 'fechaOperativa'` — IsEnum(OrdenEjecucionTarea)
    - `page?`: `number` — IsInt, Min(1)
    - `limit?`: `number` — IsInt, Min(1), Max(LIMITE_MAXIMO)
    - `search?`: `string` — Recortar, IsString, MaxLength(255)
    - `sortDir?`: `'asc' | 'desc'` — IsIn(['asc', 'desc'])
- Responde: `{ data: ({ id: number; clave: string; tarea: string; facturacionZonaId: null | number; fechaOperativa: string; origen: string; ejecutadaPorId: null | number; estado: string; abandonada: boolean; intentos: number; iniciadaEn: string; finalizadaEn: null | string; siguienteIntentoEn: null | string; procesados: number; errores: number; errorCodigo: null | string; errorMensaje: null | string; resumen: null | { datos: Record<string, null | string | number | boolean>; erroresDetalle: { referencia: string; codigo: string }[]; erroresOmitidos: number } })[]; meta: { total: number; page: number; limit: number; totalPages: number } }`

### GET /tareas-programadas/manuales

- Acceso: Roles: ROLES_ADMINISTRACION
- Responde: `{ tarea: string; descripcion: string }[]`

### POST /tareas-programadas/:tarea/ejecutar

- Acceso: Roles: ROLES_SUPER_ADMIN · OperacionSensible
- Código: HttpStatus.OK
- Ruta `tarea`: `string`
- Body `EjecutarTareaManualDto`:
    - `contrasenaActual`: `string` — IsString, IsNotEmpty, MaxLength(255)
- Responde: `{ resultado: string; motivo: null | string; ejecucionId: null | number; estado: null | string; errorCodigo: null | string }`
