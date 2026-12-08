# almacenamiento-media

## `MediaController`

Código: `src/modules/almacenamiento-media/presentation/http/media.controller.ts`

### POST /media/batch

- Acceso: cualquier sesión
- Multipart: `FilesInterceptor('files')`
- Archivo `files`: `unknown[]`
- Body `SubirMediaLoteDto`:
    - `empresaId?`: `string` — IsString
    - `subidoPorId?`: `string` — IsString
    - `clienteId?`: `number` — IsInt, IsPositive
    - `albumId?`: `number` — IsInt, IsPositive
    - `publico?`: `boolean` — ComoBooleano, IsBoolean
    - `categoria?`: `'CLIENTE_GENERAL' | 'CLIENTE_CONTRATO' | 'CLIENTE_INSTALACION' | 'CLIENTE_DESINSTALACION' | 'CLIENTE_ELIMINACION' | 'SOPORTE_TICKET' | 'OTRO'` — IsIn(Object.values(CategoriaMedia))
    - `tipo?`: `'OTRO' | 'IMAGEN' | 'VIDEO' | 'DOCUMENTO' | 'AUDIO'` — IsIn(Object.values(TipoMedia))
    - `basePrefix?`: `string` — Recortar, IsString, MaxLength(100)
    - `items?`: `string` — IsString
- Responde: `{ count: number; items: ({ id: number; cdnUrl: string; bucket: string; key: string; tipo: 'OTRO' | 'IMAGEN' | 'VIDEO' | 'DOCUMENTO' | 'AUDIO' })[] }`

### POST /media/delete

- Acceso: cualquier sesión
- Body `EliminarMediaDto`:
    - `id`: `number` — IsInt, IsPositive
- Responde: `{ id: number; eliminado: boolean }`
