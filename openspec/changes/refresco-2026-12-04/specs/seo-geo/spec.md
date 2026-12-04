## MODIFIED Requirements

### Requirement: Oferta de producto
Toda `Offer` SHALL llevar `url` al link de Mercado Libre de su opción, `price` igual al precio referencial, `priceCurrency` `CLP`, `availability` `https://schema.org/OutOfStock` si la ficha lleva `agotado: true` y `https://schema.org/InStock` si no, `itemCondition` mapeado desde `condicion` (`new` → `NewCondition`, `used` → `UsedCondition`, `refurbished` → `RefurbishedCondition`) y `seller` con `@id` de la organización.

#### Scenario: Oferta completa
- **WHEN** se serializa la oferta de una ficha con `condicion: new` sin `agotado`
- **THEN** trae `availability` `InStock`, `itemCondition` `NewCondition` y `seller` `{"@id": "https://agassoluciones.cl/#organizacion"}`

#### Scenario: Oferta de ficha agotada
- **WHEN** se serializan las ofertas de una ficha con `agotado: true`
- **THEN** toda `Offer` de la ficha trae `availability` `OutOfStock`

Rationale: una ficha agotada conserva su URL; `availability` declara que hoy no se puede comprar.

### Requirement: llms.txt construido con el sitio
`/llms.txt` SHALL generarse en cada build desde la colección de fichas, la de guías, `src/data/site.json` y `src/data/promociones.json`, con esta estructura en Markdown.

| Bloque | Formato |
| --- | --- |
| Cabecera | `# <site.nombre>`, `> <site.descripcion>`, líneas `Tienda en Mercado Libre: <mercadolibre.tienda>` y `Página oficial en Mercado Libre: <mercadolibre.paginaOficial>` |
| `## Catálogo` | un `### <nombre de categoría>` por categoría de `site.json`, en su orden, y bajo cada uno una línea por ficha en el orden declarado: `- [<titulo>](https://agassoluciones.cl/productos/<slug>/): precio referencial $<miles es-CL> al <DD-MM-AAAA>; en Mercado Libre: <permalink>`, terminada en `; agotado por ahora` si la ficha lleva `agotado: true` |
| `## Guías` | si hay guías, ordenadas por título: `- [<titulo>](https://agassoluciones.cl/guias/<slug>/): <descripcion>` |
| `## Promociones` | ver requirement de promociones en `llms.txt` |
| `## Más información` | `- [Preguntas frecuentes](https://agassoluciones.cl/preguntas-frecuentes/)` y `- [Contacto](https://agassoluciones.cl/contacto/)` |

#### Scenario: Una línea por ficha
- **WHEN** se construye el sitio
- **THEN** `/llms.txt` tiene una línea de catálogo por ficha, bajo el encabezado de su categoría, y ninguna otra

#### Scenario: Ficha agotada en el catálogo
- **WHEN** una ficha lleva `agotado: true`
- **THEN** su línea de catálogo termina en `; agotado por ahora` y la de una ficha sin `agotado` no

#### Scenario: Datos de cabecera
- **WHEN** se lee la cabecera
- **THEN** la descripción y las URL son exactamente las de `site.json`

#### Scenario: Sin guías
- **WHEN** no hay guías
- **THEN** no hay sección `## Guías`
