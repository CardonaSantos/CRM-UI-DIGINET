# CRM NOVA UI — Dashboards y pantallas de datos

> Cómo se arma cualquier pantalla de indicadores (dashboard, panel del técnico, métricas, reportes).
> Complementa [`guia-patrones-ui.md`](guia-patrones-ui.md) (carga, vacío, mensajes, botones).
> **Estado: ✔ aprobado por el dueño (1-dic-2026).** El mismo día pidió un Resumen menos plano: tendencia corta y barra de proporción (§1, §5).

**Regla base: el servidor decide *qué* se pinta; la UI decide *cómo*.** Todo dato útil de la respuesta tiene un lugar; no se recalcula ni se inventa lo que no llega.

## 1. Jerarquía y orden

1. Una pantalla responde **una pregunta por pestaña**. La primera: "¿qué necesita atención hoy?".
2. De arriba abajo y de izquierda a derecha: **estado actual → pendientes → tendencia → detalle**.
   En la pestaña de entrada (`resumen`) es **estado actual → tendencia corta → pendientes**: solo cifras y listas se ve plano y no dice si se va mejor o peor.
3. Lo más importante, arriba, más grande y con más contraste.
4. En escritorio (1366×768), las **cifras** de `resumen` se ven sin desplazarse y las gráficas asoman debajo; las listas pueden quedar más abajo. Las demás pestañas pueden desplazarse, con lo principal arriba.
5. Pocas métricas: si un número no cambia ninguna decisión, no va. Un dato no se repite en dos tarjetas.
   `resumen` puede **adelantar** hasta dos gráficas de otras pestañas: periodo corto y fijo (sin filtros), compactas y con enlace "Ver …" a su pestaña. La gráfica se define una sola vez en el código.
6. El detalle vive en su módulo: la tarjeta enlaza a la lista filtrada, no la reproduce.

## 2. Rejilla y densidad

| Ancho | Columnas |
|---|---|
| móvil (desde 360 px) | 1: el orden del código es la prioridad |
| `md` | 2 |
| `xl` | 4 |

- Un solo espaciado en toda la rejilla. El espacio agrupa: no se agregan bordes ni títulos de adorno.
- Anchos: grupo de cifras o lista = 1 columna; serie en el tiempo = 2 o 4; categorías = 2.
- Métricas relacionadas van **juntas en una tarjeta**, no una tarjeta por número.
- Tarjetas de una misma fila, misma altura. Las listas tienen altura fija (unas 5 filas) y se desplazan por dentro: no empujan a las vecinas.
- Sin huecos: si un bloque se oculta por rol, los demás ocupan el espacio.

## 3. Anatomía de una tarjeta

| Parte | Contenido |
|---|---|
| Título | qué mide ("Cobrado por método"), sin adornos |
| Contexto | el periodo o el corte que manda el servidor (`periodo`, `corte`) |
| Arriba a la derecha | filtro del bloque o enlace "Ver todos" |
| Cuerpo | cifras, gráfica o lista |
| Aviso | `app-alert` dentro del bloque, solo si hay algo que atender |

- Un número solo no dice nada: va con su periodo, y con total, comparación o meta **si el servidor los manda**.
- Filtro que afecta a una tarjeta: en la tarjeta. Filtro que afecta a la pestaña (`meses`, `preset`): una sola vez, en la barra de la página. Todos van en la URL y las gráficas relacionadas cambian juntas.

## 4. De la respuesta del servidor al componente

| Llega | Se pinta como |
|---|---|
| objeto de conteos relacionados (`servicio`, `ahora`) | un grupo de cifras en una tarjeta |
| conteos que parten un mismo total (`cobranza`) | grupo de cifras con barra de proporción |
| `totales` | cifras sobre la gráfica (no se suman en la UI) |
| `periodo`, `corte` | contexto de la tarjeta |
| filas por mes o día | gráfica con `dataset.source` tal cual |
| `comparativa.variacionPorcentaje` | variación de la tarjeta; `null` la oculta |
| partes de un total (`metodos`, `planes`, `grupos`) | barras horizontales ordenadas |
| tramos ordenados (`tramos`) | barras en su orden, un solo color |
| top N o primeros de una bandeja | lista corta con enlace y `meta.total` |
| avisos (`activosSinFacturar`, `desinstalados`) | alerta o cifra aparte, solo si es mayor que 0 |
| `null` | `—` en cifras; hueco en líneas (`connectNulls: false`) |
| `etiqueta`, `nombre` | el texto del eje: no se traduce de nuevo |

## 5. Gráficas

