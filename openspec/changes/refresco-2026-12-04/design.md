## §0 Decisiones del usuario (2026-12-04)

- Las fichas cuyas publicaciones están todas pausadas se mantienen (no pasan a 404).
- Los cupones de seguidores vuelven a publicarse.
- Al cierre se publica: squash a `main`, release SemVer con tag, push y deploy.

## §1 Entrada

- Barrido del 2026-12-04 ya hecho por el hilo en `/home/gabs/workspace/agas-context` (solo lectura): 215 publicaciones, 13 familias, `Errores: 0`. Log: `/home/gabs/workspace/agas_site-lab/refresco-2026-12-04/barrido.log`.
- La base de prod de `mi-app-ml` tiene las mismas 180 publicaciones activas que `pg-dev` tras la resincronización de hoy; la familia virtual del kit nuevo se copió de prod a `pg-dev`.
- Publicaciones pausadas (todas `out_of_stock`): sueltas `MLC1801369167`, `MLC1813007563`, `MLC3384790604`, `MLC3412797212`, `MLC3556230302`; los 18 miembros de la familia EVA acrílica de Switch 2; 9 miembros Camo Urbano de fundas PS5; open ear Negro y Violeta. Cerrada: `MLC4160547282`.
- Salida del generador vigente sobre este barrido (sonda del hilo, sin cambios de código): `/home/gabs/workspace/agas_site-lab/refresco-2026-12-04/generar-sonda.log`.
- El worktree no tiene `.env` ni `node_modules`: `npm ci` al empezar y `AGAS_CONTEXT_DIR=/home/gabs/workspace/agas-context npm run generar`.

## §2 Estado agotado (chunk 1)

Contrato: deltas `specs/catalogo/spec.md`, `specs/seo-geo/spec.md` y `specs/sitio/spec.md`. Este chunk no regenera `content/productos/`: las fichas actuales no traen `agotado` y siguen siendo válidas.

### §2.1 Generador (`scripts/generar-catalogo.mjs`)

- Filtro de sueltas (hoy en el `filter` de `carpetas`, ~línea 995) y de miembros (`dividirMiembrosFamilia`, ~línea 610), y la omisión de familias sin miembros activos (~línea 1010): pasan a la regla de «Publicaciones activas y pausadas». La gemela `paused` de una `active` con el mismo `user_product_id` se descarta antes de `detectarCarpetasDuplicadas`.
- Avisos: descarte por estado (`⚠ <carpeta o título>: estado <estado>, se descarta`, sin cambios), gemela pausada (`⚠ <carpeta>: estado paused con gemela activa, se descarta`) y ficha agotada (`⚠ <slug>: sin publicación activa, ficha agotada`).
- Frontmatter: `agotado: true` va justo después de `condicion` y solo en fichas agotadas. La regeneración sigue siendo idempotente.

### §2.2 Esquema (`src/content.config.ts`)

`agotado: z.literal(true).optional()`: `agotado: false` hace fallar el build.

### §2.3 Ficha (`ui: creación`)

- `src/data/site.json`: clave nueva `"avisoAgotado": "Agotado por ahora"` junto a `envio`. El texto no se escribe en componentes (requirement «Datos de negocio fuera de los componentes»).
- `src/pages/productos/[slug]/index.astro` pasa a `FichaProducto` `agotado` (del frontmatter) y `avisoAgotado={site.avisoAgotado}`.
- `src/components/FichaProducto.tsx`: con `agotado`, un `<p data-testid="aviso-agotado">` con el texto, inmediatamente antes del bloque `div[aria-live]` del precio y con las mismas clases que `badge-envio` sin el ícono; `badge-envio` no se renderiza. Sin `agotado`, nada cambia. No es región viva.
- Nivel 1: tokens de rol de `src/styles/global.css` y la píldora existente de `badge-envio`; sin valores crudos. Cierre con `impeccable` (`polish`) e `impeccable detect` sobre lo tocado.

### §2.4 JSON-LD (`src/lib/seo.ts`)

`buildOffer` recibe `agotado` y devuelve `https://schema.org/OutOfStock` cuando es `true`; toda `Offer` de la ficha (simple, variantes, familia) usa el mismo valor. El tipo `OfferJsonLd.availability` admite los dos valores.

### §2.5 `llms.txt` (`src/lib/llms.ts`)

La línea de catálogo de una ficha agotada termina en `; agotado por ahora`. El tipo de ficha que recibe `llms.ts` incorpora `agotado`.

### §2.6 Home (`src/lib/productos.ts`)

`getProductosDestacados` excluye las fichas con `agotado` antes de `ordenarPorResenas`.

### §2.7 Tests de spec

