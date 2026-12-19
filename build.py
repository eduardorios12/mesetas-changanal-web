#!/usr/bin/env python3
"""Genera el sitio estático de Mesetas Changanal en ./dist, replicando el diseño visado (Avada) de changanal.cl.
Las imágenes se referencian como /u/<ruta wp-content/uploads>; vercel.json las sirve desde el sitio actual
hasta que se copien las fotos rescatadas al proyecto."""
import os, re, html, glob

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "dist")
U = "/u/"
TEL = "+56 9 2376 8485"; TELH = "tel:+56923768485"
MAIL = "ventas@changanal.cl"
WA = "https://wa.me/56923768485?text=Hola%2C%20quiero%20conversar%20con%20un%20ejecutivo%20de%20Mesetas%20Changanal"
MAPS = "https://www.google.com/maps?q=-30.2994552,-71.5289356"
WAZE = "https://waze.com/ul?ll=-30.2994552,-71.5289356&navigate=yes"
GMAP_EMBED = "https://maps.google.com/maps?q=-30.2994552,-71.5289356&t=k&z=14&output=embed"

NAV = [("/", "Home"), ("/master-plan", "Master Plan"), ("/ecologia-y-paisajismo", "Ecología y Paisajismo"),
       ("/arquitectura", "Arquitectura"), ("/comunidad", "Comunidad"), ("#como-llegar", "Cómo llegar"), ("#contacto", "Contacto")]

def S(t):  # texto propuesto, por confirmar
    return f'<span class="sup" title="Texto propuesto, por confirmar">{t}</span>'

def sep(): return '<div class="sep"></div>'

def slider(imgs):
    if not imgs:
        return f'<div class="slider empty"><span>{S("Fotos pendientes")}</span></div>'
    sl = "".join(f'<img src="{U}{p}" alt="" loading="lazy"{" class=on" if i == 0 else ""}>' for i, p in enumerate(imgs))
    nav = '<button class="prev" aria-label="Anterior">‹</button><button class="next" aria-label="Siguiente">›</button>' if len(imgs) > 1 else ""
    dots = '<div class="dots">' + "".join(f'<i{" class=on" if i == 0 else ""}></i>' for i in range(len(imgs))) + '</div>' if len(imgs) > 1 else ""
    return f'<div class="slider">{sl}{nav}{dots}</div>'

ICONS = [("2024/11/cluster.png", "Centro de Cluster"), ("2024/11/vista-al-mar.png", "Vista al Mar"),
         ("2024/11/natural.png", "Natural"), ("2024/11/sustentable.png", "Sustentable"), ("2024/11/paisaje.png", "Hermosos Paisajes")]
def icons(lst):
    return '<ul class="icons">' + "".join(f'<li><img src="{U}{i}" alt="">{t}</li>' for i, t in lst) + '</ul>'

def card(title, sub, body, imgs, n, extra="", icon_list=ICONS):
    """Ficha alternada: foto + texto. n par = foto a la izquierda, banda gris con ficha blanca."""
    flip = n % 2 == 1
    subh = f'<p class="sub">{sub}</p>' if sub else ""
    txt = f'<div class="txt"><h2>{title}</h2>{sep()}{subh}{body}{icons(icon_list) if icon_list else ""}{extra}</div>'
    media = slider(imgs)
    inner = (txt + media) if flip else (media + txt)
    return f'<section class="cardband {"grey" if not flip else "white"}"><div class="cardbox {"white" if not flip else "grey"}">{inner}</div></section>'

def band(img, top, bottom=None):
    b = f'<span class="line"></span><span>{bottom}</span>' if bottom else ""
    return f'<section class="band" style="background-image:url(\'{U}{img}\')"><div class="bandbox"><span>{top}</span>{b}</div></section>'

def hero(img, h1, lead):
    return f'''<section class="hero" style="background-image:url('{U}{img}')"><div class="hero-in">
<div class="hero-box"><h1>{h1}</h1><p>{lead}</p></div><a class="btn" href="#contacto">Escribenos</a></div>
<a class="down" href="#main" aria-label="Bajar"></a></section>'''

