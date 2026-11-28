#!/usr/bin/env python3
"""Post-proceso para el repo: copia las fotos rescatadas a dist/img y reemplaza /u/<ruta wp> por /img/<archivo local>.
Lo que no tenga copia local sigue saliendo por el rewrite /u/ (desde changanal.cl) y se lista al final."""
import os, re, glob, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); DIST = os.path.join(HERE, "dist")
SRC = os.path.join(HERE, "imagenes-rescatadas"); ICO = os.path.join(HERE, "diseno-original", "iconos")
loc = [os.path.relpath(p, SRC) for p in glob.glob(SRC + "/**/*.*", recursive=True) if not p.endswith((".txt", ".md"))]
def norm(n):
    n = os.path.splitext(os.path.basename(n))[0].lower()
    n = re.sub(r"-(\d+x\d+)$", "", n)
    for _ in range(2): n = re.sub(r"-(min|full|scaled|nueva)$", "", n)
    n = re.sub(r"-0*(\d+)(-1)?$", lambda m: "-" + m.group(1), n)
    return n.replace("_", "-")
idx = {}
for l in sorted(loc): idx.setdefault(norm(l), l)
MANUAL = {
    "2023/12/Playa-Grande-1.jpg": "general/playa-grande.webp", "2024/01/favicon114.png": "general/favicon.png",
    "2024/11/Ecologia-Paisajismo.webp": "ecologia/hero.webp", "2024/11/MASTER-PLAN-Principal-Nueva.webp": "master-plan/hero.webp",
    "2024/11/arquitectura-bg-scaled.webp": "arquitectura/hero.webp", "2024/12/Limpieza-playa-4-scaled.jpeg": "comunidad/hero.webp",
    "2024/12/Home-Nuestro-Proyecto.webp": "general/nuestro-proyecto.webp", "2024/12/ecologia-biotopo.webp": "ecologia/biotopo.webp",
    "2024/12/arquitectura-contexto.webp": "arquitectura/contexto.webp", "2024/11/MCH_MASTERPLAN-NOV-2024.pdf": "media/masterplan-nov-2024.pdf",
    "2024/11/CP-Changanal-0065.webp": "general/CP-Changanal-0065.webp", "2024/01/ver-google-maps.png": "general/ver-google-maps.png",
    "2024/01/ver-waze.png": "general/ver-waze.png",
}
for i in range(1, 5): MANUAL[f"2024/11/Pasarela-{i}.webp"] = f"master-plan/pasarela-mirador-0{i}.webp"
for i in range(1, 7): MANUAL[f"2024/12/casa-cupula-0{i}.webp"] = f"arquitectura/casa-capsula-0{i}.webp"
for f in os.listdir(ICO):
    if f.startswith("2024_11_"): MANUAL["2024/11/" + f[8:]] = "@ico/" + f
used, missing = set(), set()
def resolve(wp):
    t = MANUAL.get(wp) or idx.get(norm(wp))
    if t and t.startswith("@ico/"):
        src = os.path.join(ICO, t[5:]); dst = "iconos/" + t[13:]
    elif t:
        src = os.path.join(SRC, t); dst = t
    else:
        return None
    if not os.path.exists(src): return None
    used.add((src, dst)); return "/img/" + dst
for p in glob.glob(DIST + "/**/*.html", recursive=True) + glob.glob(DIST + "/*.js"):
    s = open(p, encoding="utf-8").read()
    def rep(m):
        r = resolve(m.group(1))
        if not r: missing.add(m.group(1)); return m.group(0)
        return r
    s2 = re.sub(r"/u/([0-9]{4}/[0-9]{2}/[^\"' )<>]+)", rep, s)
    open(p, "w", encoding="utf-8").write(s2)
for src, dst in used:
    d = os.path.join(DIST, "img", dst); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(src, d)
print(len(used), "archivos copiados; siguen desde changanal.cl:", sorted(missing))
