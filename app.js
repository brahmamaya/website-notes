(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- reveal on scroll (opacity + small move only) ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.setProperty('--d', (i % 4) * 0.08 + 's'); io.observe(el); });
  $$('.b, .card').forEach((el) => io.observe(el));

  /* ---------- nav hides when reading down, returns on scroll up ---------- */
  const nav = $('#nav');
  let lastY = scrollY, tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      nav.classList.toggle('hide', y > lastY + 4 && y > 240);
      if (y < lastY - 4 || y < 100) nav.classList.remove('hide');
      lastY = y; tick = false;
    });
  }, { passive: true });

  /* ---------- English / Hinglish ---------- */
  const langBtn = $('#lang');
  const setLang = (hi) => {
    $$('[data-hi]').forEach((el) => { el.textContent = hi ? el.dataset.hi : el.dataset.en; });
    document.documentElement.lang = hi ? 'hi-Latn' : 'en';
    try { localStorage.setItem('pn-lang', hi ? 'hi' : 'en'); } catch (e) {}
  };
  let hi = false;
  try { hi = localStorage.getItem('pn-lang') === 'hi'; } catch (e) {}
  if (hi) setLang(true);
  langBtn.addEventListener('click', () => { hi = !hi; setLang(hi); });

  /* ---------- tour: scroll picks the screen ---------- */
  const steps = $$('.step'), shots = $$('.screens .s'), bar = $('.progress i');
  const phoneImg = $('.phone img');
  const phones = ['img/phone-2-graph.webp', 'img/phone-2-graph.webp', 'img/phone-3-calculator.webp', 'img/phone-3-calculator.webp', 'img/phone-2-graph.webp'];
  const show = (i) => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    shots.forEach((s, k) => s.classList.toggle('on', k === i));
    bar.style.width = ((i + 1) / steps.length) * 100 + '%';
    if (phoneImg.getAttribute('src') !== phones[i]) phoneImg.src = phones[i];
  };
  const so = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) show(+e.target.dataset.i);
  }), { rootMargin: '-42% 0px -48% 0px' });
  steps.forEach((s) => { so.observe(s); s.addEventListener('click', () => show(+s.dataset.i)); });
  $$('.screens .s').forEach((i) => i.removeAttribute('loading'));

  /* ---------- the paper: write on the hero ---------- */
  const cv = $('#paper'), ctx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1;
  const fit = () => {
    const r = cv.getBoundingClientRect();
    const keep = W ? ctx.getImageData(0, 0, cv.width, cv.height) : null;
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (keep) ctx.putImageData(keep, 0, 0);
  };
  fit();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 150); });

  let color = '#0f1b2d', tool = 'pen', down = false, px = 0, py = 0, mx = 0, my = 0, pw = 3, hinted = false;
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (!coarse) cv.classList.add('live'); // on touch screens scrolling stays free until the pen is tapped

  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !cv.classList.contains('live')) return;
    down = true; cv.setPointerCapture(e.pointerId);
    [px, py] = pos(e); mx = px; my = py; pw = tool === 'eraser' ? 26 : 3;
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over';
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(px, py, (tool === 'eraser' ? 13 : 1.6), 0, 7); ctx.fill();
    if (!hinted) { hinted = true; $('#tryhint').style.opacity = '0'; }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!down) return;
    // draw every sample incrementally: no redraw of old strokes, so it never lags
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      const [x, y] = pos(ev);
      const cx = (px + x) / 2, cy = (py + y) / 2;
      const speed = Math.hypot(x - px, y - py);
      const target = tool === 'eraser' ? 26 : Math.max(1.6, 4.6 - speed * 0.09);
      pw += (target - pw) * 0.25;
      ctx.strokeStyle = tool === 'eraser' ? '#000' : color;
      ctx.lineWidth = pw;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(px, py, cx, cy); ctx.stroke();
      mx = cx; my = cy; px = x; py = y;
    }
  });
  const up = () => { down = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const pen = $('#pen');
  pen.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) {
      tool = b.dataset.tool;
      $$('.tool[data-tool]', pen).forEach((t) => t.classList.toggle('on', t === b));
      cv.classList.add('live'); // tapping a tool turns drawing on for touch screens too
      cv.style.cursor = tool === 'eraser' ? 'cell' : 'crosshair';
    } else if (b.dataset.c) {
      color = b.dataset.c; tool = 'pen';
      $$('.sw', pen).forEach((s) => s.classList.toggle('on', s === b));
      $$('.tool[data-tool]', pen).forEach((t) => t.classList.toggle('on', t.dataset.tool === 'pen'));
      cv.classList.add('live');
    } else if (b.id === 'undo') {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore();
    }
  });

  /* ---------- small parallax on the notes (transform only) ---------- */
  if (!reduce && !coarse) {
    const notes = $$('.note, .doodle');
    addEventListener('pointermove', (e) => {
      const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
      notes.forEach((n, i) => { n.style.transform = `translate(${dx * (10 + i * 4)}px, ${dy * (10 + i * 4)}px)`; });
    }, { passive: true });
  }
})();
