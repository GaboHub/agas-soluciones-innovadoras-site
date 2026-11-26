## §1 Token cifrado en reposo (chunk 1)

Fuente del formato: `mi-app-ml/agas-app-ml-back/src/main/java/cl/agas/mlapp/organization/persistence/MlTokenCipher.java` (solo lectura).

- `PREFIX = "enc:v1:"`, `AES/GCM/NoPadding`, nonce de 12 bytes al inicio, tag de 128 bits al final (Java lo concatena al cifrado), sin AAD.
- Valor guardado: `Base64.getUrlEncoder().withoutPadding()` → en Python hay que reponer el relleno (`"=" * (-len(s) % 4)`) antes de decodificar. El cuerpo MUST ser base64url canónico sin relleno, como lo produce el encoder de Java; la guarda es del barrido: un carácter fuera del alfabeto `A–Z a–z 0–9 - _` (incluidos `=`, `+` y `/`) o bits sobrantes no nulos en el último carácter son descifrado fallido. Guarda única: tras `urlsafe_b64decode` (que por sí solo descarta caracteres ajenos en silencio), `urlsafe_b64encode(bytes).rstrip(b"=")` MUST ser igual al cuerpo guardado.
- Clave: `Base64.getDecoder()` estándar, 32 bytes exactos → `base64.b64decode(valor, validate=True)`.
- Descifrado: `cryptography.hazmat.primitives.ciphers.aead.AESGCM(clave).decrypt(nonce, cifrado_y_tag, None)`. `cryptography` ya viene en el `python3` del sistema (41.0.7). Se fija en `requirements-dev.txt` para el `.venv` de `npm run test:py`, con una versión que instale en el `.venv`.

Flujo en `main()`: `load_account()` → `ensure_token_is_valid(account)` → token en claro → `mkdir` de la salida. El token en claro reemplaza a `account["access_token"]` como el valor que reciben `run_only_mode`/barrido completo; ningún otro camino lee `access_token` crudo.

Errores: `sys.exit(<mensaje>)` fuera del bloque `except` o con `raise SystemExit(...) from None`, para que no se encadene una traza con el valor. El mensaje nombra `AGAS_ML_TOKEN_CIPHER_KEY` y dice qué falló (ausente, mal formada, no descifra); nunca interpola la clave, el valor guardado ni el token, y nada de eso aparece tampoco en stdout ni stderr del proceso. Tres casos distintos, cada uno con su mensaje y rechazado por su propia guarda: clave ausente o vacía; clave que no es base64 o no mide exactamente 32 bytes (una de 16, 24 o 33 bytes la rechaza la guarda de longitud, no `AESGCM`); descifrado que falla (`InvalidTag`, base64url no canónico, valor más corto que nonce + tag). Los tests de error afirman el motivo específico de cada caso y capturan stdout y stderr completos (`capsys`) para afirmar la ausencia de clave, valor guardado y token.

Token sin prefijo: se devuelve tal cual aunque la clave no esté definida (fixtures del arnés usan `"tok"`).

Arnés (`tests/python/arnes_barrido.py`): hoy `Session.get` se parchea con una lambda que ignora la sesión, así que no puede expresar «el Bearer es el token en claro». Se extiende para registrar `sesion.headers.get("Authorization")` en cada llamada (sin cambiar la forma de `self.llamadas`, que usan otros tests, o ajustándolos en el mismo commit). `_thread_local` del módulo cachea la sesión por hilo; el módulo se recarga por test (`cargar_modulo`), así que no hay sesión vieja entre tests.

Fixtures de cifrado en los tests: se construyen con `AESGCM` igual que Java (nonce de 12 bytes + `encrypt` con tag al final), `base64.urlsafe_b64encode(...).rstrip(b"=")`, con un token en claro cuya longitud total `12 + len + 16` no sea múltiplo de 3, para que el test muerda si la implementación no repone el relleno.

Entorno de los tests: `conftest.py` borra toda `AGAS_*` del entorno antes de cada test, así que la clave real del `.env` del usuario no se filtra; cada test fija `AGAS_ML_TOKEN_CIPHER_KEY` con `monkeypatch.setenv` o con el `.env` temporal del arnés según el scenario.

`.env.example`: agrega `AGAS_ML_TOKEN_CIPHER_KEY=` vacía.

