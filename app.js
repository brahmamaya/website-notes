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
  const steps = $$('.step'), shots = $$('.scene'), bar = $('.scrib .fg');
  const phones = ['img/phone-2-graph.webp', 'img/phone-2-graph.webp', 'img/phone-3-calculator.webp', 'img/phone-3-calculator.webp', 'img/phone-2-graph.webp'];
  const show = (i) => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    shots.forEach((s, k) => {
      if (s.classList.contains('on') && k !== i && !reduce) { s.classList.add('out'); setTimeout(() => s.classList.remove('out'), 320); }
      s.classList.toggle('on', k === i);
    });
    bar.style.strokeDashoffset = String(1 - (i + 1) / steps.length);
    $$('.sdots i').forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const so = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) show(+e.target.dataset.i);
  }), { rootMargin: '-42% 0px -48% 0px' });
  steps.forEach((s) => { so.observe(s); s.addEventListener('click', () => show(+s.dataset.i)); });
  const scenes = $('#scenes');
  if (scenes && !reduce && !matchMedia('(pointer: coarse)').matches) {
    $('.stage').addEventListener('pointermove', (e) => {
      const r = scenes.getBoundingClientRect();
      scenes.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      scenes.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    }, { passive: true });
  }

  /* ---------- the paper: write on the hero with real-feeling pens ---------- */
  const cv = $('#paper'), hv = $('#hl');
  const ctx = cv.getContext('2d'), hctx = hv.getContext('2d');
  const PENS = {
    pen:         { w: [1.9, 2.8], speed: true },
    fineliner:   { w: [1.4, 1.4] },
    pencil:      { w: [2.2, 2.2], alpha: 0.82 },
    crayon:      { w: [7, 7], crayon: true },
    marker:      { w: [6, 6] },
    fountain:    { w: [1.5, 5], speed: true },
    watercolor:  { w: [18, 18], layer: 'hl' },
    brush:       { w: [3, 13], brush: true },
    calligraphy: { w: [2.2, 9], nib: true },
    highlighter: { w: [22, 22], layer: 'hl' },
    eraser:      { w: [28, 28], erase: true },
  };
  const KINDS = ['pen', 'fineliner', 'pencil', 'crayon', 'marker', 'fountain', 'watercolor', 'brush', 'calligraphy', 'highlighter'];
  /* The ten pen drawings are the app's own (src/ui/pentray.ts), drawn standing tip-up in a 22 x 100 box. */
  const pbar = (y) => `<rect x="3" y="${y}" width="16" height="${100 - y}" fill="url(#pb-bar)"/>`;
  const pring = (y, h, c) => `<rect x="3" y="${y}" width="16" height="${h}" fill="${c}" stroke="#fff" stroke-opacity=".22" stroke-width=".4"/><rect x="3" y="${y}" width="16" height="${h}" fill="url(#pb-shine)"/>`;
  const ptint = (d, c, o = 1) => `<path d="${d}" fill="${c}" fill-opacity="${o}" stroke="#fff" stroke-opacity=".28" stroke-width=".5"/><path d="${d}" fill="url(#pb-shine)"/>`;
  const DRAW = {
    pen: (c) => `${pbar(34)}${pring(34, 2, 'url(#pb-chrome)')}<path d="M4 34 L9.6 9 Q11 5 12.4 9 L18 34Z" fill="url(#pb-bar)"/><path d="M8.4 14 L9.6 9 Q11 5 12.4 9 L13.6 14Z" fill="url(#pb-chrome)"/><circle cx="11" cy="5.4" r="1.5" fill="${c}"/>${pring(50, 3, c)}`,
    fineliner: (c) => `${pbar(36)}<path d="M3 36 C3 31 8 26 8.5 24 H13.5 C14 26 19 31 19 36Z" fill="url(#pb-bar)"/><rect x="9" y="14" width="4" height="10.5" fill="url(#pb-chrome)"/><rect x="10.2" y="6" width="1.6" height="8.5" rx=".6" fill="${c}" stroke="#fff" stroke-opacity=".35" stroke-width=".4"/>${pring(52, 4, c)}`,
    pencil: (c) => `${ptint('M3 36 V100 H19 V36Z', c)}<path d="M3 36 L11 8 L19 36Z" fill="url(#pb-wood)"/>${ptint('M8.6 16.4 L11 8 L13.4 16.4Z', c)}<path d="M3 36 l2.7-2 2.6 2 2.7-2 2.6 2 2.7-2 2.7 2Z" fill="${c}"/>`,
    crayon: (c) => `${ptint('M4 38 L7.5 14 Q11 6 14.5 14 L18 38Z', c)}${pbar(38)}${pring(40, 2, c)}${pring(60, 2, c)}<rect x="3" y="44" width="16" height="14" fill="${c}" fill-opacity=".9"/><rect x="3" y="44" width="16" height="14" fill="url(#pb-shine)"/>`,
    marker: (c) => `${pbar(36)}<path d="M3 36 C3 31 6 27 6.5 25 H15.5 C16 27 19 31 19 36Z" fill="url(#pb-bar)"/>${ptint('M7.2 25 V13 L14.8 8 V25Z', c)}${pring(52, 6, c)}`,
    fountain: (c) => `${pbar(38)}${pring(38, 2, 'url(#pb-gold)')}<path d="M4.5 38 C5 27 8.5 16 11 4 C13.5 16 17 27 17.5 38Z" fill="url(#pb-gold)"/><path d="M11 7 V24" stroke="#3b2a0c" stroke-width=".6"/><circle cx="11" cy="25.4" r="1.2" fill="#3b2a0c"/><path d="M10 5.5 L11 4 L12 5.5Z" fill="${c}"/>${pring(54, 2, 'url(#pb-gold)')}`,
    watercolor: (c) => `${pbar(40)}<path d="M3 40 C3 34 7 28 7.5 26 H14.5 C15 28 19 34 19 40Z" fill="url(#pb-bar)"/><rect x="7.2" y="22" width="7.6" height="5" fill="url(#pb-chrome)"/>${ptint('M7.8 22.5 C7.8 15 10 9 11 4 C12 9 14.2 15 14.2 22.5Z', c)}${pring(56, 3, c)}`,
    brush: (c) => `${pbar(42)}<rect x="6" y="26" width="10" height="17" rx="1" fill="url(#pb-chrome)"/><path d="M6 31h10M6 35h10" stroke="#000" stroke-opacity=".25" stroke-width=".7"/>${ptint('M6.5 26.5 C6 17 9 9 11 4.5 C13 9 16 17 15.5 26.5Z', c)}`,
    calligraphy: (c) => `${pbar(38)}<path d="M4.5 38 L6.6 15 L17 9 L17.6 38Z" fill="url(#pb-chrome)"/><path d="M6.6 15 L17 9" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/><path d="M6.6 15 L17 9" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/><path d="M11.5 13 V27" stroke="#2c2e33" stroke-width=".6"/><circle cx="11.5" cy="28" r="1.1" fill="#2c2e33"/>${pring(54, 3, c)}`,
    highlighter: (c) => `<rect x="2" y="34" width="18" height="66" fill="url(#pb-bar)"/><path d="M2 34 C2 29 4 25 4.5 23 H17.5 C18 25 20 29 20 34Z" fill="url(#pb-bar)"/>${ptint('M5.4 23 V12 L16.6 6 V23Z', c, 0.92)}${pring(50, 9, c)}`,
  };
  const ERASER = '<path d="M3 30 C3 24 6 20 11 20 C16 20 19 24 19 30 V100 H3Z" fill="#f4f6f9" stroke="#cbd2dc" stroke-width=".6"/><path d="M3 30 C3 24 6 20 11 20 C16 20 19 24 19 30 V46 H3Z" fill="#fda4af"/><path d="M3 30 C3 24 6 20 11 20 C16 20 19 24 19 30 V46 H3Z" fill="url(#pb-shine)"/>';
  const penSvg = (k, c, h = 66) => `<svg viewBox="0 0 22 ${h}" aria-hidden="true">${k === 'eraser' ? ERASER : DRAW[k](c)}</svg>`;
  const LABEL = { pen: 'Pen', fineliner: 'Fineliner', pencil: 'Pencil', crayon: 'Crayon', marker: 'Marker', fountain: 'Fountain pen', watercolor: 'Watercolour', brush: 'Brush', calligraphy: 'Calligraphy', highlighter: 'Highlighter', eraser: 'Eraser' };
  const tpens = $('#pens');
  const drawTray = () => {
    tpens.innerHTML = [...KINDS, 'eraser'].map((k) => `<button class="pn${k === tool ? ' on' : ''}" data-tool="${k}" type="button" aria-label="${LABEL[k]}" title="${LABEL[k]}">${penSvg(k, color || DEF[k])}</button>`).join('');
  };
  let dpr = 1, color = null, tool = 'fountain';   // color null: every pen shows and writes in its own colour, like in the app
  const DEF = { pen: '#0d9488', fineliner: '#2563eb', pencil: '#f59e0b', crayon: '#ef4444', marker: '#7c5cff', fountain: '#ff6b4a', watercolor: '#06b6d4', brush: '#e11d48', calligraphy: '#16a34a', highlighter: '#facc15' };
  drawTray();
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
    if (c.crayon) { // waxy grain: two thin offset lines of the same colour
      x.globalAlpha = 0.5; x.lineWidth = p[2] * 0.45;
      for (const o of [-2, 2]) { x.beginPath(); x.moveTo(m0[0] + o, m0[1] - o); x.quadraticCurveTo(q[0] + o, q[1] - o, m1[0] + o, m1[1] - o); x.stroke(); }
    }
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
    cur = { tool, color: color || DEF[tool] || '#0f1b2d', pts: [[x, y, c.speed || c.brush ? (c.w[0] + c.w[1]) / 2 : c.w[0]]] };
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
      if (c.speed) { const t = Math.max(c.w[0], c.w[1] - d * 0.11); lw += (t - lw) * 0.3; }
      else if (c.brush) { const t = Math.max(c.w[0], c.w[1] - d * 0.45); lw += (t - lw) * 0.2; }       // slow = thick, fast = thin
      else if (c.nib) { const ang = Math.atan2(y - last[1], x - last[0]); lw = c.w[0] + (c.w[1] - c.w[0]) * Math.abs(Math.sin(ang - Math.PI / 4)); } // flat nib
      else lw = c.w[0];
      cur.pts.push([x, y, lw]); seg(cur, cur.pts.length - 1); // only the newest piece is painted
    }
  });
  const up = () => { cur = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

  const tray = $('#pen');
  const setCursorPen = () => { if (window.__penCursor) window.__penCursor(tool, color || DEF[tool] || '#0f1b2d'); };
  const clearAll = () => { for (const [c, x] of [[cv, ctx], [hv, hctx]]) { x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.restore(); } };
  const setTool = (t) => {
    tool = t; cv.classList.add('live'); cv.style.cursor = t === 'eraser' ? 'cell' : 'crosshair';
    $$('.pn', tray).forEach((p) => p.classList.toggle('on', p.dataset.tool === t));
    setCursorPen();
  };
  tray.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) setTool(b.dataset.tool);
    else if (b.dataset.c) { color = b.dataset.c; $$('.sw', tray).forEach((s) => s.classList.toggle('on', s === b)); if (tool === 'eraser') setTool('fountain'); cv.classList.add('live'); drawTray(); setCursorPen(); }
    else if (b.id === 'undo') { strokes.pop(); clearAll(); replay(); }
    else if (b.id === 'clear') { strokes.length = 0; clearAll(); }
  });
  $('#cpick').addEventListener('input', (e) => {
    color = e.target.value; $$('.sw', tray).forEach((s) => s.classList.remove('on')); $('.wheel', tray).classList.add('on');
    $('.wheel', tray).style.background = color; if (tool === 'eraser') setTool('fountain'); drawTray(); setCursorPen();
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
  const chips = $$('.chip .ci'), hl = $('.chip .hl'), cap = $('.chip .cap'); let ci = 0, hold = 0;
  const pick = (n) => {
    ci = n; chips.forEach((b, k) => b.classList.toggle('on', k === n));
    if (hl) hl.style.setProperty('--x', chips[n].offsetLeft - 8 + 'px');
    const ch = chips[n].parentElement; ch.dataset.t = n; ch.style.setProperty('--cx', chips[n].offsetLeft + chips[n].offsetWidth / 2 + 'px');
    if (cap) { cap.classList.add('sw'); setTimeout(() => { cap.textContent = chips[n].dataset.n; cap.classList.remove('sw'); }, 160); }
  };
  if (chips.length) {
    chips.forEach((b, k) => { b.addEventListener('click', () => { hold = Date.now() + 7000; pick(k); }); b.addEventListener('pointerenter', () => { hold = Date.now() + 4000; }); });
    setInterval(() => { if (!reduce && Date.now() > hold && !document.hidden) pick((ci + 1) % chips.length); }, 2000);
  }

  /* ---------- classroom demos (all local, nothing is sent anywhere) ---------- */
  const votes = [1, 4, 1, 0], pbtn = $$('#poll .opts button'), ptot = $('#ptot');
  const paintPoll = () => {
    const tot = votes.reduce((x, y) => x + y, 0), max = Math.max(...votes);
    pbtn.forEach((b, k) => {
      const share = tot ? votes[k] / tot : 0;
      $('u', b).style.transform = `scaleX(${share})`; $('em', b).textContent = Math.round(share * 100) + '%';
      b.classList.toggle('top', tot > 0 && votes[k] === max);
    });
    ptot.textContent = tot + (tot === 1 ? ' vote' : ' votes');
  };
  const vote = (k) => { votes[k]++; paintPoll(); const b = pbtn[k]; b.classList.remove('vp'); void b.offsetWidth; b.classList.add('vp'); };
  $('#poll .opts').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) vote(+b.dataset.k); });
  $('#pollreset').addEventListener('click', () => { votes.fill(0); paintPoll(); });
  let crowd = null; const cbtn = $('#pollclass');
  cbtn.addEventListener('click', () => {
    if (crowd) return; let n = 0; cbtn.disabled = true;
    crowd = setInterval(() => { const r = Math.random(); vote(r < 0.12 ? 0 : r < 0.55 ? 1 : r < 0.82 ? 2 : 3); if (++n >= 16) { clearInterval(crowd); crowd = null; cbtn.disabled = false; } }, 130);
  });
  paintPoll();

  const ring = $('#ringfg'), tleft = $('#tleft'), tgo = $('#tgo'), tbox = $('#timer'), tmsg = $('#tmsg');
  let total = 60, left = 60, tmr = null;
  const fmt = (s) => Math.floor(Math.ceil(s) / 60) + ':' + String(Math.ceil(s) % 60).padStart(2, '0');
  const paintT = () => {
    tleft.textContent = fmt(left); ring.style.strokeDashoffset = String(1 - left / total);
    tbox.classList.toggle('low', left > 0 && left <= 10 && !!tmr);
    tbox.classList.toggle('done', left <= 0);
    tmsg.textContent = left <= 0 ? "time's up!" : '';
  };
  const stopT = (label) => { clearInterval(tmr); tmr = null; tbox.classList.remove('run'); tgo.textContent = label || 'Resume'; paintT(); };
  const resetT = () => { clearInterval(tmr); tmr = null; left = total; tbox.classList.remove('run', 'low', 'done'); tgo.textContent = 'Start'; paintT(); ring.style.strokeDashoffset = '0'; };
  paintT(); ring.style.strokeDashoffset = '0';
  tgo.addEventListener('click', () => {
    if (tmr) { stopT(); return; }
    if (left <= 0) left = total;
    tgo.textContent = 'Pause'; tbox.classList.add('run'); tbox.classList.remove('done');
    tmr = setInterval(() => { left = Math.max(0, left - 0.25); paintT(); if (left <= 0) stopT('Again'); }, 250);
  });
  $('#treset').addEventListener('click', resetT);
  $$('.tpre button').forEach((b) => b.addEventListener('click', () => {
    $$('.tpre button').forEach((x) => x.classList.toggle('on', x === b));
    total = left = Number(b.dataset.m) * 60; resetT();
  }));

  const ans = $('#ans'), tq = $('#tq'), tans = $('#tans');
  const QA = [['12 \u00d7 12 = ?', '144'], ['7 \u00d7 8 = ?', '56'], ['15% of 200 = ?', '30'], ['\u221a81 = ?', '9'], ['25\u00b2 = ?', '625']];
  let qi = 0;
  ans.addEventListener('click', () => { const on = ans.getAttribute('aria-pressed') !== 'true'; ans.setAttribute('aria-pressed', on); });
  $('#tnext').addEventListener('click', () => {
    ans.setAttribute('aria-pressed', 'false'); qi = (qi + 1) % QA.length;
    tq.style.opacity = '0';
    setTimeout(() => { tq.textContent = QA[qi][0]; tans.textContent = QA[qi][1]; tq.style.opacity = ''; }, 220);
  });

  const zs = $('#zsvg'), zp = $('#zpic'), zr = $('#zoom'), zo = $('#zout');
  zr.addEventListener('input', () => {
    const z = Number(zr.value);
    zs.style.transform = `scale(${z})`; zp.style.transform = `scale(${z})`;
    zp.style.filter = `blur(${((z - 1) * 0.75).toFixed(2)}px)`;
    zo.textContent = z.toFixed(1).replace('.0', '') + '\u00d7';
  });


  /* ---------- the pen cursor: your arrow turns into the pen you picked ---------- */
  const pcur = $('#cursor');
  if (pcur && matchMedia('(pointer: fine)').matches) {
    const tilt = $('.tilt', pcur);
    const PENCIL = '<svg viewBox="0 0 16 48" width="16" height="48" overflow="visible"><rect x="1" y="0" width="14" height="7" rx="2.5" fill="#f19aa6"/><rect x="1" y="6" width="14" height="4" fill="#c9ccd2"/><rect x="1" y="10" width="14" height="25" fill="#f6b81c"/><rect x="1" y="10" width="4.5" height="25" fill="#fbd45a"/><rect x="11" y="10" width="4" height="25" fill="#d9960c"/><path d="M1 35h14L8.6 47.4Q8 48.4 7.4 47.4z" fill="#f2d3a4"/><path d="M5.2 42.2h5.6L8.6 47.4Q8 48.4 7.4 47.4z" fill="#2b2f3a"/></svg>';
    const setPen = () => { tilt.innerHTML = PENCIL; };
    window.__penCursor = setPen;
    setPen(tool, color || DEF[tool]);
    let px = 0, py = 0, vx = 0, raf = 0, ang = 38;
    const place = () => {
      raf = 0;
      pcur.style.transform = `translate(${px}px,${py}px)`;
      ang += ((38 + Math.max(-12, Math.min(12, vx * 0.5))) - ang) * 0.25; vx *= 0.8;
      pcur.style.setProperty('--tilt', ang.toFixed(1) + 'deg');
      if (Math.abs(vx) > 0.3) raf = requestAnimationFrame(place);
    };
    const HOT = 'a,button,summary,label,input,.step,[role=button]';
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      vx = e.clientX - px; px = e.clientX; py = e.clientY;
      if (!pcur.classList.contains('show')) { pcur.classList.add('show'); document.documentElement.classList.add('has-pen'); }
      if (!raf) raf = requestAnimationFrame(place);
    }, { passive: true });
    addEventListener('pointerover', (e) => pcur.classList.toggle('hot', !!(e.target.closest && e.target.closest(HOT))), { passive: true });
    addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      pcur.classList.add('down');
      if (!reduce && !e.target.closest('#paper')) {            // a small ink dot where you tap (the hero paper draws real ink)
        const d = document.createElement('i'); d.className = 'dotink'; d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px';
        d.style.background = color || DEF[tool] || '#0f1b2d'; document.body.appendChild(d);
        d.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.remove();
      }
    }, { passive: true });
    addEventListener('pointerup', () => pcur.classList.remove('down'), { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { pcur.classList.remove('show'); document.documentElement.classList.remove('has-pen'); });
  }

  /* ---------- page flow: hero writes again when you come back, nav and address follow the page ---------- */
  const heroEl = $('.hero');
  let away = false;
  new IntersectionObserver((es) => es.forEach((e) => {
    if (e.intersectionRatio < 0.12) away = true;
    else if (e.intersectionRatio > 0.8 && away) {
      away = false; heroEl.classList.add('restart'); void heroEl.offsetWidth; heroEl.classList.remove('restart');
    }
  }), { threshold: [0, 0.12, 0.8, 1] }).observe(heroEl);

  const links = $$('.nav nav a');
  const secs = ['top', 'tour', 'subjects', 'classroom', 'private', 'about', 'download', 'faq', 'contact'].map((id) => document.getElementById(id)).filter(Boolean);
  const navIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = e.target.id;
    links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
    try { history.replaceState(null, '', id === 'top' ? location.pathname + location.search : '#' + id); } catch (err) {}
  }), { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach((s2) => navIO.observe(s2));

  /* ---------- small parallax on the notes (transform only) ---------- */
  if (!reduce && !coarse) {
    const notes = $$('.note, .doodle:not(.d-star)');
    addEventListener('pointermove', (e) => {
      const dx = (e.clientX / innerWidth - 0.5), dy = (e.clientY / innerHeight - 0.5);
      notes.forEach((n, i) => { n.style.setProperty('--mx', (dx * (10 + i * 4)).toFixed(1) + 'px'); n.style.setProperty('--my', (dy * (10 + i * 4)).toFixed(1) + 'px'); });
    }, { passive: true });
  }

  /* ---------- a little burst of stars where you click (cheap: opacity and transform only) ---------- */
  if (!reduce) {
    const cols = ['#ff8fc7', '#ffc83d', '#34d3a0', '#7c5cff', '#ff6b4a'];
    addEventListener('pointerdown', (e) => {
      if (e.target.closest('canvas, input, textarea, select')) return;
      for (let k = 0; k < 6; k++) {
        const s = document.createElement('i');
        s.className = 'burst';
        const a = (k / 6) * Math.PI * 2 + Math.random() * 0.6, d = 26 + Math.random() * 22;
        s.style.cssText = 'left:' + e.clientX + 'px;top:' + e.clientY + 'px;--dx:' + (Math.cos(a) * d).toFixed(1) + 'px;--dy:' + (Math.sin(a) * d).toFixed(1) + 'px;background:' + cols[k % cols.length];
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 700);
      }
    }, { passive: true });
  }

  /* ---------- hero parts slide out to the sides while you scroll down ---------- */
  (() => {
    const hero = $('.hero'), navEl = $('#nav'); if (!hero) return;
    let t = 0, last = -1;
    const run = () => {
      t = 0; const y = scrollY;
      navEl.classList.toggle('solid', y > 60);
      const hp = reduce ? 0 : Math.max(0, Math.min(1, y / (innerHeight * 0.62)));
      if (hp !== last) { last = hp; hero.style.setProperty('--hp', hp.toFixed(3)); }
    };
    addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(run); }, { passive: true });
    run();
  })();

  /* ---------- cards lean toward the pointer, buttons lean toward it a little (desktop only) ---------- */
  if (!reduce && matchMedia('(pointer: fine)').matches) {
    $$('.card, .demo, .ticket:not(.soon)').forEach((el) => {
      let f = 0, rx = 0, ry = 0;
      const set = () => { f = 0; el.style.setProperty('--rx', rx.toFixed(2) + 'deg'); el.style.setProperty('--ry', ry.toFixed(2) + 'deg'); };
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || !el.classList.contains('in') && !el.classList.contains('ticket')) return;
        el.classList.add('ready');
        const r = el.getBoundingClientRect();
        ry = ((e.clientX - r.left) / r.width - 0.5) * 9; rx = -((e.clientY - r.top) / r.height - 0.5) * 7;
        if (!f) f = requestAnimationFrame(set);
      }, { passive: true });
      el.addEventListener('pointerleave', () => { rx = ry = 0; if (!f) f = requestAnimationFrame(set); });
    });
    $$('.store.play, .btn-primary, .ticket:not(.soon) b').forEach((el) => {
      el.classList.add('mag');
      let tx = 0, ty = 0, cx = 0, cy = 0, run = 0;
      const tick = () => {
        cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
        el.style.translate = cx.toFixed(2) + 'px ' + cy.toFixed(2) + 'px';
        if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) run = requestAnimationFrame(tick); else run = 0;
      };
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        tx = (e.clientX - r.left - r.width / 2) * 0.22; ty = (e.clientY - r.top - r.height / 2) * 0.3;
        if (!run) run = requestAnimationFrame(tick);
      }, { passive: true });
      el.addEventListener('pointerleave', () => { tx = ty = 0; if (!run) run = requestAnimationFrame(tick); });
    });
  }

  /* ---------- top progress line and back-to-top ---------- */
  (() => {
    const prog = $('#prog'), tt = $('#totop'); let t = 0;
    const run = () => {
      t = 0; const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
      if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0).toFixed(4) + ')';
      if (tt) tt.classList.toggle('show', y > 800);
    };
    addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(run); }, { passive: true });
    if (tt) tt.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
    run();
  })();
})();

/* phone menu */
(() => {
  const b = document.getElementById('burger'), m = document.getElementById('mnav');
  if (!b || !m) return;
  let t = 0;
  const set = (open) => {
    clearTimeout(t);
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { m.hidden = false; requestAnimationFrame(() => m.classList.add('open')); }
    else { m.classList.remove('open'); t = setTimeout(() => { m.hidden = true; }, 220); }
  };
  b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
  m.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  document.addEventListener('pointerdown', (e) => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', () => { if (innerWidth > 900) set(false); });
})();
