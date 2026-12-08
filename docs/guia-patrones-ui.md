# CRM NOVA UI — Patrones de interfaz

> Qué componente usar en cada situación y cómo debe responder la pantalla.
> **✔ decidido** por el dueño · **○ propuesto** pendiente de su visto bueno (se usa mientras no diga otra cosa).
> Para cambiar una regla se edita aquí primero, y luego el código.

## 1. Dónde ocurre cada acción ✔

| Situación | Dónde | Componente |
|---|---|---|
| **Editar un registro** | página propia `/<modulo>/:id/editar`. Nunca en diálogo | `app-page` |
| **Excepción: catálogos simples** (1–3 campos: etiquetas, soluciones, sectores, tipos de servicio) | crear y editar en **diálogo** | `app-crud-page` |
| Confirmar una acción | diálogo, siempre | `AppConfirm.ask()` |
| **Guardar o crear (todo POST, PATCH, PUT, DELETE)** ✔ 1-dic | antes de enviar, diálogo de confirmación con el nombre del registro y un botón que repite la acción («Crear cliente», «Guardar cambios»). Si el formulario no cambió, no se pregunta ni se envía | `AppConfirm.ask()` desde `submit()`, después de validar |
| Crear un ticket | drawer lateral | `app-drawer size="form"` |
| Crear algo grande (cliente, instalación, ruta de cobro, plan, zona, usuario) | página `/<modulo>/nuevo` | `app-page` |
| Crear algo corto sin dejar la lista (registrar pago, resolver ticket) | drawer | `app-drawer size="form"` |
| Confirmar con motivo (cancelar, eliminar pago, excluir) | diálogo | `AppConfirm.askReason()` |
| Confirmar con contraseña (precio, corte, PPPoE) | diálogo | `AppConfirm.askPassword()` |
| Ver el detalle de un registro | página `/<modulo>/:id` | `app-page` + `app-detail-layout` |

- Un catálogo con 4 campos o más ya no es simple: va en página.
- ✔ 1-dic: si el detalle no aportaría nada, no se crea: el clic en la fila abre la edición.
- ✔ 1-dic: si la acción pide contraseña **y** un dato (precio nuevo), va en un solo diálogo del módulo, con el api en `passwordConfirmation()`.
- ○ 1-dic: si pide contraseña y varios datos (corte de una zona), va en página y la contraseña se pide al guardar con `AppConfirm.askPassword()`.
- Sin diálogos dentro de diálogos. Única excepción: la confirmación de "salir sin guardar".
- Nunca `window.confirm`, `alert` ni `prompt`. No se edita dentro de la tabla.

## 2. Cabecera de página

| Regla | |
|---|---|
| **Sin título visible.** La sección se reconoce por el menú iluminado; en móvil, por la barra superior | ✔ |
| `title` de `app-page` es obligatorio igual: va a la pestaña del navegador y a lectores de pantalla | ✔ |
| Una sola barra compacta: filtros a la izquierda, acciones a la derecha | ○ |
| Cambiar entre dos o tres listas de la misma sección: `app-segmented` junto a las migas (`appPageTabs`); en móvil baja a su línea. La ficha de un registro sigue con `app-tabs` | ✔ 1-dic |
| **Pantallas de inicio** (`/inicio`, `/tecnico/inicio`): sin botón de retorno ni migas | ✔ 1-dic |
| **Todas las demás:** botón de retorno **y** migas, en la misma barra; no se gasta una fila aparte. En móvil quedan "←" y el nombre de la página | ✔ 1-dic |
| En una lista del menú, "volver" va a la página anterior o al inicio; migas desde la sección, **sin «Inicio»** (un clic accidental en él sacaba al dashboard en vez de volver); un grupo del menú va sin enlace | ✔ 2-dic |
| En detalle y formulario, la última miga o el texto junto a "←" nombra el registro, porque el menú no dice cuál es | ○ |
| Sin `description`; sin encabezados de adorno ni textos de bienvenida | ○ |
| Una ruta nueva del menú se agrega en `NAV`: de ahí salen el resaltado y el nombre en móvil | ✔ |

## 3. Botones ✔

| Variante | Cuándo | Ejemplos |
|---|---|---|
| `primary` | la acción principal; **una** por vista, diálogo o drawer | Guardar, Nuevo cliente, Crear ticket |
| `outline` | secundarias y "Cancelar" | Cancelar, Exportar, Editar (en un detalle) |
| `secondary` | alternativa con peso medio, junto a una primaria | Guardar y crear otro |
| `ghost` | acciones discretas y de icono | volver, cerrar, "⋯" |
| `danger` | destruye o corta un servicio; siempre con confirmación | Eliminar, Anular, Suspender, Dar de baja |
| `link` | navegar desde un texto | Ver historial |

