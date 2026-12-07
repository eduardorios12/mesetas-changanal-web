/* Juego de hexágonos y horizonte · Mesetas Changanal */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const R3 = 1.1547;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- panal: distribución que encaja ---------- */
  function layout(h) {
    const items = [...h.querySelectorAll(':scope > .hx')];
    const cs = getComputedStyle(h);
    const W = h.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const gap = W < 500 ? 5 : 9;
    let cols = +h.dataset.cols || 3;
    const minW = W < 500 ? 150 : 170;
    while (cols > 2 && (W - gap * (cols - 1)) / cols < minW) cols--;
    const w = Math.min(+h.dataset.max || 330, (W - gap * (cols - 1)) / cols);
    const hh = w * R3, stepY = hh * 0.75 + gap * 0.87, stepX = w + gap;
    const total = cols * w + (cols - 1) * gap;
    const left0 = parseFloat(cs.paddingLeft) + (W - total) / 2;
    let i = 0, r = 0;
    while (i < items.length) {
      const cap = r % 2 ? cols - 1 : cols;
      const k = Math.min(cap, items.length - i);
      const start = Math.floor((cap - k) / 2);
      for (let j = 0; j < k; j++, i++) {
        const el = items[i];
        el.style.width = w + 'px'; el.style.height = hh + 'px'; el.style.setProperty('--per', (w * 3.4641 + 2).toFixed(0) + 'px');
        el.style.left = left0 + (r % 2 ? stepX / 2 : 0) + (start + j) * stepX + 'px';
        el.style.top = r * stepY + 'px';
        el._c = [parseFloat(el.style.left) + w / 2, r * stepY + hh / 2];
      }
      r++;
    }
    h.style.height = (r - 1) * stepY + hh + 30 + 'px';
    h._w = w;
  }

  function scatter(h) {
    h.querySelectorAll(':scope > .hx').forEach((el, i) => {
      const s = el.style;
      s.setProperty('--x0', rnd(-260, 260) + 'px');
      s.setProperty('--y0', rnd(140, 420) + 'px');
      s.setProperty('--r0', (Math.random() < .5 ? -1 : 1) * rnd(60, 200) + 'deg');
      s.setProperty('--s0', rnd(.35, .6));
    });
  }
  function assemble(h) {
    const items = [...h.querySelectorAll(':scope > .hx')];
    // orden de encaje: desde el centro hacia afuera
    const cx = h.clientWidth / 2;
    items.map(el => [el, Math.hypot(el._c[0] - cx, el._c[1])]).sort((a, b) => a[1] - b[1]).forEach(([el], n) => {
      setTimeout(() => {
        ['--x0', '--y0', '--r0', '--s0'].forEach(p => el.style.removeProperty(p));
        el.classList.add('in');
        setTimeout(() => el.classList.add('done'), 1150);
      }, RM ? 0 : 140 + n * 110);
    });
    h.classList.add('assembled');
  }

  function playable(el, on) {
    const v = el.querySelector('.hx-front video');
    if (!v) return;
    if (on) { if (!v.src) v.src = v.dataset.src; v.play().then(() => el.classList.add('playing')).catch(() => {}); }
    else { v.pause(); el.classList.remove('playing'); }
  }

  function setupHoney(h) {
    layout(h);
    if (!RM) scatter(h);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { assemble(h); io.disconnect(); } }), { threshold: .15 });
    io.observe(h);
    const items = [...h.querySelectorAll(':scope > .hx')];
    const closeBtn = document.createElement('button');
    closeBtn.className = 'honey-close'; closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Cerrar y volver a armar el panal'); closeBtn.textContent = '×';
    h.appendChild(closeBtn);
    const FOCUS = ['--nx', '--ny', '--fs', '--fr', '--dl'];
    function unfocus() {
      if (!h.classList.contains('focus')) return;
      h.classList.remove('focus'); h.classList.add('unfocus');
      items.forEach((o, n) => { o.classList.remove('flip', 'chosen'); o.setAttribute('aria-pressed', 'false'); FOCUS.forEach(p => o.style.removeProperty(p)); o.style.setProperty('--dl', (n % 6) * .04 + 's'); });
      clearTimeout(h._uf); h._uf = setTimeout(() => { h.classList.remove('unfocus'); items.forEach(o => o.style.removeProperty('--dl')); }, 1100);
    }
    function focus(el) {
      h.classList.remove('unfocus', 'hovering'); clearTimeout(h._uf);
      h.classList.add('focus');
      const w = h._w, hh = w * R3, H = h.offsetHeight, W = h.clientWidth, b = h.getBoundingClientRect();
      const big = W < 600 ? 1.45 : 1.3;
      // el elegido viaja al centro de lo que se ve del panal
      const tx = W / 2, ty = clamp(innerHeight / 2 - b.top, hh * big / 2, Math.max(hh * big / 2, H - hh * big / 2));
      items.forEach((o, n) => {
        o.classList.toggle('chosen', o === el);
        if (o === el) {
          o.style.setProperty('--nx', tx - o._c[0] + 'px'); o.style.setProperty('--ny', ty - o._c[1] + 'px');
          o.style.setProperty('--fs', big); o.style.setProperty('--fr', '0deg'); o.style.setProperty('--dl', '0s');
          return;
        }
        // los demás se abren en órbita alrededor del elegido, más chicos y girados
        let dx = o._c[0] - tx, dy = o._c[1] - ty; const d = Math.hypot(dx, dy) || 1;
        const ring = Math.max(d, w * 1.15) * 1.18, a = Math.atan2(dy, dx) + (Math.random() - .5) * .5;
        const nx = tx + Math.cos(a) * ring, ny = ty + Math.sin(a) * ring;
        o.style.setProperty('--nx', nx - o._c[0] + 'px'); o.style.setProperty('--ny', ny - o._c[1] + 'px');
        o.style.setProperty('--fs', (.62 + Math.random() * .14).toFixed(2));
        o.style.setProperty('--fr', ((Math.random() - .5) * 50).toFixed(0) + 'deg');
        o.style.setProperty('--dl', (Math.min(d / w, 4) * .05).toFixed(2) + 's');
      });
      closeBtn.style.left = tx + w * big * .36 + 'px'; closeBtn.style.top = ty - hh * big * .5 + 'px';
    }
    closeBtn.addEventListener('click', e => { e.stopPropagation(); unfocus(); });
    h.addEventListener('click', e => { if (e.target === h) unfocus(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') unfocus(); });
    h._unfocus = unfocus;

    items.forEach(el => {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-pressed', 'false');
      const tilt = el.querySelector('.hx-tilt');
      el.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
        if (h.classList.contains('focus')) { playable(el, true); return; }
        h.classList.add('hovering');
        playable(el, true);
        const w = h._w;
        items.forEach(o => {
          if (o === el) return;
          const dx = o._c[0] - el._c[0], dy = o._c[1] - el._c[1], d = Math.hypot(dx, dy);
          const f = Math.max(0, 1 - d / (w * 1.9)) * 14;
          o.style.setProperty('--nx', dx / d * f + 'px'); o.style.setProperty('--ny', dy / d * f + 'px');
        });
      });
      el.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' || RM) return;
        const b = el.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1;
        const s = el.style;
        s.setProperty('--rx', (-y * 12).toFixed(2) + 'deg'); s.setProperty('--ry', (x * 14).toFixed(2) + 'deg');
        s.setProperty('--px', (-x * 14).toFixed(1) + 'px'); s.setProperty('--py', (-y * 14).toFixed(1) + 'px');
        s.setProperty('--shx', (-x * 22).toFixed(1) + 'px'); s.setProperty('--shy', (-y * 10).toFixed(1) + 'px');
        s.setProperty('--gx', ((x + 1) * 50).toFixed(0) + '%'); s.setProperty('--gy', ((y + 1) * 50).toFixed(0) + '%');
      });
      el.addEventListener('pointerleave', () => {
        h.classList.remove('hovering');
        playable(el, false);
        ['--rx', '--ry', '--px', '--py', '--shx', '--shy'].forEach(p => el.style.removeProperty(p));
        if (!h.classList.contains('focus')) items.forEach(o => { o.style.removeProperty('--nx'); o.style.removeProperty('--ny'); });
      });
      const act = e => {
        if (e.target.closest('a')) return;           // los links del reverso funcionan normal
        if (el.dataset.video && !el.classList.contains('flip')) { openVideo(el.dataset.video, el.dataset.poster); return; }
        if (el.dataset.href && el.classList.contains('flip') && !el.querySelector('.hx-back a')) { location.href = el.dataset.href; return; }
        const on = !el.classList.contains('flip');
        if (!on) { unfocus(); return; }
        items.forEach(o => { if (o !== el && o.classList.contains('flip')) { o.classList.remove('flip'); o.setAttribute('aria-pressed', 'false'); } });
        el.classList.add('flip'); el.setAttribute('aria-pressed', 'true');
        focus(el);
        h.dataset.played = '1';
      };
      el.addEventListener('click', act);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(e); } });
    });

    // invitación a jugar: un hexágono amaga con darse vuelta de vez en cuando
    if (!RM) setInterval(() => {
      if (h.dataset.played || h.classList.contains('hovering') || !h.classList.contains('assembled')) return;
      const b = h.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return;
      const c = items.filter(x => !x.classList.contains('flip'));
      const el = c[Math.floor(Math.random() * c.length)]; if (!el) return;
      el.classList.add('tease'); setTimeout(() => el.classList.remove('tease'), 1150);
    }, 3800);
  }

  const honeys = [...document.querySelectorAll('.honey')];
  honeys.forEach(setupHoney);
  let rt, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => honeys.forEach(h => { h._unfocus && h._unfocus(); layout(h); }), 120); });

  /* ---------- video en ventana ---------- */
  function openVideo(src, poster) {
    let m = document.getElementById('vmx');
    if (!m) {
      m = document.createElement('div'); m.id = 'vmx';
      m.innerHTML = '<video controls playsinline></video><button aria-label="Cerrar video">×</button>';
      document.body.appendChild(m);
      const close = () => { m.classList.remove('on'); m.querySelector('video').pause(); };
      m.addEventListener('click', e => { if (e.target !== m.querySelector('video')) close(); });
      addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    }
    const v = m.querySelector('video');
    if (v.getAttribute('src') !== src) { v.src = src; if (poster) v.poster = poster; }
    m.classList.add('on'); v.currentTime = 0; v.play().catch(() => {});
  }
  document.querySelectorAll('[data-open-video]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openVideo(a.dataset.openVideo, a.dataset.poster); }));

  /* ---------- horizonte del hero ---------- */
  document.querySelectorAll('.hz').forEach(z => {
    if (RM) return;
    const n = +z.dataset.n || 7;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'hz-out';
      s.style.cssText = `--s:${rnd(18, 70)}px;--l:${rnd(4, 92)}%;--t:${rnd(18, 58)}%;--d:${rnd(0, 8)}s`;
      z.appendChild(s);
    }
  });
  const hero = document.querySelector('.hero');
  /* ---------- engranajes: hexágonos que giran sobre su eje y crecen con cada vuelta ---------- */
  const hv = document.querySelector('.hero.home video');
  if (hv && !RM) {
    const box = document.createElement('div'); box.className = 'gears'; box.setAttribute('aria-hidden', 'true');
    hv.after(box);
    const SVG = '<svg viewBox="-52 -60 104 120"><polygon points="0,-57.7 50,-28.9 50,28.9 0,57.7 -50,28.9 -50,-28.9"/></svg>';
    let cells = [], used = new Set();
    // grilla hexagonal fija: todos los engranajes caen sobre la misma trama, como el trazado del proyecto
    function grid() {
      const W = hero.clientWidth, H = hero.clientHeight, step = W < 700 ? 92 : 150;
      cells = [];
      // deja libre el bloque del título (medido en pantalla, con margen)
      const hb = hero.getBoundingClientRect(), m = step * .55 + (W < 700 ? 34 : 52) * 1.4 * .6; // margen + medio engranaje en su tamaño máximo
      let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      hero.querySelectorAll('.hero-in > *').forEach(e => { const r = e.getBoundingClientRect(); bx0 = Math.min(bx0, r.left); by0 = Math.min(by0, r.top); bx1 = Math.max(bx1, r.left + Math.min(r.width, 620)); by1 = Math.max(by1, r.bottom); });
      bx0 -= hb.left + m; bx1 -= hb.left - m; by0 -= hb.top + m; by1 -= hb.top - m;
      for (let r = 0, y = step * .6; y < H - step * .3; r++, y += step * .866)
        for (let x = (r % 2 ? step / 2 : 0) + step * .5; x < W - step * .3; x += step) {
          const inText = x > bx0 && x < bx1 && y > by0 && y < by1;
          if (!inText) cells.push([x, y]);
        }
    }
    grid(); addEventListener('resize', grid); document.fonts && document.fonts.ready.then(grid);
    const MAXN = () => innerWidth < 700 ? 5 : 9;
    function gear() {
      const free = cells.map((c, i) => i).filter(i => !used.has(i));
      if (!free.length) return;
      const ci = free[Math.floor(Math.random() * free.length)]; used.add(ci);
      const [x, y] = cells[ci];
      const g = document.createElement('i'); g.className = 'gear';
      g.style.left = x + 'px'; g.style.top = y + 'px';
      const base = innerWidth < 700 ? 34 : 52;
      g.style.setProperty('--sz', base + 'px');
      g.innerHTML = SVG; box.appendChild(g);
      let rot = 0, sc = .5, dir = Math.random() < .5 ? 1 : -1, turns = 0;
      const set = () => { g.style.transform = `translate(-50%,-50%) rotate(${rot}deg) scale(${sc.toFixed(3)})`; };
      set(); requestAnimationFrame(() => g.classList.add('on'));
      const tick = () => {
        if (!g.isConnected) return;
        turns++; rot += dir * 60; dir = -dir;          // una vuelta de engranaje: 60°, alternando el sentido
        sc *= 1.12;                                     // cada vuelta crece un 12 %
        set();
        if (sc > 1.05) g.classList.add('or');          // pasado el tamaño, el contorno se vuelve naranjo
        if (turns >= 9) { setTimeout(() => { g.classList.remove('on'); setTimeout(() => { g.remove(); used.delete(ci); }, 900); }, 1200); return; }
        setTimeout(tick, 1500 + Math.random() * 500);
      };
      setTimeout(tick, 700 + Math.random() * 800);
    }
    (function loop() {
      const visible = hero.getBoundingClientRect().bottom > 0 && !document.hidden;
      // a medida que el dron hace el picado, se activan más engranajes
      const k = hv.duration ? clamp(hv.currentTime / hv.duration, 0, 1) : .3;
      const target = Math.round(2 + (MAXN() - 2) * k);
      if (visible && box.childElementCount < target) gear();
      setTimeout(loop, 700);
    })();
  }
  /* ---------- horizonte que se abre al bajar ---------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  const sm = (a, b, p) => clamp((p - a) / (b - a), 0, 1);
  function onScroll() {
    const y = scrollY;
    if (hero && !RM && innerWidth >= 700 && y < innerHeight * 1.2) { hero.style.setProperty('--scr', y * .35 + 'px'); hero.style.setProperty('--zoom', Math.min(.15, y / innerHeight * .15)); }
    reveals.forEach(r => {
      const b = r.getBoundingClientRect(), span = b.height - innerHeight;
      const p = clamp(-b.top / span, 0, 1), e = p * p * (3 - 2 * p);
      if (r._sky) { r._sky.scroll(p); return; }
      const st = r.querySelector('.reveal-st'), im = r.querySelector('.reveal-img');
      const W = st.clientWidth, H = st.clientHeight;
      const w0 = Math.min(W, H) * .09, w1 = Math.max(W, H * 1.2) * .95;
      const rw = w0 + (w1 - w0) * sm(.05, .8, e);
      im.style.setProperty('--rw', rw + 'px'); im.style.setProperty('--rh', rw * R3 + 'px');
      st.style.setProperty('--o1', sm(.3, .5, p)); st.style.setProperty('--o2', sm(.45, .65, p)); st.style.setProperty('--o3', sm(.6, .8, p));
      // la barra está a la altura de "Desliza": se abre según el ancho del hexágono a esa altura
      const by = Math.min(150, H * .19), rh = rw * R3;
      const half = by < rh / 2 ? rw : by < rh ? rw * (rh - by) / (rh / 2) : 0;
      st.style.setProperty('--bary', `calc(50% + ${by}px)`);
      st.style.setProperty('--gap', Math.max(62, half + 8) + 'px');
      st.style.setProperty('--out', sm(.12, .55, p).toFixed(3));
      st.style.setProperty('--cue', (1 - sm(0, .08, p)).toFixed(3));
      st.classList.toggle('rest', p < .02);
    });
  }
  /* ---------- alternativa: estrellas que se unen y dibujan el master plan en el cielo ---------- */
  reveals.filter(r => r.classList.contains('stars')).forEach(r => {
    const st = r.querySelector('.reveal-st'), im = r.querySelector('.reveal-img'), cv = r.querySelector('canvas.sky');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const ease = t => t * t * (3 - 2 * t);
    // panal tipo master plan: hexágonos con punta arriba, en coordenadas axiales
    const cells = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1], [2, -1], [-1, 2], [-2, 1]];
    const S3 = Math.sqrt(3), vmap = new Map(), verts = [], edges = new Set();
    const vid = (x, y) => { const k = Math.round(x * 100) + ',' + Math.round(y * 100); if (!vmap.has(k)) { vmap.set(k, verts.length); verts.push({ x, y }); } return vmap.get(k); };
    cells.forEach(([q, rr]) => {
      const cx = S3 * (q + rr / 2), cy = 1.5 * rr, ids = [];
      for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 90); ids.push(vid(cx + Math.cos(a), cy + Math.sin(a))); }
      ids.forEach((a, k) => { const b = ids[(k + 1) % 6]; edges.add(a < b ? a + '-' + b : b + '-' + a); });
    });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    verts.forEach(v => { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); });
    const bw = x1 - x0, bh = y1 - y0, asp = bh / bw;
    verts.forEach(v => { v.x = (v.x - (x0 + x1) / 2) / bw; v.y = (v.y - (y0 + y1) / 2) / bw; v.sx = rnd(.04, .96); v.sy = rnd(.06, .9); v.d = Math.hypot(v.x, v.y * 1.3); v.o = Math.random() < .22; v.tw = rnd(0, 6.3); });
    const maxD = Math.max(...verts.map(v => v.d));
    const E = [...edges].map(k => { const [a, b] = k.split('-').map(Number); const d = (verts[a].d + verts[b].d) / 2 / maxD; return { a, b, d: d + rnd(-.08, .08) }; });
    verts.forEach(v => v.st = .03 + .16 * v.d / maxD + rnd(0, .04));
    // al final, las líneas se van de a una como estrellas fugaces (orden al azar)
    E.map(e => [Math.random(), e]).sort((a, b) => a[0] - b[0]).forEach(([, e], i) => { e.rank = i; e.flip = Math.random() < .5; });
    verts.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).forEach(([, v], i) => v.gl = i);
    let fall = null, lockY = 0; const GAP = 110, DUR = 700;
    const locked = () => !RM && fall !== null && performance.now() < fall + E.length * GAP + DUR;
    const atLock = () => locked() && scrollY >= lockY - 2;
    addEventListener('wheel', ev => { if (ev.deltaY > 0 && atLock()) ev.preventDefault(); }, { passive: false });
    let ty0 = 0;
    addEventListener('touchstart', ev => { ty0 = ev.touches[0].clientY; }, { passive: true });
    addEventListener('touchmove', ev => { if (ty0 - ev.touches[0].clientY > 0 && atLock()) ev.preventDefault(); }, { passive: false });
    addEventListener('keydown', ev => { if ([' ', 'PageDown', 'ArrowDown', 'End'].includes(ev.key) && atLock()) ev.preventDefault(); });
    let stars = [], W = 0, H = 0, dpr = 1, P = 0, on = false;
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = st.clientWidth; H = st.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      const n = Math.round(clamp(W * H / 3400, 160, 420));
      stars = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() < .08 ? rnd(1.3, 1.9) : rnd(.4, 1.1), a: rnd(.35, .95), tw: rnd(0, 6.3), sp: rnd(.6, 2.2) }));
      draw(performance.now());
    }
    function draw(t) {
      const ts = RM ? 0 : t / 1000, p = P;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const land = ease(sm(.38, .62, p)), mv = ease(sm(.36, .6, p));
      // estrellas de fondo: al aparecer la tierra se quedan solo en el cielo
      for (const s of stars) {
        const y = s.y * H, sky = 1 - land * sm(.2, .42, s.y);
        const a = s.a * (.65 + .35 * Math.sin(ts * s.sp + s.tw)) * sky * (1 - .35 * land);
        if (a < .02) continue;
        ctx.globalAlpha = a; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x * W, y, s.r, 0, 6.283); ctx.fill();
      }
      // dos estados del dibujo: grande al centro (oscuro) y arriba en el cielo, achatado como reflejo del suelo
      const wBig = Math.min(W * .66, H * .6 / asp), wSky = Math.min(W * .62, H * .2 / (asp * .62));
      const cw = wBig + (wSky - wBig) * mv, sq = 1 - .38 * mv;
      const cx = W / 2, cy = H * (.44 + (.175 - .44) * mv);
      const pos = verts.map(v => {
        const k = ease(sm(v.st, v.st + .2, p));
        const tx = cx + v.x * cw, ty = cy + v.y * cw * sq;
        return { x: v.sx * W + (tx - v.sx * W) * k, y: v.sy * H + (ty - v.sy * H) * k, k };
      });
      // líneas: crecen del centro hacia afuera
      ctx.lineCap = 'round'; ctx.lineWidth = 1.2 + .4 * (1 - mv);
      ctx.shadowColor = 'rgba(255,190,150,.7)'; ctx.shadowBlur = 6;
      for (const e of E) {
        const k = ease(sm(.16 + .2 * e.d, .26 + .2 * e.d, p)); if (k <= 0) continue;
        const A = pos[e.flip ? e.b : e.a], B = pos[e.flip ? e.a : e.b];
        const base = (.55 + .2 * Math.sin(ts * .8 + e.d * 6)) * (.85 + .15 * (1 - land));
        const u = fall === null ? -1 : RM ? 2 : (t - fall - e.rank * GAP) / DUR;
        if (u >= 1) continue;
        ctx.strokeStyle = '#fff';
        if (u < 0) { ctx.globalAlpha = base; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k); ctx.stroke(); continue; }
        // estrella fugaz: la línea se suelta y sale disparada más allá de su vértice, con estela
        const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, q = 1 - (1 - u) * (1 - u);
        const h = L * (1 + 2.2 * q), tl = Math.min(h - 2, L * 2.6 * q);
        const hx = A.x + ux * h, hy = A.y + uy * h, tx = A.x + ux * tl, ty = A.y + uy * tl;
        const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)');
        ctx.globalAlpha = (1 - u) * Math.min(1, base * 1.6); ctx.strokeStyle = g; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 1.6 * (1 - u) + .4, 0, 6.283); ctx.fill();
        ctx.lineWidth = 1.2 + .4 * (1 - mv);
      }
      // vértices: estrellas del dibujo (algunas en naranjo de marca)
      // al terminar las fugaces: los puntos se funden con el cielo (máximo 50 %) y se apagan hasta 5 % de a uno, alternados
      const fEnd = fall === null ? Infinity : fall + E.length * GAP + DUR;
      const melt = RM ? (fall === null ? 0 : 1) : ease(clamp((t - fEnd) / 1800, 0, 1));
      verts.forEach((v, i) => {
        const P2 = pos[i], tw = .75 + .25 * Math.sin(ts * 1.6 + v.tw);
        // intermitencia: cada 0,75 s otro punto (orden fijo al azar) baja del 50 % al 5 % y vuelve, en 2,25 s → nunca todos juntos
        let glint = 0;
        if (melt > 0 && !RM) { const c = ((t - fEnd) / 750 - v.gl + verts.length * 50) % verts.length; if (c < 3) glint = Math.sin(Math.PI * c / 3) ** 2; }
        const a0 = (.6 + .4 * P2.k) * tw;
        ctx.globalAlpha = a0 + (.5 - .45 * glint - a0) * melt;
        ctx.shadowBlur = 10 + (4 * (1 - glint) - 10) * melt;
        ctx.fillStyle = v.o ? '#ff9966' : '#fff'; ctx.shadowColor = v.o ? 'rgba(255,153,102,.9)' : 'rgba(255,255,255,.9)';
        ctx.beginPath(); ctx.arc(P2.x, P2.y, (1.1 + .9 * P2.k) * (v.o ? 1.25 : 1) * (1 - .15 * glint * melt), 0, 6.283); ctx.fill();
      });
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    (function loop(t) { if (on && !RM) draw(t); requestAnimationFrame(loop); })(0);
    new IntersectionObserver(es => es.forEach(x => on = x.isIntersecting)).observe(r);
    r._sky = {
      scroll(p) {
        P = p; if (!W) size();
        // el scroll no pasa a la sección siguiente hasta que terminen las estrellas fugaces
        const b = r.getBoundingClientRect(), span = b.height - innerHeight;
        lockY = scrollY + b.top + span * .9;
        if (p >= .86 && fall === null && b.bottom > 0) fall = performance.now(); else if (p < .8) fall = null;
        if (locked() && scrollY > lockY + 1) scrollTo({ top: lockY, behavior: 'instant' });
        im.style.setProperty('--rise', ease(sm(.36, .64, p)).toFixed(3));
        st.style.setProperty('--o1', sm(.6, .72, p)); st.style.setProperty('--o2', sm(.66, .78, p)); st.style.setProperty('--o3', sm(.74, .88, p));
        const by = Math.min(150, H * .19);
        st.style.setProperty('--bary', `calc(50% + ${by}px)`);
        st.style.setProperty('--gap', (62 + W / 2 * ease(sm(.02, .3, p))).toFixed(1) + 'px');
        st.style.setProperty('--out', sm(.14, .4, p).toFixed(3));
        st.style.setProperty('--cue', (1 - sm(0, .06, p)).toFixed(3));
        st.classList.toggle('rest', p < .02);
        if (RM || !on) draw(performance.now());
      }
    };
    addEventListener('resize', size); size();
  });
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- clúster interactivo ---------- */
  document.querySelectorAll('.cluster').forEach(c => {
    const info = c.querySelector('.cluster-info'), def = info.innerHTML;
    const show = el => {
      c.querySelectorAll('.lot.on').forEach(x => x.classList.remove('on'));
      if (!el) { info.innerHTML = def; c.querySelector('.pins').classList.remove('on'); return; }
      el.classList.add('on');
      c.querySelector('.pins').classList.toggle('on', el.classList.contains('core'));
      info.innerHTML = `<h4>${el.dataset.t}</h4><p>${el.dataset.d}</p>`;
    };
    c.querySelectorAll('.lot').forEach(l => {
      l.addEventListener('mouseenter', () => show(l));
      l.addEventListener('click', () => show(l));
    });
    c.querySelector('svg').addEventListener('mouseleave', () => show(null));
  });

  /* ---------- aparición al bajar ---------- */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.rv').forEach(x => rio.observe(x));
})();
