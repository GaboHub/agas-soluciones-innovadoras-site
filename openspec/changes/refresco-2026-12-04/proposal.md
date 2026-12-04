## Why

El sitio se construyó por última vez el 2026-11-26 y quedó desalineado con producción. Cinco fichas apuntan a publicaciones pausadas por falta de stock y la regla vigente las borraría en el próximo refresco, con sus URLs indexadas en 404. Además hay un kit nuevo publicado que el sitio no muestra, `llms.txt` y `/promociones/` anuncian como vigente un Black Friday vencido, y faltan los dos cupones de seguidores renovados el 2026-11-27.

## What Changes

- Una ficha sin ninguna publicación activa ya no se borra: se genera con `agotado: true`, muestra «Agotado por ahora» en lugar del aviso de despacho, declara `OutOfStock` en su JSON-LD, se marca en `llms.txt` y no aparece entre las más reseñadas de la home. Decisión del usuario del 2026-12-04.
- Refresco del catálogo 2026-12-04: entra `kit-grip-case-ergonomico-lamina-vidrio-switch-2`; quedan agotadas `set-9en1-nintendo-switch-2`, `estuche-rigido-vidrio-switch-2`, `kit-5en1-nintendo-switch-2`, `estuche-goma-rigido-switch-2` y `kit-estuche-eva-carcasa-acrilica-grips-switch-2`, y vuelve agotada `pack-2-laminas-vidrio-nintendo-switch`; salen los miembros pausados de las familias que tienen miembros activos.
- Promociones: sale `black-friday-2026` y vuelven los cupones `nuevos-seguidores` y `seguidores`.
- Carrusel de redes regenerado con los conteos nuevos.

## Impact

- Specs: `catalogo` (renombra «Solo publicaciones activas» a «Publicaciones activas y pausadas» y modifica «Frontmatter conforme al contrato»), `seo-geo` («Oferta de producto» y «llms.txt construido con el sitio»), `sitio` («Ficha agotada», nuevo, y «Home»).
- Código: `scripts/generar-catalogo.mjs`, `src/content.config.ts`, `src/components/FichaProducto.tsx`, `src/pages/productos/[slug]/index.astro`, `src/lib/seo.ts`, `src/lib/llms.ts`, `src/lib/productos.ts` y sus tests.
- SEO/GEO: ninguna URL sale del sitemap; vuelve una que estaba en 404 y entra una nueva. Las fichas agotadas declaran `OutOfStock` en lugar de `InStock`, y `llms.txt` deja de anunciar una campaña vencida.
