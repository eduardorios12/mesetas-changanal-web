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
WA = "https://wa.me/56923768485?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20Mesetas%20Changanal"
MAPS = "https://www.google.com/maps?q=-30.2994552,-71.5289356"
WAZE = "https://waze.com/ul?ll=-30.2994552,-71.5289356&navigate=yes"
GMAP_EMBED = "https://maps.google.com/maps?q=-30.2994552,-71.5289356&t=k&z=14&output=embed"

NAV = [("/", "Inicio"), ("/master-plan", "Master Plan"), ("/ecologia-y-paisajismo", "Ecología y Paisajismo"),
       ("/arquitectura", "Arquitectura"), ("/comunidad", "Comunidad"), ("/precio", "Precios"), ("#como-llegar", "Cómo llegar"), ("#contacto", "Contacto")]

def S(t):  # texto propuesto, por confirmar
    return f'<span class="sup" title="Texto propuesto, por confirmar">{t}</span>'

def sep(): return '<div class="sep"></div>'

# ---------------- JUEGO DE HEXÁGONOS ----------------
HZ = '<div class="hz" data-n="8" aria-hidden="true"><i class="hz-line"></i></div>'
HEXPTS = '<svg class="hx-line" viewBox="0 0 100 115.47" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,1.5 98.5,29.2 98.5,86.3 50,114 1.5,86.3 1.5,29.2"/></svg>'
H_PATH = '<path class="h" d="M0 0h6.25v54h13.5V0H26v66h-6.25v-6.25H6.25V66H0z"/>'  # figura H del logo, 26 x 66: no deformar

def hx(img, title, back, small="", cta="Ver más", href="", video="", hover_video="", poster=""):
    """Un hexágono: frente (foto + título) y reverso (lo profundo). back = html del reverso."""
    hv = f'<video muted loop playsinline preload="none" data-src="{hover_video}"></video>' if hover_video else ""
    sm = f"<small>{small}</small>" if small else ""
    if video:
        t = f'<div class="hx-t"><span class="play"></span>{sm}<h3>{title}</h3></div>'
    else:
        t = f'<div class="hx-t">{sm}<h3>{title}</h3><span class="cta">{cta}</span></div>'
    attrs = (f' data-href="{href}"' if href else "") + (f' data-video="{video}" data-poster="{poster}"' if video else "")
    return (f'<div class="hx"{attrs} aria-label="{html.escape(re.sub("<[^>]+>", " ", title))}"><div class="hx-sh"></div><div class="hx-tilt"><div class="hx-in">'
            f'<div class="hx-f hx-front"><div class="hx-img" style="background-image:url(\'{img}\')"></div>{hv}<div class="hx-veil"></div><div class="hx-glare"></div>{HEXPTS}{t}</div>'
            f'<div class="hx-f hx-back" style="--bk:url(\'{img}\')"><div class="hx-b">{back}</div></div>'
            f'</div></div></div>')

LANDING = "/agenda-tu-visita"
def COT(c): return f"{LANDING}?utm_source=sitio-web&utm_medium=cta&utm_content={c}"

def back(k, p, link="", label="Explorar", ext=False, cot=""):
    a = ""
    if link:
        tgt = ' target="_blank" rel="noopener"' if ext else ""
        a = f'<a class="btn" href="{link}"{tgt}>{label}</a>'
    kk = f'<span class="k">{k}</span>' if k else ""
    c = f'<a class="hx-cot" href="{COT(cot)}">Cotizar →</a>' if cot else ""
    return f'{kk}<p>{p}</p>{a}{c}'

def honey(cells, cols=3, cls="", maxw=330):
    return f'<div class="honey {cls}" data-cols="{cols}" data-max="{maxw}">{"".join(cells)}</div>'

def honey_sec(pre, title, lead, cells, cols=3, cls="", hz_img="", hcls="", maxw=330):
    st = f' style="--hz-img:url(\'{hz_img}\')"' if hz_img else ""
    hint = '<span class="honey-hint"><i></i>Pasa el mouse y toca cada hexágono para ver más</span>'
    return (f'<section class="honey-sec {cls}"{st}><div class="honey-head rv"><p class="pre">{pre}</p><h2>{title}</h2>{sep()}'
            f'<p>{lead}</p>{hint}</div>{honey(cells, cols, hcls, maxw)}</section>')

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
    cid = re.sub(r"[^a-z0-9]+", "-", html.unescape(re.sub("<[^>]+>", "", title)).lower().translate(str.maketrans("áéíóúñ", "aeioun"))).strip("-")
    return f'<section id="{cid}" class="cardband {"grey" if not flip else "white"}"><div class="cardbox {"white" if not flip else "grey"}">{inner}</div></section>'