HEAD = '''<!doctype html><html lang="es"><head>
<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){{w[l]=w[l]||[];w[l].push({{'gtm.start':
new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
}})(window,document,'script','dataLayer','GTM-5WFGT9RP');</script>
<!-- End Google Tag Manager -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="Mesetas Changanal: proyecto de parcelas y ecoturismo frente al mar, sobre una terraza geológica de Playa Grande, Tongoy, Región de Coquimbo.">
<meta property="og:image" content="https://www.changanal.cl/wp-content/uploads/2023/12/Playa-Grande-1.jpg">
<link rel="icon" href="/u/2024/01/favicon114.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,300;0,400;0,700;1,300&family=Open+Sans:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css"></head><body>
<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5WFGT9RP"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->
'''

def header(active):
    nav = "".join(f'<a href="{h}"{" class=on" if h == active else ""}>{n}</a>' for h, n in NAV)
    return f'''<header class="top"><div class="top-in"><a href="/" class="logo"><img src="{U}2024/11/logo-white.png" alt="Mesetas Changanal"></a>
<button class="burger" aria-label="Menú" onclick="document.body.classList.toggle('menu')"><span></span><span></span><span></span></button>
<nav>{nav}</nav></div></header>'''

CONTACT = f'''<section id="contacto" class="contact" style="background-image:url('{U}2024/11/CP-Changanal-0065.webp')"><div class="wrap contact-in">
<form class="form" onsubmit="return sendWA(this)">
<input name="n" placeholder="Nombre" required><input name="e" type="email" placeholder="Email"><input name="c" type="tel" placeholder="Celular">
<textarea name="m" rows="4" placeholder="Mensaje"></textarea><button class="submit">Enviar</button></form>
<div class="cbox"><p><strong>Contacto de Ventas</strong><br><a href="mailto:{MAIL}">{MAIL}</a><br>Fono: <a href="{TELH}">{TEL}</a></p></div>
</div></section>
<section id="como-llegar" class="gmap"><iframe loading="lazy" src="{GMAP_EMBED}" title="Mapa Mesetas Changanal"></iframe></section>
<section class="llegar"><a href="{MAPS}" target="_blank" rel="noopener"><img src="{U}2024/01/ver-google-maps.png" alt="Cómo llegar con Google Maps"></a>
<a href="{WAZE}" target="_blank" rel="noopener"><img src="{U}2024/01/ver-waze.png" alt="Cómo llegar con Waze"></a></section>'''

FOOTER = f'''<footer><div class="f1"><div class="wrap f1-in"><div class="social">
<a href="https://www.facebook.com/MesetasChanganal/" aria-label="Facebook" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"/></svg></a>
<a href="https://www.instagram.com/mesetaschanganal/" aria-label="Instagram" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.9-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 4c2.6 0 2.9 0 3.9.1 2.6.1 3.9 1.4 4 4 .1 1 .1 1.3.1 3.9s0 2.9-.1 3.9c-.1 2.6-1.4 3.9-4 4-1 .1-1.3.1-3.9.1s-2.9 0-3.9-.1c-2.6-.1-3.9-1.4-4-4C4 14.9 4 14.6 4 12s0-2.9.1-3.9c.1-2.6 1.4-3.9 4-4C9.1 4 9.4 4 12 4z"/></svg></a>
<a href="mailto:{MAIL}" aria-label="Email"><svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 6l8 7 8-7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>
</div><a class="btn" href="#contacto">Escribenos</a></div></div>
<div class="f2"><div class="wrap f2-in"><p>© Derechos Reservados 2026 | Dirección Condominio y Sala de Ventas: Kilómetro 6 camino a Puerto Aldea (desde Tongoy) | Más información de cómo llegar con nuestro equipo de ventas al mail <a href="mailto:{MAIL}">{MAIL}</a> | {S("Legal")} | {S("Políticas de Privacidad")}</p>
<p>Fono: <a href="{TELH}">{TEL}</a></p></div></div></footer>
<a class="wa" href="{WA}" target="_blank" rel="noopener" aria-label="Conversar con un ejecutivo por WhatsApp"><svg viewBox="0 0 32 32"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.3 14.3 0 0 0 5.5 4.8c2 .9 2.8.9 3.8.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg><span>Conversar con un ejecutivo</span></a>
<div id="lb"><img alt=""><button class="x" aria-label="Cerrar">×</button></div>
<script src="/site.js"></script></body></html>'''

