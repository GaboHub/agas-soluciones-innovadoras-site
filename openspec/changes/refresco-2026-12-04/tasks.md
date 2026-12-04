## 1. Estado agotado (carril único, nace de `6f0fa2a`)

Lee: `design.md` §0, §1, §2 y §4; deltas `specs/catalogo/spec.md`, `specs/seo-geo/spec.md` y `specs/sitio/spec.md`. Fase `ui: creación` para la ficha.

Archivos: `scripts/generar-catalogo.mjs` (filtros de estado y frontmatter; no `SLUG_MAP`), `src/content.config.ts`, `src/data/site.json` (solo `avisoAgotado`), `src/pages/productos/[slug]/index.astro`, `src/components/FichaProducto.tsx`, `src/lib/seo.ts`, `src/lib/llms.ts` y quien le pase las fichas, `src/lib/productos.ts`, los tests de §2.7 y los unit o e2e que fijen `InStock` o el filtro de estado (`rg -n 'InStock|Solo publicaciones activas|sin miembros activos' tests e2e scripts`). No regenera `content/productos/`. No toca specs vivas ni documentación (cierre documental).

- [x] 1.1 Tests de spec en rojo, uno por scenario de los deltas (§2.7).
- [x] 1.2 Generador (§2.1) y esquema (§2.2).
- [x] 1.3 Ficha (§2.3), JSON-LD (§2.4), `llms.txt` (§2.5) y home (§2.6); `impeccable` (`polish`) e `impeccable detect` sobre la ficha.
- [x] 1.4 Mordidas por línea tocada, auditoría de spec en verde, `openspec validate` y commit único (§4).

Criterios: scenarios de los tres deltas; auditoría de spec sin citas rotas tras el renombre; build verde con el contenido actual.

## 2. Refresco 2026-12-04 (mismo carril, nace del sha aprobado del chunk 1)

Lee: `design.md` §1, §3 y §4, y `.claude/skills/refresco-catalogo/SKILL.md` §3 a §7.

Archivos: `scripts/generar-catalogo.mjs` (solo `SLUG_MAP`), salidas de `npm run generar` (`content/productos/`, `src/assets/images/productos/`, `src/data/resenas.json`), `src/data/site.json`, `src/data/textos-productos.json`, `src/data/promociones.json`, `marca/redes/carrusel-presentacion-*.png` y los tests que el barrido de §3.6 encuentre.

- [x] 2.1 Tests en rojo con las cifras y slugs nuevos (§3.6), antes de tocar datos.
- [x] 2.2 `SLUG_MAP` (§3.1) y `npm run generar`: 35 fichas, 6 agotadas, avisos solo de las clases de §3.1.
- [x] 2.3 Datos: `site.json` (§3.2), `textos-productos.json` (§3.3) y `promociones.json` (§3.4).
- [x] 2.4 Carrusel (§3.5).
- [x] 2.5 Barrido de §3.6 limpio, specs e2e tocados corridos de a uno, mordidas por línea tocada y commit único (§4).

Criterios: invariante de §3.6; `metaDescription` ≤ 160; consistencia de categorías y fichas; `npm test` verde en el hook.