def band(img, top, bottom=None):
    b = f'<span class="line"></span><span>{bottom}</span>' if bottom else ""
    return f'<section class="band" style="background-image:url(\'{U}{img}\')"><div class="bandbox"><span>{top}</span>{b}</div></section>'

def crumbs(*items):  # migas de pan: Inicio / ... / página actual
    parts = ['<a href="/">Inicio</a>'] + [f'<a href="{h}">{t}</a>' if h else f'<span aria-current="page">{t}</span>' for t, h in items]
    return '<nav class="crumbs" aria-label="Ruta">' + '<i>/</i>'.join(parts) + '</nav>'

def hero(img, h1, lead):
    return f'''<section class="hero" style="background-image:url('{U}{img}')">{HZ}<div class="hero-in">
{crumbs((h1, ""))}<div class="hero-box"><h1>{h1}</h1><p>{lead}</p></div><p class="hero-btns"><a class="btn" href="{COT('hero-' + re.sub('[^a-z]+', '-', h1.lower()))}">Cotizar</a><a class="btn ghost-w" href="#contacto">Escribenos</a></p></div>
<a class="down" href="#main" aria-label="Bajar"><span class="h3d" aria-hidden="true"><i></i><i></i><i></i></span></a></section>'''

HEAD = '''<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="Mesetas Changanal: proyecto de parcelas y ecoturismo frente al mar, sobre una terraza geológica de Playa Grande, Tongoy, Región de Coquimbo.">
<meta property="og:image" content="https://www.changanal.cl/wp-content/uploads/2023/12/Playa-Grande-1.jpg">
<link rel="icon" href="/u/2024/01/favicon114.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,300;0,400;0,700;1,300&family=Open+Sans:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/hex.css"></head><body>'''

def header(active):
    nav = "".join(f'<a href="{h}"{" class=on" if h == active else ""}>{n}</a>' for h, n in NAV)
    return f'''<header class="top"><div class="top-in"><a href="/" class="logo"><img src="{U}2024/11/logo-white.png" alt="Mesetas Changanal"></a>
<button class="burger" aria-label="Menú" onclick="document.body.classList.toggle('menu')"><span></span><span></span><span></span></button>
<nav>{nav}<a class="nav-cot" href="{COT('menu')}">Cotizar</a></nav></div></header>'''

CONTACT = f'''<section id="contacto" class="contact" style="background-image:url('{U}2024/11/CP-Changanal-0065.webp')"><div class="wrap contact-in">
<form class="form" onsubmit="return sendWA(this)">
<input name="n" placeholder="Nombre" required><input name="e" type="email" placeholder="Email"><input name="c" type="tel" placeholder="Celular">
<textarea name="m" rows="4" placeholder="Mensaje"></textarea><button class="submit">Enviar</button></form>
<div class="cbox"><p><strong>Contacto de Ventas</strong><br><a href="mailto:{MAIL}">{MAIL}</a><br>Fono: <a href="{TELH}">{TEL}</a></p></div>
</div></section>
<section id="como-llegar" class="gmap"><iframe loading="lazy" src="{GMAP_EMBED}" title="Mapa Mesetas Changanal"></iframe></section>'''