def write(path, title, active, body):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        if os.environ.get("LIGHT"):  # despliegue liviano: header, contacto y footer se inyectan desde /chrome.js
            f.write(HEAD.format(title=html.escape(title)) + f'<script src="/chrome.js" data-active="{active}"></script>' + body
                    + '<div id="chrome-end"></div><script>chromeEnd()</script></body></html>')
        else:
            f.write(HEAD.format(title=html.escape(title)) + header(active) + body + CONTACT + FOOTER)

os.makedirs(OUT, exist_ok=True)
import shutil
for _a in ("styles.css", "site.js"): shutil.copy2(os.path.join(HERE, "assets", _a), os.path.join(OUT, _a))

MAPA_INTERACTIVO = lambda left: f'''<section class="mapsec" style="background-image:url('{U}2023/10/mapa-bg.jpg')"><div class="wrap mapsec-in">
<div class="maptxt"><h2>Mapa<br>Interactivo</h2>{sep()}{left}</div>
<div class="mapframe sat"><iframe class="v-sat" loading="lazy" src="{GMAP_EMBED}" title="Mapa satelital de Mesetas Changanal"></iframe></div></div></section>'''

# ---------------- HOME ----------------
write("index.html", "Mesetas Changanal | Parcelas en Playa Grande, Tongoy", "/", f'''
<section class="hero home"><video autoplay muted loop playsinline poster="{U}2023/12/Playa-Grande-1.jpg"><source src="{U}2024/12/Home-Mesetas.mp4" type="video/mp4"></video>
<div class="hero-in"><p class="pre">Playa Grande / Tongoy / Coquimbo</p><h1>Tu lugar para vivir!</h1>
<p class="post"><a href="/master-plan">Conoce nuestra <strong>segunda etapa!</strong></a></p></div><a class="down" href="#main" aria-label="Bajar"></a></section>
<main id="main">
<section class="proyecto" style="background-image:url('{U}2024/12/Home-Nuestro-Proyecto.webp')"><div class="wrap proyecto-in">
<div class="pbox"><h2>Nuestro<br>Proyecto</h2>{sep()}<p>Mesetas Changanal es un proyecto de urbanismo rural e implementación de infraestructura con una visión ecológica basada en principios de bienestar e integración con el entorno natural.</p></div>
<div class="pbox small"><p>El diseño general proyecto, ideado por la oficina Chileno-Alemana <a href="https://www.instagram.com/gun_architects/" target="_blank" rel="noopener">GUN Arquitectos</a>, implementa una arquitectura integrada al entorno natural, con redes subterráneas de agua y energía, predominio de espacios comunes equipados, baja emisión lumínica y un paisajismo abundante en flora nativa. El proyecto nace hace 12 años, emplazado frente al mar sobre una de las terrazas geológicas de la playa grande de Tongoy.</p></div>
</div></section>
{MAPA_INTERACTIVO('<p><strong>Explora con nuestro mapa interactivo:</strong> Navega por nuestras parcelas y descubre fácilmente nuestras atracciones</p>')}
</main>''')

