# Design tokens: changanal.cl (tal como está publicado, 28-nov-2026)

Origen: CSS compilado de Avada 7 (css/avada-fusion-styles.min.css, variables :root) y estilos calculados en Chromium a 1366 px y 390 px.

## Fuentes
Son archivos locales (Avada "fusion-gfonts"), no se cargan desde Google. Los woff2 están en fuentes/.
- **Lato**: 300 y 400, normal e itálica. Es la fuente de cuerpo, títulos y menú. Archivos latin: lato-300-latin.woff2, lato-400-latin.woff2 y sus itálicas.
- **Open Sans**: 400 (opensans-400-latin.woff2). Se usa en los botones, en el submit del formulario y en los títulos del footer.

| Elemento | Familia | Tamaño | Peso | Interlineado | Otros |
|---|---|---|---|---|---|
| Cuerpo | Lato | 15px | 300 | 1.6 (24px) | letter-spacing 0.01em, color #2b2e35 |
| H1 (título del hero) | Lato | 35px | 300 | 1 | -0.015em, blanco sobre el hero |
| H2 | Lato | 36px | 300 | 1 | -0.015em, color #24272d; en secciones se ve en mayúsculas |
| H3 | Lato | 28px | 300 | 1 | color #2b2e35 |
| H4 | Lato | 22px | 300 | 1 | |
| Títulos de sección (fusion-title) | Lato | 24px | 300 | 1.2 | capitalize |
| Menú (escritorio) | Lato | 13px | 400 | — | MAYÚSCULAS, letter-spacing 1.3px (0.1em), blanco |
| Menú (móvil) | Lato | 13px | 400 | 65px por ítem | fondo #3b404a; el ítem activo va con fondo #ff9966 |
| Botón | Open Sans | 14px | 400 | 17px | MAYÚSCULAS, letter-spacing 0.015em |
| Inputs | Lato | 16px | 400 | alto 43px | fondo blanco, radio 3px, padding 0 14px |
| Submit del formulario | Open Sans | 17px | 500 | alto 50px | fondo #ff9966, texto blanco, radio 0 |

## Colores (paleta global de Avada)
| Token | Hex | Uso |
|---|---|---|
| color1 | #ffffff | fondo de página, texto sobre oscuro |
| color2 | #eaeaea | fondo gris de las fichas (clusters, biodiversidad) |
| color3 | #84aaab | verde agua (poco uso) |
| color4 | #2b446c | azul; **hover de botones** |
| color5 | #ff9966 | **acento naranja**: botones, links, separadores bajo títulos, ítem activo del menú móvil |
| color6 | #2b2e35 | texto del cuerpo, **barra del header** |
| color7 | #5e5b58 | gris cálido |
| color8 | #24272d | títulos H1/H2/H4, footer superior |
| — | #30343b | franja inferior del footer (copyright) |
| — | rgba(43,46,53,.4) / .5 / .8 | cajas translúcidas oscuras sobre fotos (título del hero, "ETAPA 1 VENDIDA", "Nuestro proyecto") |

Separador bajo los títulos: línea naranja #ff9966 de 4px de grosor y unos 165px de ancho.

## Botones
- Plano, **radio 0** (esquinas rectas).
- Fondo #ff9966, texto blanco al 75 % (rgba(255,255,255,.75)), borde 1px rgba(255,255,255,.75).
- Padding 13px arriba y abajo, 29px a los lados. Alto aproximado 45px.
- Hover: fondo #2b446c y borde blanco al 90 %.
- Texto en mayúsculas, Open Sans 14px. Ejemplo: "ESCRIBENOS".

## Header
- **Sólido y fijo** (position: fixed), fondo #2b2e35, alto 84px en escritorio y 77px en móvil.
- Logo blanco (logo-white.png) a la izquierda: 250×49px en escritorio, 238×47px en móvil. Margen izquierdo de 98px a 1366 px y de 30px en móvil.
- Menú a la derecha, en línea, con ítems a 84px de alto: Home, Master Plan, Ecología y Paisajismo, Arquitectura, Comunidad, Cómo llegar, Contacto.
- En móvil el menú es una hamburguesa que despliega una lista a todo el ancho.

## Hero de cada página
- Imagen a todo el ancho con flecha hacia abajo centrada.
- Bloque de título a la izquierda, con fondo rgba(43,46,53,.4) y padding 20px: H1 en mayúsculas, bajada de 15px y botón naranja "ESCRIBENOS" debajo.
- En el inicio el fondo es un video (media/home-mesetas.mp4 en imagenes-rescatadas) y el texto va sin caja.

## Secciones recurrentes
- Fichas de cluster o casa: foto o carrusel en una mitad y texto sobre #eaeaea (o blanco) en la otra, alternando lados. Debajo, una fila de 5 iconos de línea gris (iconos/).
- Banda de foto a todo el ancho con el título centrado en una caja translúcida (BIODIVERSIDAD, PLAYA, HUMEDAL, ETAPA 1/2).
- Contacto: formulario sobre foto aérea (mapa-bg.jpg), con una caja oscura translúcida a la derecha ("Contacto de Ventas") y debajo un mapa de Google más los botones de Google Maps y Waze.
- Footer: franja #24272d con íconos sociales y el botón ESCRIBENOS a la derecha, y franja #30343b con la dirección y el teléfono en texto chico.
- Botón flotante de WhatsApp abajo a la izquierda.