FOOTER = f'''<footer><div class="f1"><div class="wrap f1-in"><div class="social"><a href="https://www.instagram.com/mesetaschanganal/" target="_blank" rel="noopener" aria-label="Instagram"><svg class="hxb" viewBox="0 0 46 52" aria-hidden="true"><polygon points="23,1.5 44.5,13.75 44.5,38.25 23,50.5 1.5,38.25 1.5,13.75"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16.9" cy="7.1" r=".9" fill="currentColor"/></svg><span>Instagram</span></a><a href="https://www.facebook.com/MesetasChanganal/" target="_blank" rel="noopener" aria-label="Facebook"><svg class="hxb" viewBox="0 0 46 52" aria-hidden="true"><polygon points="23,1.5 44.5,13.75 44.5,38.25 23,50.5 1.5,38.25 1.5,13.75"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 20v-7h2.4l.4-2.8h-2.8V8.5c0-.8.3-1.4 1.4-1.4h1.5V4.6c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7v2h-2.4V13h2.4v7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Facebook</span></a><a href="mailto:{MAIL}" aria-label="Email"><svg class="hxb" viewBox="0 0 46 52" aria-hidden="true"><polygon points="23,1.5 44.5,13.75 44.5,38.25 23,50.5 1.5,38.25 1.5,13.75"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Email</span></a><a href="{MAPS}" target="_blank" rel="noopener" aria-label="Cómo llegar"><svg class="hxb" viewBox="0 0 46 52" aria-hidden="true"><polygon points="23,1.5 44.5,13.75 44.5,38.25 23,50.5 1.5,38.25 1.5,13.75"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Cómo llegar</span></a><a href="{WAZE}" target="_blank" rel="noopener" aria-label="Waze"><svg class="hxb" viewBox="0 0 46 52" aria-hidden="true"><polygon points="23,1.5 44.5,13.75 44.5,38.25 23,50.5 1.5,38.25 1.5,13.75"/></svg><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 13.5c0-4.4 3.4-8 7.8-8 4.2 0 7.2 3.1 7.2 7 0 3.2-2.4 5.3-5.2 5.8H10c-1 0-1.6-.5-2.3-1.2-1.4.2-2.9-.6-3.2-1.9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="19" r="1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="16" cy="19" r="1.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10.5" cy="11" r=".8" fill="currentColor"/><circle cx="15" cy="11" r=".8" fill="currentColor"/><path d="M10.5 14c1.1 1 3.2 1 4.3 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Waze</span></a></div><a class="btn" href="#contacto">Escribenos</a></div></div>
<div class="f2"><div class="wrap f2-in"><p>© Derechos Reservados 2026 | Dirección Condominio y Sala de Ventas: Kilómetro 6 camino a Puerto Aldea (desde Tongoy) | Más información de cómo llegar con nuestro equipo de ventas al mail <a href="mailto:{MAIL}">{MAIL}</a> | {S("Legal")} | {S("Políticas de Privacidad")}</p>
<p>Fono: <a href="{TELH}">{TEL}</a></p></div></div></footer>
<a class="wa" href="{WA}" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 32 32"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7a10.7 10.7 0 0 1-5.5-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.6 3.6 0 0 0-1.1 2.7 6.3 6.3 0 0 0 1.3 3.3 14.3 14.3 0 0 0 5.5 4.8c2 .9 2.8.9 3.8.8a3.3 3.3 0 0 0 2.1-1.5 2.7 2.7 0 0 0 .2-1.5c-.1-.2-.3-.3-.6-.4z"/></svg></a>
<div id="lb"><img alt=""><button class="x" aria-label="Cerrar">×</button></div>
<script src="/site.js"></script><script src="/hex.js"></script></body></html>'''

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
for _a in ("styles.css", "site.js", "hex.css", "hex.js"): shutil.copy2(os.path.join(HERE, "assets", _a), os.path.join(OUT, _a))

POSTIT = '<div class="postit" role="note"><b>¿Va o no va?</b>Mapa en revisión: decidir si se queda en el sitio.</div>'
MAPA_INTERACTIVO = lambda left, postit=False: f'''<section class="mapsec{' has-postit' if postit else ''}" style="background-image:url('{U}2023/10/mapa-bg.jpg')"><div class="wrap mapsec-in">
<div class="maptxt"><h2>Mapa<br>Interactivo</h2>{sep()}{left}{POSTIT if postit else ''}</div>
<div class="mapframe sat"><iframe class="v-sat" loading="lazy" src="{GMAP_EMBED}" title="Mapa satelital de Mesetas Changanal"></iframe></div></div></section>'''