## §2 Refresco del catálogo y categoría «Cables y adaptadores» (chunk 2)

Un solo commit verde: el hook de pre-commit corre `npm test` completo y los tests de marca usan el `site.json` real con su guarda de número de categorías, así que categoría nueva, carrusel, fichas y home entran juntos. Se trabaja sin commitear hasta que todo pase.

Entrada: `AGAS_CONTEXT_DIR=/home/gabs/workspace/agas-context` (barrido del 2026-11-26 con `Errores: 0`, ya hecho por el hilo; solo lectura). El worktree no tiene `.env`: exportar la variable al correr `npm run generar`.

### §2.1 Generador (`scripts/generar-catalogo.mjs`)

`REGLAS_CATEGORIA`, en este orden: audio, playstation-5, nintendo-switch y, al final, `{ patron: /cable|hub|adaptador/i, categoria: 'cables-y-adaptadores' }`.

`SLUG_MAP`: la entrada `MLC3556230302` (`pack-2-laminas-vidrio-nintendo-switch`) se conserva para que el slug no cambie si la publicación vuelve de `paused`; su aviso «No se encontró carpeta» es esperado. Entradas nuevas:

| prefijo | slug | titulo | extra |
| --- | --- | --- | --- |
| `MLC4715396638` | `estuche-rigido-poliester-vidrio-switch-2` | `Estuche Rígido Poliéster Trenzado Switch 2 + Lámina Vidrio` | — |
| `familia-kit-4en1-para-switch-2-estuche-lamina-vi` | `kit-4en1-estuche-poliester-acrilica-grips-switch-2` | `Kit 4en1 Estuche Poliéster Carcasa Acrílica Lámina Grips Switch 2` | `agruparPorDiseno: true`, `etiquetas: { grupo: 'Carcasa', opcion: 'Grips' }` (misma matriz que `kit-estuche-eva-carcasa-acrilica-grips-switch-2`) |
| `familia-kit-5en1-para-switch-2-estuche-rigido-gr` | `kit-5en1-estuche-rigido-grip-ergonomico-switch-2` | `Kit 5en1 Switch 2 Estuche Rígido Grip Ergonómico Vidrio` | `coloresMiembros: { MLC2450976939: 'Negro', MLC2450976937: 'Negro con detalles azul y rojo' }` |
| `MLC4701013854` | `cable-usb-c-usb-c-100w-1m` | `Cable USB-C a USB-C 100W Carga Rápida y Datos 1 m` | — |
| `MLC2418596229` | `cable-usb-a-usb-c-6a-1m` | `Cable USB-A a USB-C 6A Carga Rápida y Datos 1 m` | — |
| `MLC2435028841` | `hub-usb-c-6en1-hdmi-4k` | `Hub Adaptador USB-C 6 en 1 HDMI 4K, USB, PD y Lector SD/TF` | — |

Avisos esperados de `npm run generar` y ningún otro: `paused` de `MLC3556230302` y del miembro negro de open ear, `closed` de `MLC4160547282`, prefijo sin carpeta de `MLC3556230302`. Cualquier «Carpeta sin mapeo explícito» o «no matcheó ninguna regla» es defecto.

### §2.2 `src/data/site.json`

- `categorias` en orden: nintendo-switch, playstation-5, audio, cables-y-adaptadores. La nueva: `{ "slug": "cables-y-adaptadores", "nombre": "Cables y adaptadores", "resumen": "Cables USB-C de carga y hubs con salida HDMI 4K para tu celular o notebook.", "productos": ["cable-usb-c-usb-c-100w-1m", "cable-usb-a-usb-c-6a-1m", "hub-usb-c-6en1-hdmi-4k"] }`.
- nintendo-switch: sale `pack-2-laminas-vidrio-nintendo-switch`; `estuche-rigido-poliester-vidrio-switch-2` va justo después de `estuche-rigido-vidrio-switch-2`, `kit-4en1-estuche-poliester-acrilica-grips-switch-2` justo después de `kit-estuche-eva-carcasa-acrilica-grips-switch-2` y `kit-5en1-estuche-rigido-grip-ergonomico-switch-2` justo después de `kit-5en1-nintendo-switch-2`. Resultado: 19 fichas. playstation-5 8, audio 3, cables-y-adaptadores 3.
- `descripcion`: `Tienda chilena que elige con criterio productos para tu día a día —hoy gaming, audio y conectividad— y vende por Mercado Libre con despacho a todo Chile.` (153 caracteres; la meta description de la home es este campo y el límite es 160).
- `hero.bajada`: `Seleccionamos con criterio productos que resuelven de verdad: hoy, los que cuidan tus consolas, tu música y tu conexión. Compra protegida por Mercado Libre y despacho el mismo día a todo Chile.`
- `hero.leyendaConstelacion` no cambia.

