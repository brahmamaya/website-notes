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
  const steps = $$('.step'), shots = $$('.screens .s'), bar = $('.scrib .fg');
  const phoneImg = $('.photo.small img');
  const phones = ['img/phone-2-graph.webp', 'img/phone-2-graph.webp', 'img/phone-3-calculator.webp', 'img/phone-3-calculator.webp', 'img/phone-2-graph.webp'];
  const show = (i) => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    shots.forEach((s, k) => s.classList.toggle('on', k === i));
    bar.style.strokeDashoffset = String(1 - (i + 1) / steps.length);
    if (phoneImg.getAttribute('src') !== phones[i]) phoneImg.src = phones[i];
  };
  const so = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) show(+e.target.dataset.i);
  }), { rootMargin: '-42% 0px -48% 0px' });
  steps.forEach((s) => { so.observe(s); s.addEventListener('click', () => show(+s.dataset.i)); });
  $$('.screens .s').forEach((i) => i.removeAttribute('loading'));

  /* ---------- the paper: write on the hero with real-feeling pens ---------- */
  const cv = $('#paper'), hv = $('#hl');
  const ctx = cv.getContext('2d'), hctx = hv.getContext('2d');
  const PENS = {
    fountain:    { w: [1.6, 5], speed: true },
    pencil:      { w: [2.6, 2.6], alpha: 0.8 },
    marker:      { w: [6, 6] },
    highlighter: { w: [20, 20], layer: 'hl' },
    eraser:      { w: [28, 28], erase: true },
  };
  let dpr = 1, color = '#0f1b2d', tool = 'fountain';
  const strokes = []; // kept as points, so undo and resize replay crisp ink
  let cur = null;

  const sizeOne = (c, x) => {
    const r = c.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineCap = 'round'; x.lineJoin = 'round';
  };
  const target = (s) => PENS[s.tool].layer === 'hl' ? hctx : ctx;
  // one segment: previous midpoint -> new midpoint, curved through the previous point
  const seg = (s, i) => {
    const P = s.pts, p = P[i], q = P[i - 1] || p, m0 = P[i - 2] ? [(P[i - 2][0] + q[0]) / 2, (P[i - 2][1] + q[1]) / 2] : q;
    const m1 = [(q[0] + p[0]) / 2, (q[1] + p[1]) / 2];
    const c = PENS[s.tool], x = target(s);
    x.globalCompositeOperation = c.erase ? 'destination-out' : 'source-over';
    x.globalAlpha = c.alpha || 1;
    x.strokeStyle = c.erase ? '#000' : s.color; x.lineWidth = p[2];
    x.beginPath(); x.moveTo(m0[0], m0[1]); x.quadraticCurveTo(q[0], q[1], m1[0], m1[1]); x.stroke();
    x.globalAlpha = 1;
  };
  const dot = (s) => {
    const p = s.pts[0], c = PENS[s.tool], x = target(s);
    x.globalCompositeOperation = c.erase ? 'destination-out' : 'source-over';
    x.globalAlpha = c.alpha || 1; x.fillStyle = c.erase ? '#000' : s.color;
    x.beginPath(); x.arc(p[0], p[1], p[2] / 2, 0, 7); x.fill(); x.globalAlpha = 1;
  };
  const replay = () => {
    for (const s of strokes) { dot(s); for (let i = 1; i < s.pts.length; i++) seg(s, i); }
  };
  const fit = () => {
    sizeOne(cv, ctx); sizeOne(hv, hctx); replay();
  };
  fit();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fit, 150); });

  const coarse = matchMedia('(pointer: coarse)').matches;
  if (!coarse) cv.classList.add('live'); // on touch screens scrolling stays free until a pen is tapped
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let lw = 3;
  cv.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && !cv.classList.contains('live')) return;
    cv.setPointerCapture(e.pointerId);
    const [x, y] = pos(e), c = PENS[tool]; lw = c.w[1];
    cur = { tool, color, pts: [[x, y, c.speed ? c.w[1] * 0.7 : c.w[0]]] };
    strokes.push(cur); dot(cur);
    const tn = $('#trynote'); if (tn) tn.style.opacity = '0';
  });
  cv.addEventListener('pointermove', (e) => {
    if (!cur) return;
    const c = PENS[cur.tool];
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of (evs.length ? evs : [e])) {
      const [x, y] = pos(ev), last = cur.pts[cur.pts.length - 1];
      const d = Math.hypot(x - last[0], y - last[1]);
      if (d < 0.8) continue;
      if (c.speed) { const t = Math.max(c.w[0], c.w[1] - d * 0.11); lw += (t - lw) * 0.3; } else lw = c.w[0];
      cur.pts.push([x, y, lw]); seg(cur, cur.pts.length - 1); // only the newest piece is painted
    }
  });
  const up = () => { cur = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const tray = $('#pen');
  const clearAll = () => { for (const [c, x] of [[cv, ctx], [hv, hctx]]) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.restore(); } };
  const setTool = (t) => {
    tool = t; cv.classList.add('live'); cv.style.cursor = t === 'eraser' ? 'cell' : 'crosshair';
    $$('.pn', tray).forEach((p) => p.classList.toggle('on', p.dataset.tool === t));
  };
  tray.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) setTool(b.dataset.tool);
    else if (b.dataset.c) { color = b.dataset.c; $$('.sw', tray).forEach((s) => s.classList.toggle('on', s === b)); if (tool === 'eraser') setTool('fountain'); cv.classList.add('live'); }
    else if (b.id === 'undo') { strokes.pop(); clearAll(); replay(); }
    else if (b.id === 'clear') { strokes.length = 0; clearAll(); }
  });
  $('#cpick').addEventListener('input', (e) => {
    color = e.target.value; $$('.sw', tray).forEach((s) => s.classList.remove('on')); $('.wheel', tray).classList.add('on');
    $('.wheel', tray).style.background = color; if (tool === 'eraser') setTool('fountain');
  });

  /* ---------- plus chip throws sparkles; tool chip takes turns ---------- */
  const cols = ['#ffb703', '#ff6b4a', '#7c5cff', '#2dd4bf', '#ff8fc7', '#3b82f6'];
  $('#plus').addEventListener('click', (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
    for (let i = 0; i < 16; i++) {
      const d = document.createElement('i'); d.className = 'spk'; d.style.background = cols[i % cols.length];
      d.style.left = x0 + 'px'; d.style.top = y0 + 'px'; document.body.appendChild(d);
      const a = Math.random() * Math.PI * 2, k = 70 + Math.random() * 120;
      d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * k}px,${Math.sin(a) * k}px) scale(.2)`, opacity: 0 }], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.remove();
    }
  });
  const chips = $$('.chip i'); let ci = 0;
  if (chips.length) setInterval(() => { chips[ci].classList.remove('on'); ci = (ci + 1) % chips.length; chips[ci].classList.add('on'); }, 1700);

  /* ---------- classroom demos (all local, nothing is sent anywhere) ---------- */
  const votes = [1, 4, 1, 0];
  const paintPoll = () => {
    const tot = votes.reduce((a, b) => a + b, 0) || 1;
    $$('#poll .opts button').forEach((b, i) => {
      $('u', b).style.transform = `scaleX(${votes[i] / tot})`; $('em', b).textContent = votes[i];
    });
  };
  $('#poll .opts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { votes[+b.dataset.k]++; paintPoll(); } });
  $('#pollreset').addEventListener('click', () => { votes.fill(0); paintPoll(); });
  paintPoll();

  const ring = $('#ringfg'), tleft = $('#tleft'), tgo = $('#tgo');
  let total = 60, left = 60, tmr = null;
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const paintT = () => { tleft.textContent = fmt(left); ring.style.strokeDashoffset = String(1 - left / total); };
  paintT(); ring.style.strokeDashoffset = '0';
  const stopT = () => { clearInterval(tmr); tmr = null; tgo.textContent = 'Resume'; };
  tgo.addEventListener('click', () => {
    if (tmr) { stopT(); return; }
    if (left <= 0) left = total;
    tgo.textContent = 'Pause';
    tmr = setInterval(() => { left = Math.max(0, left - 0.25); paintT(); if (left <= 0) { clearInterval(tmr); tmr = null; tgo.textContent = 'Again'; } }, 250);
  });
  $('#tmin').addEventListener('click', () => { total += 60; left += 60; paintT(); });

  const ans = $('#ans');
  ans.addEventListener('click', () => { const on = ans.getAttribute('aria-pressed') !== 'true'; ans.setAttribute('aria-pressed', on); });

  const zs = $('#zsvg'), zr = $('#zoom');
  zr.addEventListener('input', () => { zs.style.transform = `scale(${zr.value})`; });

  /* ---------- small parallax on the notes (transform only) ---------- */
  if (!reduce && !coarse) {
    const notes = $$('.note, .doodle:not(.d-star)');
    addEventListener('pointermove', (e) => {
      const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
      notes.forEach((n, i) => { n.style.transform = `translate(${dx * (10 + i * 4)}px, ${dy * (10 + i * 4)}px)`; });
    }, { passive: true });
  }
})();