# ---------------- HOME ----------------
import math
def cluster_svg():
    C, R, r = 280, 250, 84
    ang = [math.radians(-90 + 60 * i) for i in range(6)]
    P = lambda rad, k: (C + rad * math.cos(ang[k % 6]), C + rad * math.sin(ang[k % 6]))
    lots = ""
    for i in range(6):
        a1, a2, b1, b2 = P(R, i), P(R, i + 1), P(r + 6, i + 1), P(r + 6, i)
        d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in (a1, a2, b1, b2)) + "Z"
        mid = math.radians(-60 + 60 * i)
        tx, ty = C + (R + r) / 2 * math.cos(mid), C + (R + r) / 2 * math.sin(mid)
        lots += (f'<g class="lot" style="--dx:{14*math.cos(mid):.1f}px;--dy:{14*math.sin(mid):.1f}px" data-t="Parcela {i+1}" '
                 f'data-d="Una de las seis parcelas del clúster: mira al paisaje y comparte el centro común con sus vecinos. Parcelas desde 5.000 m².">'
                 f'<path d="{d}"/><text x="{tx:.0f}" y="{ty+4:.0f}">{i+1}</text></g>')
    core = "M" + " L".join(f"{P(r, i)[0]:.1f},{P(r, i)[1]:.1f}" for i in range(6)) + "Z"
    pins = "".join(f'<circle class="pin" cx="{C + (r-28)*math.cos(math.radians(30*i)):.0f}" cy="{C + (r-28)*math.sin(math.radians(30*i)):.0f}" r="3"/>' for i in range(12))
    hh = 64; hw = hh * 26 / 66  # la H se escala sin deformar
    return (f'<svg class="cl-svg" viewBox="0 0 560 560" role="img" aria-label="Clúster hexagonal de seis parcelas con centro común">'
            f'<circle class="ring" cx="280" cy="280" r="272"/>{lots}'
            f'<g class="lot core" data-t="Centro de Cluster" data-d="El corazón común de cada clúster: Biotopo, Laguna, Edén, Jardín de Juegos, Meandros, Pastizales, Oasis, Pajarera y más. Conócelos en el Master Plan.">'
            f'<path d="{core}"/><svg x="{C-hw/2:.1f}" y="{C-hh/2:.1f}" width="{hw:.2f}" height="{hh}" viewBox="0 0 26 66" fill="#ff9966">{H_PATH}</svg></g>'
            f'<g class="pins">{pins}</g></svg>')

explora = [
    hx("/img/master-plan/hero.webp", "Master Plan", back("6", "parcelas como máximo por comunidad, en un trazado hexagonal. Etapa 1 vendida, Etapa 2 en venta.", "/master-plan", "Ver Master Plan", cot="inicio-master-plan"), small="01"),
    hx("/img/ecologia/hero.webp", "Ecología y Paisajismo", back("+1.500", "especies nativas plantadas en la primera etapa. Biotopos que crean microclimas y suelo fértil.", "/ecologia-y-paisajismo", "Ver Ecología", cot="inicio-ecologia"), small="02"),
    hx("/img/arquitectura/hero.webp", "Arquitectura", back("GUN", "Arquitectos, oficina chileno-alemana: una torre de barro, un invernadero de viento y casas modulares.", "/arquitectura", "Ver Arquitectura", cot="inicio-arquitectura"), small="03"),
    hx("/img/landing/terraza-900.webp", "¿Por qué Changanal?", "", small="Video", video="/img/landing/video/por-que-changanal.mp4", poster="/img/landing/video/poster.jpg", hover_video="/img/media/home-mesetas.mp4"),
    hx("/img/comunidad/hero.webp", "Comunidad", back("130", "especies de aves visitan el humedal. Limpiezas de playa, caminatas y noches de bioluminiscencia.", "/comunidad", "Ver Comunidad", cot="inicio-comunidad"), small="04"),
    hx("/img/landing/atardecer-casas-900.webp", "Precios", back("5", "sitios disponibles, desde $58 millones. Pie 20% y crédito directo.", "/precio", "Ver precios", cot="inicio-precios"), small="05"),
]
write("index.html", "Mesetas Changanal | Parcelas en Playa Grande, Tongoy", "/", f'''
<section class="hero home nohz"><video autoplay muted loop playsinline poster="/img/media/hero-dron-mar.webp"><source src="/img/media/hero-dron-mar-540.mp4" type="video/mp4" media="(max-width: 700px)"><source src="/img/media/hero-dron-mar.mp4" type="video/mp4"></video>{HZ}
<div class="hero-in"><p class="pre">Playa Grande / Tongoy / Coquimbo</p><h1>Tu lugar para vivir!</h1>
<p class="ult">Últimas parcelas disponibles</p>
<p class="hero-btns"><a class="btn" href="{COT('hero-inicio')}">Cotizar</a></p></div><a class="down" href="#main" aria-label="Bajar"><span class="h3d" aria-hidden="true"><i></i><i></i><i></i></span></a></section>
<main id="main">
{honey_sec("Explora", "Mesetas Changanal", "Un proyecto pensado en clústeres hexagonales, frente al mar. Cada pieza esconde algo más.", explora, 3, "horizon", "/img/landing/hexagonos-1600.webp")}
<section class="reveal stars" style="--img:url('/img/landing/hero-2400.webp')"><div class="reveal-st"><div class="reveal-img"></div><canvas class="sky" aria-hidden="true"></canvas><i class="reveal-bar l"></i><i class="reveal-bar r"></i>
<span class="reveal-cue" aria-hidden="true"><i></i>Desliza</span>
<div class="reveal-txt"><p class="pre">Horizonte</p><h2><span>Primero el paisaje,</span><br><span>después la parcela.</span></h2>
<p>Frente al mar, sobre una de las terrazas geológicas de la playa grande de Tongoy.</p>
<p class="reveal-cta"><a class="btn" href="{COT('horizonte')}">Cotizar mi sitio</a></p></div></div></section>
</main>''')