# ---------------- MASTER PLAN ----------------
def wp(sub, names): return [sub + n for n in names]
clusters = [
    ("Biotopo", "<p>El Biotopo, es una plataforma circular de observación ubicada al centro del núcleo de uno de los Clusters.<br>Se eleva levemente sobre la vegetación existente para ver el mar y la extensión circundante.</p>", wp("2024/11/", ["Biotopo-1.jpg", "Biotopo-2.jpg", "Biotopo-3.jpg"])),
    ("Jardín de Juegos", f"<p>{S('Un jardín de juegos para niños y familias, integrado a la vegetación nativa del cluster.')}</p>", wp("2024/11/", [f"Jardin-de-Juegos-{i}.webp" for i in range(1, 5)])),
    ("Edén", f"<p>{S('Un jardín de especies nativas en flor, el corazón verde del cluster.')}</p>", wp("2024/11/", [f"Eden-{i}.webp" for i in range(1, 4)])),
    ("Laguna", "<p>Navy Yaku u Ojo de Agua es un cuerpo de agua de 100m2, rodeado por un anillo de vegetación que protege y da vitalidad a la laguna.</p><p>Un modelo ecológico para la producción de suelo fértil y desarrollo ecosistémico del medio acuático y su entorno.</p>", wp("2024/11/", [f"Laguna-{i}.webp" for i in range(1, 6)])),
    ("Meandros", f"<p>{S('Senderos sinuosos que recorren la vegetación y conectan las parcelas del cluster.')}</p>", wp("2024/11/", ["Meandros-1-min.webp", "Meandros-2-min.webp"])),
    ("Escultura", f"<p>{S('Una escultura que marca el centro del cluster y dialoga con el paisaje.')}</p>", wp("2024/11/", ["Escultura-1.webp", "Escultura-2.webp"])),
    ("Pastizales", f"<p>{S('Praderas de pastos nativos que se mueven con el viento costero.')}</p>", wp("2024/11/", ["Pastizales-1.webp", "Pastizales-2.webp"])),
    ("Oasis", f"<p>{S('Un espacio de sombra y descanso con vegetación más densa.')}</p>", wp("2024/11/", ["Oasis-1.webp", "Oasis-2.webp"])),
    ("Cama Elástica", f"<p>{S('Un punto de juego al aire libre para grandes y chicos.')}</p>", wp("2024/11/", ["cama-elastica-1.webp", "cama-elastica-2.webp"])),
    ("Pajarera", f"<p>{S('Un refugio para observar las aves que visitan el sector.')}</p>", wp("2024/11/", ["Pajarera-1.webp", "Pajarera-2.webp"])),
    ("Gruta", f"<p>{S('Un espacio semienterrado, fresco y protegido del viento.')}</p>", []),
    ("Escultura Ballena", f"<p>{S('Una escultura de ballena que recuerda la fauna marina de la bahía de Tongoy.')}</p>", wp("2024/11/", ["escultura-ballena-1.webp", "escultura-ballena-2.webp"])),
    ("Sombra", f"<p>{S('Una estructura de sombra para reunirse en el centro del cluster.')}</p>", []),
]
cl_html = "".join(card(t, f"Cluster {i+1}", b, imgs, i) for i, (t, b, imgs) in enumerate(clusters))
hitos = card("Pasarela Mirador", "Hitos", "<p>La pasarela mirador se extiende por 30 mts a lo largo del borde de la quebrada, levantándose y descendiendo entre la vegetación.</p>",
             wp("2024/11/", [f"Pasarela-{i}.webp" for i in range(1, 5)]), len(clusters), icon_list=None)
hitos += card("Jardín Vertical", "Hitos", "<p>Realizado a base de ladrillos de cemento dispuestos en forma de cilindro, forman microclimas, ya que el hormigón absorbe el agua y el calor creando bolsones de humedad que favorecen la vida. Las plantas que crecen a través de la estructura revelan cómo se auto-organizan para obtener el mejor resultado.</p>",
              wp("2024/11/", [f"Jardin-Vertical-{i}-1.webp" for i in range(1, 4)]), len(clusters) + 1, icon_list=None)
write("master-plan.html", "Master Plan | Mesetas Changanal", "/master-plan",
      hero("2024/11/MASTER-PLAN-Principal-Nueva.webp", "Master Plan", "El resguardo ecológico es un principio básico del proyecto,<br>promueve la conservación del entorno natural con el desarrollo de un conjunto de parcelas.")
      + '<main id="main">' + band("2024/12/Etapa-1-Vendida-NUEVA.webp", "Etapa 1", "Vendida") + band("2024/11/etapa-2-render.jpg", "Etapa 2")
      + MAPA_INTERACTIVO(f'''<h3 class="h3o">Conoce La Nueva Etapa 2</h3>
<p class="just">En la primera etapa el diseño de Mesetas Changanal se basa en un trazado hexagonal para la agrupación de las parcelas, conformando de esta manera pequeñas comunidades no superiores a 6 parcelas cada una, etapa exitosamente vendida.</p>
<p class="just">En la segunda etapa el paisajismo tiene gran protagonismo, cuenta con jardines, espacios recreativos y una explanada de biodiversidad. Senderos con acceso directo a la playa grande de Tongoy y el Humedal los Litres.</p>
<a class="btn" href="{U}2024/11/MCH_MASTERPLAN-NOV-2024.pdf" target="_blank" rel="noopener">Descarga Master Plan</a>''')
      + cl_html + hitos + "</main>")

