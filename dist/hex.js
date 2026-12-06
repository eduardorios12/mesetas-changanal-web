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
  /* ---------- burbujas de hexágonos sobre el video del inicio ---------- */
  const hv = document.querySelector('.hero.home video');
  if (hv && !RM) {
    const box = document.createElement('div'); box.className = 'bubs'; box.setAttribute('aria-hidden', 'true');
    hv.after(box);
    const WORDS = ['Mesetas', 'Comunidad', 'Ecología', 'Arquitectura', 'Horizonte', 'Tu viaje', 'Humedal', 'Playa Grande'];
    let wi = 0, acc = 0, last = performance.now();
    const PTS = '<svg viewBox="0 0 100 115.47"><polygon points="50,1 99,29.4 99,86.1 50,114.5 1,86.1 1,29.4"/></svg>';
    function spawn(orange, word) {
      const b = document.createElement('i');
      b.className = 'bub' + (orange ? ' or' : '');
      const s = word ? (innerWidth < 700 ? rnd(64, 80) : rnd(84, 112)) : rnd(14, orange ? 58 : 46);
      b.style.cssText = `--x:${rnd(2, 94)}%;--s:${s}px;--t:${rnd(7, 12).toFixed(1)}s;--sw:${rnd(-60, 60).toFixed(0)}px;--r:${(Math.random() < .5 ? -1 : 1) * rnd(90, 300).toFixed(0)}deg`;
      b.innerHTML = PTS + (word ? `<b>${word}</b>` : '');
      b.addEventListener('animationend', e => { if (e.target === b) b.remove(); });
      box.appendChild(b);
    }
    (function tick(now) {
      const dt = Math.min(.1, (now - last) / 1000); last = now;
      const visible = hero.getBoundingClientRect().bottom > 0 && !document.hidden;
      if (visible) {
        // a medida que el dron hace el picado, aparecen más
        const k = hv.duration ? clamp(hv.currentTime / hv.duration, 0, 1) : 0;
        acc += dt * (.5 + 3.2 * k);
        while (acc > 1 && box.childElementCount < (innerWidth < 700 ? 16 : 34)) {
          acc -= 1;
          const r = Math.random(), orange = r < .3, word = orange && r < .09 + .1 * k;
          spawn(orange, word ? WORDS[wi++ % WORDS.length] : '');
        }
      }
      requestAnimationFrame(tick);
    })(last);
  }
  /* ---------- horizonte que se abre al bajar ---------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  const sm = (a, b, p) => clamp((p - a) / (b - a), 0, 1);
  function onScroll() {
    const y = scrollY;
    if (hero && !RM && y < innerHeight * 1.2) { hero.style.setProperty('--scr', y * .35 + 'px'); hero.style.setProperty('--zoom', Math.min(.15, y / innerHeight * .15)); }
    reveals.forEach(r => {
      const b = r.getBoundingClientRect(), span = b.height - innerHeight;
      const p = clamp(-b.top / span, 0, 1), e = p * p * (3 - 2 * p);
      const st = r.querySelector('.reveal-st'), im = r.querySelector('.reveal-img');
      const W = st.clientWidth, H = st.clientHeight;
      const w0 = Math.min(W, H) * .09, w1 = Math.max(W, H * 1.2) * .95;
      const rw = w0 + (w1 - w0) * sm(.05, .8, e);
      im.style.setProperty('--rw', rw + 'px'); im.style.setProperty('--rh', rw * R3 + 'px');
      st.style.setProperty('--o1', sm(.3, .5, p)); st.style.setProperty('--o2', sm(.45, .65, p)); st.style.setProperty('--o3', sm(.6, .8, p));
      st.style.setProperty('--gap', rw * .98 + 'px');
      st.style.setProperty('--out', sm(.12, .55, p).toFixed(3));
      st.style.setProperty('--cue', (1 - sm(0, .08, p)).toFixed(3));
      st.classList.toggle('rest', p < .02);
    });
  }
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