# Respaldo de la versión anterior (ventana hexagonal, sin estrellas), sin enlazar
_h = open(os.path.join(OUT, "index.html"), encoding="utf-8").read()
_h = _h.replace('<section class="reveal stars"', '<section class="reveal"', 1).replace('<canvas class="sky" aria-hidden="true"></canvas>', '', 1)
_h = _h.replace('<head>', '<head><meta name="robots" content="noindex">', 1)
open(os.path.join(OUT, "inicio-hexagono.html"), "w", encoding="utf-8").write(_h)
_h = open(os.path.join(OUT, "index.html"), encoding="utf-8").read().replace('<head>', '<head><meta name="robots" content="noindex">', 1)
open(os.path.join(OUT, "inicio-estrellas.html"), "w", encoding="utf-8").write(_h)  # el enlace que ya se compartió sigue funcionando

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
def slug(t): return re.sub(r"[^a-z0-9]+", "-", t.lower().translate(str.maketrans("áéíóúñ", "aeioun"))).strip("-")
def first_p(b): return re.sub(r"</?p>", "", b.split("</p>")[0]).replace("<br>", " ")
mp_cells = [hx(U + imgs[0] if imgs else "/img/master-plan/hero.webp", t, back("", first_p(b), "#" + slug(t), "Ver fotos", cot=f"mp-{slug(t)}"), small=f"Cluster {i+1}")
            for i, (t, b, imgs) in enumerate(clusters)]
mp_cells += [hx("/img/master-plan/pasarela-mirador-01.webp", "Pasarela Mirador", back("30 m", "a lo largo del borde de la quebrada, levantándose y descendiendo entre la vegetación.", "#pasarela-mirador", "Ver fotos", cot="mp-pasarela"), small="Hito"),
             hx("/img/master-plan/jardin-vertical-01.webp", "Jardín Vertical", back("", "Ladrillos de cemento en cilindro que forman microclimas: bolsones de humedad que favorecen la vida.", "#jardin-vertical", "Ver fotos", cot="mp-jardin-vertical"), small="Hito")]
mp_honey = honey_sec("Explora", "Las piezas del clúster", "Cada clúster tiene un centro común. Da vuelta cada hexágono para conocer sus piezas.", mp_cells, 4, "", "", "", 260)
hitos = card("Pasarela Mirador", "Hitos", "<p>La pasarela mirador se extiende por 30 mts a lo largo del borde de la quebrada, levantándose y descendiendo entre la vegetación.</p>",
             wp("2024/11/", [f"Pasarela-{i}.webp" for i in range(1, 5)]), len(clusters), icon_list=None)
hitos += card("Jardín Vertical", "Hitos", "<p>Realizado a base de ladrillos de cemento dispuestos en forma de cilindro, forman microclimas, ya que el hormigón absorbe el agua y el calor creando bolsones de humedad que favorecen la vida. Las plantas que crecen a través de la estructura revelan cómo se auto-organizan para obtener el mejor resultado.</p>",
              wp("2024/11/", [f"Jardin-Vertical-{i}-1.webp" for i in range(1, 4)]), len(clusters) + 1, icon_list=None)
