# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es/1.1.0/) y el
proyecto adhiere a [Versionado Semántico](https://semver.org/lang/es/). Para el
criterio de bump y el flujo de release, ver la sección "Versionado y releases"
del README.

## [Unreleased]

## [1.9.0] - 2026-12-04

### Agregado

- Estado agotado: una ficha sin publicación activa (suelta `paused`, o familia
  con todos sus miembros `paused`) lleva `agotado: true`, muestra «Agotado por
  ahora» en lugar del aviso de despacho, declara `OutOfStock` en el JSON-LD,
  lleva el sufijo `; agotado por ahora` en `llms.txt` y no entra entre las más
  reseñadas de la home (`grep -l '^agotado: true' content/productos/*.md | wc -l` → 6).
- Fichas `kit-grip-case-ergonomico-lamina-vidrio-switch-2` y
  `pack-2-laminas-vidrio-nintendo-switch` (esta última agotada): el catálogo queda en 35 fichas
  (`ls content/productos | wc -l` → 35) y Nintendo Switch en 21
  (`grep -l '^categoria: nintendo-switch' content/productos/*.md | wc -l` → 21).
- Cupones de seguidores: 2 vigentes
  (`node -p "require('./src/data/promociones.json').cupones.length"` → 2).
- El generador falla antes de escribir si un prefijo de `SLUG_MAP` es prefijo
  de otro.

### Cambiado

- El generador publica sueltas y miembros de familia `paused` además de los
  `active`; la deduplicación de catálogo considera solo sueltas activas.
- Reseñas: 80 con promedio 4,7
  (`node -p "const r=require('./src/data/resenas.json');[r.totalReviews,r.promedioGeneral]"`).

### Corregido

- Las preguntas frecuentes compuestas de una ficha se unen en una sola.
- Una familia sin miembros publicables ya no consume el prefijo de la ficha
  mapeada.

### Quitado

- Campaña Black Friday, vencida.

## [1.8.0] - 2026-11-26

### Agregado

- Categoría «Cables y adaptadores» (`/categorias/cables-y-adaptadores/`) con 3
  fichas (`grep -l '^categoria: cables-y-adaptadores' content/productos/*.md | wc -l` → 3).
- Fichas `kit-4en1-estuche-poliester-acrilica-grips-switch-2`,
  `kit-5en1-estuche-rigido-grip-ergonomico-switch-2` y
  `estuche-rigido-poliester-vidrio-switch-2`: el catálogo queda en 33 fichas
  (`ls content/productos/*.md | wc -l` → 33) y Nintendo Switch en 19
  (`grep -l '^categoria: nintendo-switch' content/productos/*.md | wc -l` → 19).
- Carrusel de redes de 7 láminas, con una lámina por cada una de las 4
  categorías (`node scripts/generar-marca-redes.mjs`).
- Promociones vigentes: campañas noviembre–diciembre, Black Friday y Navidad.

### Cambiado

- El barrido descifra el token cifrado (`enc:v1:`) de `mi-app-ml` con
  `AGAS_ML_TOKEN_CIPHER_KEY` y requiere el paquete `cryptography`.
- El barrido reintenta hasta 6 veces con espera creciente ante 429.
- La descripción de la tienda y la bajada del hero nombran la conectividad; la
  meta de `/productos/` crece con la nueva categoría.
- Las guías de láminas dejan de recomendar el pack de Switch 1.
- Reseñas: 67 con promedio 4,66
  (`node -p "const r=require('./src/data/resenas.json');[r.totalReviews,r.promedioGeneral]"`).

### Quitado

- Ficha `pack-2-laminas-vidrio-nintendo-switch` (publicación pausada en Mercado
  Libre; su entrada de `SLUG_MAP` se conserva).
- Cupones de seguidores y campañas vencidas.

## [1.7.0] - 2026-10-30

### Agregado

- Fichas `carcasa-acrilica-nintendo-switch-2`,
  `kit-carcasa-acrilica-lamina-vidrio-switch-2` y
  `kit-estuche-eva-carcasa-acrilica-grips-switch-2`: Nintendo Switch pasa a 17
  fichas y el catálogo a 28
  (`grep -l '^categoria: nintendo-switch' content/productos/*.md | wc -l` → 17;
  `ls content/productos/*.md | wc -l` → 28).

### Cambiado

- Interfaz: foco visible sobre superficies oscuras y en la burbuja; listas de
  la prosa con viñetas y números; escala única de `h2` de sección y del botón
  de acción; promociones con el estado vigente antes de la explicación; fecha
  de actualización visible en cada guía.
- Ficha de producto: selector de grupo segmentado, orden único de opciones
  que se conserva al cambiar de grupo, miniaturas en una tira, miga en una
  línea, enlace de texto a la tienda y rótulos de características en negrita;
  bajo 768 px, barra de compra fija con precio referencial, fecha y CTA.
- Móvil: listados en dos columnas, reseñas de la home en carril horizontal y
  primera pantalla de la home más compacta.
- Catálogo, precios, imágenes y reseñas al barrido del 2026-10-29: 53 reseñas
  con promedio 4.59
  (`node -p "const r=require('./src/data/resenas.json');[r.totalReviews,r.promedioGeneral]"`
  → `[53, 4.59]`).
- Promociones vigentes: cupones de seguidores y nuevos seguidores (2026-10-28
  a 2026-11-26), «Oferta vigente octubre–noviembre» (2026-10-14 a 2026-11-13)
  y «Ofertas 11 del 11» (2026-10-29 a 2026-11-11); salen las vencidas.
- Resumen de la categoría Nintendo Switch con «carcasas» y carrusel de redes
  regenerado.

### Corregido

- El barrido registra como error toda respuesta de reseñas distinta de 200
  salvo 403/404: un 429 persistente dejaba fichas sin reseñas y la poda corría
  igual.
- El generador quita el conector «y» antes de «grips» al separar diseño y
  color.
- El dato de reseñas de cada tarjeta ya no se repite en el HTML.

## [1.6.2] - 2026-10-06

### Cambiado

- Refresco del catálogo del 2026-10-06: fecha de precio 2026-10-06, 42 reseñas
  con promedio 4.82 (`node -p "const r=require('./src/data/resenas.json');[r.totalReviews,r.promedioGeneral]"`)
  y 25 productos, sin altas ni bajas
  (`ls content/productos | wc -l`).
- Cyber Monday 2026 figura como vigente en la campaña y en la página de
  promociones.
- «Más reseñadas» de la home desempata de forma determinista: cantidad de
  reseñas, promedio y slug.

## [1.6.1] - 2026-10-01

### Corregido

- Los errores de tipos que reportaba `astro check` (9 en `vitest.config.ts`,
  `scripts/generar-catalogo.mjs` y `tests/unit/resenas.test.ts`): ahora da 0.
- `astro check` ya no recorre `dist-ga4/`.

### Cambiado

- `astro check` (`npm run check`) es el primer paso de `npm test` y, por lo
  tanto, del hook de pre-commit.

## [1.6.0] - 2026-10-01

### Agregado

- Spec viva en `openspec/specs/`: 8 capabilities y 117 requirements
  (`cat openspec/specs/*/spec.md | grep -c '^### Requirement:'`), con una capa
  de tests de spec (`tests/spec/`, `e2e/spec/`, `tests/python/spec/`) y
  auditorías que fallan ante citas rotas o requirements sin test. `npm test`
  corre también `npm run test:py` (pytest del barrido).
- JSON-LD: `ProductGroup` con `hasVariant` en las fichas con opciones, `Offer`
  con disponibilidad, condición y vendedor, `ItemList` en el catálogo y las
  categorías, y fechas en los `Article` de las guías. El sitemap pone
  `lastmod` solo con fuente fechada.
- Íconos SVG en lugar de emoji, regiones `aria-live` y estado de la búsqueda
  y de la opción en la URL.

### Cambiado

- `llms.txt` se construye en cada build (`src/pages/llms.txt.ts`): las
  promociones vencidas salen y las próximas no figuran como vigentes sin
  regenerar el catálogo. `npm run generar` ya no lo escribe.
- Barrido: una publicación que responde 403 o 404 deja de contar como error y
  su carpeta se poda. El generador tolera «Sin datos de reviews.» y los
  sufijos de votos.
- Correcciones de contraste, foco, objetivos táctiles, header entre 768 y
  869 px, movimiento reducido y visor modal centrado.
- Los CTA hacia Mercado Libre salen de `src/data/site.json`.
- Documentación: se eliminan `docs/adr/` y `docs/analisis-*.md`;
  `docs/analitica.md` queda con la operación manual.

### Eliminado

- `src/data/catalogo.json` y `public/llms.txt`.

## [1.5.1] - 2026-10-01

Promociones vigentes al 2026-10-01.

### Cambiado

- `src/data/promociones.json`: cupones «Cupón nuevo seguidor» y «Cupón
  seguidores» (5 %) vigentes del 2026-09-28 al 2026-10-27, y campaña «Oferta
  vigente septiembre–octubre» del 2026-09-14 al 2026-10-14; se quitan las
  promociones vencidas. Cyber Monday 2026 sigue publicado como próxima
  campaña. `public/llms.txt` regenerado.
- `CLAUDE.md`: SEO y GEO como prioridad del proyecto.
- Skill `refresco-catalogo` §6: se publican todas las campañas y cupones
  vigentes en cada refresco, y regla de `desde` como primer día completo de
  vigencia en Chile.

## [1.5.0] - 2026-10-01

Refresco del catálogo al barrido de Mercado Libre del 2026-10-01, con la
familia nueva de fundas diseño pixel para control de PS5.

### Agregado

- Familia «Kit Funda Silicona Diseño Pixel + 4 Grips Control PS5»
  (`kit-funda-silicona-pixel-grips-control-ps5`) en PlayStation, agrupada por
  color de funda (Blanco, Negro, Rosa Chicle, Violeta) con los colores de grips
  como opciones; selectores rotulados «Funda» y «Grips». Opciones nuevas de
  `SLUG_MAP` en `scripts/generar-catalogo.mjs`: `agruparPorDiseno` (reemplaza
  el despacho por la constante `SLUG_FUNDAS_PS5`) y `etiquetas` → frontmatter
  opcional `etiquetaGrupo`/`etiquetaOpcion` (esquema en `src/content.config.ts`;
  `src/lib/ficha.ts` cae en `Diseño`/`Color` sin ellas). `detectarColorYDiseno`
  quita un `Grip`/`Grips` final del diseño.

### Cambiado

- Refresco del catálogo al barrido de Mercado Libre del 2026-10-01 (precios,
  reseñas); lámina 4 del carrusel de redes regenerada por el nuevo conteo de
  PlayStation.

### Corregido

- `scripts/exportar-contexto-ml.py` lee `listing.seller_sku` (la migración
  `V27__listing_seller_sku.sql` de `mi-app-ml` renombró `seller_custom_field`);
  `npm run barrido` abortaba con `column "seller_custom_field" does not exist`.

## [1.4.0] - 2026-09-10

Refresco del catálogo desde un barrido nuevo de Mercado Libre del 2026-09-10
(el anterior era del 2026-08-03), con el script de barrido movido a este
repo y actualización de promociones. Racional en
`docs/adr/0009-barrido-en-el-repo-poda-conservadora-y-filtro-de-publicaciones-cerradas.md`.

### Agregado

- `scripts/exportar-contexto-ml.py`: script de barrido de Mercado Libre,
  movido a este repo desde `mi-app-ml/scripts/agas_context_export.py` (que
  deja de usarse desde allá). Nuevo `npm run barrido`. Lee el access token
  vigente y las publicaciones/variantes/familias virtuales desde la base
  Postgres de la app `mi-app-ml` (contenedor Docker `pg-dev`) y descarga de la
  API de Mercado Libre detalle, descripción, promociones por ítem, reseñas e
  imágenes, escribiendo `../agas-context`. Configuración por `.env` (nuevo
  `.env.example`, con `AGAS_ML_USER_ID`, `AGAS_CONTEXT_DIR` —la misma variable
  que ya leía `generar-catalogo.mjs`—, `AGAS_PG_CONTAINER`, `AGAS_PG_USER`,
  `AGAS_PG_DB`). Flags `--output`, `--only <MLC…>`, `--skip-images`,
  `--force-images`, `--skip-videos`. Poda de carpetas obsoletas de
  `publicaciones/` solo en barrido completo, y solo si el listado de la base
  no vino vacío y la corrida no tuvo errores. `.gitignore` ignora
  `__pycache__/`.
- Familia nueva `audifonos-bluetooth-open-ear` («Audífonos Bluetooth Open Ear
  Clip-On TWS», colores Negro, Violeta, Amarillo), incorporada al catálogo de
  audio en `src/data/site.json` y con descripción propia en
  `src/data/textos-productos.json`.
- Skill `.claude/skills/refresco-catalogo/` con el flujo de actualización
  completo desde Mercado Libre.
- `docs/adr/0009-barrido-en-el-repo-poda-conservadora-y-filtro-de-publicaciones-cerradas.md`.

### Cambiado

- `scripts/generar-catalogo.mjs` descarta publicaciones cuyo estado no es
  `active` (y miembros de familia no activos) ANTES de detectar duplicados de
  catálogo, para que una publicación de catálogo cerrada no le gane a su
  gemela activa. `audifonos-usb-c-manos-libres` pasa a apuntar a la
  publicación activa MLC2035097907 en vez de a MLC4160547282, que cerró; el
  producto deja de citar estrellas o cantidad de reseñas (la publicación
  activa no es de catálogo y no tiene reseñas propias).
- Dos publicaciones sueltas pasan a familias virtuales de 2 miembros:
  `kit-estuche-funda-acrilica-control-ps5` (Transparente / Negro
  semitransparente, sin reseñas en ninguno de los dos) y
  `kit-funda-acrilica-grips-control-ps5` (Transparente / Negro). Nueva clave
  `coloresMiembros` en `SLUG_MAP` para asignar el color por ML item id cuando
  el título del miembro no termina en un nombre de color.
- Las familias genéricas deduplican por firma del bloque (promedio, cantidad,
  distribución y comentarios) las reseñas que Mercado Libre replica en todos
  los miembros de una familia, antes de agregarlas: sumar daba el doble de
  reseñas de las que existen (`kit-funda-acrilica-grips-control-ps5` queda
  con 2 reseñas y promedio 5, no 4).
- `src/data/site.json`: categoría audio con 3 productos y resumen «Audífonos
  con cable USB-C, Bluetooth TWS in-ear y open ear clip-on para tu celular.»,
  alineado con la constante `CATEGORIAS` del generador.
- `src/data/promociones.json`: cupones «Cupón nuevo seguidor» y «Cupón
  seguidores» 5 % del 2026-08-22 al 2026-09-21; campañas «Oferta vigente
  agosto–septiembre» (2026-08-13 a 2026-09-12), «Fiestas Patrias 2026»
  (2026-09-10 a 2026-09-20) y «Cyber Monday 2026» (2026-10-05 a
  2026-10-11); se retiraron las
  campañas de julio–agosto, vencidas. Consulta de referencia y regla de
  fechas documentadas en la skill `refresco-catalogo` y en el README.
- Catálogo regenerado: 24 productos (`ls content/productos | wc -l` → 24;
  antes 23, `git ls-tree -r --name-only v1.3.0 -- content/productos | wc -l`).
  Familia de fundas PS5 con 11 diseños × 9 colores = 99 combinaciones
  (`grep -c '^\s*- color:' content/productos/fundas-silicona-grips-control-ps5.md`
  → 99; `grep -c '^\s*- diseno:' content/productos/fundas-silicona-grips-control-ps5.md`
  → 11; antes 81,
  `git show v1.3.0:content/productos/fundas-silicona-grips-control-ps5.md | grep -c '^\s*- color:'`),
  lo que cruza el umbral de 10 diseños y la ficha pasa a `<select>` para el
  diseño (comportamiento preexistente de `FichaProducto.tsx`;
  `e2e/fundas.spec.ts` adaptado). `src/data/resenas.json`: 32 reseñas,
  promedio 4.81
  (`python3 -c "import json;r=json.load(open('src/data/resenas.json'));print(r['totalReviews'],r['promedioGeneral'])"`;
  antes 26 y 4.78,
  `git show v1.3.0:src/data/resenas.json | python3 -c "import json,sys;r=json.load(sys.stdin);print(r['totalReviews'],r['promedioGeneral'])"`).
  Precios referenciales al 2026-09-10.
- `marca/redes/carrusel-presentacion-5.png` regenerada con
  `node scripts/generar-marca-redes.mjs` (conteo de audio 2→3; las otras seis
  láminas quedaron idénticas). Pendiente republicarla en redes.
- `playwright.config.ts`: el puerto de e2e sale de `E2E_PORT` (default 4321)
  para `baseURL`, `webServer.url` y `npm run preview -- --port`, para que un
  `astro dev` ajeno ocupando el 4321 no haga que la suite pruebe el sitio
  equivocado con `reuseExistingServer` activo.

### Corregido

- `audifonos-usb-c-manos-libres` dejó de enlazar a una publicación cerrada de
  Mercado Libre.

## [1.3.0] - 2026-08-14

Enlace al Instagram oficial en el footer y en `/contacto/`, medido con un
evento GA4 propio para no contaminar la conversión sitio→Mercado Libre.

### Agregado

- Enlace al Instagram oficial de la marca, como dato de negocio
  (`redes.instagram` en `src/data/site.json`, tipado en `src/lib/site.ts`):
  publicado en la columna «Compra y contacto» del footer global
  (`src/components/Footer.astro`) y como botón secundario a ancho completo en
  `/contacto/` (`src/pages/contacto/index.astro`). Las dos superficies leen el
  mismo dato
  (`grep -rn "redes.instagram" src/components/Footer.astro src/pages/contacto/index.astro`),
  y `e2e/interlinking.spec.ts` verifica el `href` de ambas contra
  `site.redes.instagram`.
- Evento GA4 `clic_red_social`: mide los clicks hacia redes sociales con
  parámetros `destino` (la URL de la red) y `pagina`. El listener delegado de
  `src/components/Analitica.astro` evalúa la lista nueva
  `analitica.dominiosRedes` de `src/data/site.json` (hoy `instagram.com` y sus
  subdominios) reutilizando `destinoSaliente` de `src/lib/analitica.ts`, y
  corta en el primer match, así que un click emite a lo más uno de
  `clic_saliente`, `clic_red_social` o `clic_contacto`
  (`grep -n "clic_saliente\|clic_red_social\|clic_contacto" src/components/Analitica.astro`).
  Instagram va en una lista aparte y no en `dominiosSalientes` a propósito:
  `clic_saliente` es el evento clave de la conversión sitio→ML y sumarle los
  clicks de redes contaminaría su numerador y las exploraciones por nombre de
  evento. Las dos listas quedan disjuntas en el bundle publicado
  (`grep -o "dominios\(Salientes\|Redes\)[^]]*]" dist/_astro/Analitica*.js`).
  Reutiliza las dimensiones `destino` y `pagina` ya registradas, así que no
  necesita configuración nueva en GA4 (ver `docs/analitica.md`).

## [1.2.0] - 2026-08-14

Assets de marca para redes sociales generados por script, con el paquete de la
primera publicación de Instagram, y copy de identidad agnóstico de categoría.

### Agregado

- `scripts/generar-marca-redes.mjs`: genera con sharp los siete assets de
  marca para redes sociales, el avatar de la foto de perfil
  (`marca/redes/avatar.png` 1080×1080, monograma sobre el degradado acero,
  sin la baldosa, porque el recorte circular de Instagram se come sus
  esquinas) y el carrusel de presentación de seis láminas
  (`carrusel-presentacion-1.png` … `-6.png`, 1080×1350 c/u). El carrusel se
  arma como una sola tira de 6480×1350 y se rebana con `extract`, para que
  las baldosas decorativas crucen los cortes y la decoración se lea continua
  al deslizar. Toma los textos y los conteos por categoría de
  `src/data/site.json` (`categorias[i].productos.length`), aborta si las
  fuentes no llegan a aplicarse, si el catálogo deja de tener exactamente 3
  categorías, si un texto no entra en la caja de contenido o si alguna
  dimensión o peso no da, y produce salidas byte a byte idénticas entre
  corridas (`md5sum marca/redes/*.png > /tmp/antes.txt && node scripts/generar-marca-redes.mjs && md5sum -c /tmp/antes.txt`).
  `node scripts/generar-marca-redes.mjs` imprime las dimensiones de las siete
  salidas. Racional y riesgos en
  `docs/adr/0007-assets-de-marca-para-redes-sociales-reproducibles.md`.
- `marca/fuentes/Sora-Bold.ttf` —convertida con fontTools desde
  `node_modules/@fontsource/sora/files/sora-latin-700-normal.woff`, porque los
  titulares del carrusel usan Sora 700 y en `marca/fuentes/` solo estaba la
  SemiBold—, bajo la misma licencia SIL OFL 1.1 ya presente en
  `OFL-Sora.txt`. `marca/fuentes/` pasa de dos TTF a tres
  (`ls marca/fuentes/*.ttf | wc -l` → `3`). Como el resto de `marca/`, no
  entra al build.
- `marca/redes/README.md`: qué es cada archivo, dónde se usa, el orden de
  publicación 1→6 del carrusel y cómo se regenera todo.
- `marca/redes/primera-publicacion/`: paquete de la primera publicación de
  Instagram, con las seis láminas del carrusel tal como salieron al aire, el
  caption listo para pegar (`texto-del-post.txt`) y su README. Es una copia
  **instantánea**, no una copia viva: registra lo publicado el 2026-08-14 y no
  se actualiza cuando se regeneran las láminas canónicas de `marca/redes/`.

### Cambiado

- El copy de identidad deja de describir a AGAS por su rubro y pasa a
  describir cómo elige, con lo tech como catálogo de hoy: `tagline`
  ("Productos elegidos con criterio para tu día a día"), `descripcion`,
  `hero.titulo` ("Soluciones innovadoras para tu día a día") y `hero.bajada`
  en `src/data/site.json`, la frase de cabecera de `public/llms.txt`
  —sincronizada en el string de `construirLlmsTxt()` de
  `scripts/generar-catalogo.mjs`, no en el archivo generado—, el resumen de la
  categoría de descarte `otros` del mismo script y el párrafo "Quiénes somos"
  de `content/paginas/inicio.md`. La `descripcion` es la meta description del
  home, que `e2e/seo.spec.ts` acota a 160 caracteres
  (`grep -n "toBeLessThanOrEqual(160)" e2e/seo.spec.ts`), y por eso quedó en
  158 (`node -e "console.log(require('./src/data/site.json').descripcion.length)"`).
  Sin ninguna alusión a expansión futura del giro, según el ADR 0003. Racional
  en `docs/adr/0008-copy-de-identidad-agnostico-de-categoria.md`.
- Regenerados los siete PNG de `marca/redes/`
  (`node scripts/generar-marca-redes.mjs`): las láminas del carrusel hornean
  `hero.titulo` y `hero.bajada`, así que un cambio de copy obliga a
  regenerarlos y a **republicarlos**. Como los assets y el copy nuevo salen en
  esta misma versión, los archivos entran al repo ya con el texto vigente.

## [1.1.0] - 2026-08-06

Identidad «Acero y cobre» con los assets de marca generados por script,
medición GA4 ampliada y mejoras de carga.

### Agregado

- `ConstelacionMarca.astro`: pieza gráfica del hero del home, un rombo de
  cuatro baldosas (marca, gamepad, audífonos, escudo) con la esquina
  `rounded-[26%]` de la firma AGAS, coloreada solo con tokens vía
  `currentColor` y flotando con el keyframe `flotar` nuevo de `global.css`
  bajo `motion-safe` (ver `docs/adr/0003-identidad-visual-serena-e-innovadora.md`).
  La rejilla va rotada 45°, así que lleva margen vertical explícito
  (`grep -n "my-\[3.1rem\]" src/components/ConstelacionMarca.astro`) para
  que su huella visual no invada la leyenda de abajo.
- Spec e2e `e2e/constelacion.spec.ts`: mide el área de intersección entre la
  leyenda del hero y cada una de las cuatro baldosas de la constelación y
  exige `0` en los dos projects de Playwright, desktop y mobile.
- `scripts/generar-marca-ml.mjs`: genera con sharp los tres assets de marca
  para Mercado Libre (`marca/mercadolibre/logo.png` 1000×1000,
  `banner-escritorio.png` 3840×200, `banner-movil.png` 1440×320) y regenera
  los rasters del sitio (`public/logo.png`, `public/apple-touch-icon.png`,
  `src/assets/images/logo.png`). Toma los textos de los banners de
  `src/data/site.json` (`hero.chip` y `envio`), aborta si la fuente Sora no
  llega a aplicarse en el render y produce salidas byte a byte idénticas
  entre corridas. `node scripts/generar-marca-ml.mjs` imprime las
  dimensiones de las seis salidas.
- `marca/fuentes/` con `Sora-SemiBold.ttf` e `Inter-Regular.ttf`
  —convertidos desde `node_modules/@fontsource/{sora,inter}` para que sharp
  pueda componer los banners— y sus licencias SIL OFL 1.1 al lado
  (`OFL-Sora.txt`, `OFL-Inter.txt`). Como el resto de `marca/`, no entra al
  build.
- `GlifoCategoria.astro`: glifos SVG por slug que reemplazan el emoji en las
  tarjetas de categoría del home.
- Contacto de ventas por volumen fuera de Mercado Libre
  (`contacto.email` y `contacto.ventasVolumen` en `src/data/site.json`),
  publicado como `mailto:` en el footer y en un bloque propio de
  `/contacto/`.
- Copy del hero y sellos de confianza como dato de negocio
  (`hero` y `sellosConfianza` en `src/data/site.json`, tipados en
  `src/lib/site.ts`).
- Spec e2e `e2e/ventas-volumen.spec.ts` (bloque de ventas por volumen en
  footer y `/contacto/`).
- Evento GA4 `busqueda` en el buscador de `/productos/`
  (`crearMedidorBusqueda` en `src/lib/analitica.ts`, conectado desde
  `src/components/BuscadorProductos.tsx`): emite `termino` (consulta
  normalizada a minúsculas, sin tildes y con espacios colapsados),
  `resultados` (productos del catálogo que matchean) y `pagina` 1,5 s
  después de la última tecla, sin re-emitir si el término normalizado
  coincide con el último emitido; condicionado a `PUBLIC_GA4_ID` en build
  de producción como el resto de la analítica (ver `docs/analitica.md`).
- Evento GA4 `clic_contacto`: mide los clicks al correo de ventas por volumen
  en el footer global y en `/contacto/`
  (`grep -rn "mailto:" src/components/Footer.astro src/pages/contacto/index.astro`).
  El listener delegado de `src/components/Analitica.astro` evalúa
  `destinoContacto` de `src/lib/analitica.ts` cuando el href no es saliente y
  emite `destino` (el correo, sin la query del `mailto:`) y `pagina`; reutiliza
  las dimensiones ya registradas, así que no necesita configuración nueva en
  GA4 (ver `docs/analitica.md`).
- `public/_headers` con caché `immutable` de un año para los assets
  hasheados de `/_astro/*`, para que Cloudflare Workers deje de
  revalidarlos en cada visita repetida.
- `fetchpriority="high"` en la foto principal de la galería de cada ficha
  de producto (`src/components/GalleryLightbox.tsx`), para adelantar la
  descarga del recurso LCP.
- `public/apple-touch-icon.png` (180×180) referenciado como
  `apple-touch-icon` en el `<head>` (`src/layouts/BaseLayout.astro`), en
  reemplazo del logo de 512×512 que se usaba antes para ese propósito; lo
  produce `scripts/generar-marca-ml.mjs` rasterizando el SVG del isotipo
  directo a 180 px, sin pasar por `public/logo.png`.
- `<link rel="preconnect">` a `https://www.googletagmanager.com` en
  `src/components/Analitica.astro`, emitido solo cuando la analítica está
  activa (build de producción con `PUBLIC_GA4_ID`), para adelantar la
  conexión antes de que llegue `gtag.js`.
- Medición con Google Analytics 4: pageviews en todas las páginas y evento
  `clic_saliente` al hacer click en cualquier link hacia Mercado Libre,
  condicionado a `PUBLIC_GA4_ID` en build de producción (ver guía de lectura
  en `docs/analitica.md`).
- Guía "Cómo colocar los grips en las palancas de tu control"
  (`content/guias/como-colocar-grips-control.md`), enlazada desde las
  fichas de los 5 productos con grips relacionados.
- Hook de pre-commit (`.githooks/pre-commit`) que corre `npm test` antes de
  cada commit y lo bloquea si falla; se activa automáticamente con `npm
  install` vía el script `prepare` (`core.hooksPath`).
- Página `/promociones/` con los cupones y campañas vigentes de la tienda
  de Mercado Libre, y su enlace en el header y el footer.
- Bloque de promociones a nivel tienda en la ficha de cada producto
  (`src/components/PromocionesResumen.astro`), con enlace a
  `/promociones/`.
- Sección `## Promociones` en `public/llms.txt`, generada desde
  `src/data/promociones.json`.
- JSON-LD `SaleEvent` por cada campaña publicable en `/promociones/`
  (`buildSaleEvent` en `src/lib/seo.ts`).
- `lastmod` en todas las URLs del sitemap (fecha de build).
- Test de sincronía entre `public/llms.txt` y `src/data/promociones.json`
  en `tests/unit/contenido.test.ts`.
- JSON-LD `BreadcrumbList` en las fichas de producto (`buildBreadcrumbList`
  en `src/lib/seo.ts`), con los mismos nombres que la miga visible.
- Campo opcional `metaTitulo` en la colección `guias`, usado para componer
  un `<title>` más corto que el título editorial sin tocar el H1.
- Guard en `e2e/seo.spec.ts` que verifica que la meta description de cada
  página muestreada mida 160 caracteres o menos.
- Test de sincronía en `tests/unit/textos-productos.test.ts`: toda cifra
  `N.N★` en la copy curada de `src/data/textos-productos.json` debe
  coincidir con `reviews.promedio` de ese slug en `src/data/catalogo.json`,
  para que un refresco del barrido no deje valoraciones obsoletas
  publicadas en silencio.
- Catálogo regenerado con el barrido de Mercado Libre del 2026-08-03: nuevo
  producto "Audífonos Bluetooth TWS Ultrapods Pro" (slug
  `audifonos-bluetooth-tws`, familia de 4 colores: Azul, Negro, Rosa y
  Blanco) en la categoría audio; el catálogo pasa de 22 a 23 productos
  (`python3 -c "import json; print(len(json.load(open('src/data/catalogo.json'))['productos']))"`
  → `23`); imágenes y precios referenciales de los productos del barrido
  refrescados.

### Cambiado

- Identidad visual completa del sitio ("serena e innovadora", paleta
  «Acero y cobre»): la paleta de `@theme` pasa de azul/naranja a acero,
  cobre y arena sobre fondo cálido casi neutro, y los titulares de Manrope
  700/800 a Sora 600/700 (Inter sigue como texto de cuerpo). Valores
  vigentes con `grep -n -- "--color-\|--font-" src/styles/global.css`; los
  anteriores, con `git show 400df19:src/styles/global.css`. Los roles de los
  tokens no cambian, solo sus valores, y todos los pares de tokens siguen
  cumpliendo AA. Racional, alternativas descartadas y decisiones del dueño
  del sitio en `docs/adr/0003-identidad-visual-serena-e-innovadora.md` y
  `docs/adr/0005-paleta-acero-y-cobre-y-assets-de-marca-reproducibles.md`.
- Los SVG de marca (`src/assets/images/agas-lockup.svg`,
  `agas-lockup-blanco.svg`, `public/favicon.svg`) se recolorean con la
  paleta nueva y unifican en cobre el travesaño de la "A": `#9E5220` sobre
  superficies claras y `#C8813F` sobre oscuras. El único cambio de geometría
  es el radio de la baldosa, `rx` de 20 a 24. El lockup blanco además
  invierte la baldosa: fondo blanco con el trazo en acero, en vez de fondo
  de color con el trazo blanco.
- La bajada "SOLUCIONES INNOVADORAS" de los lockups deja de tener color
  propio y se deriva de los tokens: `primario` `#24455C` sobre superficies
  claras (`src/assets/images/agas-lockup.svg`) y `primario-claro` `#DCE6ED`
  sobre oscuras (`agas-lockup-blanco.svg` y la constante `bajadaClara`
  —antes `arenaTexto`— de `scripts/generar-marca-ml.mjs`, con la que se
  regeneran los dos banners de Mercado Libre, los únicos rasters que dibujan
  la bajada). Reemplaza los tres grises heredados de la
  etapa petróleo que el ADR 0005 había dejado como desviación registrada
  (`grep -rn "4E5E63\|9BB6BC\|B9C9CF\|arenaTexto" src/ scripts/ | wc -l` →
  `0`) y sube el contraste en las tres superficies: 6.11 → 9.11:1 en el
  header, 6.42 → 10.85:1 en el footer y 5.92 → 7.97:1 en el peor extremo del
  degradado de los banners. Comandos de medición y racional en
  `docs/adr/0006-la-bajada-del-lockup-se-deriva-de-los-tokens.md`.
- Los rasters de marca pasan a la paleta nueva y dejan de hacerse a mano:
  `public/logo.png`, `public/apple-touch-icon.png`,
  `src/assets/images/logo.png` y los tres de `marca/mercadolibre/` salen de
  `node scripts/generar-marca-ml.mjs`. Cierra el pendiente que el ADR 0003
  había dejado abierto, con el que el sitio convivía con dos paletas en sus
  PNG.
- El fondo del hero del home deja de llevar colores literales: sus dos
  resplandores radiales pasan de `rgba()` decimal a
  `color-mix(in srgb, var(--color-acento) 35%, transparent)` y
  `color-mix(in srgb, var(--color-destacado) 12%, transparent)`. Con eso el
  sitio queda sin ningún color literal fuera de `global.css` y de los assets
  de marca:
  `grep -rnE "rgba?\(|hsla?\(|#[0-9a-fA-F]{3,8}\b" src/ --include="*.astro" --include="*.tsx" --include="*.ts" --include="*.css" | grep -v "src/styles/global.css" | wc -l`
  → `0`.
- Hero del home reconstruido: chip, título con palabra acentuada, bajada y
  sellos de confianza salen de `site.hero` y `site.sellosConfianza`, con
  `ConstelacionMarca` en lugar del lockup grande y la decoración flotante.
  El `<h1>` pasa de "Soluciones innovadoras en accesorios tech" al título
  del hero (`grep -n '"titulo"' src/data/site.json`).
- La reputación verde deja de ser un badge enlazado a Mercado Libre en el
  home y pasa a ser un sello de texto del hero, sin enlace; el home
  conserva sus enlaces salientes en los CTA, el header, el footer y la
  burbuja flotante.
- Barrido de identidad en todo el sitio: `font-extrabold` → `font-bold`
  (`global.css` importa solo Sora 600 y 700, así que los titulares topan en
  700: `grep -n "fontsource/sora" src/styles/global.css`;
  `grep -rn "font-extrabold" src/ | wc -l` → `0`), `text-destacado` sobre
  fondo claro → `text-destacado-oscuro` por contraste AA, y botones de
  acción de `rounded-full` a `rounded-xl` con `active:translate-y-[2px]`
  (chips, badges y pills conservan la forma de píldora).
- La ubicación pública del sitio pasa de Macul a Santiago, Región
  Metropolitana (`ubicacion` y `direccion.localidad` en
  `src/data/site.json`, `content/paginas/inicio.md`,
  `content/paginas/contacto.md`); afecta el texto visible y el
  `addressLocality` del JSON-LD `Organization`.
- El listener de `clic_saliente` (`src/components/Analitica.astro`) importa
  solo `analitica` con import nombrado directo de `src/data/site.json`, en
  vez del módulo accessor `lib/site` que arrastraba el objeto `site`
  completo al script inline de cada página: 2717 B → 481 B por página
  (medido extrayendo el `<script type="module">` que contiene
  `clic_saliente` de `dist/index.html` en un build con `PUBLIC_GA4_ID`
  seteado y contando `len(script.encode('utf-8'))`).
- El generador de catálogo (`npm run generar`) sube el máximo de imágenes
  por producto, variante y miembro de familia a 7 (antes 6/3/5
  respectivamente); el límite sigue siendo un tope, no un mínimo.
- Invariante de promociones: el sitio ahora publica promociones y cupones
  curados a mano desde `src/data/promociones.json` (antes nunca se
  mostraban), con ventana de vigencia explícita y filtrado por fecha en
  build; las promos vencidas requieren un redeploy periódico para dejar
  de mostrarse (ver `docs/adr/0001-promociones-curadas.md` y
  `docs/adr/0002-filtrado-promos-solo-en-build.md`).
- Meta description de `/promociones/` acortada a menos de 150 caracteres.
- Meta descriptions de `/productos/`, `/terminos-y-condiciones/`,
  `/categorias/nintendo-switch/`, `/preguntas-frecuentes/` y de la guía
  "Cómo proteger tu control de PS5" acortadas a 155 caracteres o menos.
- `<title>` de las 5 guías de `content/guias/` acortado con `metaTitulo`
  (el título editorial y el H1 no cambian).
- `tests/unit/resenas.test.ts`: el barrido del 2026-08-03 marca
  `pack-3-laminas-vidrio-switch-2` como publicación de catálogo compartido
  de Mercado Libre (`grep -n "Catálogo" ../agas-context/publicaciones/MLC1880083137*/publicacion.md`
  → `Catálogo: Sí`), así que su review sale del agregado de `resenas.json`
  igual que las otras publicaciones de catálogo ya excluidas; se agrega el
  slug a `SLUGS_REVIEWS_CATALOGO_ML` en el test.
- Descripción de la categoría `audio` (`CATEGORIAS` en
  `scripts/generar-catalogo.mjs` y `src/data/site.json`), de "Audífonos y
  manos libres USB-C para tu celular." a "Audífonos con cable USB-C y
  Bluetooth TWS inalámbricos para tu celular.", para cubrir el producto
  Bluetooth TWS nuevo.

### Eliminado

- `src/components/DecoracionFlotante.astro` y
  `src/components/BadgeMercadoLibre.astro`: código muerto tras el hero
  nuevo (`grep -rn "DecoracionFlotante\|BadgeMercadoLibre" src/ e2e/ tests/
  | wc -l` → `0`).
- Dependencia `@fontsource/manrope`, reemplazada por `@fontsource/sora`.
- Filtrado de vigencia de promociones en cliente (`src/lib/promoFiltro.ts`
  y los `<script>` que lo invocaban en `/promociones/` y en
  `PromocionesResumen.astro`): la vigencia se filtra solo en build (ver
  `docs/adr/0002-filtrado-promos-solo-en-build.md`).

### Corregido

- El enlace a la tienda de Mercado Libre (`site.mercadolibre.tienda`) usa
  `https` en vez de `http`.
- La reputación del home excluye las reseñas de publicaciones de catálogo
  de Mercado Libre (compartidas entre todos los vendedores de esa página
  de producto): solo cuenta reseñas de publicaciones propias de AGAS.
- La meta description de `pack-2-laminas-vidrio-switch-oled` decía `4.9★`
  cuando el barrido del 2026-08-03 baja el promedio a `4.8` (17 reviews);
  ahora coincide con el JSON-LD `aggregateRating` de su propia ficha.

## [1.0.0] - 2026-07-22

Primera versión estable del sitio en producción (agassoluciones.cl).

### Agregado

- Sitio catálogo estático con Astro 7, islas React 19 y Tailwind CSS 4:
  home, listado de productos con buscador, categorías, fichas de producto
  con galería/lightbox y selector de variantes, diseños y familias con
  deep-link a Mercado Libre por opción.
- Generador de catálogo (`npm run generar`) que lee el barrido de
  publicaciones de Mercado Libre desde `../agas-context` y produce fichas,
  imágenes WebP, `catalogo.json`, `resenas.json` y `llms.txt`.
- Guías de compra y uso (`content/guias/`) y descripciones propias por
  producto (`textos-productos.json`), ambas editoriales.
- Páginas de preguntas frecuentes, contacto, términos y condiciones y 404.
- SEO completo: meta tags, Open Graph, Twitter Card, JSON-LD
  (Organization, Product/Offer, FAQPage), sitemap, robots.txt con Content
  Signals afirmativas para búsqueda e IA.
- Reseñas reales de Mercado Libre en home y fichas de producto.
- Burbuja flotante de Mercado Libre en todas las páginas: lleva a la
  tienda oficial y, en la ficha de producto, al mismo destino que el CTA
  "Ver en Mercado Libre", sincronizada con la variante activa.
- Suites de tests: Vitest (unitarias de datos, SEO y ficha) y Playwright
  (e2e desktop y mobile).
- Deploy en Cloudflare (Workers & Pages) con Wrangler y assets estáticos.

[Unreleased]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.9.0...HEAD
[1.9.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/GaboHub/agas-soluciones-innovadoras-site/releases/tag/v1.0.0