- Cantidades con **longitud y posición**: barras y líneas.
- **Sin pastel, dona, medidor ni 3D.** (El servidor sugiere pastel para `metodos`: se usan barras.)
- **Barra de proporción** (`app-stat-group [bar]`): solo para partes excluyentes de un total, con las cifras debajo como leyenda. El ancho es dibujo: no se muestran porcentajes calculados. Aquí sí van los tonos de estado, porque cada tramo *es* un estado.
- Una barra de avance (parte contra meta) solo si el servidor manda ambas cifras sobre la misma base. `montoCobradoMes` y `montoFacturadoMes` no lo son.
- Un periodo en curso se avisa en la tarjeta ("el actual va a medias").
- Un solo eje. Dos medidas de distinta escala son dos gráficas.
- El mismo concepto, el mismo color en todo el dashboard. Los colores de estado (`success`, `warning`, `danger`) no se usan como series de gráfica.
- El color nunca es la única señal: leyenda desde 2 series y etiqueta o tooltip. La leyenda va abajo con `type: 'scroll'` y `grid.bottom: 56` para que no pise el eje.
- Colores de la paleta de gráficas del kit; antes de cambiarla, validar con la skill `dataviz`.

## 6. Estados y actualización

- Cada bloque carga, falla y queda vacío por separado (patrones §4–5), con la forma de lo que viene.
- Si falla una actualización, se conserva lo que había y se avisa.
- Gráficas y pestañas se cargan al verse (`@defer`).

**En vivo** (`eventos-tiempo-real.md` del servidor): el evento **solo invalida** la query; no se escribe el dato a mano. Sin parpadeo ni toast.

| Evento | Quién lo recibe | Se vuelve a pedir |
|---|---|---|
| `facturacion:cambiada` | oficina | resumen, cobros, gráficas de facturación y deuda |
| `ruta-cobro:cambiada` | oficina | cobros |
| `ticket-soporte:estado-cambiado` | oficina | listas y métricas de tickets, actividad |
| `ticket-soporte:asignacion-cambiada` | quien entra o sale del ticket | panel del técnico |

"Oficina" es `SUPER_ADMIN`, `ADMIN`, `COORDINADOR_OPERACIONES`, `OFICINA`. `TIENDA`, `COBRADOR` y lo que no tiene evento (instalaciones) se actualizan al volver a la ventana.

## 7. Con qué se arma

| Necesidad | Pieza |
|---|---|
| Contenedor, rejilla | `app-page`, `app-tabs`, `app-grid` con `[appSpan]` |
| Tarjeta | `app-card` |
| "Ver todos" | `app-card [link]` |
| Cifra clicable | `app-stat-card [link]` |
| Grupo de cifras | `app-stat-group` (`[bar]` y `barTone` para la proporción) |
| Lista corta | `app-item-list` |
| Gráfica | `app-chart` (paleta `--app-chart-1…6`) |
| En vivo | `injectInvalidateOn` (`@nova/core/realtime`) |
| Formatos | `formatStat`, `formatDuration`, `formatPeriodKey`, `formatDateRange` |
| Estados | `app-data-state`, `app-skeleton`, `app-empty-state`, `app-alert` |

Una feature no dibuja tarjetas, rejillas ni colores propios: si falta algo, se agrega al kit.

## 8. Antes de darlo por hecho

- [ ] Cada campo útil de `docs/api` tiene lugar, o está anotado por qué no
- [ ] Las cifras principales se ven sin desplazarse en 1366×768 y el orden tiene sentido a 360 px
- [ ] Ningún total, porcentaje ni comparación calculado en la UI
- [ ] Cada cifra tiene periodo o contexto
- [ ] Claro y oscuro; carga, vacío y error por bloque

## Fuentes

| Fuente | Se tomó |
|---|---|
| [Carbon, Dashboards](https://carbondesignsystem.com/data-visualization/dashboards) | prioridad y jerarquía, pocas métricas, color consistente, gráficas que filtran juntas |
| [PatternFly, Dashboard](https://www.patternfly.org/patterns/dashboard/design-guidelines) | anatomía de tarjeta, rejilla, agrupar métricas, listas de altura fija |
| [NN/g, Dashboards](https://www.nngroup.com/articles/dashboards-preattentive/) | longitud y posición; evitar pastel, medidor y 3D |
| [Reseña de *Information Dashboard Design* (S. Few)](https://uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php) | una pantalla, contexto para cada cifra, sin detalle de más |

Los anchos, la tabla del §4 y las reglas de actualización son decisiones propias: las fuentes no las cubren. Nos apartamos de "todo en una pantalla" usando pestañas por área.
