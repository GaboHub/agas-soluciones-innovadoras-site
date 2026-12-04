## RENAMED Requirements

- FROM: `### Requirement: Solo publicaciones activas`
- TO: `### Requirement: Publicaciones activas y pausadas`

## MODIFIED Requirements

### Requirement: Publicaciones activas y pausadas
El generador SHALL publicar publicaciones sueltas y miembros de familia con `Estado` `active` o `paused` y MUST descartar con aviso los de cualquier otro estado. Antes de detectar duplicados y de armar familias, una publicación suelta `paused` MUST descartarse con aviso si una publicación suelta `active` comparte su `user_product_id`, y en una familia con al menos un miembro `active` los miembros `paused` MUST omitirse con aviso. Una ficha sin ninguna publicación `active` (suelta `paused`, o familia con todos sus miembros `paused`, que los conserva todos) SHALL llevar `agotado: true` y generarse con aviso; las demás fichas MUST NOT llevar el campo.

Rationale: una ficha conserva su URL indexada mientras su publicación está pausada por falta de stock.

#### Scenario: Gemela de catálogo cerrada
- **WHEN** una publicación de catálogo `closed` y una activa comparten `user_product_id`
- **THEN** la ficha apunta al permalink de la activa

#### Scenario: Gemela pausada
- **WHEN** una publicación suelta `paused` y una suelta `active` comparten `user_product_id`
- **THEN** la ficha apunta al permalink de la activa y no lleva `agotado`

#### Scenario: Miembro pausado
- **WHEN** un miembro de una familia con otros miembros activos está `paused`
- **THEN** no aparece en `miembros` ni en `grupos`

#### Scenario: Suelta pausada
- **WHEN** una publicación suelta mapeada está `paused`
- **THEN** su ficha se genera con `agotado: true`

#### Scenario: Familia entera pausada
- **WHEN** todos los miembros de una familia están `paused`
- **THEN** la ficha se genera con todos sus miembros y `agotado: true`

#### Scenario: Publicación cerrada
- **WHEN** una publicación suelta mapeada está `closed`
- **THEN** no genera ficha y el generador avisa el descarte

### Requirement: Familia genérica con color por miembro
Para familias sin `agruparPorDiseno`, el generador SHALL emitir un miembro por miembro conservado según «Publicaciones activas y pausadas» con título, link, precio propio, imágenes y `atributos.color` igual a `coloresMiembros[itemId]` si la entrada lo declara, o si no la última palabra del sufijo del título (y `atributos.diseno` el resto).

#### Scenario: Color declarado
- **WHEN** la entrada declara `coloresMiembros: {MLC1: "Transparente"}` y el título de MLC1 no termina en un color
- **THEN** el miembro MLC1 tiene `atributos.color: Transparente`

Rationale: hay familias cuyos títulos de miembro no terminan en un color reconocible.

### Requirement: Condición del producto
El generador SHALL emitir `condicion` con el valor de `Condición` del barrido (`new`, `used` o `refurbished`); una familia SHALL tomar la de su primer miembro conservado según «Publicaciones activas y pausadas».

#### Scenario: Producto nuevo
- **WHEN** la publicación declara `Condición: new`
- **THEN** la ficha tiene `condicion: new`

### Requirement: Mapeo de carpetas a fichas
El generador SHALL asignar slug y título según la entrada de `SLUG_MAP` cuyo `prefijo` es prefijo del nombre de la carpeta (la primera carpeta publicable según «Publicaciones activas y pausadas» que calce); un prefijo sin carpeta MUST avisarse y omitirse, y una carpeta publicable sin entrada SHALL recibir slug `slugificar(título)` (sufijo `-2` ante colisión) y aviso. Ningún `prefijo` de `SLUG_MAP` MUST ser prefijo de otro: si lo es, el generador MUST fallar antes de escribir, nombrando ambos prefijos.

Rationale: con prefijos sin solapes cada carpeta calza a lo sumo una entrada, así que ninguna genera dos fichas.

#### Scenario: Prefijos solapados
- **WHEN** `SLUG_MAP` tiene los prefijos `familia-kit` y `familia-kit-2`
- **THEN** el generador falla sin escribir ningún archivo y el error nombra `familia-kit` y `familia-kit-2`

