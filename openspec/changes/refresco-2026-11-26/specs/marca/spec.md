## MODIFIED Requirements

### Requirement: Rasters de marca generados
Los rasters de esta tabla SHALL producirse solo con `node scripts/generar-marca-ml.mjs` y `node scripts/generar-marca-redes.mjs`, con estas dimensiones, menos de 10 MB cada uno y de forma determinista.

| Archivo | Px | Script |
| --- | --- | --- |
| `marca/mercadolibre/logo.png` | 1000×1000 | `generar-marca-ml.mjs` |
| `marca/mercadolibre/banner-escritorio.png` | 3840×200 | `generar-marca-ml.mjs` |
| `marca/mercadolibre/banner-movil.png` | 1440×320 | `generar-marca-ml.mjs` |
| `public/apple-touch-icon.png` | 180×180 | `generar-marca-ml.mjs` |
| `public/logo.png`, `src/assets/images/logo.png` | 512×512 | `generar-marca-ml.mjs` |
| `marca/redes/avatar.png` | 1080×1080 | `generar-marca-redes.mjs` |
| `marca/redes/carrusel-presentacion-{1..7}.png` | 1080×1350 | `generar-marca-redes.mjs` |

#### Scenario: Dimensiones comprometidas
- **WHEN** se leen los PNG del repo
- **THEN** cada uno tiene las dimensiones de la tabla y pesa menos de 10 MB

#### Scenario: Determinismo
- **WHEN** un script corre dos veces sobre un directorio de salida temporal
- **THEN** los PNG de ambas corridas son idénticos byte a byte

### Requirement: Guardas de los generadores de marca
Cada script de marca SHALL terminar con código 1, sin escribir rasters, ante: archivo de fuente Sora ausente o cuya tabla `name` no declara la familia Sora y el estilo del archivo (nombre de familia `Sora` o `Sora <estilo>`), fuente Sora no aplicada (render igual al de `serif`; en redes, además, Bold igual a SemiBold), render vacío de cualquier raster (ningún píxel distinto del fondo), primera oración de `hero.bajada` no extraíble, texto que excede su caja, dimensiones de salida distintas de la tabla o peso de 10 MB o más; el de redes además ante un número de categorías distinto de 4.

#### Scenario: Render vacío
- **WHEN** el render de un raster no tiene ningún píxel distinto del fondo
- **THEN** el script termina con código 1

#### Scenario: Fuente ausente
- **WHEN** Sora no está disponible y el render es igual al de `serif`
- **THEN** el script termina con código 1

#### Scenario: Fuente inválida
- **WHEN** los archivos de Sora existen pero no son fuentes válidas de la familia Sora
- **THEN** el script termina con código 1 sin escribir ningún PNG

#### Scenario: Categorías distintas de cuatro
- **WHEN** `site.json` tiene 3 o 5 categorías
- **THEN** el generador de redes termina con código 1 sin escribir rasters

## ADDED Requirements

### Requirement: Carrusel de presentación en siete láminas
El carrusel SHALL tener 7 láminas en este orden: marca, quiénes somos, una lámina por categoría en el orden de `site.json` y compra segura; la barra de progreso del pie SHALL marcar la posición de cada lámina entre 7, y ninguna línea de un bloque de texto de una lámina, salvo la última del bloque, SHALL terminar en una palabra de una o dos letras.

#### Scenario: Orden de las láminas
- **WHEN** se genera el carrusel con las 4 categorías de `site.json`
- **THEN** las láminas 3 a 6 muestran nombre, resumen y conteo de cada categoría en su orden y la 7 es compra segura

#### Scenario: Corte de línea
- **WHEN** el nombre de una categoría es «Cables y adaptadores» y no cabe en una línea
- **THEN** se parte como «Cables / y adaptadores», nunca «Cables y / adaptadores»