- Texto: verbo + objeto ("Registrar pago"). El botón del diálogo repite la acción, no dice "Aceptar".
- Icono: `app-icon-button` siempre con `label`. Iconos: `lucidePlus` crear, `lucidePencil` editar, `lucideTrash2` eliminar, `lucideDownload` exportar.
- En un formulario se usa `app-form-actions`. En una cabecera, `[actions]` de `app-page` con `primary: true`. En una fila, `actionsColumn` (menú "⋯").

### Comportamiento ○

| Caso | Qué hace el botón |
|---|---|
| Mientras guarda o ejecuta | `[loading]` (spinner dentro y bloqueado): evita el doble clic. Nunca un segundo spinner |
| Formulario incompleto | **no** se deshabilita: al pulsar se muestran los errores en cada campo |
| El rol no puede | se **oculta** |
| El estado del registro lo impide | se deshabilita **y** se dice por qué al lado (`app-alert` o texto); en un menú "⋯", con `hint` bajo la opción | 
| El servidor manda `acciones`, `puedeEditar`, `eliminable` | se pinta solo lo que permite; si `eliminable: false`, ofrecer desactivar |
| Al terminar bien | toast de éxito y: cerrar el drawer o diálogo, o ir al detalle |
| Al fallar | el formulario queda como estaba; el toast ya salió solo |
| Descargas y exportaciones | `[loading]` hasta que llega el archivo |

## 4. Carga: skeletons ○

La forma de lo que viene, no un spinner en medio de la pantalla.

| Qué carga | Cómo |
|---|---|
| Tabla o lista | automático con `[query]` en `app-data-table` |
| Tarjetas KPI | `<app-stat-card [loading]="q.isPending()">` |
| Gráfica | `app-data-state loadingShape="block"` y `@defer` con `app-skeleton` del mismo alto |
| Detalle o formulario de edición | `app-data-state [query] loadingShape="block"` |
| Actualización en segundo plano (filtrar, paginar) | se **mantiene** lo anterior (`placeholderData: keepPreviousData`); la tabla muestra una barra fina arriba |
| Acción de un botón | `[loading]` en el botón |
| Combo con opciones del servidor | `[loading]` del combo |

- Cada bloque carga por su cuenta: uno lento o con error no tapa a los demás.
- El skeleton ocupa lo mismo que el contenido: sin saltos al llegar los datos.
- `app-loader` (spinner) solo para esperas sin forma conocida.

## 5. Sin registros ○

Siempre `app-empty-state` (directo, o por `app-data-state` o la tabla). Nunca un área en blanco ni una gráfica vacía.

| Caso | Título | Acción |
|---|---|---|
| Aún no hay nada | "Todavía no hay clientes" | "Nuevo cliente" (si el rol puede) |
| Los filtros no dan resultado | "Nada coincide con la búsqueda" | "Limpiar filtros" (`list.reset()`) |
| Bandeja al día | "No hay tickets pendientes" | ninguna |
| Dato que no existe en un registro | `—` | — |

`null` no es cero: "sin dato" se muestra `—`, nunca `Q 0.00`.
`app-data-state` solo detecta vacío en arreglos y `{ data: [] }`: con otras formas, pasar `[empty]`.

## 6. Mensajes: cuál usar ○

| Qué pasó | Cómo se dice |
|---|---|
| Resultado de una acción que salió bien | `toast.success('Cliente guardado')` desde la página |
| El servidor rechazó una acción | toast del interceptor (automático): **no** mostrar otro |
| Campo inválido | texto bajo el campo (`serverFieldErrors` y validadores) |
| No cargó un bloque | `app-data-state`: alerta con "Reintentar" |
| Condición permanente del registro o de la vista (cliente eliminado, excluido del corte, búsqueda que ignora la bandeja, activos sin facturar) | `app-alert` arriba del contenido afectado |
| Hay que decidir antes de seguir | `AppConfirm` |

- Tonos de `app-alert`: `info` aviso · `warning` requiere atención · `danger` bloquea o falló · `success` algo quedó resuelto.
- Máximo una alerta visible por bloque; la alerta ofrece la acción que la resuelve si existe (`appAlertActions`).
- El toast no se usa para algo que el usuario deba poder releer.