- `tests/spec/catalogo/solo-publicaciones-activas.test.ts` pasa a `tests/spec/catalogo/publicaciones-activas-y-pausadas.test.ts`, cita `[catalogo] Publicaciones activas y pausadas` y lleva un test por scenario del delta.
- Un test por scenario nuevo: «Agotado falso» (frontmatter), «Oferta de ficha agotada», «Ficha agotada en el catálogo» (llms), `tests/spec/sitio/ficha-agotada.test.ts` (los dos scenarios) y «Agotada fuera de las más reseñadas» en `tests/spec/sitio/home.test.ts`.
- La auditoría de spec (`tests/spec/auditoria.test.ts`) en verde con el renombre.

## §3 Refresco 2026-12-04 (chunk 2, nace del sha aprobado del chunk 1)

### §3.1 Generador

Entrada nueva en `SLUG_MAP`, justo después de la de `kit-5en1-estuche-rigido-grip-ergonomico-switch-2`:

| prefijo | slug | titulo | extra |
| --- | --- | --- | --- |
| `familia-kit-funda-grip-case-ergonomico-lamina-vi` | `kit-grip-case-ergonomico-lamina-vidrio-switch-2` | `Kit Grip Case Ergonómico + Lámina Vidrio Switch 2` | `coloresMiembros: { MLC2456622471: 'Negro', MLC2456622469: 'Negro con detalles azul y rojo' }` |

Ninguna otra entrada cambia. `npm run generar` debe dar 35 fichas, 6 con `agotado: true`: `pack-2-laminas-vidrio-nintendo-switch`, `set-9en1-nintendo-switch-2`, `estuche-rigido-vidrio-switch-2`, `kit-5en1-nintendo-switch-2`, `estuche-goma-rigido-switch-2`, `kit-estuche-eva-carcasa-acrilica-grips-switch-2`. Avisos solo de estas clases: `closed` de `MLC4160547282`, miembros `paused` omitidos de fundas PS5 y open ear, y las 6 fichas agotadas. Cualquier «Carpeta sin mapeo explícito», «No se encontró carpeta» o «no matcheó ninguna regla» es defecto.

### §3.2 `src/data/site.json`

`nintendo-switch.productos`, exactamente en este orden (21):

```
lamina-vidrio-nintendo-switch
pack-2-laminas-vidrio-nintendo-switch
kit-estuche-vidrio-nintendo-switch
lamina-vidrio-switch-oled
pack-2-laminas-vidrio-switch-oled
kit-estuche-vidrio-switch-oled
lamina-vidrio-nintendo-switch-2
pack-2-laminas-vidrio-switch-2
pack-3-laminas-vidrio-switch-2
set-9en1-nintendo-switch-2
estuche-rigido-vidrio-switch-2
estuche-rigido-poliester-vidrio-switch-2
kit-5en1-nintendo-switch-2
kit-5en1-estuche-rigido-grip-ergonomico-switch-2
kit-grip-case-ergonomico-lamina-vidrio-switch-2
estuche-goma-rigido-switch-2
kit-estuche-eva-switch-2
carcasa-acrilica-nintendo-switch-2
kit-carcasa-acrilica-lamina-vidrio-switch-2
kit-estuche-eva-carcasa-acrilica-grips-switch-2
kit-4en1-estuche-poliester-acrilica-grips-switch-2
```

Las demás categorías no cambian (playstation-5 8, audio 3, cables-y-adaptadores 3). Ningún `resumen` cambia.

### §3.3 `src/data/textos-productos.json`

Entran, tal cual:

| slug | descripcion | metaDescription |
| --- | --- | --- |
| `kit-grip-case-ergonomico-lamina-vidrio-switch-2` | Kit para la Nintendo Switch 2 con funda Grip Case ergonómica de plástico duro y lámina de vidrio templado 9H. Sus empuñaduras contorneadas dan un agarre firme y cómodo en modo portátil sin tapar puertos, botones, gatillos ni ventilación, así que juegas y cargas la consola sin sacarle la funda. La lámina es muy transparente, conserva la respuesta táctil y tiene capa oleofóbica contra huellas. El grip viene en negro o en negro con detalles azul y rojo. Hecho a la medida de Switch 2; no sirve para Switch 1, OLED ni Lite. | Kit Switch 2: Grip Case ergonómico negro o con detalles azul y rojo, más lámina de vidrio templado 9H. Despacho el mismo día por Mercado Libre. |
| `pack-2-laminas-vidrio-nintendo-switch` | Dos láminas de vidrio templado hechas a la medida de la pantalla de 6.2 pulgadas de la Nintendo Switch 1, cada una en su caja con kit de instalación propio. Usa la primera hoy y guarda la segunda como repuesto sellado, libre de polvo y humedad. Dureza 9H, capa antihuellas y adhesión automática sin burbujas. No compatibles con Switch OLED ni Switch 2. | Pack de 2 láminas de vidrio templado para Nintendo Switch 1: repuesto sellado, dureza 9H y despacho el mismo día vía Mercado Envíos. |