# ---------------- ECOLOGÍA ----------------
write("ecologia-y-paisajismo.html", "Ecología y Paisajismo | Mesetas Changanal", "/ecologia-y-paisajismo",
      hero("2024/11/Ecologia-Paisajismo.webp", "Ecología y Paisajismo", "Busca integrar de manera sensible el patrimonio natural del lugar, velar por el bien común, la armonía del entorno y un especial cuidado con el ecosistema.")
      + f'''<main id="main"><section class="wrap intro"><div><h3 class="caps">Mesetas Changanal es un lugar rico en variedad de especies nativas</h3>{sep()}
<p>El Paisajismo se destaca por una serie de hitos que se han implantado durante una década. Una conjunto de biotopos se han diseñado como modelos ecológicos para crear microclimas, producir suelos fértiles y fomentar el desarrollo ecosistémico de los medios acuáticos y sus alrededores. En la primera etapa se han plantado más de 1500 especies nativas y en la segunda etapa considera la creación de una explanada de biodiversidad de flora y fauna nativas.<br>Asesoría en Paisajismo: Rosemarie Ullrich</p></div>
<img src="{U}2024/12/ecologia-biotopo.webp" alt="Biotopo"></section>'''
      + band("2024/12/Biodiversidad-1-full.webp", "Biodiversidad")
      + card("Biodiversidad", "", "<p>Con biotopos diseñados para microclimas y ecosistemas vibrantes, el proyecto impulsa la biodiversidad nativa, destacando una explanada dedicada a flora y fauna autóctonas.</p>", wp("2024/12/", [f"Biodiversidad-{i}.webp" for i in range(1, 8)]), 1, icon_list=None)
      + band("2024/12/Playa-1-full.webp", "Playa")
      + card("Playa Grande de Tongoy", "", "<p>Extensa playa de 26 km. En la parte posterior se ubica un camino que conecta a Tongoy con la localidad de Puerto Aldea. Durante la primavera es posible observar el desierto florido.</p>", wp("2024/12/", [f"Playa-{i}.webp" for i in range(1, 5)]), 2, icon_list=None)
      + band("2024/12/Humedal-1-full.webp", "Humedal")
      + card("Humedal Los Litres, Tongoy", "", "<p>Santuario de la naturaleza, es el hábitat que recibe a más de 130 especies de aves a lo largo de todo el año.</p><p>Es un sitio de importancia ecológica y su conservación es esencial para el proyecto Mesetas Changanal.</p>", wp("2024/12/", [f"humedal-{i}.webp" for i in range(1, 4)]), 1, icon_list=None)
      + "</main>")

# ---------------- ARQUITECTURA ----------------
def spec(m2, year):
    return [("2024/11/diseno-personalizado.webp", "Diseño Personalizado"), ("2024/11/sustentable-1.webp", "Construcción Sustentable"),
            ("2024/11/metros-cuadrados.webp", m2), ("2024/11/year.webp", year), ("2024/11/GUN-logo.webp", "Diseñado por GUN Arquitectos")]
