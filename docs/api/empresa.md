# empresa

## `EmpresaController`

Código: `src/modules/empresa/presentation/http/empresa.controller.ts`

### GET /empresa

- Acceso: cualquier sesión
- Responde: `{ direccion: null | string; telefono: null | string; pbx: null | string; correo: null | string; sitioWeb: null | string; nit: null | string; logo2: null | string; logo3: null | string; actualizadaEn: string; id: number; nombre: string; logo1: null | string }`

### GET /empresa/resumen

- Acceso: cualquier sesión
- Responde: `{ id: number; nombre: string; logo1: null | string }`

### PATCH /empresa

- Acceso: Roles: ROLES_SUPER_ADMIN
- Body `ActualizarEmpresaDto`:
    - `nombre?`: `string` — ValidateIf((_, value) => value !== undefined), VacioEsNulo, IsString, MaxLength(150)
    - `direccion?`: `null | string` — VacioEsNulo, SiTieneValor, IsString, MaxLength(255)
    - `telefono?`: `null | string` — VacioEsNulo, SiTieneValor, IsString, MaxLength(50)
    - `pbx?`: `null | string` — VacioEsNulo, SiTieneValor, IsString, MaxLength(50)
    - `correo?`: `null | string` — VacioEsNulo, SiTieneValor, IsEmail, MaxLength(255)
    - `sitioWeb?`: `null | string` — VacioEsNulo, SiTieneValor, IsUrl, MaxLength(2048)
    - `nit?`: `null | string` — VacioEsNulo, SiTieneValor, IsString, MaxLength(50)
    - `logo1?`: `null | string` — VacioEsNulo, SiTieneValor, IsUrl, MaxLength(2048)
    - `logo2?`: `null | string` — VacioEsNulo, SiTieneValor, IsUrl, MaxLength(2048)
    - `logo3?`: `null | string` — VacioEsNulo, SiTieneValor, IsUrl, MaxLength(2048)
- Responde: `{ direccion: null | string; telefono: null | string; pbx: null | string; correo: null | string; sitioWeb: null | string; nit: null | string; logo2: null | string; logo3: null | string; actualizadaEn: string; id: number; nombre: string; logo1: null | string }`