#### Scenario: Prefijo sin carpeta
- **WHEN** `SLUG_MAP` tiene el prefijo `MLC9` y ninguna carpeta lo calza
- **THEN** se avisa «No se encontró carpeta para el prefijo MLC9» y no se genera ficha

#### Scenario: Carpeta sin mapeo
- **WHEN** aparece una carpeta activa «Funda X» sin entrada en `SLUG_MAP`
- **THEN** se genera la ficha `funda-x` y se avisa «Carpeta sin mapeo explícito»

### Requirement: Limpieza de la descripción
Del bloque Descripción el generador SHALL derivar un cuerpo sin párrafos de plantilla («¡bienvenid…», «somos una tienda online…», «aquí tienes la redacción…», `---`) ni líneas-etiqueta y cortado antes de «condiciones de venta»; `faqs` desde «preguntas frecuentes» (formatos `P:`/`R:`, `¿…?` o línea terminada en `?`), donde dos o más `¿…?` seguidos sin texto entre ellos forman una sola pregunta; `caracteristicas` desde las viñetas; `incluye` desde la lista tras «qué incluye» o «contenido del paquete» o desde frases «el/este/cada kit|set|pack… incluye»; y `resumen` con las 2 primeras oraciones del primer párrafo que no es viñeta.

#### Scenario: Condiciones de venta
- **WHEN** la descripción trae «Condiciones de venta: …»
- **THEN** el cuerpo termina antes de esa línea

#### Scenario: Preguntas frecuentes
- **WHEN** la descripción trae «Preguntas frecuentes: P: a R: b»
- **THEN** `faqs` es `[{pregunta: "a", respuesta: "b"}]`

#### Scenario: Pregunta compuesta
- **WHEN** las preguntas frecuentes traen «¿Viene en caja? ¿Incluye la consola? Sí, en caja; no incluye la consola.»
- **THEN** `faqs` es `[{pregunta: "¿Viene en caja? ¿Incluye la consola?", respuesta: "Sí, en caja; no incluye la consola."}]`

#### Scenario: Frase de contenido del kit
- **WHEN** la descripción dice «El kit incluye 2 fundas, 4 grips y 1 estuche.»
- **THEN** `incluye` tiene 3 ítems

### Requirement: Frontmatter conforme al contrato
Cada ficha de `content/productos/<slug>.md` SHALL llevar el frontmatter de esta tabla y el build MUST fallar si una ficha no valida el esquema de la colección `productos`.

| Campo | Tipo | Presencia |
| --- | --- | --- |
| `titulo`, `slug` | string | siempre |
| `categoria` | slug de `site.json` `categorias` | siempre |
| `tipo` | `simple` \| `variantes` \| `familia` | siempre |
| `permalink` | URL | siempre |
| `precioReferencial` | entero > 0 (CLP) | siempre |
| `fechaPrecio` | `AAAA-MM-DD` | siempre |
| `condicion` | `new` \| `used` \| `refurbished` | siempre |
| `agotado` | `true` | ficha sin publicación activa |
| `resumen` | string | siempre |
| `imagenes` | string[] bajo `src/assets/images/` | siempre |
| `caracteristicas`, `incluye` | string[] | si no vacíos |
| `faqs` | `{pregunta, respuesta}[]` | si no vacío |
| `reviews` | `{promedio 1..5, cantidad, distribucion{"1".."5"}, comentarios[{estrellas 1..5, titulo, texto, fecha}]}` | si hay reseñas |
| `variantes` | `{nombre, atributo, link, imagenes}[]` | `tipo: variantes` |
| `miembros` | `{titulo, link, precio, imagenes, atributos{color?, diseno?}}[]` | familia genérica |
| `grupos` | `{diseno, colores[{color, link, imagenes}]}[]` | familia agrupada |
| `etiquetaGrupo`, `etiquetaOpcion` | string | familia agrupada con `etiquetas` |

#### Scenario: Precio inválido
- **WHEN** una ficha trae `precioReferencial: 0`
- **THEN** `astro build` falla

#### Scenario: Reseñas fuera de rango
- **WHEN** una ficha trae `reviews.promedio: 6`
- **THEN** `astro build` falla

#### Scenario: Agotado falso
- **WHEN** una ficha trae `agotado: false`
- **THEN** `astro build` falla