def airbnb(url, label): return f'<p class="center"><a class="btn" href="{url}" target="_blank" rel="noopener">{label}</a></p>'
casas = [
    ("Casa Huéspedes", "<p>La Casa de Huéspedes fue pensada como una pequeña obra para recibir visitantes interesados en conocer Mesetas Changanal. Compuesta por una torre de barro y una galería que la circunda, esta vivienda es un lugar para disfrutar tanto de su arquitectura, como de la espectacularidad y tranquilidad del paisaje.</p>",
     wp("2024/11/", [f"casa-huespedes-{i}.webp" for i in range(1, 4)]), spec("Metros Cuadrados", "Año"), airbnb("https://www.airbnb.com/rooms/17341660", "Airbnb Casa Huespedes")),
    ("Casa Invernadero", "<p>La Casa Invernadero es una vivienda en donde se recoge algunos de los sistemas constructivos locales y elementos bioclimáticos basados en el viento.</p>",
     wp("2024/11/", [f"casa-invernadero-{i}.webp" for i in range(1, 5)]), spec("Metros Cuadrados", "Año"), airbnb("https://www.airbnb.ca/rooms/665518914328051294", "Airbnb Casa Invernadero")),
    ("Casa Cápsula", "<p>Módulo de 50 metros cuadrados, ampliable, con terrazas y miradores.</p>",
     wp("2024/12/", [f"casa-cupula-0{i}.webp" for i in range(1, 7)]), spec("50 M2", "Año"), airbnb("https://www.airbnb.com/rooms/1040734800146038518", "Airbnb Casa Cápsula")),
    ("Casa Loma", "<p>Casa modular desde 120 metros cuadrados, refugio familiar que abraza el paisaje, creando espacios de encuentro y disfrute en plenitud con la naturaleza.</p>",
     wp("2024/12/", [f"casa-loma-0{i}.webp" for i in range(1, 5)]), spec("120 M2", "Año"), ""),
    ("Wind Pavillion", f"<p>{S('Pabellón abierto que trabaja con el viento costero como espacio de encuentro y contemplación del paisaje.')}</p>",
     wp("2024/11/", [f"Wind-Pavillion-{i}.webp" for i in range(1, 5)]), spec("Metros Cuadrados", "Año"), ""),
]
casas_html = "".join(card(t, "", b, imgs, i, extra=x, icon_list=ic) for i, (t, b, imgs, ic, x) in enumerate(casas))
write("arquitectura.html", "Arquitectura | Mesetas Changanal", "/arquitectura",
      hero("2024/11/arquitectura-bg-scaled.webp", "Arquitectura", "Arquitectura, diseño y construcción en armonía con el paisaje.")
      + f'''<main id="main"><section class="wrap intro"><div><h3 class="caps">Arquitectura y contexto</h3>{sep()}
<p>A lo largo de esta primera etapa de desarrollo, se han ido implementando progresivamente diferentes componentes de la urbanización de las Mesetas. Por una parte se han construido las primeras infraestructuras como son caminos, estanque, redes de energía y de agua, cercos, primeras viviendas, y por otra, miradores y senderos que permiten recorrer y experimentar el paisaje y extensión de las Mesetas y Humedal.</p>
<p><a href="https://www.instagram.com/gun_architects/" target="_blank" rel="noopener">GUN Arquitectos</a> ha diseñado y construido las primeras viviendas del proyecto, son la Casa de Huéspedes y la Casa Invernadero. Ambas, encarnan en su arquitectura el valor contextual del lugar y representan posibilidades sobre cómo construir en un paisaje de estas características. A su vez han desarrollado una arquitectura modular, flexible y escalable creada priorizando las condiciones del medio ambiente local.</p></div>
<img src="{U}2024/12/arquitectura-contexto.webp" alt="Arquitectura y contexto"></section>{casas_html}</main>''')

