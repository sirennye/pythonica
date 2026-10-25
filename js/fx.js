// Motor de efeitos em pixel art: partículas, fogo de artifício, textos flutuantes, flashes e celebrações de nível/conquista.
var FX = (function () {
  'use strict';

  var PX = 4;              // one "pixel" of art, in CSS px
  var MAX_PARTICLES = 500;
  var CELE_MS = 3500;      // auto-dismiss for celebrate cards

  var canvas = null, ctx = null, dpr = 1, vw = 0, vh = 0;
  var parts = [];
  var running = false, lastT = 0, frame = 0;
  var canvasBroken = false;
  var shadeCache = {};
  var mq = null;

  var PAL = {
    single: ['#10B981', '#34D399', '#FBBF24', '#FDE047', '#F8FAFC'],
    fire: ['#EF4444', '#F97316', '#FBBF24', '#FDE047'],
    gold: ['#F59E0B', '#FBBF24', '#FDE047', '#FFFFFF'],
    indigo: ['#4F46E5', '#818CF8', '#A5B4FC', '#FFFFFF'],
    cyan: ['#06B6D4', '#38BDF8', '#A5F3FC', '#FFFFFF'],
    green: ['#10B981', '#34D399', '#A7F3D0', '#FFFFFF'],
    rose: ['#F43F5E', '#FB7185', '#FDA4AF', '#FFFFFF'],
    confetti: ['#4F46E5', '#818CF8', '#F59E0B', '#FDE047', '#10B981', '#34D399', '#EF4444', '#38BDF8', '#F43F5E']
  };

  // ---------- helpers ----------
  function reduced() {
    try {
      if (!mq && window.matchMedia) mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      return !!(mq && mq.matches);
    } catch (e) { return false; }
  }
  function canAnimate() {
    return !reduced() && !document.hidden;
  }
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function extend(base, o) {
    var r = {}, k;
    for (k in base) if (base.hasOwnProperty(k)) r[k] = base[k];
    if (o) for (k in o) if (o.hasOwnProperty(k) && o[k] !== undefined) r[k] = o[k];
    return r;
  }
  // Darker variant of a hex colour (confetti backside)
  function shade(hex) {
    if (shadeCache[hex]) return shadeCache[hex];
    var n = parseInt(hex.slice(1), 16);
    var r = Math.floor(((n >> 16) & 255) * 0.65);
    var g = Math.floor(((n >> 8) & 255) * 0.65);
    var b = Math.floor((n & 255) * 0.65);
    var out = '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
    shadeCache[hex] = out;
    return out;
  }
  function centreOf(el) {
    if (!el || !el.getBoundingClientRect) return null;
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) return null;
    var h = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom < 0 || r.top > h) return null;
    return { x: r.left + r.width / 2, y: clamp(r.top + r.height / 2, 0, h), top: r.top, rect: r };
  }
  function viewportCentre() {
    return { x: (window.innerWidth || 800) / 2, y: (window.innerHeight || 600) / 2 };
  }

  // ---------- canvas ----------
  function sizeCanvas() {
    if (!canvas) return;
    if (!running && !parts.length && !canvas.width) return; // idle and released
    dpr = Math.max(1, window.devicePixelRatio || 1);
    vw = window.innerWidth || document.documentElement.clientWidth;
    vh = window.innerHeight || document.documentElement.clientHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    ctx.imageSmoothingEnabled = false;
  }
  function ensureCanvas() {
    if (ctx) {
      if (!canvas.width) { canvas.width = 1; sizeCanvas(); }
      return true;
    }
    if (canvasBroken || !document.body) return false;
    try {
      canvas = document.createElement('canvas');
      canvas.className = 'fx-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      ctx = canvas.getContext && canvas.getContext('2d');
      if (!ctx) { canvasBroken = true; canvas = null; return false; }
      document.body.appendChild(canvas);
      sizeCanvas();
      window.addEventListener('resize', sizeCanvas);
      return true;
    } catch (e) {
      canvasBroken = true; canvas = null; ctx = null;
      return false;
    }
  }

  function add(p) {
    if (parts.length >= MAX_PARTICLES) return false;
    p.age = 0;
    parts.push(p);
    return true;
  }

  function start() {
    if (running || !ctx) return;
    running = true;
    lastT = 0;
    window.requestAnimationFrame(tick);
  }

  // Draws one art pixel (or a w x h block of them) snapped to the PX grid
  function block(x, y, w, h, color) {
    var gx = Math.round(x / PX) * PX;
    var gy = Math.round(y / PX) * PX;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(gx * dpr), Math.round(gy * dpr), Math.round(w * PX * dpr), Math.round(h * PX * dpr));
  }

  function draw(p) {
    var t = p.age / p.life;
    // Blink in the last 20% of life
    if (t > 0.8 && (Math.floor(p.age * 20) % 2)) return;
    var k = p.kind;
    if (k === 'big') {
      if (t > 0.55) block(p.x, p.y, 1, 1, p.color);
      else block(p.x - PX / 2, p.y - PX / 2, 2, 2, p.color);
    } else if (k === 'plus') {
      if (t > 0.6) { block(p.x, p.y, 1, 1, p.color); return; }
      block(p.x - PX, p.y, 3, 1, p.color);
      block(p.x, p.y - PX, 1, 3, p.color);
      block(p.x, p.y, 1, 1, p.core || '#FFFFFF');
    } else if (k === 'conf') {
      // Tumbling confetti: alternates wide / thin / tall with a darker backside
      var f = Math.floor(p.spin) % 4;
      var c = f >= 2 ? shade(p.color) : p.color;
      if (f === 0) block(p.x - PX / 2, p.y, 2, 1, c);
      else if (f === 2) block(p.x, p.y - PX / 2, 1, 2, c);
      else block(p.x, p.y, 1, 1, c);
    } else if (k === 'rocket') {
      block(p.x, p.y, 1, 2, p.color);
      block(p.x, p.y - PX, 1, 1, '#FFFFFF');
    } else {
      block(p.x, p.y, 1, 1, p.color);
    }
  }

  function tick(now) {
    if (!ctx) { running = false; return; }
    if (!lastT) lastT = now;
    var dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    frame++;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var alive = [];
    var n0 = parts.length;
    for (var i = 0; i < n0; i++) {
      var p = parts[i];
      p.age += dt;
      if (p.kind === 'rocket') {
        var k = Math.min(1, p.age / p.life);
        var e = 1 - (1 - k) * (1 - k);
        p.x = p.sx + (p.tx - p.sx) * e;
        p.y = p.sy + (p.ty - p.sy) * e;
        if (frame % 2 === 0) {
          add({ kind: 'sq', x: p.x + rand(-2, 2), y: p.y + PX * 2, vx: rand(-20, 20), vy: rand(10, 60), g: 200, drag: 0.9, life: rand(0.2, 0.35), color: pick(['#FDE047', '#FBBF24', '#F97316']) });
        }
        if (k >= 1) {
          if (p.onDone) p.onDone(p.x, p.y);
          continue;
        }
        draw(p);
        alive.push(p);
        continue;
      }
      if (p.age >= p.life) continue;
      var dr = Math.pow(p.drag, dt * 60);
      p.vx *= dr; p.vy *= dr;
      p.vy += p.g * dt;
      if (p.kind === 'conf') {
        p.vy = Math.min(p.vy, p.vmax);
        p.spin += p.spinRate * dt;
        p.x += (p.vx + Math.sin(p.age * p.swayF + p.ph) * p.sway) * dt;
      } else {
        p.x += p.vx * dt;
      }
      p.y += p.vy * dt;
      if (p.y > vh + 40 || p.x < -40 || p.x > vw + 40) continue;
      draw(p);
      alive.push(p);
    }
    // Keep trail particles spawned during this frame
    parts = alive.concat(parts.slice(n0));

    if (parts.length) {
      window.requestAnimationFrame(tick);
    } else {
      running = false;
      // Release the full-screen bitmap until the next effect
      canvas.width = 0;
      canvas.height = 0;
    }
  }

  // ---------- public: bursts ----------
  var BURST_DEFAULTS = {
    count: 24,
    colors: PAL.single,
    speed: 340,        // px/s, base launch speed
    spread: 360,       // degrees
    angle: -90,        // centre direction (deg), -90 = up
    gravity: 700,
    drag: 0.94,
    life: 0.9,
    big: 0.25,         // share of 2x2 particles
    sparkle: 0.15,     // share of plus-shaped sparkles
    ring: false        // even angle spacing (fireworks)
  };

  function burst(x, y, opts) {
    if (!canAnimate() || !ensureCanvas()) return;
    var o = extend(BURST_DEFAULTS, opts);
    var n = Math.round(o.count);
    var a0 = o.angle * Math.PI / 180;
    var sp = o.spread * Math.PI / 180;
    for (var i = 0; i < n; i++) {
      var a = o.ring
        ? a0 - sp / 2 + (i / n) * sp + rand(-0.05, 0.05)
        : a0 + rand(-sp / 2, sp / 2);
      var s = o.ring ? o.speed * rand(0.9, 1.05) : o.speed * rand(0.35, 1);
      var r = Math.random();
      var kind = r < o.sparkle ? 'plus' : r < o.sparkle + o.big ? 'big' : 'sq';
      if (!add({
        kind: kind,
        x: x, y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        g: o.gravity,
        drag: o.drag,
        life: o.life * rand(0.7, 1.15),
        color: pick(o.colors)
      })) break;
    }
    start();
  }

  function burstFrom(el, opts) {
    var c = centreOf(el) || viewportCentre();
    burst(c.x, c.y, opts);
  }

  function shell(x, y, colors) {
    var small = vw < 600;
    burst(x, y, { count: small ? 32 : 48, colors: colors, speed: small ? 300 : 400, ring: true, gravity: 260, drag: 0.93, life: 1.1, big: 0.2, sparkle: 0.2 });
    burst(x, y, { count: small ? 10 : 16, colors: ['#FFFFFF', colors[2] || colors[0]], speed: 140, gravity: 200, drag: 0.92, life: 0.7, big: 0.4, sparkle: 0.3 });
  }

  function rocket(sx, ty, colors) {
    if (!canAnimate() || !ensureCanvas()) return;
    add({
      kind: 'rocket', sx: sx, sy: vh + 8, tx: sx + rand(-24, 24), ty: ty,
      x: sx, y: vh + 8, life: rand(0.42, 0.55), color: colors[1] || colors[0],
      onDone: function (x, y) { shell(x, y, colors); }
    });
    start();
  }

  function rain(n) {
    if (!canAnimate() || !ensureCanvas()) return;
    for (var i = 0; i < n; i++) {
      if (!add({
        kind: 'conf',
        x: rand(0, vw), y: rand(-vh * 0.3, -8),
        vx: rand(-30, 30), vy: rand(120, 240),
        g: 260, drag: 0.99, vmax: rand(170, 260),
        life: rand(2.4, 3.4),
        sway: rand(30, 70), swayF: rand(3, 6), ph: rand(0, 6.28),
        spin: rand(0, 4), spinRate: rand(6, 14),
        color: pick(PAL.confetti)
      })) break;
    }
    start();
  }

  // opts.sides: keep shells clear of a centred card (used by celebrate)
  function fireworks(opts) {
    if (!canAnimate() || !ensureCanvas()) return;
    var w = vw, h = vh;
    var small = w < 600;
    var sides = !!(opts && opts.sides);
    var shells = [PAL.gold, PAL.indigo, PAL.cyan, PAL.rose, PAL.green];
    var first, plan;
    if (sides && small) {
      // Narrow screens: the card fills the width, so pop above and below it
      first = [0.5, 0.08];
      plan = [[160, 0.22, 0.1], [360, 0.78, 0.12], [600, 0.3, 0.9], [820, 0.72, 0.88]];
    } else if (sides) {
      first = [0.16, 0.26];
      plan = [[160, 0.84, 0.22], [380, 0.12, 0.62], [600, 0.88, 0.58], [820, 0.5, 0.1]];
    } else {
      first = [0.5, 0.28];
      plan = [[140, 0.2, 0.22], [320, 0.8, 0.2], [560, 0.35, 0.36], [800, 0.66, 0.3]];
    }
    // Instant pop so the celebration starts on this frame
    shell(w * first[0], h * first[1], PAL.gold);
    rain(small ? 50 : 90);
    plan.forEach(function (s, i) {
      setTimeout(function () {
        if (!canAnimate()) return;
        rocket(w * s[1], h * s[2], shells[(i + 1) % shells.length]);
      }, s[0]);
    });
  }

  // ---------- public: DOM effects ----------
  function floatText(text, x, y, variant) {
    if (!canAnimate() || !document.body) return;
    var el = document.createElement('div');
    el.className = 'fx-float fx-float--' + (variant || 'xp');
    el.setAttribute('aria-hidden', 'true');
    el.textContent = text;
    var w = window.innerWidth || 800;
    el.style.left = Math.round(x) + 'px';
    el.style.top = Math.round(y) + 'px';
    document.body.appendChild(el);
    // Keep the whole label on screen (it is centred on x)
    var half = Math.ceil(el.offsetWidth / 2) + 8;
    el.style.left = Math.round(clamp(x, half, Math.max(half, w - half))) + 'px';
    var done = false;
    function kill() { if (done) return; done = true; if (el.parentNode) el.parentNode.removeChild(el); }
    el.addEventListener('animationend', function (e) { if (e.animationName === 'fxRise') kill(); });
    setTimeout(kill, 1400);
  }

  function floatFrom(el, text, variant) {
    var c = centreOf(el);
    if (!c || !canAnimate() || !document.body) return false;
    floatText(text, c.x, c.rect.top + Math.min(24, c.rect.height / 2), variant);
    return true;
  }

  function flash(kind) {
    if (!canAnimate() || !document.body) return;
    var el = document.createElement('div');
    el.className = 'fx-flash fx-flash--' + (kind === 'bad' ? 'bad' : 'good');
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
  }

  function shake(el) {
    if (!canAnimate()) return;
    el = el || document.querySelector('.wrap');
    if (!el || !el.classList) return;
    el.classList.remove('fx-shake');
    void el.offsetWidth; // restart animation
    el.classList.add('fx-shake');
    clearTimeout(el._fxShakeT);
    el._fxShakeT = setTimeout(function () { el.classList.remove('fx-shake'); }, 400);
  }

  // ---------- public: celebrate overlay ----------
  var queue = [], current = null, live = null;
  var busy = false, prevFocus = null, titleSeq = 0;

  // While any card is visible or queued, keys never reach the page underneath
  function onSeqKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var k = e.key;
    e.stopPropagation();
    if (/^F\d+$/.test(k)) return; // leave browser keys (F5, F11...) alone
    e.preventDefault();
    if (current && !current.closing && Date.now() - current.shownAt > 300 &&
        (k === 'Enter' || k === 'Escape' || k === ' ' || k === 'Spacebar')) current.close();
  }
  // The page behind the dialog is inert, so screen-reader browse mode cannot activate it either
  function setPageInert(on) {
    var els = document.querySelectorAll('.wrap, #modalContainer, .bg-scene');
    for (var i = 0; i < els.length; i++) {
      if (on) els[i].setAttribute('inert', '');
      else els[i].removeAttribute('inert');
    }
  }
  function endSequence() {
    busy = false;
    window.removeEventListener('keydown', onSeqKey, true);
    setPageInert(false);
    var f = prevFocus;
    prevFocus = null;
    var target = f && f !== document.body && document.contains(f) ? f : document.getElementById('nextbtn');
    if (!target) {
      // e.g. the results screen: land on the heading, not on a button a stray Enter would press
      target = document.querySelector('#app h1, #app h2');
      if (target) target.setAttribute('tabindex', '-1');
    }
    if (target && target.focus) { try { target.focus({ preventScroll: true }); } catch (e) {} }
  }

  function ensureLive() {
    if (live || !document.body) return live;
    live = document.createElement('div');
    live.className = 'fx-sr';
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
    return live;
  }

  // Small plus-shaped sparkle sprite
  function sparkleSVG(color) {
    return '<svg viewBox="0 0 5 5" width="20" height="20" shape-rendering="crispEdges" aria-hidden="true">' +
      '<rect x="2" y="0" width="1" height="5" fill="' + color + '"/>' +
      '<rect x="0" y="2" width="5" height="1" fill="' + color + '"/>' +
      '<rect x="2" y="2" width="1" height="1" fill="#FFFFFF"/></svg>';
  }

  function defaultIcon(kind) {
    if (typeof PIXEL_ASSETS === 'undefined') return '';
    try { return PIXEL_ASSETS.renderPixelIcon(kind === 'trophy' ? 'trophy' : 'star', 64); } catch (e) { return ''; }
  }

  function celebrate(opts) {
    opts = opts || {};
    queue.push(opts);
    if (!current) showNext();
  }

  function showNext() {
    if (current || !queue.length || !document.body) return;
    if (document.hidden) {
      // Wait until the tab is visible so the moment is not missed
      var onVis = function () {
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', onVis);
        showNext();
      };
      document.addEventListener('visibilitychange', onVis);
      return;
    }
    var o = queue.shift();
    if (!busy) {
      busy = true;
      prevFocus = document.activeElement; // before inert blurs it
      window.addEventListener('keydown', onSeqKey, true);
      setPageInert(true);
    }
    var kind = o.kind === 'trophy' ? 'trophy' : 'level';
    var tier = o.tier === 'silver' || o.tier === 'bronze' || o.tier === 'gold' ? o.tier : (kind === 'trophy' ? 'gold' : 'level');
    var eyebrow = o.eyebrow || (kind === 'trophy' ? 'Conquista desbloqueada' : 'Subiste de nível!');
    var still = reduced();

    var root = document.createElement('div');
    root.className = 'fx-cele fx-cele--' + kind + ' fx-tier-' + tier + (still ? ' is-still' : '');

    var card = document.createElement('div');
    card.className = 'fx-cele-card';
    var tid = 'fx-cele-title-' + (++titleSeq);
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', tid);
    card.setAttribute('tabindex', '-1');

    var tag = document.createElement('div');
    tag.className = 'fx-cele-eyebrow';
    tag.setAttribute('aria-hidden', 'true'); // read as part of the title
    tag.textContent = eyebrow;

    var stage = document.createElement('div');
    stage.className = 'fx-cele-stage';
    stage.setAttribute('aria-hidden', 'true');
    var sparkColors = tier === 'silver' ? ['#E2E8F0', '#A5B4FC', '#F8FAFC', '#CBD5E1'] : tier === 'level' ? ['#A5B4FC', '#38BDF8', '#FDE047', '#818CF8'] : ['#FDE047', '#FBBF24', '#FFFFFF', '#F59E0B'];
    var sp = '';
    for (var i = 0; i < 6; i++) sp += '<i class="fx-spark fx-spark--' + (i + 1) + '">' + sparkleSVG(sparkColors[i % sparkColors.length]) + '</i>';
    stage.innerHTML = '<div class="fx-cele-rays"></div><div class="fx-cele-plate"></div>' + sp +
      '<div class="fx-cele-icon">' + (o.iconHTML || defaultIcon(kind)) + '</div>';

    var title = document.createElement('div');
    title.className = 'fx-cele-title';
    title.id = tid;
    title.innerHTML = '<span class="fx-sr-text">' + esc(eyebrow) + ': </span>' + esc(o.title || '');

    card.appendChild(tag);
    card.appendChild(stage);
    card.appendChild(title);
    if (o.subtitle) {
      var sub = document.createElement('p');
      sub.className = 'fx-cele-sub';
      sub.textContent = o.subtitle;
      sub.id = tid + '-sub';
      card.setAttribute('aria-describedby', sub.id);
      card.appendChild(sub);
    }
    var hint = document.createElement('div');
    hint.className = 'fx-cele-hint';
    hint.innerHTML = '<span class="fx-cele-caret" aria-hidden="true"></span>Carrega ou prime Enter para continuar';
    card.appendChild(hint);
    var timer = document.createElement('div');
    timer.className = 'fx-cele-timer';
    timer.setAttribute('aria-hidden', 'true');
    timer.innerHTML = '<i></i>';
    card.appendChild(timer);

    root.appendChild(card);
    document.body.appendChild(root);

    var old = document.querySelectorAll('.fx-float');
    for (var j = 0; j < old.length; j++) old[j].parentNode.removeChild(old[j]);

    var cur = { root: root, closing: false, timer: 0, shownAt: Date.now() };
    current = cur;

    // Move focus into the dialog after the app has finished re-rendering
    setTimeout(function () {
      if (current !== cur || cur.closing) return;
      try { card.focus({ preventScroll: true }); } catch (e) {}
    }, 0);
    if (typeof o.sound === 'function') { try { o.sound(); } catch (e) {} }

    root.addEventListener('click', function () { if (Date.now() - cur.shownAt > 300) close(); });
    cur.timer = setTimeout(close, still ? CELE_MS + 1500 : CELE_MS);

    if (!still) setTimeout(function () { fireworks({ sides: true }); }, 120);

    function close() {
      if (cur.closing) return;
      cur.closing = true;
      clearTimeout(cur.timer);
      var gone = function () {
        if (root.parentNode) root.parentNode.removeChild(root);
        if (current === cur) current = null;
        if (queue.length) setTimeout(showNext, 120);
        else endSequence();
      };
      if (reduced()) { gone(); return; }
      root.classList.add('is-out');
      setTimeout(gone, 180);
    }
    cur.close = close;
  }

  function dismiss() {
    if (current && current.close) current.close();
  }

  // ---------- legacy confetti entry point ----------
  function confettiOrigin(originEl) {
    var el = originEl || document.querySelector('.opt.right, .fb, .selfgrade, .grade');
    return centreOf(el) || viewportCentre();
  }

  function launch(type, originEl) {
    if (!canAnimate()) return;
    if (type === 'grand') { fireworks(); return; }
    var c = confettiOrigin(originEl);
    if (type === 'streak') {
      burst(c.x, c.y, { count: 46, colors: PAL.fire, speed: 460, spread: 200, angle: -90, gravity: 800, drag: 0.93, life: 1.0, big: 0.3, sparkle: 0.18 });
      burst(c.x, c.y, { count: 10, colors: ['#FDE047', '#FFFFFF'], speed: 180, spread: 360, gravity: 300, drag: 0.9, life: 0.6, big: 0, sparkle: 0.6 });
    } else {
      burst(c.x, c.y, { count: 22, colors: PAL.single, speed: 320, spread: 160, angle: -90, gravity: 750, drag: 0.93, life: 0.8, big: 0.25, sparkle: 0.2 });
    }
  }

  if (document.body) ensureLive();
  else document.addEventListener('DOMContentLoaded', ensureLive);

  return {
    PX: PX,
    canAnimate: canAnimate,
    burst: burst,
    burstFrom: burstFrom,
    fireworks: function (opts) { fireworks(opts); },
    floatText: floatText,
    floatFrom: floatFrom,
    flash: flash,
    shake: shake,
    celebrate: celebrate,
    dismiss: dismiss,
    isCelebrating: function () { return !!current || busy || queue.length > 0; },
    launchConfetti: launch
  };
})();

function launchConfetti(type, originEl) {
  try { FX.launchConfetti(type, originEl); } catch (e) {}
}