## 7. Sensación (feeling) ○

| Elemento | Debe |
|---|---|
| Todo lo clicable | cursor de mano (global) y cambio visible al pasar el mouse |
| Botones | hover, foco visible y leve hundido al pulsar (ya en el kit) |
| Fila o tarjeta que abre un detalle | `clickableRows`: fondo al pasar y mano. Lo que no se puede pulsar no reacciona |
| Menú | una sola opción iluminada |
| Teclado | foco visible; `Enter` envía formularios y búsqueda; `Escape` cierra |
| Cambios de estado | el dato se actualiza solo (invalidar queries), sin recargar |
| Animación | corta y con propósito (transiciones del kit); respetar "reducir movimiento" (`motion-safe:`) |
| Táctil | nada importante solo en hover: en móvil no existe |
| Listas desplegables | con más opciones de las que caben, barra de desplazamiento visible (`app-scrollbar`): se recorren sin escribir |

Los hovers y transiciones viven en el kit. Una feature no escribe efectos propios: si falta, se agrega al kit.

### Estética «Relieve» ✔ 2-dic

Vive en `libs/app/src/theme/app-relieve*.css` (tokens `--app-rel-*`) y en el tema de `app-chart`; los avisos
emergentes, en `app-theme.css`. Una feature no hace nada para tenerla.

| Idioma | Regla |
|---|---|
| Luz | una sola, desde arriba; sombras de una o dos capas cortas |
| Elevado | se pulsa: botones, tarjetas, opción elegida |
| Hundido | se rellena: campos, carga de archivos, pistas de pestañas |
| Color | señala el foco, lo elegido y lo que está bajo el mouse |
| Movimiento | corto y sin rebote: botones 1 px; la página sube despacio al entrar; nada se mueve sin parar salvo la carga |
| Tabla | rejilla completa, cabecera plana, misma capa que las tarjetas; el nombre es una celda más |
| Legibilidad | probar siempre en claro y oscuro |

El dueño descartó por pesados: fondos animados, cascadas, resortes, sombras largas y resplandores en reposo.
Un cambio visual grande del kit se muestra antes en `/_design` y se aprueba.

## 8. Estructura de las páginas ✔

| Tipo | Se arma con |
|---|---|
| Lista | `app-page` (retorno y migas, "Nuevo…", filtros en `appPageFilters`) + `app-data-table` con `paginationMode="server"` |
| Detalle | `app-page` con `backLink` + `app-detail-layout` (resumen + pestañas en `?tab=`) |
| Alta / edición | `app-page` con `backLink` + `app-section` por grupo de campos + `app-form-actions` |
| Catálogo simple | `app-crud-page` |
| Dos catálogos en una sección | `app-page` + `app-segmented appPageTabs` (en `?tab=`) + un `app-data-table` por vista |
| Dashboard | `app-page` + pestañas + `app-stat-card` + `app-card` con `app-chart`. Reglas: [guía de dashboards](guia-dashboards.md) |

- `backLink` es la lista: "volver" usa el historial y cae ahí solo si se entró directo.
- Clic en la fila abre el detalle; si no hay página de detalle, la edición.

## 9. Estados con color ✔

`app-badge`, un solo mapa por enum:

| Tono | Significa |
|---|---|
| `success` | activo, pagado, resuelto |
| `info` | en curso, programado |
| `warning` | pendiente, requiere atención |
| `danger` | moroso, vencido, suspendido, fallido |
| `neutral` | cancelado, anulado, inactivo |

## 10. Recetas

### Lista con filtros en la URL

```ts
readonly list = injectUrlList({ zonaId: urlId(), estado: urlEnum(ESTADOS_CLIENTE) });
readonly clientes = injectClientesList(() => this.list.query()); // el api aplica toHttpParams
protected readonly filtrando = computed(() => this.list.activeFilters() > 0 || !!this.list.search());
```

```ts
// clientes.queries.ts — conserva la página anterior mientras llega la nueva
return injectQuery(() => ({
  queryKey: clientesKeys.list(query()),
  queryFn: () => lastValueFrom(api.list(query())),
  placeholderData: keepPreviousData,
}));
```