# ---------------- COMUNIDAD + NOTAS ----------------
posts = [
    ("bioluminiscencia-en-tongoy-y-guanaqueros", "2026/06/Bioluminucencia_Tongoy_guanaqueros_parcelas-700x441.avif"),
    ("vivir-cerca-del-mar-en-la-region-de-coquimbo-beneficios-y-oportunidades-de-inversion", "2026/03/Nota-Mayo_parcelas_tongoy_invertir_coquimbo-700x441.png"),
    ("humedales-costeros-del-norte-de-chile-por-que-vivir-junto-a-ellos-es-un-valor-ambiental-y-social", "2026/03/Nota-Abril_humedales_costeros_humedal_tongoy_parcelas-700x441.jpg"),
    ("creando-lazos-de-confianza-al-comprar-tu-parcela-en-mesetas-changanal", "2026/03/Nota-Marzo_Mesetas_changanal_terrenos_tongoy_parcelas-700x441.png"),
    ("fauna-que-habita-y-visita-mesetas-changanal", "2026/01/Nota-3-03-Febrero-700x441.avif"),
    ("insectos-por-temporada-y-la-importancia-de-las-abejas-en-la-zona-norte", "2026/01/Nota-2-30-Enero-700x441.avif"),
    ("recorriendo-los-alrededores-de-mesetas-changanal", "2026/01/Nota-1-28-Enero-700x441.avif"),
    ("temporada-de-verano-y-visitas", "2025/12/Playa_grande_tongoy-700x441.jpeg"),
    ("servicios-de-administracion-changanal", "2025/12/Porton_Playa_mesetaschanganal-700x441.jpeg"),
    ("humedal-los-litres-en-mesetas-changanal", "2025/11/IMG_6936-700x441.avif"),
    ("construccion-casa-lia", "2024/12/Biodiversidad-1-full-700x441.webp"),
    ("clusters-en-mesetas-changanal", "2025/10/Mesetas_Changanal_Biodiversidad-700x441.avif"),
    ("limpieza-de-playa-2025", "2025/10/Mesetas_Changanal_sitios_tongoy-700x441.avif"),
    ("limpieza-de-playa", "2024/12/Limpieza-playa-1-700x441.jpeg"),
    ("caminata-humedal", "2024/12/Caminata-01-700x441.jpg"),
]
grid = ""
for slug, thumb in posts:
    lines = [l.strip() for l in open(os.path.join(HERE, "comunidad-notas", slug + ".txt"), encoding="utf-8") if l.strip()]
    title = re.sub(r"^#\d\s*", "", lines[0]); teaser = lines[1] if len(lines) > 1 else ""
    if slug == "limpieza-de-playa": title = "Limpieza de Playa 2024"
    body, gal = [], []
    for l in lines[2:]:
        m = re.match(r"\[IMG (\S+)", l)
        if m:
            gal.append(m.group(1).split("/wp-content/uploads/")[-1]); continue
        if l.startswith("#"):
            body.append(f"<h3>{html.escape(re.sub(r'^#+\d*\s*', '', l))}</h3>"); continue
        body.append(f"<p>{html.escape(l)}</p>")
    galhtml = '<div class="ngal">' + "".join(f'<a href="{U}{g}"><img loading="lazy" src="{U}{g}" alt=""></a>' for g in gal) + '</div>' if gal else ""
    write(f"comunidad/{slug}.html", f"{title} | Mesetas Changanal", "/comunidad",
          f'<main id="main" class="nota"><div class="wrap narrow"><p class="back"><a href="/comunidad">← Comunidad</a></p><h1>{html.escape(title)}</h1>{sep()}<p class="teaser">{html.escape(teaser)}</p>{"".join(body)}{galhtml}</div></main>')
    grid += f'<a class="post" href="/comunidad/{slug}"><img loading="lazy" src="{U}{thumb}" alt=""><h4>{html.escape(title)}</h4><p>{html.escape(teaser)}</p></a>'
write("comunidad.html", "Comunidad | Mesetas Changanal", "/comunidad",
      hero("2024/12/Limpieza-playa-4-scaled.jpeg", "Comunidad", "Unidos por el bien común y la protección del entorno.")
      + f'<main id="main"><section class="wrap posts">{grid}</section></main>')

with open(os.path.join(OUT, "vercel.json"), "w") as f:
    f.write('{"cleanUrls": true, "trailingSlash": false, "rewrites": [{"source": "/u/:path*", "destination": "https://www.changanal.cl/wp-content/uploads/:path*"}]}\n')
if os.environ.get("LIGHT"):
    import json
    nav_tpl = header("__ACTIVE__")
    tail = (CONTACT + FOOTER).replace('</body></html>', '')
    js = ("(function(){var s=document.currentScript,a=s.getAttribute('data-active');"
          "document.write(" + json.dumps(nav_tpl) + ".replace('href=\\\"'+a+'\\\"','href=\\\"'+a+'\\\" class=on'))})();"
          "function chromeEnd(){var e=document.getElementById('chrome-end');e.outerHTML=" + json.dumps(tail.replace('<script src=\"/site.js\"></script>','')) + ";"
          "var j=document.createElement('script');j.src='/site.js';document.body.appendChild(j)}")
    open(os.path.join(OUT, "chrome.js"), "w", encoding="utf-8").write(js)
print("ok", len(glob.glob(OUT + "/**/*.html", recursive=True)), "páginas")
