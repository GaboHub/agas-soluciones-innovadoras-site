## 1. Barrido descifra el token (carril infra, nace de `e7c39dd`)

Lee: `design.md` §1, delta `specs/barrido/spec.md`.

Archivos: `scripts/exportar-contexto-ml.py`, `requirements-dev.txt`, `.env.example`, `tests/python/arnes_barrido.py`, `tests/python/spec/test_token_cifrado_en_reposo.py` (nuevo), `tests/python/spec/test_configuracion_por_entorno.py` solo si hace falta ajustar.

- [x] 1.1 Tests de spec de «Token cifrado en reposo»: un test por scenario (5), en rojo primero.
- [x] 1.2 Arnés registra el header `Authorization` de cada llamada.
- [x] 1.3 Descifrado `enc:v1:` en el script y uso del token en claro en `main()`.
- [x] 1.4 `cryptography` fijado en `requirements-dev.txt`; `AGAS_ML_TOKEN_CIPHER_KEY=` en `.env.example`.
- [x] 1.5 Mordidas por línea tocada (incluido el relleno base64url, el orden respecto de `mkdir` y la ausencia de secretos en el mensaje); auditoría de spec en verde.

Criterios: scenarios de «Token cifrado en reposo» y «Configuración por entorno».

## 2. Catálogo 2026-11-26 y categoría «Cables y adaptadores» (mismo carril, nace de `98d075d`)

Lee: `design.md` §2 y §3, deltas `specs/catalogo/spec.md`, `specs/marca/spec.md` y «Reintentos con backoff» de `specs/barrido/spec.md`. Un solo commit verde al final (ver el porqué en §2).

Archivos: `scripts/generar-catalogo.mjs`, salidas de `npm run generar` (`content/productos/`, `src/assets/images/productos/`, `src/data/resenas.json`), `src/data/site.json`, `src/data/textos-productos.json`, `src/data/promociones.json`, `content/paginas/cables-y-adaptadores.md` (nuevo), `src/components/GlifoCategoria.astro`, `src/pages/index.astro`, `scripts/generar-marca-redes.mjs`, `marca/redes/carrusel-presentacion-*.png`, y los tests que el barrido de §2.8 encuentre (incluidos `tests/spec/catalogo/`, `tests/spec/marca/`, `tests/unit/`, `e2e/`). No toca `marca/redes/README.md`, `AGENTS.md` ni specs vivas (cierre documental).

- [x] 2.1 Tests de spec en rojo: «Categoría por reglas» (scenario Cable o adaptador), «Guardas de los generadores de marca» (Categorías distintas de cuatro), «Carrusel de presentación en siete láminas» (archivo nuevo en `tests/spec/marca/`, un test por scenario).
- [x] 2.2 Generador (§2.1) y `npm run generar` con `AGAS_CONTEXT_DIR` exportada; avisos exactamente los de §2.1.
- [x] 2.3 Datos: `site.json` (§2.2), `textos-productos.json` (§2.3), página de categoría (§2.4), promociones (§2.5).
- [x] 2.4 Home y glifo (§2.6), con `impeccable` (`polish`) y `impeccable detect` sobre lo tocado.
- [x] 2.5 Carrusel (§2.7) y regeneración de los 7 PNG; comparar contra el render de referencia de la maqueta.
- [x] 2.0 Reintentos ante 429 (`design.md` §3, delta `specs/barrido/spec.md` «Reintentos con backoff»), en `scripts/exportar-contexto-ml.py` y `tests/python/spec/test_reintentos_con_backoff.py`; el hilo corre el barrido con este script antes de `npm run generar`.
- [x] 2.6 Literales de tests (§2.8) y mordidas por línea tocada en código; `npm run check`, tests unit y spec relacionados, Python si aplica.

Criterios: scenarios de los deltas de catálogo y marca; consistencia de categorías y fichas; seo-geo (meta ≤ 160, una entrada de textos por ficha); `npm run generar` sin avisos fuera de §2.1.