### §2.3 `src/data/textos-productos.json`

Sale `pack-2-laminas-vidrio-nintendo-switch`. Entran, tal cual:

| slug | descripcion | metaDescription |
| --- | --- | --- |
| `estuche-rigido-poliester-vidrio-switch-2` | Estuche rígido para la Nintendo Switch 2 con exterior de poliéster trenzado de alta resistencia e interior suave de gamuza, que protege la consola de golpes, caídas y rayones en viajes y en casa. Incluye una lámina de vidrio templado 9H de alta claridad que conserva la sensibilidad táctil de la pantalla. | Estuche rígido de poliéster trenzado para Nintendo Switch 2, con interior de gamuza y lámina de vidrio templado 9H. Despacho el mismo día por Mercado Libre. |
| `kit-4en1-estuche-poliester-acrilica-grips-switch-2` | Kit 4 en 1 para la Nintendo Switch 2: estuche rígido con cubierta de poliéster trenzado negro, carcasa acrílica transparente o negro mate con diseño dividido que deja retirar los Joy-Con, lámina de vidrio templado 9H y cuatro grips de silicona para las palancas, que también calzan en el control Pro. Eliges la carcasa y uno de nueve colores de grips. Hecho a la medida de Switch 2; no sirve para Switch 1, OLED ni Lite. | Kit 4 en 1 Switch 2: estuche rígido de poliéster, carcasa acrílica, vidrio templado 9H y 4 grips en 9 colores. Despacho el mismo día por Mercado Libre. |
| `kit-5en1-estuche-rigido-grip-ergonomico-switch-2` | Kit 5 en 1 para la Nintendo Switch 2: estuche rígido de poliéster trenzado con cierre de detalles azul y rojo, grip ergonómico para jugar en modo portátil, dos fundas de silicona para los Joy-Con, lámina de vidrio templado con kit de instalación y grips de silicona para las palancas. El grip viene en negro o en negro con detalles azul y rojo. El grip y las fundas son para modos de juego distintos: no se usan juntos y el grip no va dentro del estuche. | Kit 5 en 1 Switch 2: estuche rígido, grip ergonómico en 2 colores, fundas para Joy-Con, vidrio templado y grips. Despacho el mismo día por Mercado Libre. |
| `cable-usb-c-usb-c-100w-1m` | Cable USB-C a USB-C de 1 metro con carga rápida Power Delivery de hasta 100W (20V/5A) y datos USB 2.0 a 480 Mbps. Su recubrimiento de TPE es suave y flexible, y los conectores tienen cuello reforzado contra quiebres. Carga celulares, tablets, notebooks y consolas portátiles como Nintendo Switch o Steam Deck. No transmite video. | Cable USB-C a USB-C de 1 m con carga rápida Power Delivery de 100W para notebook, celular y consola portátil. Despacho el mismo día por Mercado Libre. |
| `cable-usb-a-usb-c-6a-1m` | Cable USB-A a USB-C de 1 metro, modelo Bulud S38, para carga rápida de hasta 6A y transferencia de datos. Tiene cabezales reforzados contra dobleces y tirones y un recubrimiento flexible antideslizante que evita enredos. Sirve para celulares, tablets, consolas portátiles, controles y audífonos con puerto USB-C, incluido el iPhone 15 en adelante. | Cable USB-A a USB-C de 1 m con carga rápida de hasta 6A, datos y cabezales reforzados. Despacho el mismo día a todo Chile por Mercado Libre. |
| `hub-usb-c-6en1-hdmi-4k` | Hub adaptador USB-C 6 en 1 que convierte un puerto tipo C en salida HDMI 4K a 30 Hz, dos USB-A, un USB-C Power Delivery de hasta 87W para cargar mientras trabajas y lectores de tarjetas SD y microSD. Carcasa de aluminio gris espacial, compacto y sin drivers. Para el video, el puerto USB-C de tu equipo debe tener salida de video (DisplayPort Alt Mode o Thunderbolt). | Hub USB-C 6 en 1 con HDMI 4K, 2 USB-A, carga PD de 87W y lector SD/microSD para notebook y tablet. Despacho el mismo día por Mercado Libre. |

