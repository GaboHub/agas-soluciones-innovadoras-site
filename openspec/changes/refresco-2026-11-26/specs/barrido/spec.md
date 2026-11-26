## MODIFIED Requirements

### Requirement: Configuración por entorno
El barrido SHALL leer su configuración del entorno y de `.env` en la raíz del repo; una variable ya exportada MUST prevalecer sobre el archivo, y un `AGAS_ML_USER_ID` no numérico MUST terminar el proceso con mensaje y sin escribir.

| Variable | Default | Uso |
| --- | --- | --- |
| `AGAS_ML_USER_ID` | `3016787556` | fila de `ml_account` |
| `AGAS_CONTEXT_DIR` | `../agas-context` relativo a la raíz | default de `--output`; la misma variable la lee el generador |
| `AGAS_PG_CONTAINER` / `AGAS_PG_USER` / `AGAS_PG_DB` | `pg-dev` / `agas` / `mi_app_ml` | `docker exec … psql --csv` |
| `AGAS_ML_TOKEN_CIPHER_KEY` | sin default | clave AES-256 en base64 estándar (32 bytes), la misma `ML_TOKEN_CIPHER_KEY` de `mi-app-ml` |

#### Scenario: El entorno manda sobre el archivo
- **WHEN** `.env` define `AGAS_PG_DB=x` y el entorno exporta `AGAS_PG_DB=y`
- **THEN** las consultas usan la base `y`

#### Scenario: Id de vendedor inválido
- **WHEN** `AGAS_ML_USER_ID=abc`
- **THEN** el proceso termina con código distinto de 0 y no crea el directorio de salida

### Requirement: Reintentos con backoff
Cada petición HTTP SHALL reintentarse ante 500, 502, 503, 504 o excepción de red hasta completar 3 intentos, esperando `0.3·2^(n-1) + U(0, 0.3)` segundos, y ante 429 hasta completar 6 intentos, esperando `2·2^(n-1) + U(0, 1)` segundos; en ambos casos se espera `Retry-After` si es mayor. El tope lo fija el resultado del último intento. Agotados los intentos MUST devolver la última respuesta o lanzar `RuntimeError` si solo hubo excepciones.

Rationale: Mercado Libre limita `/reviews/item/{id}` por ventana de tiempo; tres intentos en cerca de un segundo no la cubren y el barrido completo nunca llega a podar.

#### Scenario: Retry-After respetado
- **WHEN** la API responde 429 con `Retry-After: 2`
- **THEN** la espera antes del siguiente intento es de al menos 2 s

#### Scenario: Excepciones seguidas
- **WHEN** los tres intentos lanzan excepción de red
- **THEN** se lanza `RuntimeError`

#### Scenario: Límite de tasa que cede
- **WHEN** `/reviews/item/{id}` responde 429 cinco veces y luego 200
- **THEN** las reseñas de esa publicación se escriben, la corrida no registra errores y las esperas fueron de al menos 2, 4, 8, 16 y 32 s

#### Scenario: Límite de tasa persistente
- **WHEN** `/reviews/item/{id}` responde 429 en los 6 intentos
- **THEN** se hicieron exactamente 6 peticiones y el resumen lista el error de esa publicación

## ADDED Requirements

### Requirement: Token cifrado en reposo
El barrido SHALL descifrar un `access_token` con prefijo `enc:v1:` como lo cifra `MlTokenCipher` de `mi-app-ml` y SHALL usar un `access_token` sin ese prefijo tal cual. Si el token está cifrado y la clave falta, no es base64 de 32 bytes o el descifrado falla, el proceso MUST terminar con código distinto de 0 antes de crear el directorio de salida, con un mensaje que nombre `AGAS_ML_TOKEN_CIPHER_KEY` y que no contenga la clave, el valor cifrado ni el token.

| Parte | Formato |
| --- | --- |
| Valor guardado | `enc:v1:` + base64url sin relleno de `nonce ‖ cifrado ‖ tag` |
| `nonce` | 12 bytes |
| `tag` | 16 bytes, AES-256-GCM sin datos adicionales |
| Clave | `AGAS_ML_TOKEN_CIPHER_KEY`, base64 estándar de 32 bytes |

#### Scenario: Token cifrado con la clave correcta
- **WHEN** `access_token` es `enc:v1:…` cifrado con la clave de `AGAS_ML_TOKEN_CIPHER_KEY`
- **THEN** las llamadas a la API de Mercado Libre llevan `Authorization: Bearer <token en claro>`

#### Scenario: Token sin prefijo
- **WHEN** `access_token` no empieza con `enc:v1:`
- **THEN** las llamadas llevan `Authorization: Bearer <access_token>` sin cambios, con o sin clave definida

#### Scenario: Clave ausente
- **WHEN** el token está cifrado y `AGAS_ML_TOKEN_CIPHER_KEY` no está definida o está vacía
- **THEN** el proceso termina con un mensaje que nombra `AGAS_ML_TOKEN_CIPHER_KEY` y el directorio de `--output` no se crea

#### Scenario: Clave mal formada
- **WHEN** `AGAS_ML_TOKEN_CIPHER_KEY` no es base64 válido o no decodifica a 32 bytes
- **THEN** el proceso termina con un mensaje que nombra `AGAS_ML_TOKEN_CIPHER_KEY` y el directorio de `--output` no se crea

#### Scenario: Descifrado fallido
- **WHEN** el token está cifrado con otra clave o el valor está corrupto
- **THEN** el proceso termina sin crear el directorio de `--output` y el mensaje no contiene la clave, el valor cifrado ni el token