write("master-plan.html", "Master Plan | Mesetas Changanal", "/master-plan",
      hero("2024/11/MASTER-PLAN-Principal-Nueva.webp", "Master Plan", "El resguardo ecológico es un principio básico del proyecto,<br>promueve la conservación del entorno natural con el desarrollo de un conjunto de parcelas.")
      + '<main id="main">' + f'''<section id="nuestro-proyecto" class="proyecto" style="background-image:url('{U}2024/12/Home-Nuestro-Proyecto.webp')"><div class="wrap proyecto-in">
<div class="pbox rv"><h2>Nuestro<br>Proyecto</h2>{sep()}<p>Mesetas Changanal es un proyecto de urbanismo rural e implementación de infraestructura con una visión ecológica basada en principios de bienestar e integración con el entorno natural.</p></div>
<div class="pbox small rv"><p>El diseño general proyecto, ideado por la oficina Chileno-Alemana <a href="https://www.instagram.com/gun_architects/" target="_blank" rel="noopener">GUN Arquitectos</a>, implementa una arquitectura integrada al entorno natural, con redes subterráneas de agua y energía, predominio de espacios comunes equipados, baja emisión lumínica y un paisajismo abundante en flora nativa. El proyecto nace hace 12 años, emplazado frente al mar sobre una de las terrazas geológicas de la playa grande de Tongoy.</p></div>
</div></section>''' + band("2024/12/Etapa-1-Vendida-NUEVA.webp", "Etapa 1", "Vendida") + band("2024/11/etapa-2-render.jpg", "Etapa 2")
      + MAPA_INTERACTIVO(f'''<h3 class="h3o">Conoce La Nueva Etapa 2</h3>
<p class="just">En la primera etapa el diseño de Mesetas Changanal se basa en un trazado hexagonal para la agrupación de las parcelas, conformando de esta manera pequeñas comunidades no superiores a 6 parcelas cada una, etapa exitosamente vendida.</p>
<p class="just">En la segunda etapa el paisajismo tiene gran protagonismo, cuenta con jardines, espacios recreativos y una explanada de biodiversidad. Senderos con acceso directo a la playa grande de Tongoy y el Humedal los Litres.</p>
<a class="btn" href="{U}2024/11/MCH_MASTERPLAN-NOV-2024.pdf" target="_blank" rel="noopener">Descarga Master Plan</a>''')
      + mp_honey + cl_html + hitos + "</main>")