La segunda fila es la que tuvo hasta v1.7.0 (`git show 0153642:src/data/textos-productos.json`). La `metaDescription` del kit nuevo mide 143 caracteres (`node -p "require('./src/data/textos-productos.json')['kit-grip-case-ergonomico-lamina-vidrio-switch-2'].metaDescription.length"`).

`audifonos-bluetooth-open-ear`: de la familia queda activo solo el amarillo (`MLC4421809574`). En `descripcion`, `Disponibles en negro, violeta y amarillo.` pasa a `Disponible en amarillo.`; la `metaDescription` queda `Audífonos Bluetooth open ear clip-on con estuche de carga USB-C y micrófono. En amarillo, con despacho el mismo día por Mercado Libre.` `fundas-silicona-grips-control-ps5` no cambia: «decenas de combinaciones» sigue siendo cierto con 90.

Ningún texto cita estrellas o reseñas que el frontmatter de su ficha no respalde tras la regeneración.

### §3.4 `src/data/promociones.json`

- `campanas`: sale `black-friday-2026`; `oferta-noviembre-diciembre` y `navidad-2026` no cambian.
- `cupones`, en este orden. Son los mismos textos que tuvieron hasta 2026-11-26. Fuente: `GET /seller-promotions/promotions/C-MLC1136833` y `C-MLC1136799`, 5 %, `finish_date` 2026-12-27T02:59:59Z; la respuesta está en `/home/gabs/workspace/agas_site-lab/refresco-2026-12-04/cupones.json`.

```json
[
  {
    "id": "nuevos-seguidores",
    "nombre": "Cupón nuevo seguidor",
    "porcentaje": 5,
    "condicion": "Sigue nuestra tienda en Mercado Libre por primera vez y recibe un 5% de descuento para tu primera compra.",
    "desde": "2026-11-27",
    "hasta": "2026-12-26"
  },
  {
    "id": "seguidores",
    "nombre": "Cupón seguidores",
    "porcentaje": 5,
    "condicion": "Si ya sigues nuestra tienda en Mercado Libre, tienes un 5% de descuento disponible para usar en tu próxima compra.",
    "desde": "2026-11-27",
    "hasta": "2026-12-26"
  }
]
```

### §3.5 Carrusel de redes

Con `site.json` final, `node scripts/generar-marca-redes.mjs` regenera `marca/redes/carrusel-presentacion-*.png` (nintendo-switch pasa de 19 a 21). Se commitean las láminas que cambien; republicarlas en redes es del usuario.

### §3.6 Literales que el refresco rompe

Invariante: ningún test codifica los conteos o cifras viejos ni da por retirada una ficha que vuelve. Barrido exigido como evidencia:

```
rg -n '\b(33|19|67)\b|4\.66|pack-2-laminas-vidrio-nintendo-switch|black-friday' tests e2e
```

Cifras nuevas, cada una con su comando (los valores de reseñas salen del comando tras `npm run generar`, no se escriben antes):

| Cifra | Valor | Comando |
| --- | --- | --- |
| fichas | 35 | `ls content/productos \| wc -l` |
| agotadas | 6 | `grep -l '^agotado: true' content/productos/*.md \| wc -l` |
| nintendo-switch | 21 | `node -p "require('./src/data/site.json').categorias.find(c=>c.slug==='nintendo-switch').productos.length"` |
| `totalReviews` | del comando | `node -p "require('./src/data/resenas.json').totalReviews"` |
| `promedioGeneral` | del comando | `node -p "require('./src/data/resenas.json').promedioGeneral"` |

Archivos ya señalados: `tests/unit/contenido.test.ts` (incluido el test que afirma que sale el pack de 2 láminas de Switch 1), `tests/unit/textos-productos.test.ts`, `tests/unit/resenas.test.ts`, `tests/unit/promociones.test.ts` (hoy afirma que el archivo curado no tiene cupones) y `e2e/buscador.spec.ts`. El `rg` manda sobre esta lista.

## §4 Commit y gates (los dos chunks)

- Un solo commit verde por chunk. El del chunk 1 incluye este directorio. `.githooks/pre-commit` corre `npm test` completo (check, Python, unit y e2e), así que el commit lleva los puertos: `E2E_PORT=<libre> E2E_PORT_GA4=<libre> git commit …`. Nunca `--no-verify`.
- Antes del commit, cada spec e2e creado o modificado corre una vez, solo ese archivo: `E2E_PORT=<libre> E2E_PORT_GA4=<libre> npm run test:e2e -- <spec>`. El 4321 suele estar ocupado por otro proyecto: siempre puertos libres.
- `openspec validate refresco-2026-12-04 --strict` en verde.
