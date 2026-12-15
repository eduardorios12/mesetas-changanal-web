# Landing "Agenda tu visita" (despliegue aislado)

Copia estática de la landing de Mesetas Changanal para publicarla sola en otra cuenta de Vercel.

- Páginas: `/agenda-tu-visita` (la raíz redirige ahí) y `/gracias`.
- Sin funciones propias ni claves: `/api/lead` y `/api/brochure` se reenvían (rewrite de Vercel) al CRM en
  `mesetas-changanal-web.vercel.app`, que guarda el lead en el CRM, lo copia a la planilla de Google y arma el brochure personal.
- En Vercel: Import del repo, **Root Directory = `landing-aislada`**, Framework = Other, sin build.
- Si cambia la landing en `dist/`, volver a copiar: `agenda-tu-visita.html`, `gracias.html`, `landing/` (sin crm.*), `img/landing/`.