# ---------------- ECOLOGÍA ----------------
write("ecologia-y-paisajismo.html", "Ecología y Paisajismo | Mesetas Changanal", "/ecologia-y-paisajismo",
      hero("2024/11/Ecologia-Paisajismo.webp", "Ecología y Paisajismo", "Busca integrar de manera sensible el patrimonio natural del lugar, velar por el bien común, la armonía del entorno y un especial cuidado con el ecosistema.")
      + f'''<main id="main"><section class="wrap intro"><div><h3 class="caps">Mesetas Changanal es un lugar rico en variedad de especies nativas</h3>{sep()}
<p>El Paisajismo se destaca por una serie de hitos que se han implantado durante una década. Una conjunto de biotopos se han diseñado como modelos ecológicos para crear microclimas, producir suelos fértiles y fomentar el desarrollo ecosistémico de los medios acuáticos y sus alrededores. En la primera etapa se han plantado más de 1500 especies nativas y en la segunda etapa considera la creación de una explanada de biodiversidad de flora y fauna nativas.<br>Asesoría en Paisajismo: Rosemarie Ullrich</p></div>
<img src="{U}2024/12/ecologia-biotopo.webp" alt="Biotopo"></section>'''
      + honey_sec("Explora", "Un paisaje vivo", "Del humedal a la playa: da vuelta cada hexágono.", [
          hx("/img/ecologia/biodiversidad-01.webp", "Biodiversidad", back("+1.500", "especies nativas plantadas en la primera etapa, y una explanada de biodiversidad en la segunda.", "#biodiversidad", "Ver más")),
          hx("/img/ecologia/playa-01.webp", "Playa Grande", back("26 km", "de playa entre Tongoy y Puerto Aldea. En primavera, el desierto florido.", "#playa-grande-de-tongoy", "Ver más")),
          hx("/img/ecologia/humedal-01.webp", "Humedal Los Litres", back("+130", "especies de aves a lo largo de todo el año. Su conservación es esencial para el proyecto.", "#humedal-los-litres-tongoy", "Ver más")),
          hx("/img/ecologia/biotopo.webp", "Biotopos", back("", "Modelos ecológicos que crean microclimas, producen suelos fértiles y dan vida al agua y su entorno.")),
          hx("/img/ecologia/biodiversidad-03.webp", "Paisajismo", back("10 años", "de hitos de paisaje implantados. Asesoría en paisajismo: Rosemarie Ullrich.")),
      ], 3, "horizon", "/img/ecologia/playa-02.webp")
      + MAPA_INTERACTIVO('<p><strong>Explora con nuestro mapa interactivo:</strong> Navega por nuestras parcelas y descubre fácilmente nuestras atracciones</p>', postit=True)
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
arq_honey = honey_sec("Las casas", "Arquitectura del lugar", "Cada casa responde al viento, al sol y al paisaje. Dalas vuelta.", [
    hx("/img/arquitectura/casa-huespedes-01.webp", "Casa Huéspedes", back("Barro", "Una torre de barro y una galería que la circunda, para recibir a quienes vienen a conocer Changanal.", "#casa-huespedes", "Ver casa", cot="arq-huespedes")),
    hx("/img/arquitectura/casa-invernadero-01.webp", "Casa Invernadero", back("Viento", "Sistemas constructivos locales y elementos bioclimáticos basados en el viento.", "#casa-invernadero", "Ver casa", cot="arq-invernadero")),
    hx("/img/arquitectura/casa-capsula-03.webp", "Casa Cápsula", back("50 m²", "Módulo ampliable, con terrazas y miradores.", "#casa-capsula", "Ver casa", cot="arq-capsula")),
    hx("/img/arquitectura/casa-loma-01.webp", "Casa Loma", back("120 m²", "Casa modular, refugio familiar que abraza el paisaje.", "#casa-loma", "Ver casa", cot="arq-loma")),
    hx("/img/arquitectura/wind-pavillion-01.webp", "Wind Pavillion", back("", "Pabellón abierto para el encuentro y la contemplación del paisaje.", "#wind-pavillion", "Ver más", cot="arq-wind")),
    hx("/img/arquitectura/contexto.webp", "GUN Arquitectos", back("GUN", "Oficina chileno-alemana: arquitectura modular, flexible y escalable, pensada para el medio ambiente local.", "https://www.instagram.com/gun_architects/", "Instagram", True)),
], 3, "horizon", "/img/landing/pabellon-1600.webp")
casas_html = "".join(card(t, "", b, imgs, i, extra=x, icon_list=ic) for i, (t, b, imgs, ic, x) in enumerate(casas))
write("arquitectura.html", "Arquitectura | Mesetas Changanal", "/arquitectura",
      hero("2024/11/arquitectura-bg-scaled.webp", "Arquitectura", "Arquitectura, diseño y construcción en armonía con el paisaje.")
      + f'''<main id="main"><section class="wrap intro"><div><h3 class="caps">Arquitectura y contexto</h3>{sep()}
<p>A lo largo de esta primera etapa de desarrollo, se han ido implementando progresivamente diferentes componentes de la urbanización de las Mesetas. Por una parte se han construido las primeras infraestructuras como son caminos, estanque, redes de energía y de agua, cercos, primeras viviendas, y por otra, miradores y senderos que permiten recorrer y experimentar el paisaje y extensión de las Mesetas y Humedal.</p>
<p><a href="https://www.instagram.com/gun_architects/" target="_blank" rel="noopener">GUN Arquitectos</a> ha diseñado y construido las primeras viviendas del proyecto, son la Casa de Huéspedes y la Casa Invernadero. Ambas, encarnan en su arquitectura el valor contextual del lugar y representan posibilidades sobre cómo construir en un paisaje de estas características. A su vez han desarrollado una arquitectura modular, flexible y escalable creada priorizando las condiciones del medio ambiente local.</p></div>
<img src="{U}2024/12/arquitectura-contexto.webp" alt="Arquitectura y contexto"></section>{arq_honey}{casas_html}</main>''')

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
grid = ""; cells = []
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
          f'<main id="main" class="nota"><div class="wrap narrow">{crumbs(('Comunidad', '/comunidad'), (html.escape(title), ''))}<h1>{html.escape(title)}</h1>{sep()}<p class="teaser">{html.escape(teaser)}</p>{"".join(body)}{galhtml}</div></main>')
    cells.append(hx(U + thumb, html.escape(title), back("", html.escape(teaser), f"/comunidad/{slug}", "Leer nota")))
    grid += f'<a class="post" href="/comunidad/{slug}"><img loading="lazy" src="{U}{thumb}" alt=""><h4>{html.escape(title)}</h4><p>{html.escape(teaser)}</p></a>'
