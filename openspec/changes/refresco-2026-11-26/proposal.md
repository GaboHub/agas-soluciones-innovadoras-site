## Why

`mi-app-ml` cifra en reposo los tokens de Mercado Libre de `ml_account` (`enc:v1:` + AES-256-GCM). El barrido manda `access_token` tal cual como Bearer, así que toda llamada a la API falla y el catálogo no se puede refrescar. Además hay productos y promociones nuevos en la cuenta que el sitio no publica.

## What Changes

- El barrido descifra el token `enc:v1:` con `AGAS_ML_TOKEN_CIPHER_KEY` (misma clave que `ML_TOKEN_CIPHER_KEY` de `mi-app-ml`) y aborta antes de escribir si no puede.
- Refresco del catálogo 2026-11-26: fichas nuevas, categoría nueva «Cables y adaptadores» y promociones vigentes.

## Impact

- Specs: `barrido` (Configuración por entorno, Token cifrado en reposo); `catalogo`, `promociones` y `sitio` según el chunk 2.
- Código: `scripts/exportar-contexto-ml.py`, `requirements-dev.txt`, `.env.example`, `tests/python/`.
- SEO/GEO: el chunk 1 no toca superficies públicas; el chunk 2 suma URLs al sitemap, JSON-LD y `llms.txt`.
