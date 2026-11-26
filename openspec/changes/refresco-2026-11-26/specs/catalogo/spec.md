## MODIFIED Requirements

### Requirement: Categoría por reglas
El generador SHALL asignar la categoría de la primera regla de `REGLAS_CATEGORIA` que calce el título, en orden audio, playstation-5, nintendo-switch, cables-y-adaptadores, y `otros` con aviso si ninguna calza.

#### Scenario: Audio antes que consola
- **WHEN** el título es «Audífonos para control PS5»
- **THEN** la categoría es `audio`

#### Scenario: Cable o adaptador
- **WHEN** el título es «Hub Adaptador Tipo C 6 En 1 Hdmi 4k» o «Cable Usb-c A Usb-c 100w»
- **THEN** la categoría es `cables-y-adaptadores`

#### Scenario: Sin regla
- **WHEN** el título es «Lámpara»
- **THEN** la categoría es `otros` y se avisa