write("comunidad.html", "Comunidad | Mesetas Changanal", "/comunidad",
      hero("2024/12/Limpieza-playa-4-scaled.jpeg", "Comunidad", "Unidos por el bien común y la protección del entorno.")
      + '<main id="main">' + honey_sec("Notas", "Vida en Changanal", "Historias del lugar y su gente. Da vuelta cada hexágono para leer.", cells, 4, "", "", "small", 270) + '</main>')

# ---------------- PRECIO ----------------
precio_cells = [
    hx("/img/landing/hexagonos-900.webp", "Quedan 5 sitios", back("5", "sitios disponibles en la Etapa 2, frente al mar.", "/master-plan", "Ver Master Plan", cot="precio-sitios"), small="Disponibilidad"),
    hx("/img/landing/capsula-dia-900.webp", "Desde $58 millones", back("$58 M", "precio desde, en pesos chilenos. La lista por sitio te la entrega el equipo de ventas.", WA, "Pedir lista", True, cot="precio-58"), small="Precio"),
    hx("/img/landing/terraza-900.webp", "Pie 20%", back("20%", "de pie, y el saldo en cuotas.", COT("precio-pie"), "Cotizar"), small="Financiamiento"),
    hx("/img/landing/huespedes-800.webp", "Crédito directo", back("Cuotas", "con crédito directo, flexible según cada caso.", COT("precio-credito"), "Cotizar"), small="Financiamiento"),
    hx("/img/landing/bahia-sat-1200.webp", "Desde 5.000 m²", back("5.000 m²", "Parcelas desde 5.000 m², en comunidades de no más de 6 sitios.", "/master-plan", "Ver trazado", cot="precio-superficie"), small="Superficie"),
    hx("/img/landing/humedal-900.webp", "Agenda tu visita", back("Visita", "Conoce el lugar con nuestro equipo: km 6 camino a Puerto Aldea, desde Tongoy.", COT("precio-visita"), "Agendar"), small="Siguiente paso"),
]
write("precio.html", "Precios | Mesetas Changanal", "/precio", f'''
<section class="price-hero" style="--hzy:53%;background-image:url('/img/media/clusters-mar-2400.webp')">{HZ}<div class="hero-in">
{crumbs(('Precios', ''))}<p class="pre">Etapa 2 · Últimos 5 sitios</p><h1>Desde <b>$58 millones</b></h1>
<p class="lead">Parcelas frente al mar en Playa Grande de Tongoy. Pie de 20% y saldo en cuotas con crédito directo, flexible según cada caso.</p>
<a class="btn" href="{COT('precio-hero')}">Cotizar mi sitio</a></div><a class="down" href="#main" aria-label="Bajar"><span class="h3d" aria-hidden="true"><i></i><i></i><i></i></span></a></section>
<main id="main">
{honey_sec("Cómo comprar", "Tu sitio en Changanal", "Seis respuestas, seis hexágonos. Dalos vuelta.", precio_cells, 3, "horizon", "/img/landing/hero-2400.webp")}
<section class="price-cta"><div class="wrap rv"><h2>¿Conversamos?</h2>{sep()}
<p>Te enviamos la lista de precios vigente y armamos contigo el plan de pago.</p>
<div class="btns"><a class="btn" href="{COT('precio-final')}">Cotizar mi sitio</a><a class="btn ghost" href="{WA}" target="_blank" rel="noopener">WhatsApp</a>
<a class="btn ghost" href="{U}2024/11/MCH_MASTERPLAN-NOV-2024.pdf" target="_blank" rel="noopener">Descarga Master Plan</a></div>
<small>{S("Valores referenciales en pesos chilenos, sujetos a disponibilidad y a la lista de precios vigente.")}</small></div></section>
</main>''')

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
