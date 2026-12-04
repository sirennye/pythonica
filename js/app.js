// Aplicação: estado e progresso (localStorage), mapa de mundos, níveis, bosses, lições, treino, conquistas, mascote e eventos.
(function () {
  'use strict';
  var KEY = 'simfreq-ip-v1'; // the same key as before, so the saved progress carries over
  var Q_PER_LEVEL = 6, HEARTS = 3, BOSS_HP = 8;
  var KINDS = ['mc', 'order', 'input', 'fill'];
  var RAMP = [1, 1, 2, 2, 3, 3]; // target difficulty of each question in a level
  var LEVELS = [
    [0, 'Primeiro print'],
    [150, 'Aprendiz de ciclos'],
    [400, 'Domadora de fatias'],
    [800, 'Mestre do return'],
    [1400, 'Guia de tartarugas'],
    [2200, 'Lenda Pythonica']
  ];
  var YES = ['Brilhante!', 'Exato!', 'Excelente raciocínio.', 'Acertaste em cheio!', 'Muito bem!'];
  // Honest headlines for a wrong answer: never "almost" when it was simply wrong
  var NO = ['Ainda não.', 'Desta vez não.', 'Não é essa.'];
  var MOTIVATIONS = [
    'Na dúvida, traça o programa numa tabela de variáveis!',
    'Um nível por dia e o mapa fica todo dourado.',
    'O return fora do ciclo for é o segredo para acumular o resultado.',
    'A fatia s[a:b] nunca inclui o índice b. Fim exclusivo!',
    'Um tuplo de um só elemento precisa SEMPRE de uma vírgula: (x,).',
    'Tuplos são imutáveis (podem ser chaves de dict!); listas e dicionários são mutáveis.',
    'Cuidado: L.append(x) e L.sort() alteram a lista no lugar e devolvem None!',
    'Num dicionário, x in d procura apenas nas chaves, e d.get(k, 0) evita o KeyError.',
    'Cada linha lida de um ficheiro traz o \\n no fim: strip() é o teu amigo.',
    "Abrir com 'w' apaga o ficheiro. Para acrescentar, usa 'a'.",
    'Os bosses guardam as perguntas mais difíceis de cada mundo. Prepara-te bem!'
  ];

  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fresh() {
    return {
      v: 2, xp: 0, total: 0, right: 0,
      day: { last: '', run: 0, top: 0 },
      cat: {}, cc: {}, errs: [], badges: {}, fixed: 0, maxStreak: 0,
      map: {}, boss: {}, seen: {},
      avatar: { base: 'coder', hat: 'headphones', aura: 'sparkles', color: '#4F46E5', name: 'Dev Pitónico' }
    };
  }
  // Persisted state is untrusted (any page on the same origin can write localStorage):
  // keep only well-formed values so nothing unexpected reaches the HTML or crashes render()
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  var ID_RE = /^[A-Za-z0-9_-]{1,32}$/;
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function validQ(q) { return isObj(q) && !!GEN.byId(q.cat) && !GEN.validate(q) && q.kind !== 'trace'; }
  function stat(c) { return { n: num(c.n, 0), ok: num(c.ok, 0), rec: Array.isArray(c.rec) ? c.rec.map(function (v) { return num(v, 0); }).slice(-10) : [] }; }
  function sanitize(o) {
    var f = fresh(), k;
    if (!isObj(o)) return f;
    ['xp', 'total', 'right', 'fixed', 'maxStreak'].forEach(function (k) { f[k] = Math.max(0, num(o[k], f[k])); });
    if (isObj(o.day)) f.day = { last: DATE_RE.test(o.day.last) ? o.day.last : '', run: num(o.day.run, 0), top: num(o.day.top, 0) };
    if (Array.isArray(o.errs)) f.errs = o.errs.filter(validQ).slice(0, 60);
    if (isObj(o.cat)) for (k in o.cat) if (GEN.byId(k) && isObj(o.cat[k])) f.cat[k] = stat(o.cat[k]);
    if (isObj(o.cc)) for (k in o.cc) if (MISC.concept(k) && isObj(o.cc[k])) f.cc[k] = stat(o.cc[k]);
    if (isObj(o.badges)) for (k in o.badges) if (ID_RE.test(k) && DATE_RE.test(o.badges[k])) f.badges[k] = o.badges[k];
    if (isObj(o.map)) for (k in o.map) if (WORLDS.level(k)) f.map[k] = Math.max(0, Math.min(3, Math.floor(num(o.map[k], 0))));
    if (isObj(o.boss)) for (k in o.boss) if (WORLDS.world(k) && DATE_RE.test(o.boss[k])) f.boss[k] = o.boss[k];
    if (isObj(o.seen)) for (k in o.seen) if (LESSONS.has(k)) f.seen[k] = 1;
    if (isObj(o.avatar)) {
      var a = o.avatar;
      if (ID_RE.test(a.base)) f.avatar.base = a.base;
      if (ID_RE.test(a.hat)) f.avatar.hat = a.hat;
      if (ID_RE.test(a.aura)) f.avatar.aura = a.aura;
      if (/^#[0-9A-Fa-f]{6}$/.test(a.color)) f.avatar.color = a.color;
      if (typeof a.name === 'string' && a.name) f.avatar.name = a.name.slice(0, 40);
    }
    if (o.v !== 2) migrate(f);
    return f;
  }
  // Saves from the exam simulator (before the map): unlock the map from the mastery already earned per category.
  // A level whose categories are mastered gets 2 stars, one in progress gets 1; a world fully at 2 stars counts its boss as beaten.
  function migrate(f) {
    WORLDS.LIST.forEach(function (w) {
      var all2 = true;
      w.niveis.forEach(function (n) {
        var labs = n.picks.map(function (p) { return masteryIn(f, p[0]).lab; });
        var st = labs.every(function (l) { return l === 'Dominado'; }) ? 2 : labs.every(function (l) { return l === 'Dominado' || l === 'Quase'; }) ? 1 : 0;
        if (st) f.map[n.id] = Math.max(f.map[n.id] || 0, st);
        if (st < 2) all2 = false;
      });
      if (all2 && !f.boss[w.id]) f.boss[w.id] = today();
    });
    f.v = 2;
  }
  function load() {
    try {
      var r = localStorage.getItem(KEY);
      if (r) return sanitize(JSON.parse(r));
    } catch (e) {}
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var S = load();
  var V = {
    screen: 'home', mode: null, cat: null, concept: null, q: null, done: false, streak: 0, recent: [], hashes: [],
    sess: { n: 0, ok: 0 }, run: null, pick: null, order: [], draft: '', answer: '', res: null, grade: null,
    confirmReset: false, showCustomizer: false, tempAvatar: null, customizerTab: 'base', lessonFor: null, bookOpen: null
  };

  var TOUCH = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  var app = document.getElementById('app');
  var modalContainer = document.getElementById('modalContainer');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function catOf(id) { return GEN.byId(id); }
  function worldColor(cat) { var w = WORLDS.worldOfCat(cat); return w ? w.cor : 'var(--mix)'; }
  function sig(q) { return q.prompt + '|' + (q.code || q.sol || []).join('\n') + '|' + (q.files ? JSON.stringify(q.files) : ''); }
  // Interface glyphs are line icons; anything without one (hats, auras, rewards) stays pixel art
  function icon(n, s) { return LINE_ICONS.has(n) ? LINE_ICONS.render(n, s || 16) : PIXEL_ASSETS.renderPixelIcon(n, s || 16); }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  // Syntax Highlighter (One Dark)
  var CTRL = ['def', 'if', 'elif', 'else', 'for', 'while', 'in', 'return', 'break', 'continue', 'pass', 'import', 'from', 'as', 'and', 'or', 'not', 'is', 'del', 'with', 'try', 'except', 'finally'];
  var DECL = ['True', 'False', 'None'];
  var BI = ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'type', 'id', 'tuple', 'list', 'dict', 'sorted', 'zip', 'sum', 'abs', 'round', 'max', 'min', 'open', 'next', 'repr', 'enumerate'];
  var MODS = ['turtle', 'math', 'random', 'copy', 'operator', 'csv', 'plt', 'm'];
  function toks(line) {
    var re = /(\s+)|('(?:[^'\\]|\\.)*'?|"(?:[^"\\]|\\.)*"?)|(\d+(?:\.\d*)?)|([A-Za-z_À-ɏ][\wÀ-ɏ]*)|(\*\*=?|\/\/=?|[+\-*\/%=<>!]=?)|([\s\S])/g;
    var raw = [], m, out = '';
    while ((m = re.exec(line)) !== null) raw.push(m);
    for (var j = 0; j < raw.length; j++) {
      var r = raw[j], s = r[0], k = 'pu';
      if (r[1]) { out += s; continue; }
      if (r[2]) k = 'str'; else if (r[3]) k = 'num';
      else if (r[4]) {
        var nx = ''; for (var z = j + 1; z < raw.length; z++) { if (!raw[z][1]) { nx = raw[z][0]; break; } }
        var pv = j > 0 ? raw[j - 1][0] : '';
        if (CTRL.indexOf(s) >= 0) k = 'kw';
        else if (DECL.indexOf(s) >= 0) k = 'kd';
        else if (MODS.indexOf(s) >= 0 && (nx === '.' || pv === ' ' && /import|as/.test(line))) k = 'mod';
        else if (BI.indexOf(s) >= 0) k = 'bi';
        else if (nx === '(') k = 'fn';
        else k = 'var';
      } else if (r[5]) k = 'op';
      out += '<span class="' + k + '">' + esc(s) + '</span>';
    }
    return out;
  }
  function codeHTML(lines) {
    return '<div class="code-container">' +
      '<div class="code-header">' +
        '<div class="code-dots"><span class="code-dot red"></span><span class="code-dot yellow"></span><span class="code-dot green"></span></div>' +
        '<button class="copy-btn" type="button" data-act="copy">Copiar</button>' +
      '</div>' +
      '<div class="code" role="group" aria-label="Código Python">' +
      lines.map(function (l, i) {
        return '<span class="lnum">' + (i + 1) + '</span><span class="lcode">' + (l ? toks(l) : '') + '</span>';
      }).join('') +
      '</div></div>';
  }
  function pieceHTML(text) {
    var n = text.length - text.replace(/^ +/, '').length, ind = '';
    for (var i = 0; i < Math.floor(n / 4); i++) ind += '<span class="ind"></span>';
    return ind + toks(text.replace(/^ +/, ''));
  }
  // Virtual files of a question: the content is shown with its line breaks; ↵ marks each \n
  function filesHTML(files) {
    var h = '<div class="files">';
    Object.keys(files).forEach(function (name) {
      var txt = files[name], lines = txt.split('\n');
      if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
      h += '<figure class="file-card"><figcaption>' + icon('file', 16) + '<span class="mono">' + esc(name) + '</span><span class="muted">' + plural(lines.length, 'linha', 'linhas') + '</span></figcaption>';
      h += '<pre class="file-body">' + lines.map(function (l, i) { return '<span class="fl"><span class="fn">' + (i + 1) + '</span>' + esc(l) + (i < lines.length - 1 || /\n$/.test(txt) ? '<span class="nl" title="mudança de linha (\\n)">↵</span>' : '') + '</span>'; }).join('') + '</pre></figure>';
    });
    return h + '</div>';
  }

  // ---------- Gamification ----------
  function level(xp) { var i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return i; }
  function masteryIn(st, id) {
    var c = st.cat[id] || { n: 0, ok: 0, rec: [] }, rec = c.rec || [];
    var pct = rec.length ? rec.reduce(function (a, b) { return a + b; }, 0) / rec.length : 0;
    var lab = c.n < 3 ? 'Por começar' : pct < 0.5 ? 'A aprender' : (pct < 0.8 || rec.length < 10) ? 'Quase' : 'Dominado';
    return { n: c.n, pct: pct, lab: lab, done: lab === 'Dominado' };
  }
  function mastery(id) { return masteryIn(S, id); }
  function conceptStat(id) {
    var c = S.cc[id] || { n: 0, ok: 0, rec: [] }, rec = c.rec;
    return { n: c.n, ok: c.ok, pct: rec.length ? rec.reduce(function (a, b) { return a + b; }, 0) / rec.length : 0 };
  }

  // ---------- Map progress ----------
  function stars(id) { return S.map[id] || 0; }
  function worldUnlocked(w) { return w.index === 0 || !!S.boss[WORLDS.LIST[w.index - 1].id]; }
  function levelUnlocked(n) { var w = WORLDS.world(n.world); return worldUnlocked(w) && (n.index === 0 || stars(w.niveis[n.index - 1].id) > 0); }
  function bossUnlocked(w) { return worldUnlocked(w) && w.niveis.every(function (n) { return stars(n.id) > 0; }); }
  function worldStars(w) { return w.niveis.reduce(function (a, n) { return a + stars(n.id); }, 0); }
  function totalStars() { return WORLDS.LIST.reduce(function (a, w) { return a + worldStars(w); }, 0); }
  function maxStars() { return WORLDS.LIST.reduce(function (a, w) { return a + 3 * w.niveis.length; }, 0); }
  function bossesBeaten() { return WORLDS.LIST.filter(function (w) { return S.boss[w.id]; }).length; }
  // The next thing to play: the first unlocked level without stars, else an unlocked boss still standing
  function nextStep() {
    for (var i = 0; i < WORLDS.LIST.length; i++) {
      var w = WORLDS.LIST[i];
      if (!worldUnlocked(w)) break;
      for (var j = 0; j < w.niveis.length; j++) if (!stars(w.niveis[j].id) && levelUnlocked(w.niveis[j])) return { kind: 'level', id: w.niveis[j].id, w: w };
      if (bossUnlocked(w) && !S.boss[w.id]) return { kind: 'boss', id: w.id, w: w };
    }
    return null;
  }

  var BADGES = [
    ['primeira', 'Primeiro Passo', 'Respondeste à primeira pergunta.', function () { return S.total >= 1; }],
    ['nivel1', 'Aventura Começada', 'Completaste o teu primeiro nível do mapa.', function () { return Object.keys(S.map).some(function (k) { return S.map[k] > 0; }); }],
    ['perfeito', 'Sem Falhas', 'Fizeste 3 estrelas num nível.', function () { return Object.keys(S.map).some(function (k) { return S.map[k] === 3; }); }],
    ['dias3', 'Foco de Ferro', 'Jogaste 3 dias consecutivos.', function () { return S.day.top >= 3; }],
    ['dez', 'Em Chamas', '10 respostas certas de seguida sem falhar.', function () { return S.maxStreak >= 10; }],
    ['boss1', 'Caçadora de Bosses', 'Venceste o primeiro boss.', function () { return bossesBeaten() >= 1; }],
    ['mundo3', 'Mundo Dourado', 'Fizeste 3 estrelas em todos os níveis de um mundo.', function () { return WORLDS.LIST.some(function (w) { return worldStars(w) === 3 * w.niveis.length; }); }],
    ['cem', 'Centurião', 'Já respondeste a mais de 100 perguntas.', function () { return S.total >= 100; }],
    ['erros10', 'Caçadora de Erros', 'Superaste 10 erros guardados.', function () { return S.fixed >= 10; }],
    ['boss4', 'Meio Caminho', 'Venceste 4 bosses.', function () { return bossesBeaten() >= 4; }],
    ['todas', 'Exploradora', 'Praticaste todas as categorias.', function () { return GEN.CATS.every(function (c) { return (S.cat[c.id] || {}).n > 0; }); }],
    ['vinte5', 'Imparável', 'Sequência lendária de 25 acertos.', function () { return S.maxStreak >= 25; }],
    ['missao', 'Analista de Registos', 'Venceste o Guardião dos Registos, o boss final.', function () { return !!S.boss.w7; }],
    ['estrelas', 'Lenda Pythonica', 'Todas as estrelas de todos os níveis.', function () { return totalStars() === maxStars(); }]
  ];
  var BADGE_TIER = {
    primeira: 'bronze', nivel1: 'bronze', perfeito: 'bronze', dias3: 'bronze', dez: 'bronze',
    boss1: 'silver', mundo3: 'silver', cem: 'silver', erros10: 'silver', boss4: 'silver', todas: 'silver',
    vinte5: 'gold', missao: 'gold', estrelas: 'gold'
  };
  function tierOf(id) { return BADGE_TIER[id] || 'gold'; }
  // After a wrong or partial answer, trophies and rank-ups wait until the student moves on:
  // the explanation stays readable and a mistake is never greeted with fireworks.
  var heldCelebrations = [], holdCelebrations = false;
  function celebrate(o) { if (holdCelebrations) heldCelebrations.push(o); else FX.celebrate(o); }
  function releaseCelebrations() {
    var held = heldCelebrations; heldCelebrations = [];
    held.forEach(function (o) { FX.celebrate(o); });
  }
  function checkBadges() {
    BADGES.forEach(function (b) {
      if (!S.badges[b[0]] && b[3]()) {
        S.badges[b[0]] = today();
        var tier = tierOf(b[0]);
        celebrate({ kind: 'trophy', title: b[1], subtitle: b[2], tier: tier, iconHTML: PIXEL_ASSETS.renderTrophy(tier, 96), sound: SFX.achievement });
      }
    });
  }

  // Effects that need the freshly rendered screen (e.g. bursting from the right answer) run after render()
  var pendingFx = [];
  function afterRender(fn) { pendingFx.push(fn); }
  function fxOrigin() { return document.querySelector('.opt.right, .fb, .selfgrade, .grade, .end-stars'); }
  var comboTag = 0;

  function touchDay() {
    var t = today(); if (S.day.last === t) return;
    var y = new Date(); y.setDate(y.getDate() - 1);
    S.day.run = S.day.last === today(y) ? S.day.run + 1 : 1;
    S.day.last = t;
    S.day.top = Math.max(S.day.top, S.day.run);
  }
  function addXP(n) {
    if (!n) return;
    var before = level(S.xp);
    S.xp += n;
    var msg = (comboTag ? 'COMBO x' + comboTag + ' ' : '') + '+' + n + ' XP';
    var variant = comboTag ? 'combo' : 'xp';
    comboTag = 0;
    afterRender(function () {
      var floated = !FX.isCelebrating() && FX.floatFrom(fxOrigin(), msg, variant);
      toast(msg, floated ? 'xp xp-sr' : 'xp');
    });
    var after = level(S.xp);
    if (after > before) {
      celebrate({ kind: 'level', title: 'Novo título', subtitle: LEVELS[after][1], iconHTML: PIXEL_ASSETS.renderLevelIcon(after, 80), sound: SFX.levelUp });
      updateNavAvatar();
    }
  }
  function bump(store, id, val) {
    var c = store[id] || (store[id] = { n: 0, ok: 0, rec: [] });
    c.n++; c.ok += val; c.rec.push(val);
    if (c.rec.length > 10) c.rec.shift();
  }
  // val: 1 right, 0.5 partial (self-graded), 0 wrong
  function record(q, val) {
    holdCelebrations = val < 1;
    touchDay();
    bump(S.cat, q.cat, val);
    if (MISC.concept(q.concept)) bump(S.cc, q.concept, val);
    S.total++; S.right += val;
    V.sess.n++; V.sess.ok += val;
    if (val === 1) {
      V.streak++;
      S.maxStreak = Math.max(S.maxStreak, V.streak);
      if (V.streak >= 3) {
        comboTag = V.streak;
        SFX.streak(V.streak);
        afterRender(function () { if (!FX.isCelebrating()) launchConfetti('streak', fxOrigin()); });
      } else {
        SFX.correct();
        afterRender(function () { if (FX.isCelebrating()) return; launchConfetti('single', fxOrigin()); FX.flash('good'); });
      }
    } else {
      V.streak = 0;
      SFX.wrong();
      // A mistake is a learning moment: no screen shake or red flash, only the lost heart moves (see topBar)
    }
    addXP(val === 1 ? 10 + Math.min(10, 2 * Math.max(0, V.streak - 2)) : val > 0 ? 5 : 0);

    var s = sig(q), at = -1;
    for (var i = 0; i < S.errs.length; i++) if (sig(S.errs[i]) === s) { at = i; break; }
    if (val === 1 && V.mode === 'erros' && at >= 0) {
      S.errs.splice(at, 1);
      S.fixed++;
    } else if (val < 1 && at < 0) {
      S.errs.unshift(q);
      if (S.errs.length > 60) S.errs.pop();
    }
    if (V.run) runAnswer(val);
    checkBadges();
    holdCelebrations = false;
    save();
  }
  // Hearts, boss damage and mistakes of the level or boss in progress
  function runAnswer(val) {
    var r = V.run;
    if (val < 1) r.errors++;
    if (val === 0) { r.hearts--; r.lostHeart = true; } else r.lostHeart = false;
    if (r.type === 'boss' && val === 1) { r.hp--; r.hit = true; SFX.pixelBlip(); } else r.hit = false;
  }

  function toast(msg, cls) {
    var box = document.getElementById('toasts');
    if (!box) return;
    var d = document.createElement('div');
    d.className = 'toast' + (cls ? ' ' + cls : '');
    d.textContent = msg;
    box.appendChild(d);
    setTimeout(function () { d.remove(); }, /\bxp\b/.test(cls || '') ? 1400 : 3000);
  }
  function updateNavAvatar() {
    var thumb = document.getElementById('navAvatarThumb');
    var name = document.getElementById('navAvatarName');
    if (thumb) thumb.innerHTML = PIXEL_ASSETS.renderPixelAvatar(S.avatar, 24);
    if (name) name.textContent = S.avatar.name || 'Mascote';
  }
  function yesterday() { var y = new Date(); y.setDate(y.getDate() - 1); return today(y); }
  function backBar(label) {
    return '<div class="qtop"><button class="btn ghost" data-act="home" style="min-height:40px;padding:8px 16px;">' + icon('arrow_left') + ' ' + (label || 'Mapa') + '</button></div>';
  }

  // ---------- Home: the world map ----------
  // Order: who is playing (one compact strip), what to do next, then the map itself.
  function renderHome() {
    var lv = level(S.xp), cur = LEVELS[lv][0], nxt = LEVELS[lv + 1] ? LEVELS[lv + 1][0] : null;
    var pct = nxt ? Math.round((S.xp - cur) / (nxt - cur) * 100) : 100;
    var run = S.day.last === today() || S.day.last === yesterday() ? S.day.run : 0;
    var step = nextStep(), started = S.total > 0, h = '';

    // Player strip: the mascot (opens the customizer), its tip, the title and the XP to the next one
    h += '<section class="player card" aria-label="A tua personagem">';
    h += '<button class="player-avatar" data-act="open-customizer" aria-label="Personalizar a mascote"><span class="pixel-avatar-svg">' + PIXEL_ASSETS.renderPixelAvatar(S.avatar, 56) + '</span></button>';
    h += '<div class="player-main"><p class="speech-bubble">' + esc(GEN.pick(MOTIVATIONS)) + '</p>';
    h += '<div class="player-rank"><span class="player-title">' + PIXEL_ASSETS.renderLevelIcon(lv, 20) + ' <b>' + esc(LEVELS[lv][1]) + '</b></span>';
    h += '<div class="bar" role="progressbar" aria-label="XP até ao próximo título" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>';
    h += '<span class="player-xp">' + (nxt ? S.xp + ' / ' + nxt + ' XP' : S.xp + ' XP · título máximo') + '</span>';
    if (run > 1) h += '<span class="player-run">' + icon('aura_flame') + ' ' + run + ' dias seguidos</span>';
    h += '</div></div></section>';

    // What to do next
    h += '<section class="hero"><h1>Pythonica</h1>';
    h += '<p class="hero-lede">Atravessa 7 mundos de Python. Cada nível tem 3 corações; no fim de cada mundo espera-te um boss.</p>';
    h += '<div class="row hero-actions">';
    if (step) {
      var verb = started ? 'Continuar' : 'Começar';
      var lab = step.kind === 'level' ? verb + ': ' + esc(WORLDS.level(step.id).nome) : 'Enfrentar ' + esc(step.w.boss.nome);
      h += '<button class="btn primary" data-act="' + (step.kind === 'level' ? 'level' : 'boss') + '" data-id="' + step.id + '">' + lab + ' ' + icon('arrow_right') + '</button>';
    } else {
      h += '<button class="btn primary" data-act="mix">Treino rápido ' + icon('arrow_right') + '</button>';
    }
    h += '</div></section>';

    // The map: open worlds as trails, the next locked world as a teaser, the rest folded into one line
    h += '<section class="sec map"><div class="map-head"><h2>Mapa dos Mundos</h2><span class="map-total">' + GAME_ART.icon('star', 16) + ' ' + totalStars() + ' / ' + maxStars() + '</span></div><div class="worlds">';
    var later = [], teased = false;
    WORLDS.LIST.forEach(function (w) {
      if (worldUnlocked(w)) h += worldHTML(w);
      else if (!teased) { h += teaserHTML(w); teased = true; }
      else later.push(w);
    });
    if (later.length) {
      h += '<p class="worlds-later">' + later.map(function (w) { return '<span title="' + esc(w.nome) + '">' + GAME_ART.boss(w.sprite, 28, { dim: true }) + '</span>'; }).join('');
      h += '<span>Mais ' + plural(later.length, 'mundo', 'mundos') + ' por descobrir: ' + later.map(function (w) { return esc(w.nome); }).join(', ') + '.</span></p>';
    }
    h += '</div></section>';

    // Off the map: a plain list, no cards
    h += '<section class="sec"><h2>Fora do Mapa</h2><div class="outs">';
    h += outRow('train', icon('lightning', 20), 'Treino livre', 'Escolhe um tema e treina sem corações.');
    h += outRow('mix', icon('dice', 20), 'Treino rápido', 'Perguntas de todos os temas, umas atrás das outras.');
    h += outRow('erros', icon('target', 20), 'Rever erros', S.errs.length ? plural(S.errs.length, 'pergunta guardada', 'perguntas guardadas') + '. Cada acerto tira uma da lista.' : 'Sem erros pendentes. Os que falhares ficam aqui.', !S.errs.length);
    h += outRow('book', icon('book', 20), 'Livro de Feitiços', Object.keys(S.seen).length + ' de ' + LESSONS.ids().length + ' lições lidas.');
    h += outRow('progress', icon('medal', 20), 'Progresso', S.total ? S.total + ' respostas · ' + Math.round(S.right / S.total * 100) + '% certas.' : 'A tua mestria em cada conceito.');
    h += '</div></section>';

    // Achievements: the ones earned, then the rest folded away
    var got = BADGES.filter(function (b) { return S.badges[b[0]]; }), todo = BADGES.filter(function (b) { return !S.badges[b[0]]; });
    h += '<section class="sec"><div class="map-head"><h2>Conquistas</h2><span class="muted">' + got.length + ' de ' + BADGES.length + '</span></div>';
    if (got.length) h += '<div class="badges">' + got.map(badgeHTML).join('') + '</div>';
    else h += '<p class="muted">Ainda nenhuma. A primeira chega com a primeira resposta.</p>';
    if (todo.length) h += '<details class="badges-todo"><summary>Ver as ' + todo.length + ' por desbloquear</summary><div class="badges">' + todo.map(badgeHTML).join('') + '</div></details>';
    h += '</section>';

    h += '<footer class="foot"><span>Progresso gravado localmente no teu navegador.</span>';
    h += '<button class="linkbtn' + (V.confirmReset ? ' warn' : '') + '" data-act="reset">' + (V.confirmReset ? 'Tens a certeza? Clica outra vez para apagar todo o progresso' : 'Repor progresso') + '</button></footer>';
    return h;
  }
  function badgeHTML(b) {
    var on = !!S.badges[b[0]];
    return '<div class="badge' + (on ? ' on tier-' + tierOf(b[0]) : '') + '"><span class="medal" aria-hidden="true">' + (on ? PIXEL_ASSETS.renderTrophy(tierOf(b[0]), 48) : icon('lock', 32)) + '</span>' +
      '<div><b>' + esc(b[1]) + '</b><span>' + esc(b[2]) + '</span></div></div>';
  }
  function outRow(act, iconHTML, title, text, disabled) {
    return '<button class="out" data-act="' + act + '"' + (disabled ? ' aria-disabled="true"' : '') + '><span class="out-icon">' + iconHTML + '</span>' +
      '<span class="out-text"><b>' + esc(title) + '</b><span>' + esc(text) + '</span></span>' + icon('arrow_right') + '</button>';
  }
  function teaserHTML(w) {
    var h = '<section class="world card locked world-teaser" style="--wc:' + w.cor + '">';
    h += '<header class="world-head"><span class="world-boss-art">' + GAME_ART.boss(w.sprite, 44, { dim: true }) + '</span>';
    h += '<div class="world-title"><h3>' + esc(w.nome) + '</h3><p class="muted">' + esc(w.desc) + '</p></div></header>';
    h += '<p class="world-lock">' + icon('lock', 16) + ' Vence ' + esc(WORLDS.LIST[w.index - 1].boss.nome) + ' para entrares neste mundo.</p>';
    return h + '</section>';
  }
  // A world is a trail: levels in a line joined by a path, the boss waiting at the end
  function worldHTML(w) {
    var ws = worldStars(w), max = 3 * w.niveis.length, h = '';
    h += '<section class="world card" style="--wc:' + w.cor + '">';
    h += '<header class="world-head"><span class="world-boss-art">' + GAME_ART.boss(w.sprite, 44) + '</span>';
    h += '<div class="world-title"><h3>' + esc(w.nome) + '</h3><p class="muted">' + esc(w.desc) + '</p></div>';
    h += '<span class="world-stars">' + GAME_ART.icon('star', 16) + ' ' + ws + '/' + max + '</span></header>';
    h += '<ol class="trail">';
    w.niveis.forEach(function (n) {
      var un = levelUnlocked(n), st = stars(n.id);
      var state = st ? 'done' : un ? 'open' : 'closed';
      h += '<li class="' + state + '"><button class="node ' + state + '" data-act="level" data-id="' + n.id + '"' + (un ? '' : ' aria-disabled="true"') + ' aria-label="Nível ' + (n.index + 1) + ': ' + esc(n.nome) + (un ? ', ' + st + ' de 3 estrelas' : ', bloqueado') + '">';
      h += '<span class="node-n" aria-hidden="true">' + (un ? n.index + 1 : icon('lock', 14)) + '</span>';
      h += '<span class="node-name" aria-hidden="true">' + esc(n.nome) + '</span>';
      h += '<span class="node-stars" aria-hidden="true">' + GAME_ART.stars(st, 11) + '</span></button></li>';
    });
    var bu = bossUnlocked(w), beat = !!S.boss[w.id], bstate = beat ? 'done' : bu ? 'open' : 'closed';
    h += '<li class="' + bstate + ' boss-stop"><button class="node boss ' + bstate + '" data-act="boss" data-id="' + w.id + '"' + (bu ? '' : ' aria-disabled="true"') + ' aria-label="Boss: ' + esc(w.boss.nome) + (beat ? ', vencido' : bu ? ', pronto para lutar' : ', abre quando todos os níveis tiverem estrelas') + '">';
    h += '<span class="node-boss-art" aria-hidden="true">' + GAME_ART.boss(w.sprite, 40, { dim: !bu }) + '</span><span class="node-name" aria-hidden="true">' + esc(w.boss.nome) + '</span>';
    h += '<span class="node-stars" aria-hidden="true">' + (beat ? 'Vencido' : bu ? 'Desafiar!' : 'Fecha os níveis') + '</span></button></li>';
    h += '</ol></section>';
    return h;
  }

  // ---------- Lessons ----------
  function lessonHTML(id, opt) {
    var l = LESSONS.get(id), c = MISC.concept(id);
    if (!l) return c ? '<div class="lesson"><h3>' + esc(c.label) + '</h3><p>' + esc(c.tip) + '</p></div>' : '';
    var h = '<article class="lesson">';
    h += '<h3>' + icon('book', 18) + ' ' + esc(l.titulo) + '</h3>';
    h += '<p>' + esc(l.ideia) + '</p>';
    h += codeHTML(l.codigo);
    if (l.saida) h += '<div class="lesson-out"><span class="lbl">No ecrã</span><pre class="mono">' + esc(l.saida) + '</pre></div>';
    h += '<p class="lesson-trap">' + icon('info') + ' <b>Armadilha:</b> ' + esc(l.armadilha) + '</p>';
    if (opt && opt.train) {
      var cat = conceptCat(id);
      if (cat) h += '<div class="row"><button class="btn ghost" data-act="cc" data-cat="' + cat + '" data-id="' + id + '">Treinar este conceito</button></div>';
    }
    return h + '</article>';
  }
  // A category with templates for the concept (the one the map uses first)
  function conceptCat(id) {
    for (var i = 0; i < WORLDS.LIST.length; i++) for (var j = 0; j < WORLDS.LIST[i].niveis.length; j++) {
      var p = WORLDS.LIST[i].niveis[j].picks;
      for (var k = 0; k < p.length; k++) if (p[k][1] === id) return p[k][0];
    }
    return null;
  }
  function levelConcepts(n) { var o = []; n.picks.forEach(function (p) { if (o.indexOf(p[1]) < 0) o.push(p[1]); }); return o; }
  function renderLesson() {
    var n = WORLDS.level(V.lessonFor), w = WORLDS.world(n.world);
    var h = backBar();
    h += '<div class="stack page-head"><h1>' + esc(n.nome) + '</h1><p class="page-meta" style="color:' + w.cor + ';">' + esc(w.nome) + ' · Nível ' + (n.index + 1) + '</p>';
    h += '<p class="muted">Antes de começar, lê o feitiço deste nível. Fica guardado no Livro de Feitiços.</p></div>';
    levelConcepts(n).forEach(function (id) { h += '<section class="card" style="margin-top:16px;">' + lessonHTML(id) + '</section>'; });
    h += '<div class="row" style="margin-top:20px;"><button class="btn primary" data-act="begin" data-id="' + n.id + '">Começar o nível ' + icon('arrow_right') + '</button>';
    h += '<span class="hint">' + Q_PER_LEVEL + ' perguntas · ' + HEARTS + ' corações · as primeiras são de escolha</span></div>';
    return h;
  }
  function renderBook() {
    var h = backBar();
    h += '<div class="stack page-head"><h1>Livro de Feitiços</h1>';
    h += '<p class="muted">Cada mundo desbloqueia as suas lições. Abre uma para rever a ideia, o exemplo e a armadilha.</p></div>';
    WORLDS.LIST.forEach(function (w) {
      var open = worldUnlocked(w);
      h += '<section class="sec"><h2 style="color:' + w.cor + ';">' + esc(w.nome) + '</h2>';
      if (!open) { h += '<p class="muted">' + icon('lock') + ' Ainda bloqueado.</p></section>'; return; }
      h += '<div class="book-list">';
      WORLDS.conceptsOf(w).forEach(function (id) {
        var l = LESSONS.get(id), title = l ? l.titulo : (MISC.concept(id) || {}).label || id;
        h += '<details class="card book-item"' + (V.bookOpen === id ? ' open' : '') + ' data-lesson="' + id + '"><summary>' + esc(title) + (S.seen[id] ? '' : ' <span class="chip new">novo</span>') + '</summary>';
        h += '<div class="book-body">' + (V.bookOpen === id ? lessonHTML(id, { train: true }) : '') + '</div></details>';
      });
      h += '</div></section>';
    });
    return h;
  }
  function openLessonModal(id) {
    SFX.open();
    S.seen[id] = 1; save();
    var h = '<div class="pixel-modal-overlay" id="modalOverlay"><div class="pixel-modal-card lesson-modal" role="dialog" aria-modal="true" aria-label="Lição">';
    h += '<div class="customizer-header"><div><span class="eyebrow" style="color:var(--primary);">Livro de Feitiços</span></div>';
    h += '<button class="icon-btn" data-act="close-modal" title="Fechar">' + icon('close') + '</button></div>';
    h += lessonHTML(id) + '</div></div>';
    openModal(h, '[data-act="close-modal"]');
  }
  // Modals: focus moves in, Tab stays inside, and focus returns to what opened it
  var modalOpener = null;
  function openModal(html, firstSel) {
    if (!modalContainer.innerHTML) modalOpener = document.activeElement;
    modalContainer.innerHTML = html;
    var overlay = document.getElementById('modalOverlay');
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay) closeModal(); });
    var first = modalContainer.querySelector(firstSel);
    if (first) first.focus();
  }
  function closeModal() {
    var had = !!modalContainer.innerHTML;
    V.showCustomizer = false; V.tempAvatar = null; modalContainer.innerHTML = '';
    if (had && modalOpener && document.body.contains(modalOpener)) modalOpener.focus({ preventScroll: true });
    modalOpener = null;
  }
  modalContainer.addEventListener('keydown', function (e) {
    if (e.key === 'Tab') {
      var f = Array.prototype.filter.call(modalContainer.querySelectorAll('button, [href], input, textarea, select, [tabindex]'), function (el) {
        return !el.disabled && el.getAttribute('tabindex') !== '-1' && el.offsetParent !== null;
      });
      if (!f.length) return;
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.getAttribute('role') === 'tab') {
      var tabs = Array.prototype.slice.call(modalContainer.querySelectorAll('[role="tab"]')), j = tabs.indexOf(e.target);
      var nx = tabs[(j + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      e.preventDefault(); V.customizerTab = nx.getAttribute('data-tab'); updateCustomizerLiveUI(); nx.focus();
    }
  });

  // ---------- Free training and progress ----------
  function renderTrain() {
    var h = backBar();
    h += '<div class="stack page-head"><h1>Treino livre</h1>';
    h += '<p class="muted">Escolhe um tema. Sem corações nem estrelas: perguntas sem fim, cada uma com a explicação e bónus de combo.</p></div>';
    WORLDS.LIST.forEach(function (w) {
      var cats = [];
      w.niveis.forEach(function (n) { n.picks.forEach(function (p) { if (cats.indexOf(p[0]) < 0 && WORLDS.worldOfCat(p[0]) === w) cats.push(p[0]); }); });
      if (w.id === 'w7') cats.push('missao');
      h += '<div class="theme"><div class="theme-h"><span class="pill" style="--c:' + w.cor + '">' + (w.index + 1) + '</span><h3>' + esc(w.nome) + '</h3></div><div class="cats">';
      cats.forEach(function (id) {
        var c = catOf(id), m = mastery(id), lc = m.done ? 'var(--ok)' : m.lab === 'Por começar' ? 'var(--muted)' : w.cor;
        h += '<button class="cat" data-act="cat" data-id="' + id + '" style="--c:' + w.cor + '">';
        h += '<div class="top"><span class="nm">' + esc(c.nome) + '</span><span class="lab" style="color:' + lc + '">' + m.lab + '</span></div>';
        h += '<div class="bar"><i style="width:' + Math.round(m.pct * 100) + '%"></i></div>';
        h += '<span class="sub">' + (m.n ? m.n + ' respondidas · ' + Math.round(m.pct * 100) + '% de acerto recente' : 'Ainda sem respostas') + '</span></button>';
      });
      h += '</div></div>';
    });
    return h;
  }
  function renderProgress() {
    var h = backBar();
    var acc = S.total ? Math.round(S.right / S.total * 100) + '%' : '–';
    h += '<div class="stack page-head"><h1>O teu progresso</h1>';
    h += '<p class="muted">A mestria de cada conceito conta as tuas últimas 10 respostas a esse conceito, em qualquer modo.</p></div>';
    h += '<section class="card" style="margin-top:20px;"><div class="stats rep-stats">';
    h += '<div class="stat"><b>' + S.total + '</b><span>respostas</span></div>';
    h += '<div class="stat"><b>' + acc + '</b><span>precisão</span></div>';
    h += '<div class="stat"><b>' + totalStars() + '/' + maxStars() + '</b><span>estrelas</span></div>';
    h += '<div class="stat"><b>' + bossesBeaten() + '/' + WORLDS.LIST.length + '</b><span>bosses</span></div>';
    h += '</div></section>';

    // Concepts to train: most wrong recently, with at least 3 answers
    var weak = [];
    WORLDS.LIST.forEach(function (w) { WORLDS.conceptsOf(w).forEach(function (id) { var s = conceptStat(id); if (s.n >= 3 && s.pct < 0.7) weak.push({ id: id, s: s, w: w }); }); });
    weak.sort(function (a, b) { return a.s.pct - b.s.pct; });
    h += '<section class="sec"><h2>A treinar primeiro</h2>';
    if (!weak.length) h += '<div class="card"><p>' + (S.total ? 'Nenhum conceito abaixo de 70% nas respostas recentes. Continua assim!' : 'Responde a algumas perguntas e aqui aparecem os conceitos que precisam de mais treino.') + '</p></div>';
    else {
      h += '<ol class="rep-prio">';
      weak.slice(0, 5).forEach(function (x, i) {
        var c = MISC.concept(x.id), cat = conceptCat(x.id);
        h += '<li class="card rep-prio-item" style="--c:' + x.w.cor + '"><div class="rep-prio-head"><span class="rep-rank">' + (i + 1) + '</span><h3>' + esc(c.label) + '</h3><span class="muted">' + Math.round(x.s.pct * 100) + '% recente · ' + x.s.n + ' respostas</span></div>';
        h += '<p class="muted">' + esc(c.tip) + '</p><div class="row" style="gap:10px;">';
        if (cat) h += '<button class="btn primary" data-act="cc" data-cat="' + cat + '" data-id="' + x.id + '">Treinar</button>';
        if (LESSONS.has(x.id)) h += '<button class="btn ghost" data-act="lesson" data-id="' + x.id + '">Ver a lição</button>';
        h += '</div></li>';
      });
      h += '</ol>';
    }
    h += '</section>';

    WORLDS.LIST.forEach(function (w) {
      h += '<section class="sec"><h2 style="color:' + w.cor + ';">' + esc(w.nome) + ' <span class="muted" style="font-size:14px;">' + GAME_ART.icon('star', 14) + ' ' + worldStars(w) + '/' + 3 * w.niveis.length + (S.boss[w.id] ? ' · boss vencido' : '') + '</span></h2><div class="card brk">';
      WORLDS.conceptsOf(w).forEach(function (id) {
        var s = conceptStat(id), c = MISC.concept(id);
        var col = !s.n ? 'var(--muted)' : s.pct >= 0.8 ? 'var(--ok)' : s.pct >= 0.5 ? 'var(--gold)' : 'var(--bad)';
        h += '<div><span>' + esc(c ? c.label : id) + '</span><b class="mono" style="color:' + col + ';">' + (s.n ? Math.round(s.pct * 100) + '%' : '–') + '</b></div>';
      });
      h += '</div></section>';
    });
    return h;
  }

  // ---------- Question screens ----------
  function topBar() {
    var q = V.q, c = catOf(q.cat), r = V.run, h = '<div class="qtop">';
    if (r && V.confirmExit) h += '<button class="btn ghost warn" data-act="home" style="min-height:40px;padding:8px 16px;">' + icon('arrow_left') + ' Sair e perder esta ronda?</button>';
    else h += '<button class="btn ghost" data-act="home" style="min-height:40px;padding:8px 16px;">' + icon('arrow_left') + ' ' + (r ? 'Sair' : 'Voltar') + '</button>';
    h += '<div class="row" style="align-items:center;">';
    if (r) {
      h += '<span class="hearts" role="img" aria-label="' + plural(r.hearts, 'coração', 'corações') + '">';
      for (var hi = 0; hi < HEARTS; hi++) h += '<span class="heart' + (r.lostHeart && V.done && hi === r.hearts ? ' just-lost' : '') + '">' + GAME_ART.icon(hi < r.hearts ? 'heart' : 'heart_off', 20) + '</span>';
      h += '</span>';
      if (r.type === 'level') h += '<span class="chip mono">' + Math.min(r.i + 1, Q_PER_LEVEL) + ' / ' + Q_PER_LEVEL + '</span>';
    } else {
      h += '<div class="mini-mascot"><div style="width:24px;height:24px;">' + PIXEL_ASSETS.renderPixelAvatar(S.avatar, 24) + '</div><span>' + esc(S.avatar.name) + '</span></div>';
      if (V.streak >= 3) h += '<span class="streak-badge"><span class="flame-icon">' + icon('aura_flame') + '</span> ' + V.streak + ' seguidas!</span>';
      h += '<span class="chip">' + V.sess.ok + ' / ' + V.sess.n + ' certas</span>';
    }
    h += '</div></div>';
    if (r && r.type === 'level') {
      var okN = r.marks.filter(Boolean).length, answered = r.i + (V.done ? 1 : 0);
      h += '<div class="level-dots" role="img" aria-label="Pergunta ' + Math.min(r.i + 1, Q_PER_LEVEL) + ' de ' + Q_PER_LEVEL + ': ' + plural(okN, 'certa', 'certas') + ', ' + plural(answered - okN, 'errada', 'erradas') + '">';
      for (var i = 0; i < Q_PER_LEVEL; i++) h += '<i class="' + (i < r.i || (i === r.i && V.done) ? (r.marks[i] ? 'ok' : 'no') : i === r.i ? 'cur' : '') + '"></i>';
      h += '</div>';
    }
    if (r && r.type === 'boss') h += bossBarHTML();
    var w = WORLDS.worldOfCat(q.cat);
    h += '<div class="qhead"><span class="pill" style="--c:' + worldColor(q.cat) + '">' + (w ? esc(w.nome) : 'Mix') + '</span>';
    h += '<span class="muted" style="font-weight:700;font-size:14.5px;">' + esc(r && r.type === 'level' ? WORLDS.level(r.lv).nome : c.nome) + '</span>';
    if (V.mode === 'erros') h += '<span class="chip" style="font-size:12px;background:var(--badbg);color:var(--bad-ink);border-color:rgba(239,68,68,0.2);">Revisão de erro</span>';
    if (r && r.type === 'level' && !V.done) h += '<button class="btn ghost hint-btn" data-act="hint"' + (r.hintOpen ? ' aria-disabled="true"' : '') + '>' + icon('bulb', 16) + (r.hintOpen ? ' Pista usada' : ' Pista (custa 1 ' + GAME_ART.icon('star', 12) + ' no fim)') + '</button>';
    else if (r && r.type === 'boss' && !V.done && (!r.bossHint || r.hintOpen)) h += '<button class="btn ghost hint-btn" data-act="hint"' + (r.hintOpen ? ' aria-disabled="true"' : '') + '>' + icon('bulb', 16) + (r.hintOpen ? ' Pista usada' : ' Pista (só 1 por luta)') + '</button>';
    h += '</div>';
    if (r && r.hintOpen && !V.done) {
      var cc = MISC.concept(q.concept);
      var said = r.hintMsg ? '<b>' + esc(r.hintMsg) + '</b> ' : '';
      if (cc || said) h += '<div class="hint-box">' + icon('bulb', 16) + ' <span>' + said + (cc ? esc(cc.tip) : '') + '</span></div>';
    }
    return h;
  }
  function bossBarHTML() {
    var r = V.run, w = WORLDS.world(r.w), pct = Math.round(r.hp / r.max * 100), h = '<div class="boss-bar card' + (r.hit && V.done ? ' hit' : '') + '">';
    h += '<span class="boss-art">' + GAME_ART.boss(w.sprite, 56, { hurt: r.hit && V.done }) + '</span>';
    h += '<div class="boss-info"><b>' + esc(w.boss.nome) + '</b>';
    if (r.stage !== undefined) h += '<span class="muted">' + esc(WORLDS.MISSAO[r.stage].nome) + '</span>';
    h += '<div class="hp" role="progressbar" aria-label="Vida do boss" aria-valuenow="' + r.hp + '" aria-valuemin="0" aria-valuemax="' + r.max + '"><i style="width:' + pct + '%"></i></div>';
    h += '<span class="mono hp-txt">' + r.hp + ' / ' + r.max + ' PV</span></div></div>';
    if (r.stage !== undefined && r.stageIntro) h += '<div class="card stage-intro"><b>' + esc(WORLDS.MISSAO[r.stage].nome) + '</b><p class="muted">' + esc(WORLDS.MISSAO[r.stage].texto) + '</p></div>';
    return h;
  }
  function nextBtn() {
    var r = V.run, label = 'Seguinte';
    if (r && r.type === 'level' && (r.hearts <= 0 || r.i + 1 >= Q_PER_LEVEL)) label = 'Ver o resultado';
    if (r && r.type === 'boss' && (r.hearts <= 0 || r.hp <= 0)) label = 'Ver o resultado';
    return '<div class="row" style="margin-top:14px;"><button class="btn primary" data-act="next" id="nextbtn">' + label + ' ' + icon('arrow_right') + '</button><span class="hint">ou prime <kbd>Enter</kbd></span></div>';
  }
  function whyBox(q, ok) {
    var h = '<div class="fb-why-box"><div class="fb-why-title">' + icon('info') + ' Explicação:</div><p style="line-height:1.6;margin:0;">' + esc(q.why) + '</p>';
    if (!ok && LESSONS.has(q.concept)) h += '<button class="linkbtn lesson-link" data-act="lesson" data-id="' + q.concept + '">' + icon('book', 14) + ' Rever a lição: ' + esc(LESSONS.get(q.concept).titulo) + '</button>';
    return h + '</div>';
  }
  function fbHead(ok, okTxt, badTxt) {
    return '<div class="row" style="gap:10px;align-items:center;"><span class="fb-badge ' + (ok ? 'good' : 'bad') + '">' + (ok ? icon('check') + ' ' + okTxt : icon('cross') + ' ' + badTxt) + '</span><h3 style="margin:0;">' + GEN.pick(ok ? YES : NO) + '</h3></div>' + stakesLine();
  }
  // What the answer cost or won in a level or boss, said in words (the feedback is a live region)
  function stakesLine() {
    var r = V.run;
    if (!r || !V.done) return '';
    if (r.lostHeart) return '<p class="fb-stakes">' + GAME_ART.icon('heart_off', 16) + ' <span>−1 coração · ' + (r.hearts > 0 ? (r.hearts === 1 ? 'resta 1' : 'restam ' + r.hearts) : 'ficaste sem corações') + '</span></p>';
    if (r.type === 'boss' && r.hit) return '<p class="fb-stakes hit"><span>' + esc(WORLDS.world(r.w).boss.nome) + ' perdeu 1 PV · ' + (r.hp > 0 ? 'restam ' + r.hp : 'derrotado!') + '</span></p>';
    return '';
  }
  function renderQ() {
    var q = V.q, h = topBar() + '<div class="qcard card" style="margin-top:16px;">';
    h += '<p class="qprompt">' + esc(q.prompt) + '</p>';
    if (q.files) h += filesHTML(q.files);

    if (q.kind === 'mc') {
      if (q.code) h += codeHTML(q.code);
      if (q.target !== undefined && !q.code) h += '<div class="target"><span class="lbl">Resultado no ecrã</span><pre class="mono">' + esc(q.target) + '</pre></div>';
      var mono = !!(q.code || q.mono || q.target !== undefined) && q.cat !== 'turtle' || /^[\(\[\{]|^<class|^Dá erro|^dict_|\n/.test(q.opts[q.ans]);
      h += '<div class="opts" role="group" aria-label="Opções de resposta">';
      q.opts.forEach(function (o, i) {
        var cls = 'opt' + (mono ? ' mono' : '');
        var gone = !V.done && (V.elim || []).indexOf(i) >= 0;
        if (V.done) cls += i === q.ans ? ' right' : i === V.pick ? ' wrong' : ' dim';
        else if (gone) cls += ' gone';
        h += '<button class="' + cls + '" data-act="opt" data-i="' + i + '"' + (V.done || gone ? ' aria-disabled="true"' : '') + (gone ? ' aria-label="Opção ' + (i + 1) + ' eliminada pela pista"' : '') + '><span class="k">' + (i + 1) + '</span><span class="t">' + esc(o) + '</span></button>';
      });
      h += '</div>';
      if (!V.done) h += '<span class="hint">Dica: responde com as teclas <kbd>1</kbd>–<kbd>' + q.opts.length + '</kbd> ou clicando na opção.</span>';
      else {
        var ok = V.pick === q.ans;
        h += '<div class="fb ' + (ok ? 'good' : 'bad') + '" role="status">' + fbHead(ok, 'Resposta certa!', 'Resposta errada');
        if (!ok) h += '<div style="font-size:15px;margin-top:2px;">A resposta certa é: <span class="ans">' + esc(q.opts[q.ans]) + '</span></div>';
        h += whyBox(q, ok) + '</div>' + nextBtn();
      }
    } else if (q.kind === 'input' || q.kind === 'fill') {
      if (q.code) h += codeHTML(q.code);
      if (q.kind === 'fill') h += '<div class="target"><span class="lbl">Resultado pretendido no ecrã</span><pre class="mono">' + esc(q.target) + '</pre></div>';
      var one = q.kind === 'fill' || q.format === 'count' || q.numeric;
      var ph = q.kind === 'fill' ? 'Escreve a linha em falta' : q.format === 'count' ? 'Um número' : 'Escreve o que aparece no ecrã, linha a linha';
      if (one) h += '<input id="answer" class="answer mono" autocomplete="off" spellcheck="false" placeholder="' + ph + '" value="' + esc(V.answer) + '"' + (V.done ? ' readonly' : '') + '>';
      else h += '<textarea id="answer" class="answer mono" rows="' + Math.min(8, Math.max(2, (q.answer || '').split('\n').length + 1)) + '" spellcheck="false" placeholder="' + ph + '"' + (V.done ? ' readonly' : '') + '>' + esc(V.answer) + '</textarea>';
      if (!V.done) h += '<div class="row"><button class="btn primary" data-act="submit">Verificar</button><span class="hint">' + (q.kind === 'fill' ? 'Sem a indentação. Prime <kbd>Enter</kbd> para verificar.' : one ? 'Prime <kbd>Enter</kbd> para verificar.' : 'Os espaços no fim das linhas não contam.') + '</span></div>';
      else {
        var good = V.res && V.res.ok;
        h += '<div class="fb ' + (good ? 'good' : 'bad') + '" role="status">' + fbHead(good, 'Certo!', 'Ainda não');
        if (!good) {
          if (q.kind === 'fill') {
            h += '<div style="font-size:15px;">Uma linha certa: <span class="ans mono">' + esc(q.answer) + '</span></div>';
            if (V.res && V.res.out !== undefined && V.res.out !== null) h += '<div class="muted" style="font-size:14px;">Com a tua linha, o programa mostraria: <pre class="mono inline-out">' + esc(V.res.out || '(nada)') + '</pre></div>';
          } else h += '<div style="font-size:15px;">A resposta certa:</div><pre class="mono ans-block">' + esc(q.answer) + '</pre>';
        }
        h += whyBox(q, good) + '</div>' + nextBtn();
      }
    } else if (q.kind === 'order') {
      var used = V.order;
      h += '<div class="stack" style="gap:8px"><span class="eyebrow">A tua montagem de código</span><div class="zone dest">';
      if (!used.length) h += '<span class="empty">Toca nas linhas de baixo pela ordem certa.</span>';
      used.forEach(function (id, i) {
        var p = byPiece(q, id), st = V.done ? (q.solution[i] === id ? ' ok' : ' no') : '';
        h += '<button class="piece' + st + '" data-act="unpick" data-id="' + id + '"' + (V.done ? ' aria-disabled="true"' : '') + '><span class="n">' + (i + 1) + '</span><span class="c">' + pieceHTML(p.text) + '</span></button>';
      });
      h += '</div></div>';
      if (!V.done) {
        h += '<div class="stack" style="gap:8px"><span class="eyebrow">Linhas disponíveis</span><div class="zone">';
        q.pieces.forEach(function (p) { if (used.indexOf(p.id) < 0) h += '<button class="piece" data-act="pickp" data-id="' + p.id + '"><span class="n">+</span><span class="c">' + pieceHTML(p.text) + '</span></button>'; });
        h += '</div></div><div class="row" style="margin-top:8px;">';
        h += '<button class="btn primary" data-act="check"' + (used.length ? '' : ' disabled') + '>Verificar a ordem</button>';
        h += '<button class="btn ghost" data-act="clear"' + (used.length ? '' : ' disabled') + '>Limpar</button>';
        h += '<span class="hint">A indentação tracejada mostra os blocos.</span></div>';
      } else {
        var right = V.res && V.res.ok;
        h += '<div class="fb ' + (right ? 'good' : 'bad') + '" role="status">' + fbHead(right, 'Sequência certa!', 'Sequência errada');
        if (!right) h += '<p style="margin-top:8px;font-weight:700;">A estrutura certa:</p>' + codeHTML(q.sol);
        h += whyBox(q, right) + '</div>' + nextBtn();
      }
    } else {
      // Self-assessed handwriting
      if (q.code) h += codeHTML(q.code);
      h += '<textarea id="draft" spellcheck="false" placeholder="Escreve aqui a tua solução em Python. Experimenta sem olhar para a solução: é assim que se aprende a escrever código do zero."' + (V.selfOpen ? ' readonly' : '') + '>' + esc(V.draft || '') + '</textarea>';
      if (!V.selfOpen) h += '<div class="row"><button class="btn primary" data-act="reveal">Ver a solução</button><span class="hint">Escreve primeiro o teu esboço.</span></div>';
      else {
        h += '<div class="stack"><span class="eyebrow">Solução sugerida</span>' + codeHTML(q.sol) + '</div>';
        if (q.checklist) h += '<ul class="checklist">' + q.checklist.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
        h += '<div class="fb-why-box" style="margin-top:12px;"><div class="fb-why-title">' + icon('info') + ' Explicação:</div><p style="line-height:1.6;margin:0;">' + esc(q.why) + '</p></div>';
        if (!V.done) {
          h += '<p style="font-weight:700;font-size:16px;margin-top:12px;">Compara a tua solução com a sugerida e com a lista acima:</p>';
          h += '<div class="selfgrade"><button class="btn g1" data-act="grade" data-v="1">Acertei</button><button class="btn g2" data-act="grade" data-v="0.5">Quase (faltou um pormenor)</button><button class="btn g3" data-act="grade" data-v="0">Preciso de rever</button></div>';
        } else {
          var isOk = V.grade === 1, isPart = V.grade === 0.5;
          h += '<div class="fb ' + (isOk ? 'good' : isPart ? 'neutral' : 'bad') + '" role="status"><div class="row" style="gap:10px;align-items:center;">';
          h += '<span class="fb-badge ' + (isOk ? 'good' : 'bad') + '">' + (isOk ? icon('check') + ' Certo!' : isPart ? icon('lightning', 12) + ' Quase' : icon('cross') + ' A rever') + '</span>';
          h += '<h3 style="margin:0;">' + (isOk ? 'Excelente! Registado como acerto.' : isPart ? 'Bom esforço! Conta como meio acerto.' : 'Sem problema! Fica guardado em Rever Erros.') + '</h3></div>' + stakesLine() + '</div>' + nextBtn();
        }
      }
    }
    h += '</div>';
    return h;
  }

  // ---------- End of a level or boss ----------
  function renderEnd() {
    var r = V.run, h = '', w = WORLDS.world(r.type === 'level' ? WORLDS.level(r.lv).world : r.w);
    if (r.type === 'level') {
      var n = WORLDS.level(r.lv), won = r.hearts > 0;
      h += '<div class="end card' + (won ? ' won' : ' lost') + '" style="--wc:' + w.cor + '">';
      h += '<h1>' + esc(n.nome) + '</h1><p class="page-meta" style="color:' + w.cor + ';">' + esc(w.nome) + ' · Nível ' + (n.index + 1) + '</p>';
      if (won) {
        h += '<div class="end-stars">' + GAME_ART.stars(r.stars, 48) + '</div>';
        h += '<h2>' + (r.stars === 3 ? 'Perfeito!' : r.stars === 2 ? 'Muito bem!' : 'Nível passado!') + '</h2>';
        h += '<p class="muted">' + (Q_PER_LEVEL - r.errors) + ' de ' + Q_PER_LEVEL + ' certas' + (r.hints ? ' · ' + plural(r.hints, 'pista usada', 'pistas usadas') : '') + ' · +' + r.bonus + ' XP de bónus' + (r.best > r.stars ? ' · o teu recorde continua a ser ' + r.best + ' estrelas' : '') + '</p>';
        if (r.unlocked) h += '<p class="end-unlock">' + icon('star') + ' ' + esc(r.unlocked) + '</p>';
      } else {
        var right = r.marks.filter(Boolean).length, asked = r.marks.length;
        h += '<div class="end-mascot"><span class="pixel-avatar-svg">' + PIXEL_ASSETS.renderPixelAvatar(S.avatar, 64) + '</span><p class="speech-bubble">' + esc(lostLine(right, asked)) + '</p></div>';
        h += '<h2>Acertaste ' + right + ' de ' + asked + '</h2>';
        h += '<p class="muted">Os corações acabaram antes do fim. As perguntas são novas em cada tentativa.</p>';
      }
      h += '<div class="row" style="gap:12px;justify-content:center;margin-top:18px;">';
      var nx = nextStep();
      if (won) {
        if (nx) h += '<button class="btn primary" data-act="' + (nx.kind === 'level' ? 'level' : 'boss') + '" data-id="' + nx.id + '">' + (nx.kind === 'level' ? 'Próximo: ' + esc(WORLDS.level(nx.id).nome) : 'Enfrentar ' + esc(nx.w.boss.nome)) + ' ' + icon('arrow_right') + '</button>';
        h += '<button class="btn ' + (nx ? 'ghost' : 'primary') + '" data-act="begin" data-id="' + n.id + '">Repetir</button>';
        levelConcepts(n).forEach(function (id) { if (LESSONS.has(id)) h += '<button class="btn ghost" data-act="lesson" data-id="' + id + '">Lição: ' + esc(LESSONS.get(id).titulo) + '</button>'; });
      } else {
        h += '<button class="btn primary" data-act="begin" data-id="' + n.id + '">Tentar outra vez</button>';
        var weak = mostMissed(r.wrong) || levelConcepts(n)[0], weakCat = weak && conceptCat(weak), wc = MISC.concept(weak);
        if (weakCat) h += '<button class="btn ghost" data-act="cc" data-cat="' + weakCat + '" data-id="' + weak + '">Treinar: ' + esc(wc ? wc.label : 'este conceito') + '</button>';
        if (LESSONS.has(weak)) h += '<button class="btn ghost" data-act="lesson" data-id="' + weak + '">Ler a lição</button>';
      }
      h += '<button class="btn ghost" data-act="home">Mapa</button></div></div>';
    } else {
      var beat = r.hp <= 0;
      h += '<div class="end card' + (beat ? ' won' : ' lost') + '" style="--wc:' + w.cor + '">';
      h += '<h1>' + esc(w.boss.nome) + '</h1><p class="page-meta" style="color:' + w.cor + ';">' + esc(w.nome) + ' · Boss</p>';
      h += '<div class="end-stars">' + GAME_ART.boss(w.sprite, 96, { dim: beat }) + '</div>';
      if (beat) {
        h += '<h2>' + (w.boss.missao ? 'Missão cumprida! Os registos estão limpos.' : 'Boss derrotado!') + '</h2>';
        h += '<p class="muted">+' + r.bonus + ' XP · ' + (WORLDS.LIST[w.index + 1] ? 'Desbloqueaste ' + esc(WORLDS.LIST[w.index + 1].nome) + '!' : 'Completaste todos os mundos do Pythonica!') + '</p>';
      } else {
        h += '<h2>O boss resistiu</h2><p class="muted">Ficou com ' + r.hp + ' de ' + r.max + ' PV. Treina os níveis deste mundo e volta a desafiá-lo.</p>';
      }
      h += '<div class="row" style="gap:12px;justify-content:center;margin-top:18px;">';
      var nx2 = nextStep();
      if (beat && nx2) h += '<button class="btn primary" data-act="' + (nx2.kind === 'level' ? 'level' : 'boss') + '" data-id="' + nx2.id + '">Continuar a aventura ' + icon('arrow_right') + '</button>';
      if (!beat) h += '<button class="btn primary" data-act="fight" data-id="' + w.id + '">Desafiar outra vez</button>';
      h += '<button class="btn ghost" data-act="home">Mapa</button></div></div>';
    }
    if (r.wrong.length) {
      var count = {};
      r.wrong.forEach(function (w) { count[w.q.why] = (count[w.q.why] || 0) + 1; });
      h += '<section class="sec"><h2>Para rever (' + r.wrong.length + ')</h2>';
      Object.keys(count).forEach(function (why) {
        if (count[why] > 1) h += '<div class="rev-common"><b>A ideia em comum</b> <span class="muted">(explica ' + count[why] + ' destas)</span><p>' + esc(why) + '</p></div>';
      });
      r.wrong.forEach(function (w) { h += wrongHTML(w.q, w.mine, count[w.q.why] > 1); });
      h += '</section>';
    }
    return h;
  }
  // A kind word from the mascot after a lost level, based on how far the student got
  function lostLine(right, asked) {
    if (!right) return 'Começar custa a todos. Lê a lição comigo e tentamos outra vez.';
    if (asked - right <= 3 && right >= 3) return 'Estiveste mesmo perto! Mais uma tentativa e passas.';
    return 'Já tens ' + right + (right === 1 ? ' certa' : ' certas') + '. Vamos ver as que faltaram.';
  }
  // The concept the student missed most in this run
  function mostMissed(wrong) {
    var c = {}, best = null;
    wrong.forEach(function (w) { var k = w.q.concept; if (!k) return; c[k] = (c[k] || 0) + 1; if (!best || c[k] > c[best]) best = k; });
    return best;
  }
  function wrongHTML(q, mine, sharedWhy) {
    var h = '<div class="rev"><p style="font-weight:700;font-size:16px;">' + esc(q.prompt) + '</p>';
    if (q.files) h += filesHTML(q.files);
    if (q.code && q.kind !== 'order') h += codeHTML(q.code);
    if (q.target !== undefined && (q.kind === 'fill' || !q.code)) h += '<div class="target"><span class="lbl">' + (q.kind === 'fill' ? 'Resultado pretendido no ecrã' : 'Resultado no ecrã') + '</span><pre class="mono">' + esc(q.target) + '</pre></div>';
    var ans = q.kind === 'mc' ? q.opts[q.ans] : q.kind === 'order' || q.kind === 'self' ? null : q.answer;
    var mineHTML = mine && mine.trim() ? '<div><div class="lbl">A tua resposta</div><div class="mono mine rev-ans">' + esc(mine) + '</div></div>' : '';
    if (ans !== null && ans !== undefined) h += '<div class="rev-pair">' + mineHTML + '<div><div class="lbl">Resposta certa</div><div class="mono good rev-ans">' + esc(ans) + '</div></div></div>';
    if (q.kind === 'order' || q.kind === 'self') h += (mineHTML ? '<div class="rev-pair">' + mineHTML + '</div>' : '') + '<div><div class="lbl">Solução</div>' + codeHTML(q.sol) + '</div>';
    if (!sharedWhy) h += '<p class="muted" style="line-height:1.5;">' + esc(q.why) + '</p>';
    if (LESSONS.has(q.concept)) h += '<button class="linkbtn" data-act="lesson" data-id="' + q.concept + '">' + icon('book', 14) + ' Lição: ' + esc(LESSONS.get(q.concept).titulo) + '</button>';
    return h + '</div>';
  }

  // ---------- Render ----------
  function render() {
    var s = V.screen;
    app.innerHTML = s === 'home' ? renderHome() : s === 'lesson' ? renderLesson() : s === 'book' ? renderBook() : s === 'train' ? renderTrain() :
      s === 'progress' ? renderProgress() : s === 'end' ? renderEnd() : s === 'bossintro' ? renderBossIntro() : renderQ();
    updateNavAvatar();
    setScene();
    if (s === 'home') Array.prototype.forEach.call(app.querySelectorAll('.trail'), function (t) {
      var here = t.querySelector('.node.open') || t.querySelector('li.done:last-of-type .node');
      if (here && t.scrollWidth > t.clientWidth) t.scrollLeft = here.parentNode.offsetLeft - (t.clientWidth - here.parentNode.offsetWidth) / 2;
    });
    if (s === 'bossintro') { var fb = app.querySelector('[data-act="fight"]'); if (fb) fb.focus({ preventScroll: true }); }
    var nb = document.getElementById('nextbtn');
    if (nb) { nb.focus({ preventScroll: true }); revealFeedback(nb); }
    // On touch screens, focusing the box would open the keyboard over the code: let the student tap it
    else if (s === 'q' && !V.done && !TOUCH) { var a = document.getElementById('answer'); if (a && !a.readOnly) a.focus({ preventScroll: true }); }
    var fx = pendingFx; pendingFx = [];
    fx.forEach(function (fn) { fn(); });
  }
  // After answering, bring the feedback and the next button into view when they landed below the fold
  function revealFeedback(nb) {
    var fb = app.querySelector('.fb');
    if (!fb) return;
    var vh = window.innerHeight, fr = fb.getBoundingClientRect(), nr = nb.getBoundingClientRect();
    if (nr.bottom <= vh - 8 && fr.top >= 0) return;
    var by = Math.min(fr.top - 16, nr.bottom - vh + 24);
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: by, behavior: still ? 'auto' : 'smooth' });
  }
  // The backdrop takes the colour of the world the student is in (or heading to, on the map)
  function sceneWorld() {
    var s = V.screen, r = V.run;
    if (r) return WORLDS.world(r.type === 'level' ? WORLDS.level(r.lv).world : r.w);
    if (s === 'lesson' && V.lessonFor) return WORLDS.world(WORLDS.level(V.lessonFor).world);
    if (s === 'bossintro' && V.bossFor) return WORLDS.world(V.bossFor);
    if (s === 'home') { var st = nextStep(); return st ? st.w : WORLDS.LIST[WORLDS.LIST.length - 1]; }
    return null;
  }
  function setScene() {
    var w = sceneWorld();
    document.documentElement.style.setProperty('--scene', w ? w.cor : 'var(--primary)');
  }
  function show(screen) {
    V.screen = screen; render(); window.scrollTo({ top: 0, behavior: 'smooth' });
    // Screen readers hear the new screen: focus its heading unless render() already placed focus
    if (!app.contains(document.activeElement)) {
      var t = app.querySelector('h1, .qprompt');
      if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    }
  }

  // ---------- Question flow ----------
  function remember(q) {
    V.recent.push(sig(q)); if (V.recent.length > 30) V.recent.shift();
    V.hashes.push(q.hash); if (V.hashes.length > 60) V.hashes.shift();
  }
  function build(cat, opts) {
    var o = { kinds: KINDS, legacy: true, avoid: { hashes: V.hashes } };
    for (var k in opts) o[k] = opts[k];
    var q = GEN.make(cat, o);
    if (!q && opts.level) { delete o.level; q = GEN.make(cat, o); }
    if (!q && opts.concept) { delete o.concept; q = GEN.make(cat, o); }
    if (!q) q = GEN.make(cat);
    if (q) remember(q);
    return q;
  }
  // The warm-up of every level asks to recognise (multiple choice, ordering), not to write:
  // the first two questions everywhere, and the first three in the first world.
  var GENTLE = ['mc', 'order'];
  function gentleKinds(n, i) {
    var warm = i < (WORLDS.world(n.world).index === 0 ? 3 : 2);
    var ks = (n.kinds || KINDS).filter(function (k) { return GENTLE.indexOf(k) >= 0; });
    return warm && ks.length ? ks : null;
  }
  function questionForLevel(r) {
    var n = WORLDS.level(r.lv), p = n.picks[(r.i + r.offset) % n.picks.length], kinds = n.kinds || KINDS;
    var soft = gentleKinds(n, r.i);
    if (soft) {
      var q = GEN.make(p[0], { kinds: soft, legacy: true, avoid: { hashes: V.hashes }, concept: p[1], level: RAMP[r.i] });
      // GEN.make drops the concept when no template has it in these formats: then use the level's usual formats
      if (q && q.concept === p[1]) { remember(q); return q; }
    }
    return build(p[0], { concept: p[1], level: RAMP[r.i], kinds: kinds });
  }
  function questionForBoss(r) {
    var w = WORLDS.world(r.w);
    if (w.boss.missao) {
      var dmg = r.max - r.hp, st = Math.min(3, Math.floor(dmg / 2)), id = WORLDS.MISSAO[st].tpl[dmg % 2], t = GEN.template(id);
      r.stageIntro = r.stage !== st;
      r.stage = st;
      var fmts = t.formats.filter(function (f) { return KINDS.indexOf(GEN.KIND[f]) >= 0; });
      var q = null;
      for (var a = 0; a < 6 && !q; a++) q = GEN.makeFrom(id, 'b' + Date.now().toString(36) + a + Math.floor(Math.random() * 1e6).toString(36), GEN.pick(fmts), { legacy: true });
      if (q) remember(q);
      return q;
    }
    var picks = [];
    w.niveis.forEach(function (n) { n.picks.forEach(function (p) { if (p[0] !== 'papel') picks.push(p); }); });
    var p = GEN.pick(picks), lv = r.hp <= 3 ? 3 : GEN.pick([2, 3]);
    // The opening blow of a fight is recognition (multiple choice or ordering), never a blank box
    if (!r.asked++) {
      var q0 = GEN.make(p[0], { kinds: GENTLE, legacy: true, avoid: { hashes: V.hashes }, concept: p[1], level: lv });
      if (q0 && q0.concept === p[1]) { remember(q0); return q0; }
    }
    return build(p[0], { concept: p[1], level: lv });
  }
  function resetAnswer() { V.elim = []; V.confirmExit = false; V.done = false; V.pick = null; V.order = []; V.selfOpen = false; V.grade = null; V.draft = ''; V.answer = ''; V.res = null; }
  function nextQ() {
    var r = V.run;
    releaseCelebrations();
    if (r && V.done) {
      if (r.type === 'level') { r.i++; if (r.hearts <= 0 || r.i >= Q_PER_LEVEL) return finishRun(); }
      else if (r.hearts <= 0 || r.hp <= 0) return finishRun();
      r.hintOpen = false;
    }
    resetAnswer();
    if (r) V.q = r.type === 'level' ? questionForLevel(r) : questionForBoss(r);
    else if (V.mode === 'erros') {
      var errs = S.errs;
      if (!errs.length) { launchConfetti('grand'); toast('Todos os erros foram resolvidos! Parabéns!'); return home(); }
      var pool = errs.filter(function (e) { return sig(e) !== (V.q ? sig(V.q) : ''); });
      V.q = JSON.parse(JSON.stringify(GEN.pick(pool.length ? pool : errs)));
      if (V.q.kind === 'mc' && V.q.format !== 'bug') { var right = V.q.opts[V.q.ans]; V.q.opts = GEN.shuffle(V.q.opts); V.q.ans = V.q.opts.indexOf(right); }
      if (V.q.kind === 'order') V.q.pieces = GEN.shuffle(V.q.pieces);
    } else if (V.mode === 'mix') V.q = build(GEN.pick(GEN.CATS.filter(function (c) { return c.id !== 'papel' && c.id !== 'missao'; })).id, {});
    else if (V.mode === 'cc') V.q = build(V.cat, { concept: V.concept });
    else V.q = build(V.cat, {});
    if (!V.q) { toast('Não foi possível gerar uma pergunta. Tenta outra vez.'); return home(); }
    show('q');
  }
  function start(mode, cat, concept) {
    SFX.click();
    V.mode = mode; V.cat = cat || null; V.concept = concept || null; V.streak = 0; V.sess = { n: 0, ok: 0 }; V.q = null; V.run = null; resetAnswer();
    nextQ();
  }
  function openLevel(id) {
    var n = WORLDS.level(id);
    if (!n || !levelUnlocked(n)) return;
    var todo = levelConcepts(n).filter(function (c) { return LESSONS.has(c) && !S.seen[c]; });
    if (todo.length) { SFX.open(); V.lessonFor = id; return show('lesson'); }
    beginLevel(id);
  }
  function beginLevel(id) {
    var n = WORLDS.level(id);
    levelConcepts(n).forEach(function (c) { if (LESSONS.has(c)) S.seen[c] = 1; });
    save();
    SFX.click();
    V.mode = 'level'; V.streak = 0; V.sess = { n: 0, ok: 0 }; V.q = null; resetAnswer();
    V.run = { type: 'level', lv: id, i: 0, hearts: HEARTS, errors: 0, hints: 0, hintOpen: false, marks: [], wrong: [], offset: Math.floor(Math.random() * n.picks.length) };
    nextQ();
  }
  // Before a fight the boss speaks and the stakes are on the table; the fight starts on "Lutar!"
  function openBoss(wid) {
    var w = WORLDS.world(wid);
    if (!w || !bossUnlocked(w)) return;
    SFX.open();
    V.bossFor = wid;
    show('bossintro');
  }
  function renderBossIntro() {
    var w = WORLDS.world(V.bossFor), b = w.boss, h = backBar();
    h += '<section class="boss-intro card" style="--wc:' + w.cor + '">';
    h += '<div class="boss-stage"><span class="boss-stage-art">' + GAME_ART.boss(w.sprite, 128) + '</span>';
    h += '<p class="speech-bubble boss-speech">' + esc(b.fala) + '</p></div>';
    h += '<div class="boss-copy"><p class="boss-where">' + esc(w.nome) + (b.missao ? ' · Missão final' : ' · Fim do mundo') + '</p><h1>' + esc(b.nome) + '</h1>';
    h += '<ul class="boss-stakes">';
    h += '<li><span class="stake-hearts">' + GAME_ART.hearts(HEARTS, HEARTS, 18) + '</span><span>Tens ' + HEARTS + ' corações. Cada erro custa um.</span></li>';
    h += '<li><span class="stake-hp">' + BOSS_HP + ' PV</span><span>' + (b.missao ? 'Quatro etapas, como num programa a sério. Cada resposta certa avança a análise.' : 'Cada resposta certa tira-lhe 1 PV. As perguntas misturam todos os níveis deste mundo.') + '</span></li>';
    h += '</ul><div class="row" style="gap:12px;"><button class="btn primary" data-act="fight" data-id="' + w.id + '">Lutar! ' + icon('arrow_right') + '</button>';
    h += '<button class="btn ghost" data-act="home">Ainda não</button></div></div></section>';
    return h;
  }
  function beginBoss(wid) {
    var w = WORLDS.world(wid);
    if (!w || !bossUnlocked(w)) return;
    SFX.click();
    V.mode = 'boss'; V.streak = 0; V.sess = { n: 0, ok: 0 }; V.q = null; resetAnswer();
    V.run = { type: 'boss', w: wid, hp: BOSS_HP, max: BOSS_HP, hearts: HEARTS, errors: 0, wrong: [], marks: [], asked: 0, bossHint: false };
    if (w.boss.missao && !S.seen.logs) { S.seen.logs = 1; save(); }
    nextQ();
  }
  function finishRun() {
    var r = V.run, w;
    V.streak = 0;
    if (r.type === 'level') {
      var n = WORLDS.level(r.lv);
      w = WORLDS.world(n.world);
      r.best = stars(r.lv);
      if (r.hearts > 0) {
        r.stars = Math.max(1, 3 - r.errors - r.hints);
        var wasBossLocked = !bossUnlocked(w), nextLv = w.niveis[n.index + 1], nextWasLocked = nextLv && !levelUnlocked(nextLv);
        S.map[r.lv] = Math.max(r.best, r.stars);
        r.bonus = r.stars * 15 + (r.best ? 0 : 20);
        if (nextWasLocked && levelUnlocked(nextLv)) r.unlocked = 'Desbloqueaste o nível ' + (nextLv.index + 1) + ': ' + nextLv.nome + '.';
        else if (wasBossLocked && bossUnlocked(w) && !S.boss[w.id]) r.unlocked = w.boss.nome + ' espera por ti no fim do mundo!';
        save();
        addXP(r.bonus);
        SFX.achievement();
        afterRender(function () { if (!FX.isCelebrating()) launchConfetti(r.stars === 3 ? 'grand' : 'streak', document.querySelector('.end-stars')); });
      } else SFX.wrong();
    } else {
      w = WORLDS.world(r.w);
      if (r.hp <= 0) {
        var first = !S.boss[w.id];
        S.boss[w.id] = S.boss[w.id] || today();
        r.bonus = first ? 100 + (w.boss.missao ? 150 : 0) : 30;
        save();
        addXP(r.bonus);
        FX.celebrate({ kind: 'trophy', title: w.boss.missao ? 'Missão cumprida!' : 'Boss derrotado!', subtitle: w.boss.nome, tier: w.boss.missao ? 'gold' : 'silver', iconHTML: GAME_ART.boss(w.sprite, 96), sound: SFX.levelUp });
      } else SFX.wrong();
    }
    checkBadges();
    save();
    show('end');
  }
  function home() {
    SFX.click();
    V.mode = null; V.run = null; V.confirmExit = false;
    show('home');
    releaseCelebrations();
  }
  // Leaving a level or boss mid-way throws the run away, so the first click only asks
  function runInProgress() {
    var r = V.run;
    return !!r && V.screen === 'q' && (r.i > 0 || V.done || (r.type === 'boss' && r.hp < r.max) || r.errors > 0);
  }

  // ---------- Answers ----------
  function after(q, val) {
    V.done = true; V.confirmExit = false;
    if (V.run) { V.run.marks[V.run.i] = val === 1; if (val < 1) V.run.wrong.push({ q: q, mine: myAnswer(q) }); }
    record(q, val);
    render();
  }
  // A hint does something for this question: removes wrong options, places the first line, or starts the function
  function useHint() {
    var r = V.run, q = V.q;
    r.hintOpen = true; r.hintMsg = '';
    if (r.type === 'boss') r.bossHint = true; else r.hints++;
    if (q.kind === 'mc') {
      var wrong = [];
      q.opts.forEach(function (o, i) { if (i !== q.ans) wrong.push(i); });
      V.elim = GEN.shuffle(wrong).slice(0, q.opts.length >= 4 ? 2 : 1);
      r.hintMsg = V.elim.length === 1 ? 'Tirei uma opção errada.' : 'Tirei ' + V.elim.length + ' opções erradas.';
    } else if (q.kind === 'order' && q.solution && q.solution.length) {
      V.order = [q.solution[0]];
      r.hintMsg = 'Pus a primeira linha no sítio.';
    } else if (q.kind === 'self' && q.sol && q.sol.length) {
      if (!V.draft || !V.draft.trim()) V.draft = q.sol[0] + '\n    ';
      r.hintMsg = 'Começa por esta linha: ' + q.sol[0];
    } else if ((q.kind === 'input' || q.kind === 'fill') && typeof q.answer === 'string' && q.answer) {
      var start = answerStart(q);
      if (start.fill && !(V.answer || '').trim()) V.answer = start.fill;
      r.hintMsg = start.msg;
    }
  }
  // The start of a typed answer: the first line of a multi-line output, the first part of a line,
  // or, for a number, how many digits it has. Never the whole answer.
  function answerStart(q) {
    var a = q.answer, lines = a.split('\n');
    if (q.kind === 'input' && lines.length > 1) return { fill: lines[0] + '\n', msg: 'Escrevi a primeira linha do resultado. Continua a partir daí.' };
    if (/^-?\d+(\.\d+)?$/.test(a.trim())) return { fill: '', msg: 'A resposta é um número com ' + plural(a.trim().replace(/\D/g, '').length, 'algarismo', 'algarismos') + '.' };
    var cut = Math.max(1, Math.min(a.length - 1, Math.ceil(a.length * 0.4)));
    // End the given part on a code boundary (after "(", ",", "=" or a space), never mid-string
    var edge = -1;
    for (var i = cut - 1; i > 0; i--) if ('(,= '.indexOf(a[i]) >= 0) { edge = i; break; }
    if (edge > 0) cut = edge + 1;
    return { fill: a.slice(0, cut), msg: (q.kind === 'fill' ? 'Comecei a linha por ti' : 'Comecei a resposta por ti') + ': falta o resto.' };
  }
  // What the student actually answered, to show beside the right answer in the review
  function myAnswer(q) {
    if (q.kind === 'mc') return V.pick !== null && V.pick !== undefined ? q.opts[V.pick] : '';
    if (q.kind === 'input' || q.kind === 'fill') return V.answer || '';
    if (q.kind === 'order') return V.order.map(function (id) { var p = byPiece(q, id); return p ? p.text : ''; }).join('\n');
    return V.draft || '';
  }
  function choose(i) {
    var q = V.q; if (V.done || q.kind !== 'mc' || (V.elim || []).indexOf(i) >= 0) return;
    V.pick = i;
    after(q, i === q.ans ? 1 : 0);
  }
  function submit() {
    var q = V.q; if (V.done || (q.kind !== 'input' && q.kind !== 'fill')) return;
    var el = document.getElementById('answer');
    V.answer = el ? el.value : V.answer;
    if (!V.answer.replace(/\s+/g, '')) { toast('Escreve uma resposta primeiro.'); return; }
    V.res = GEN.grade(q, V.answer);
    after(q, V.res.ok ? 1 : 0);
  }
  function checkOrder() {
    var q = V.q; if (V.done || !V.order.length) return;
    V.res = GEN.grade(q, V.order.slice());
    after(q, V.res.ok ? 1 : 0);
  }
  function byPiece(q, id) { for (var i = 0; i < q.pieces.length; i++) if (q.pieces[i].id === id) return q.pieces[i]; return null; }
  function selfGrade(v) { if (V.done) return; V.grade = v; after(V.q, v); }

  // Copies a code block's text (rebuilt from the rendered lines, never from HTML)
  function copyCode(btn) {
    var box = btn.closest('.code-container');
    if (!box) return;
    var txt = Array.prototype.map.call(box.querySelectorAll('.lcode'), function (l) { return l.textContent; }).join('\n');
    var done = function () { btn.textContent = 'Copiado!'; setTimeout(function () { btn.textContent = 'Copiar'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () {});
  }

  // ---------- Mascot customizer ----------
  var BASES = [
    { id: 'coder', name: 'Dev Pitónico' }, { id: 'turtle', name: 'Tartaruga' }, { id: 'mage', name: 'Feiticeira' }, { id: 'cyber', name: 'Cyberpunk' },
    { id: 'cat', name: 'Gato Coder' }, { id: 'bot', name: 'Robô IA' }, { id: 'penguin', name: 'Pinguim' }, { id: 'ghost', name: 'Fantasma' },
    { id: 'dino', name: 'Dino' }, { id: 'astro', name: 'Astronauta' }, { id: 'snake', name: 'Cobra Python' }
  ];
  var HATS = [
    { id: 'none', name: 'Sem chapéu', reqLvl: 0 }, { id: 'headphones', name: 'Fones RGB', reqLvl: 0 }, { id: 'glasses', name: 'Óculos Deal With It', reqLvl: 0 },
    { id: 'beanie', name: 'Gorro Vermelho', reqLvl: 0 }, { id: 'cap', name: 'Boné', reqLvl: 0 }, { id: 'bow', name: 'Laço', reqLvl: 0 },
    { id: 'catears', name: 'Orelhas de Gato', reqLvl: 1 }, { id: 'pirate', name: 'Chapéu Pirata', reqLvl: 1 }, { id: 'wizard', name: 'Chapéu Mágico', reqLvl: 2 },
    { id: 'party', name: 'Chapéu de Festa', reqLvl: 2 }, { id: 'crown', name: 'Coroa Real', reqLvl: 3 }, { id: 'laurel', name: 'Coroa de Louros', reqLvl: 4 },
    { id: 'halo', name: 'Auréola Dourada', reqLvl: 5 }
  ];
  var AURAS = [
    { id: 'none', name: 'Nenhuma' }, { id: 'sparkles', name: 'Estrelas Douradas' }, { id: 'flame', name: 'Chamas Pixel' }, { id: 'matrix', name: 'Chuva Matrix' },
    { id: 'hearts', name: 'Corações' }, { id: 'bubbles', name: 'Bolhas' }, { id: 'notes', name: 'Notas Musicais' }, { id: 'binary', name: 'Código Binário' },
    { id: 'snow', name: 'Neve' }, { id: 'lightning', name: 'Relâmpagos' }
  ];
  var COLORS_LIST = ['#4F46E5', '#10B981', '#EC4899', '#F97316', '#06B6D4', '#EAB308'];
  var COLOR_NAMES = { '#4F46E5': 'Índigo', '#10B981': 'Verde', '#EC4899': 'Rosa', '#F97316': 'Laranja', '#06B6D4': 'Ciano', '#EAB308': 'Amarelo' };

  function openCustomizerModal() {
    SFX.open();
    V.tempAvatar = JSON.parse(JSON.stringify(S.avatar));
    V.showCustomizer = true;
    V.customizerTab = V.customizerTab || 'base';
    var cfg = V.tempAvatar, curLvl = level(S.xp), tab = V.customizerTab;
    var h = '<div class="pixel-modal-overlay" id="modalOverlay"><div class="pixel-modal-card" id="modalCard" role="dialog" aria-modal="true" aria-labelledby="customizerTitle">';
    h += '<div class="customizer-header"><h2 id="customizerTitle">Personalizar a mascote</h2>';
    h += '<button class="icon-btn" data-act="close-customizer" title="Fechar">' + icon('close') + '</button></div>';
    h += '<div class="customizer-body"><div class="customizer-preview-box">';
    h += '<div class="preview-avatar-large" id="modalPreviewAvatar">' + PIXEL_ASSETS.renderPixelAvatar(cfg, 96) + '</div>';
    h += '<div class="preview-meta"><div id="modalPreviewName" class="preview-name">' + esc(cfg.name) + '</div>';
    h += '<span class="pixel-level-badge">' + PIXEL_ASSETS.renderLevelIcon(curLvl, 18) + ' ' + esc(LEVELS[curLvl][1]) + '</span></div></div>';
    h += '<div style="display:flex;flex-direction:column;"><div class="customizer-tabs" role="tablist">';
    [['base', 'tab_base', 'Personagem'], ['hat', 'tab_hat', 'Chapéus'], ['aura', 'tab_aura', 'Auras'], ['color', 'tab_color', 'Cores']].forEach(function (t) {
      h += '<button class="customizer-tab-btn' + (tab === t[0] ? ' active' : '') + '" role="tab" id="tab-' + t[0] + '" aria-controls="panel-' + t[0] + '" aria-selected="' + (tab === t[0]) + '" tabindex="' + (tab === t[0] ? 0 : -1) + '" data-act="tab-customizer" data-tab="' + t[0] + '">' + icon(t[1]) + ' ' + t[2] + '</button>';
    });
    h += '</div>';
    h += '<div class="customizer-panel" role="tabpanel" aria-labelledby="tab-base" id="panel-base" style="' + (tab === 'base' ? '' : 'display:none;') + '"><div class="customizer-section-title">Escolhe o teu Personagem Base</div><div class="selector-grid">';
    BASES.forEach(function (b) {
      h += '<button class="select-item-btn' + (cfg.base === b.id ? ' selected' : '') + '" data-act="set-base" data-val="' + b.id + '" aria-pressed="' + (cfg.base === b.id) + '"><div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;">' + PIXEL_ASSETS.renderPixelAvatar({ base: b.id, hat: 'none', aura: 'none', color: cfg.color || '#4F46E5' }, 28) + '</div><span>' + esc(b.name) + '</span></button>';
    });
    h += '</div></div>';
    h += '<div class="customizer-panel" role="tabpanel" aria-labelledby="tab-hat" id="panel-hat" style="' + (tab === 'hat' ? '' : 'display:none;') + '"><div class="customizer-section-title">Chapéus & Acessórios</div><div class="selector-grid">';
    HATS.forEach(function (ht) {
      var locked = curLvl < ht.reqLvl;
      h += '<button class="select-item-btn' + (cfg.hat === ht.id ? ' selected' : '') + '" data-act="set-hat" data-val="' + ht.id + '" aria-pressed="' + (cfg.hat === ht.id) + '"' + (locked ? ' disabled title="Desbloqueia com o título ' + esc(LEVELS[ht.reqLvl][1]) + ' (' + LEVELS[ht.reqLvl][0] + ' XP)"' : '') + '>';
      if (locked) h += '<span class="lock-badge">' + LEVELS[ht.reqLvl][0] + ' XP</span>';
      h += '<div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;">' + icon('hat_' + ht.id, 24) + '</div><span>' + esc(ht.name) + '</span></button>';
    });
    h += '</div></div>';
    h += '<div class="customizer-panel" role="tabpanel" aria-labelledby="tab-aura" id="panel-aura" style="' + (tab === 'aura' ? '' : 'display:none;') + '"><div class="customizer-section-title">Efeito de Aura Mágica</div><div class="selector-grid">';
    AURAS.forEach(function (au) {
      h += '<button class="select-item-btn' + (cfg.aura === au.id ? ' selected' : '') + '" data-act="set-aura" data-val="' + au.id + '" aria-pressed="' + (cfg.aura === au.id) + '"><div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;">' + icon('aura_' + au.id, 24) + '</div><span>' + esc(au.name) + '</span></button>';
    });
    h += '</div></div>';
    h += '<div class="customizer-panel" role="tabpanel" aria-labelledby="tab-color" id="panel-color" style="' + (tab === 'color' ? '' : 'display:none;') + '"><div class="customizer-section-title">Cor da Roupa / Destaque</div><div class="color-swatches">';
    COLORS_LIST.forEach(function (c) { h += '<button class="color-swatch-btn' + (cfg.color === c ? ' selected' : '') + '" style="background:' + c + ';" data-act="set-color" data-val="' + c + '" aria-label="' + COLOR_NAMES[c] + '" aria-pressed="' + (cfg.color === c) + '"></button>'; });
    h += '</div></div></div></div>';
    h += '<div class="row customizer-actions">';
    h += '<button class="btn ghost" data-act="randomize-avatar" style="display:inline-flex;align-items:center;gap:6px;">' + icon('dice') + ' Aleatório</button>';
    h += '<div class="row" style="gap:10px;"><button class="btn ghost" data-act="close-customizer">Cancelar</button><button class="btn primary" data-act="save-avatar">Guardar e equipar</button></div></div>';
    h += '</div></div>';
    openModal(h, '.customizer-tab-btn.active');
  }
  function updateCustomizerLiveUI() {
    var cfg = V.tempAvatar;
    if (!cfg) return;
    var elPrev = document.getElementById('modalPreviewAvatar'), elName = document.getElementById('modalPreviewName');
    if (elPrev) elPrev.innerHTML = PIXEL_ASSETS.renderPixelAvatar(cfg, 96);
    if (elName) elName.textContent = cfg.name;
    Array.prototype.forEach.call(modalContainer.querySelectorAll('[data-act="tab-customizer"]'), function (b) {
      var id = b.getAttribute('data-tab'), on = id === V.customizerTab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
      b.setAttribute('tabindex', on ? 0 : -1);
      var p = document.getElementById('panel-' + id);
      if (p) p.style.display = on ? '' : 'none';
    });
    [['set-base', 'base'], ['set-hat', 'hat'], ['set-aura', 'aura'], ['set-color', 'color']].forEach(function (x) {
      Array.prototype.forEach.call(modalContainer.querySelectorAll('[data-act="' + x[0] + '"]'), function (b) { var on = b.getAttribute('data-val') === cfg[x[1]]; b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on); });
    });
  }

  // ---------- Events ----------
  document.addEventListener('click', function (e) {
    if (FX.isCelebrating()) return; // a celebration card is on top
    var b = e.target.closest('[data-act]');
    if (!b || b.getAttribute('aria-disabled') === 'true' || b.disabled) return;
    var a = b.getAttribute('data-act'), id = b.getAttribute('data-id');
    if (a !== 'reset') V.confirmReset = false;
    if (a === 'home' && runInProgress() && !V.confirmExit) { V.confirmExit = true; render(); return; }
    if (V.confirmExit) { V.confirmExit = false; if (a !== 'home' && V.screen === 'q') render(); }

    if (a === 'copy') copyCode(b);
    else if (a === 'level') openLevel(id);
    else if (a === 'begin') { closeModal(); beginLevel(id); }
    else if (a === 'boss') openBoss(id);
    else if (a === 'fight') beginBoss(id);
    else if (a === 'train') { SFX.click(); show('train'); }
    else if (a === 'book') { SFX.click(); V.bookOpen = null; show('book'); }
    else if (a === 'progress') { SFX.click(); show('progress'); }
    else if (a === 'lesson') openLessonModal(id);
    else if (a === 'close-modal') { SFX.click(); closeModal(); }
    else if (a === 'mix' || a === 'erros') start(a);
    else if (a === 'cat') start('cat', id);
    else if (a === 'cc') { closeModal(); start('cc', b.getAttribute('data-cat'), id); }
    else if (a === 'home') home();
    else if (a === 'opt') choose(+b.getAttribute('data-i'));
    else if (a === 'submit') submit();
    else if (a === 'next') nextQ();
    else if (a === 'hint') { if (V.run && !V.run.hintOpen) { SFX.open(); useHint(); render(); } }
    else if (a === 'pickp') { SFX.click(); V.order.push(id); render(); }
    else if (a === 'unpick') { SFX.click(); V.order = V.order.filter(function (x) { return x !== id; }); render(); }
    else if (a === 'clear') { SFX.click(); V.order = []; render(); }
    else if (a === 'check') checkOrder();
    else if (a === 'reveal') { SFX.click(); var d = document.getElementById('draft'); V.draft = d ? d.value : ''; V.selfOpen = true; render(); }
    else if (a === 'grade') selfGrade(+b.getAttribute('data-v'));
    else if (a === 'reset') {
      if (V.confirmReset) { S = fresh(); save(); V.confirmReset = false; toast('Todo o progresso foi reiniciado.'); }
      else V.confirmReset = true;
      render();
    }
    else if (a === 'tab-customizer') { SFX.click(); V.customizerTab = b.getAttribute('data-tab'); updateCustomizerLiveUI(); }
    else if (a === 'open-customizer') openCustomizerModal();
    else if (a === 'close-customizer') { SFX.click(); closeModal(); }
    else if (a === 'set-base') {
      SFX.pixelBlip();
      var val = b.getAttribute('data-val'), found = BASES.filter(function (x) { return x.id === val; })[0];
      V.tempAvatar.base = val;
      if (found) V.tempAvatar.name = found.name;
      updateCustomizerLiveUI();
    }
    else if (a === 'set-hat') { SFX.pixelBlip(); V.tempAvatar.hat = b.getAttribute('data-val'); updateCustomizerLiveUI(); }
    else if (a === 'set-aura') { SFX.pixelBlip(); V.tempAvatar.aura = b.getAttribute('data-val'); updateCustomizerLiveUI(); }
    else if (a === 'set-color') { SFX.pixelBlip(); V.tempAvatar.color = b.getAttribute('data-val'); updateCustomizerLiveUI(); }
    else if (a === 'randomize-avatar') {
      SFX.pixelBlip();
      var lv = level(S.xp), rb = GEN.pick(BASES);
      V.tempAvatar = { base: rb.id, hat: GEN.pick(HATS.filter(function (x) { return lv >= x.reqLvl; })).id, aura: GEN.pick(AURAS).id, color: GEN.pick(COLORS_LIST), name: rb.name };
      updateCustomizerLiveUI();
    }
    else if (a === 'save-avatar') {
      SFX.levelUp();
      launchConfetti('streak');
      S.avatar = JSON.parse(JSON.stringify(V.tempAvatar));
      save();
      closeModal();
      render();
      toast('Mascote ' + S.avatar.name + ' equipada!');
    }
  });

  document.getElementById('openCustomizerBtnNav').addEventListener('click', function () { openCustomizerModal(); });

  // Spell book: a lesson is rendered (and marked as read) when its <details> is opened
  app.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d.classList || !d.classList.contains('book-item') || !d.open) return;
    var id = d.getAttribute('data-lesson'), body = d.querySelector('.book-body');
    V.bookOpen = id;
    if (body && !body.innerHTML) body.innerHTML = lessonHTML(id, { train: true });
    if (!S.seen[id]) { S.seen[id] = 1; save(); var chip = d.querySelector('.chip.new'); if (chip) chip.remove(); }
  }, true);

  // Another tab changed the saved progress: adopt it, so this tab never writes back an old snapshot
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    S = load();
    if (V.screen === 'home' || V.screen === 'progress' || V.screen === 'train') render();
  });

  app.addEventListener('input', function (e) {
    if (e.target.id === 'draft') V.draft = e.target.value;
    if (e.target.id === 'answer') V.answer = e.target.value;
  });
  app.addEventListener('keydown', function (e) {
    var t = e.target;
    if ((t.id === 'draft' || (t.id === 'answer' && t.tagName === 'TEXTAREA')) && e.key === 'Tab') {
      e.preventDefault();
      var s = t.selectionStart;
      t.value = t.value.slice(0, s) + '    ' + t.value.slice(t.selectionEnd);
      t.selectionStart = t.selectionEnd = s + 4;
      if (t.id === 'draft') V.draft = t.value; else V.answer = t.value;
    }
    if (t.id === 'answer' && e.key === 'Enter' && (t.tagName === 'INPUT' || e.ctrlKey || e.metaKey) && !V.done) { e.preventDefault(); submit(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalContainer.innerHTML) { closeModal(); return; }
    if (V.screen !== 'q' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (FX.isCelebrating() || modalContainer.innerHTML) return;
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
    var q = V.q;
    if (!V.done && q.kind === 'mc' && /^[1-9]$/.test(e.key)) {
      var i = +e.key - 1;
      if (i < q.opts.length) { e.preventDefault(); choose(i); }
    } else if (V.done && e.key === 'Enter') { e.preventDefault(); nextQ(); }
  });

  // Theme and sound switches
  var themeToggle = document.getElementById('themeToggle');
  function applyTheme(th) {
    document.documentElement.setAttribute('data-theme', th);
    try { localStorage.setItem('simfreq-theme', th); } catch (e) {}
    themeToggle.innerHTML = icon(th === 'dark' ? 'sun' : 'moon', 20);
  }
  var savedTheme = 'light';
  try { savedTheme = localStorage.getItem('simfreq-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch (e) {}
  applyTheme(savedTheme);
  themeToggle.addEventListener('click', function () { SFX.click(); applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); });
  var soundToggle = document.getElementById('soundToggle');
  function updateSoundIcon(en) { soundToggle.innerHTML = icon(en ? 'sound_on' : 'sound_off', 20); soundToggle.style.opacity = en ? '1' : '0.5'; }
  updateSoundIcon(SFX.isEnabled());
  soundToggle.addEventListener('click', function () { var en = SFX.toggle(); updateSoundIcon(en); if (en) SFX.click(); toast(en ? 'Sons ativados' : 'Sons silenciados'); });

  save(); // writes the migrated save at once
  render();
})();