Toda `metaDescription` ≤ 160 caracteres (comprobar con `node -e` sobre el JSON). Ninguna cita estrellas ni reseñas.

### §2.4 `content/paginas/cables-y-adaptadores.md`

```
---
titulo: Cables y adaptadores
slug: cables-y-adaptadores
tipo: categoria
---

# Cables y adaptadores

Cables USB-C de carga rápida y datos, y un hub adaptador con salida HDMI 4K, para tu celular, tablet o notebook.

Compra directo en Mercado Libre y recibe en cualquier punto de Chile vía Mercado Envíos.
```

### §2.5 `src/data/promociones.json`

`cupones: []` (los dos cupones de seguidores vencen el 2026-11-26, día del barrido). `campanas`, en este orden:

| id | nombre | descripcion | desde | hasta |
| --- | --- | --- | --- | --- |
| `oferta-noviembre-diciembre` | Oferta vigente noviembre–diciembre | Descuentos activos en nuestro catálogo de Mercado Libre durante el período. | 2026-11-14 | 2026-12-13 |
| `black-friday-2026` | Black Friday | Descuentos de Black Friday por tiempo limitado en nuestro catálogo de Mercado Libre. | 2026-11-26 | 2026-12-03 |
| `navidad-2026` | Navidad | Descuentos de Navidad en nuestro catálogo de Mercado Libre. | 2026-12-04 | 2026-12-25 |

Fuente (referencia, curado a mano): `C-MLC1087057` 2026-11-14T03:00Z → 2026-12-14T02:59:59Z; `P-MLC18207080` 2026-11-26T03:00Z → 2026-12-04T03:00Z; `P-MLC18207114` 2026-12-04T03:00Z → 2026-12-26T03:00Z. `aclaracion` y `faqs` no cambian. Las fixtures de `tests/unit/promociones.test.ts` que lean el archivo real se ajustan.

### §2.6 Home y glifo (`ui: creación` para el glifo, `ui: pulido` para la grilla)

- `src/components/GlifoCategoria.astro`: rama nueva `slug === 'cables-y-adaptadores'` con este contenido, y el slug se suma a la lista que excluye la rama de respaldo:
  ```
  <rect x="3.5" y="5" width="5" height="5.5" rx="1.5" />
  <path d="M4.75 5V3.5h2.5V5" />
  <rect x="15.5" y="13.5" width="5" height="5.5" rx="1.5" />
  <path d="M16.75 19v1.5h2.5V19" />
  <path d="M6 10.5V15a3 3 0 0 0 6 0V9a3 3 0 0 1 6 0v4.5" />
  ```
- `src/pages/index.astro`: subtítulo de `#categorias` = `Accesorios para tus consolas, tu celular y tu notebook, listos para despacho a todo Chile.`; la grilla pasa de `lg:grid-cols-3` a `lg:grid-cols-4` (2 × 2 desde 640 px, una fila de 4 desde `lg`). Revisar con `impeccable` que nombre y resumen de la tarjeta no se corten a 1024 px.

### §2.7 Carrusel de redes de 7 láminas (`scripts/generar-marca-redes.mjs`, `marca/redes/`)

Contrato visual: la maqueta aprobada `/tmp/claude-1000/-home-gabs-workspace-agas-site/84945e26-4b61-490c-b4d9-6b1436958c0b/scratchpad/maqueta-carrusel/carrusel-presentacion.html` y su render de referencia `…/maqueta-carrusel/prueba-sharp/carrusel-presentacion-{1..7}.png` (solo lectura). Cambios en el script:

- `NUMERO_LAMINAS` 6 → 7 (arrastra `ANCHO_TIRA` 7560, clips `clip-lamina-0..6` y `RASTERS_REDES` a `carrusel-presentacion-1..7.png`).
- Guarda de `svgCarrusel`: `site.categorias.length !== 4`, mensaje `El layout del carrusel de 7 láminas asume exactamente 4 categorías; site.json tiene N.`
- `posicionesTile = ['derecha', 'izquierda', 'derecha', 'izquierda']`.
- `svgLamina6` (compra segura) pasa a `offsetX: ANCHO_LAMINA * 6`, `indiceActual: 6`, y el rótulo de `verificarBloquesEnLaCaja` a «la lámina 7».
- `svgProgreso` sin cambio de código (itera `NUMERO_LAMINAS`): siete barras.
- `fantasmasSueltas = [{x:2088,y:765,lado:144},{x:3156,y:330,lado:168},{x:4254,y:885,lado:132},{x:5316,y:330,lado:168},{x:6396,y:435,lado:168}]`. `fantasmasConstelacion` y baldosa principal sin cambio.
- `partirEnLineas`: un token de hasta dos caracteres (sin contar `.,:;`) se une al siguiente antes de medir, para que ninguna línea, salvo la última de cada bloque de texto, termine en una palabra de una o dos letras; la regla vale para todos los bloques de todas las láminas, cualquiera sea su cuerpo.
- Se borra `marca/redes/carrusel-presentacion-*.png` y se regenera con `node scripts/generar-marca-redes.mjs` después de dejar `site.json` final; deben salir 7 láminas de 1080×1350. Por encima del pie (y < 1221) las láminas 1, 4 y 7 deben quedar idénticas a las de referencia de la maqueta; las diferencias aceptadas son los conteos reales.
- Tests de marca: guardas a «4 categorías» (rechazo con 3 y con 5), rasters `{1..7}`, conteo de la primera categoría desde el `site.json` real.

### §2.8 Literales de tests

Barrido de invariante, no lista cerrada: `rg -n "tres categor|3 categor|exactamente 3|6 láminas|seis láminas|1\.\.6|pack-2-laminas-vidrio-nintendo-switch" tests e2e scripts src` y cada conteo de fichas, categorías o reseñas que el refresco mueva (`tests/unit/contenido.test.ts`, `tests/unit/textos-productos.test.ts`, `tests/unit/resenas.test.ts`, `e2e/buscador.spec.ts`, `e2e/interlinking.spec.ts`, `e2e/listados-visual.spec.ts`, `tests/spec/catalogo/categoria-por-reglas.test.ts`, `tests/spec/marca/*`). Cifras de reseñas: `node -p "const r=require('./src/data/resenas.json');[r.totalReviews,r.promedioGeneral]"`. Muestras e2e por estructura en `e2e/spec/_muestras.ts` si alguna ficha usada salió.

## §3 Reintentos ante 429 (entra en el commit del chunk 2)

Causa raíz: barridos completos repetidos con pausas de hasta 30 min siguieron terminando con reseñas en 429, así que la poda nunca corre y una publicación con reseñas reales (`MLC2035097907`) queda con «Sin datos de reviews.». `get_with_retry` da 3 intentos con esperas de 0,3–0,6 s y 0,6–0,9 s: menos de 2 s en total, frente a una ventana de límite de Mercado Libre que no cede en ese tiempo.

Cambio en `scripts/exportar-contexto-ml.py`: el tope de intentos y la base de espera dependen del resultado del último intento. 429 → hasta 6 intentos, espera `2·2^(n-1) + U(0, 1)` s (2, 4, 8, 16 y 32 s más jitter, ≥ 62 s acumulados). 500/502/503/504 o excepción de red → sin cambio (3 intentos, `0.3·2^(n-1) + U(0, 0.3)`). `Retry-After` mayor manda en los dos. Constantes nuevas con nombre propio (p. ej. `RATE_LIMIT_MAX_RETRIES = 6`, `RATE_LIMIT_BASE_DELAY_SECONDS = 2`, `RATE_LIMIT_JITTER_SECONDS = 1`).

Tests: `tests/python/spec/test_reintentos_con_backoff.py` cubre los scenarios «Límite de tasa que cede» y «Límite de tasa persistente» con el arnés (`time.sleep` ya está parcheado y registra `esc.esperas`); los existentes siguen pasando (los de 500 y excepciones conservan 3 intentos). Mordidas: cada constante nueva, la elección del tope según el último estado y la base según el estado.
