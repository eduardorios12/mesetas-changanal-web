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

    items.forEach(el => {
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-pressed', 'false');
      const tilt = el.querySelector('.hx-tilt');
      el.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse') return;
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
        items.forEach(o => { o.style.removeProperty('--nx'); o.style.removeProperty('--ny'); });
      });
      const act = e => {
        if (e.target.closest('a')) return;           // los links del reverso funcionan normal
        if (el.dataset.video && !el.classList.contains('flip')) { openVideo(el.dataset.video, el.dataset.poster); return; }
        if (el.dataset.href && el.classList.contains('flip') && !el.querySelector('.hx-back a')) { location.href = el.dataset.href; return; }
        const on = !el.classList.contains('flip');
        items.forEach(o => { if (o !== el && o.classList.contains('flip')) { o.classList.remove('flip'); o.setAttribute('aria-pressed', 'false'); } });
        el.classList.toggle('flip', on); el.setAttribute('aria-pressed', on);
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
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => honeys.forEach(layout), 120); });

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
      st.style.setProperty('--ln', sm(.0, .35, p));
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