```html
<app-page title="Clientes" [activeFilters]="list.activeFilters()" [actions]="actions">
  <nv-cliente-filters appPageFilters [value]="list.query()" (valueChange)="list.patch($event)" />
  <app-data-table
    [data]="clientes.data()?.data ?? []" [columns]="columns" [query]="clientes"
    paginationMode="server" [totalRows]="clientes.data()?.meta?.total"
    [pagination]="list.pagination()" (paginationChange)="list.setPagination($event)"
    [searchable]="true" searchMode="server" [search]="list.search()" (searchChange)="list.setSearch($event)"
    [sortable]="false" [clickableRows]="true" (rowClick)="abrir($event)"
    [emptyTitle]="filtrando() ? 'Nada coincide con la búsqueda' : 'Todavía no hay clientes'">
    @if (filtrando()) {
      <app-button appEmptyActions variant="outline" (click)="list.reset()">Limpiar filtros</app-button>
    }
  </app-data-table>
</app-page>
```

Con orden en servidor, en vez de `[sortable]="false"`:
`sortingMode="server" [sorting]="list.sorting()" (sortingChange)="list.setSorting($event)"` (el `id` de la columna es el `sortBy`).

### Bloque de dashboard (KPIs y gráfica)

```html
@if (resumen.isError()) {
  <app-data-state [query]="resumen" />
} @else {
  <app-grid …>
    <app-stat-card title="Cobrado este mes" format="money" [loading]="resumen.isPending()"
                   [value]="resumen.data()?.facturacion?.montoCobradoMes ?? null" />
  </app-grid>
}

<app-card title="Facturado y cobrado">
  <app-data-state [query]="facturacion" loadingShape="block"
                  [empty]="facturacion.data()?.meses?.length === 0" emptyTitle="Sin facturación en el periodo">
    <ng-template appDataReady>
      @defer (on viewport) {
        <app-chart [options]="opciones()" ariaLabel="Facturado y cobrado por mes" />
      } @placeholder {
        <app-skeleton shape="block" [lines]="3" />
      }
    </ng-template>
  </app-data-state>
</app-card>
```

### Pestañas

```ts
readonly tab = injectUrlTab(['resumen', 'facturas', 'historial']);
```
`<app-detail-layout [tabs]="tabs" [tab]="tab.value()" (tabChange)="tab.set($event)">`

### Formulario en página

```ts
// ruta: { path: ':id/editar', canDeactivate: [unsavedChangesGuard], … }
readonly unsaved = injectUnsavedChanges(() => this.f().dirty()); // la propiedad se llama `unsaved`

protected onSubmit(event: Event): void {
  event.preventDefault();
  void submit(this.f, async () => {
    try {
      await this.guardar.mutateAsync(this.dto());
    } catch (error) {
      return serverFieldErrors(this.f, error);
    }
    this.unsaved.markSaved();
    this.toast.success('Cliente guardado');
    await this.router.navigate(['/clientes', this.id()], { replaceUrl: true }); // "volver" no regresa al formulario
    return undefined;
  });
}
```

Al **editar**, guardar aparte los datos con los que se llenó el formulario: de ahí sale "solo lo cambiado", y una
recarga no pisa lo escrito (`if (this.f().dirty()) return;` antes de `reset`). Receta: `servicios/pages/plan-edit.page.ts`.

### Formulario en drawer

```html
<app-drawer #drawer title="Nuevo ticket" side="right" size="form" [padded]="true"
            [unsaved]="f().dirty()" [(open)]="creando">
  <form (submit)="onSubmit($event)">
    …
    <app-form-actions submitLabel="Crear ticket" [loading]="crear.isPending()" (cancelled)="drawer.requestClose()" />
  </form>
</app-drawer>
```

"Cancelar" llama a `requestClose()`, no a `open.set(false)` (eso cierra sin preguntar). Al guardar: `creando.set(false)` y reiniciar el formulario con `f().reset(valorInicial)`.

### Motivo y contraseña

```ts
const motivo = await this.confirm.askReason({
  title: 'Excluir del corte', minLength: 5, maxLength: 500, confirmLabel: 'Excluir',
  action: (motivo) => this.excluir.mutateAsync({ motivo }), // si falla, el diálogo sigue abierto
});
const ok = await this.confirm.askPassword({
  title: 'Aprobar corte', confirmLabel: 'Aprobar',
  action: (contrasenaActual) => this.aprobar.mutateAsync({ contrasenaActual }), // el api usa passwordConfirmation()
});
```

## 11. Lo que el kit todavía no hace

Se construye con el primer módulo que lo pida (ver [checklist](checklist-modulos.md)):

- Si falla una actualización de `app-data-table` y ya había datos, todavía los reemplaza por el error (`app-data-state` ya los conserva).
