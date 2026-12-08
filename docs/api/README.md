# Contrato HTTP de SERVER_CRM_NOVA (generado)

> Generado con `node tools/scripts/gen-contrato-api.mjs` sobre `feb18c7 refactorizacion excel-reports #9 — reporte nuevo de productividad técnica (GET /excel-reports/productividad-tecnica)`. No editar a mano.
> Es la forma de los datos; las reglas, errores y `codigo` están en `docs/cambios-contrato-ui.md` del servidor.

Convenciones: `campo?` opcional · `ISO` fecha en texto ISO 8601 · `decimal` Decimal de Prisma (verificar si llega como texto) · `unknown`/`{}` el controlador no declara el tipo (confirmar en el presenter).

## Grupos de roles

- `ROLES_OFICINA` = `[ RolUsuario.SUPER_ADMIN, RolUsuario.ADMIN, RolUsuario.COORDINADOR_OPERACIONES, RolUsuario.OFICINA, ]`
- `ROLES_PPPOE` = `[ RolUsuario.SUPER_ADMIN, RolUsuario.ADMIN, RolUsuario.COORDINADOR_OPERACIONES, ]`
- `ROLES_ADMINISTRACION` = `[ RolUsuario.SUPER_ADMIN, RolUsuario.ADMIN, ]`
- `ROLES_COBRANZA` = `[ ...ROLES_ADMINISTRACION, RolUsuario.COORDINADOR_OPERACIONES, ]`
- `ROLES_CREDITO` = `[ ...ROLES_OFICINA, RolUsuario.COBRADOR, ]`
- `ROLES_SUPER_ADMIN` = `[RolUsuario.SUPER_ADMIN]`
- `ROLES_TECNICO` = `[RolUsuario.TECNICO]`
- `ROLES_SIN_TECNICO` = `Object.values(RolUsuario).filter( (rol) => rol !== RolUsuario.TECNICO, )`
- `ROLES_SIN_COBRADOR` = `Object.values( RolUsuario, ).filter((rol) => rol !== RolUsuario.COBRADOR)`

## Módulos

- [almacenamiento-media](almacenamiento-media.md) — 2 rutas
- [app](app.md) — 1 rutas
- [auth](auth.md) — 8 rutas
- [cliente](cliente.md) — 17 rutas
- [cliente-desinstalacion](cliente-desinstalacion.md) — 20 rutas
- [cliente-instalacion](cliente-instalacion.md) — 16 rutas
- [cobranza](cobranza.md) — 11 rutas
- [contrato-cliente](contrato-cliente.md) — 7 rutas
- [credito](credito.md) — 40 rutas
- [dashboard](dashboard.md) — 12 rutas
- [empresa](empresa.md) — 3 rutas
- [excel-reports](excel-reports.md) — 9 rutas
- [facturacion](facturacion.md) — 13 rutas
- [mensajeria-cliente](mensajeria-cliente.md) — 15 rutas
- [mikro-tik](mikro-tik.md) — 7 rutas
- [notificacion](notificacion.md) — 8 rutas
- [pppoe-auditoria](pppoe-auditoria.md) — 2 rutas
- [pppoe-automatizacion](pppoe-automatizacion.md) — 14 rutas
- [pppoe-cliente-cuenta](pppoe-cliente-cuenta.md) — 4 rutas
- [pppoe-perfil-homologacion](pppoe-perfil-homologacion.md) — 7 rutas
- [real-time-location](real-time-location.md) — 9 rutas
- [ruta-cobro](ruta-cobro.md) — 11 rutas
- [servicio](servicio.md) — 15 rutas
- [tareas-programadas](tareas-programadas.md) — 3 rutas
- [ticket-soporte](ticket-soporte.md) — 27 rutas
- [ticket-soporte-conformidad](ticket-soporte-conformidad.md) — 5 rutas
- [ticket-soporte-historial](ticket-soporte-historial.md) — 3 rutas
- [ticket-soporte-metrica](ticket-soporte-metrica.md) — 8 rutas
- [ubicacion](ubicacion.md) — 8 rutas
- [usuario](usuario.md) — 15 rutas
- [zona-facturacion](zona-facturacion.md) — 7 rutas
