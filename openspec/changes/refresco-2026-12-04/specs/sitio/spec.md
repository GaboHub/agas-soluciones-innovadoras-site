## ADDED Requirements

### Requirement: Ficha agotada
La ficha con `agotado: true` SHALL mostrar el texto de `site.avisoAgotado` inmediatamente antes del precio y MUST NOT mostrar el aviso de despacho de `site.envio`; precio, leyenda del precio y enlaces a Mercado Libre no cambian. Una ficha sin `agotado` MUST NOT mostrar `site.avisoAgotado`.

#### Scenario: Ficha agotada
- **WHEN** se abre la ficha de un producto con `agotado: true`
- **THEN** se lee «Agotado por ahora» antes del precio y no se lee «Despacho el mismo día vía Mercado Envíos»

#### Scenario: Ficha disponible
- **WHEN** se abre la ficha de un producto sin `agotado`
- **THEN** no se lee «Agotado por ahora» y se lee «Despacho el mismo día vía Mercado Envíos»

## MODIFIED Requirements

### Requirement: Home
La home SHALL mostrar el hero de `site.hero` con su palabra `acentuada` resaltada y sus sellos de confianza, una tarjeta por categoría con su glifo, las 4 fichas sin `agotado` con más reseñas (ordenadas por cantidad de reseñas descendente, luego promedio descendente y luego slug ascendente), el resumen de `resenas.json` («<promedio con 1 decimal> de 5 estrellas con <total> reseñas…») con las reseñas destacadas enlazadas a su ficha, 3 preguntas frecuentes globales y un enlace a la tienda. Bajo 640 px, las reseñas destacadas SHALL presentarse en un carril horizontal con scroll-snap con todas sus tarjetas en el HTML, y desde 640 px en grilla.

Rationale: sin desempate, el cuarto lugar depende del orden de la colección cuando varias fichas tienen la misma cantidad de reseñas.

#### Scenario: Estructura
- **WHEN** se abre `/`
- **THEN** hay un solo `h1` igual a `hero.titulo` y una tarjeta por categoría de `site.json`

#### Scenario: Más reseñadas
- **WHEN** hay más de 4 fichas sin `agotado` con reseñas
- **THEN** la home muestra las 4 primeras de ellas por cantidad de reseñas descendente, promedio descendente y slug ascendente

#### Scenario: Agotada fuera de las más reseñadas
- **WHEN** la ficha con más reseñas lleva `agotado: true`
- **THEN** la home no la muestra entre las 4 y muestra las 4 primeras de las demás

#### Scenario: Empate en cantidad de reseñas
- **WHEN** varias fichas empatan en cantidad de reseñas en el límite de las 4
- **THEN** entra primero la de mayor promedio y, con igual promedio, la de slug menor

#### Scenario: Reseñas destacadas
- **WHEN** se abre `/`
- **THEN** cada reseña destacada enlaza a la ficha de su `productoSlug`

#### Scenario: Carril de reseñas en móvil
- **WHEN** se abre `/` a 390 px
- **THEN** las reseñas destacadas comparten fila en un contenedor con `scroll-snap-type` horizontal, y el documento no tiene scroll horizontal
