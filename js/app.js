// Aplicação: estado e progresso (localStorage), gamificação, ecrãs, personalizador do avatar e eventos.
(function () {
  'use strict';
  var KEY = 'simfreq-ip-v1';
  var EXAM = new Date(2026, 9, 28);
  var COLORS = { T1: 'var(--t1)', T2: 'var(--t2)', T3: 'var(--t3)', T4: 'var(--t4)', Mix: 'var(--mix)' };
  var THEMES = [
    ['T1', 'Pensar antes de programar'], ['T2', 'Objetos e instruções'], ['T3', 'Definições e sequências'], ['T4', 'Módulos e Turtle'], ['Mix', 'Treino misto (tipo frequência)']
  ];
  var LEVELS = [
    [0, 'Primeiro print'],
    [150, 'Aprendiz de ciclos'],
    [400, 'Domadora de fatias'],
    [800, 'Mestre do return'],
    [1400, 'Guia de tartarugas'],
    [2200, 'Pronta para a frequência']
  ];
  var SIM_PLAN = [['teoria', 2], ['expr', 2], ['tipos', 2], ['cond', 2], ['range', 2], ['str', 2], ['tup', 2], ['func', 2], ['turtle', 2], ['bug', 1], ['order', 1]];
  var SIM_MIN = 40;
  var MAX_PHASES = 100; // completed simulados kept in the history/report
  var YES = ['Brilhante!', 'Exato!', 'Excelente raciocínio.', 'Acertaste em cheio!', 'Muito bem!'];
  var NO = ['Ainda não.', 'Quase lá!', 'Cuidado com a pegadinha.', 'Revê o passo a passo.'];

  var MOTIVATIONS = [
    'Lembra-te: na dúvida, traça o fluxo numa tabela de variáveis!',
    '15 minutos de simulador hoje valem mais que 2 horas de véspera.',
    'O return fora do ciclo for é o segredo para acumular o resultado.',
    'A fatia s[a:b] nunca inclui o índice b. Fim exclusivo!',
    'Um tuplo de um só elemento precisa SEMPRE de uma vírgula: (x,).',
    'Python é interpretado linha a linha: lê o código com calma.',
    'Estás a evoluir muito bem! O 20 na frequência está mais perto.'
  ];

  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fresh() {
    return {
      xp: 0,
      total: 0,
      right: 0,
      best: 0,
      day: { last: '', run: 0, top: 0 },
      cat: {},
      con: {},
      errs: [],
      badges: {},
      sims: [],
      simCur: null,
      fixed: 0,
      maxStreak: 0,
      avatar: {
        base: 'coder',
        hat: 'headphones',
        aura: 'sparkles',
        color: '#4F46E5',
        name: 'Dev Pitónico'
      }
    };
  }
  // Persisted state is untrusted (any page on the same origin can write localStorage):
  // keep only well-formed values so nothing unexpected reaches the HTML or crashes render()
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
  var ID_RE = /^[A-Za-z0-9_-]{1,32}$/;
  var CON_KEY_RE = /^([a-z]{2,12}):([a-z][a-z0-9-]{1,30})$/;
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function cleanStat(c) { return { n: num(c.n, 0), ok: num(c.ok, 0), rec: Array.isArray(c.rec) ? c.rec.map(function (v) { return num(v, 0); }).slice(-10) : [] }; }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function strList(v) { return Array.isArray(v) && v.length <= 50 && v.every(function (x) { return typeof x === 'string' && x.length <= 500; }); }
  function validQ(q) {
    if (!isObj(q) || !GEN.byId(q.cat) || typeof q.prompt !== 'string' || typeof q.why !== 'string') return false;
    if (q.prompt.length > 2000 || q.why.length > 2000) return false;
    if (q.code != null && !strList(q.code)) return false; // the generator uses null for questions without code
    if (q.kind === 'mc') return strList(q.opts) && q.opts.length > 0 && q.ans === Math.floor(q.ans) && q.ans >= 0 && q.ans < q.opts.length;
    if (q.kind === 'order') {
      return Array.isArray(q.pieces) && q.pieces.every(function (x) { return isObj(x) && ID_RE.test(x.id) && typeof x.text === 'string'; }) &&
        strList(q.solution) && q.solution.every(function (x) { return ID_RE.test(x); }) && strList(q.sol);
    }
    if (q.kind === 'self') return strList(q.sol);
    return false;
  }
  // A completed simulado (phase). Phases saved before the report existed only have { d, nota }.
  function cleanPhase(x) {
    var p = { d: x.d, nota: num(x.nota, 0) };
    if (x.n !== undefined) p.n = num(x.n, 0);
    if (isObj(x.by)) {
      p.by = {};
      for (var id in x.by) {
        var b = x.by[id];
        if (GEN.byId(id) && Array.isArray(b) && b.length === 2) p.by[id] = [num(b[0], 0), num(b[1], 0)];
      }
      p.ok = num(x.ok, 0);
      p.total = num(x.total, 0);
      p.secs = Math.max(0, num(x.secs, 0));
      p.wrong = Array.isArray(x.wrong) ? x.wrong.filter(function (w) { return isObj(w) && validQ(w.q) && typeof w.pick === 'string'; })
        .map(function (w) { return { q: w.q, pick: w.pick }; }).slice(0, 40) : [];
    }
    return p;
  }
  // The simulado in progress: its questions, the answers so far and the time spent
  function cleanSimCur(c) {
    if (!isObj(c) || !Array.isArray(c.list) || !c.list.length || c.list.length > 40 || !c.list.every(validQ)) return null;
    if (!Array.isArray(c.res) || c.res.length > c.list.length) return null;
    var res = [];
    for (var i = 0; i < c.res.length; i++) {
      var r = c.res[i];
      if (!isObj(r) || typeof r.pick !== 'string') return null;
      res.push({ pick: r.pick, ok: Math.min(1, Math.max(0, num(r.ok, 0))) });
    }
    var d = DATE_RE.test(c.d) ? c.d : today();
    // The id tells tabs apart; older saves get a deterministic one so every tab agrees on it
    var sid = typeof c.id === 'string' && /^[a-z0-9]{4,24}$/.test(c.id) ? c.id : 's' + d.replace(/-/g, '') + c.list.length;
    return { id: sid, list: c.list, res: res, secs: Math.max(0, num(c.secs, 0)), d: d };
  }
  function sanitize(o) {
    var f = fresh();
    if (!isObj(o)) return f;
    ['xp', 'total', 'right', 'best', 'fixed', 'maxStreak'].forEach(function (k) { f[k] = num(o[k], f[k]); });
    if (isObj(o.day)) f.day = { last: DATE_RE.test(o.day.last) ? o.day.last : '', run: num(o.day.run, 0), top: num(o.day.top, 0) };
    if (Array.isArray(o.sims)) {
      f.sims = o.sims.filter(function (x) { return isObj(x) && DATE_RE.test(x.d); }).map(cleanPhase).slice(-MAX_PHASES);
      // Older phases have no number: give them a permanent one, counting back from the first numbered phase
      var first = -1;
      for (var k = 0; k < f.sims.length; k++) if (f.sims[k].n) { first = k; break; }
      var base = first >= 0 ? f.sims[first].n - first : 1;
      f.sims.forEach(function (ph, i) { if (!ph.n) ph.n = Math.max(1, base + i); });
    }
    f.simCur = cleanSimCur(o.simCur);
    if (Array.isArray(o.errs)) f.errs = o.errs.filter(validQ).slice(0, 60);
    if (isObj(o.cat)) {
      for (var id in o.cat) {
        var c = o.cat[id];
        if (!GEN.byId(id) || !isObj(c)) continue;
        f.cat[id] = cleanStat(c);
      }
    }
    // Per-concept stats ("cat:concept"), used by the sub-worlds of single-category worlds
    if (isObj(o.con)) {
      for (var ck in o.con) {
        var cm = CON_KEY_RE.exec(ck);
        if (cm && GEN.byId(cm[1]) && isObj(o.con[ck])) f.con[ck] = cleanStat(o.con[ck]);
      }
    }
    if (isObj(o.badges)) for (var b in o.badges) if (ID_RE.test(b) && DATE_RE.test(o.badges[b])) f.badges[b] = o.badges[b];
    if (isObj(o.avatar)) {
      var a = o.avatar;
      if (ID_RE.test(a.base)) f.avatar.base = a.base;
      if (ID_RE.test(a.hat)) f.avatar.hat = a.hat;
      if (ID_RE.test(a.aura)) f.avatar.aura = a.aura;
      if (/^#[0-9A-Fa-f]{6}$/.test(a.color)) f.avatar.color = a.color;
      if (typeof a.name === 'string' && a.name) f.avatar.name = a.name.slice(0, 40);
    }
    return f;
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
    screen: 'home',
    mode: null,
    cat: null,
    concept: null, // sub-world concept while training one
    world: null,   // world whose map was opened
    q: null,
    done: false,
    streak: 0,
    recent: [],
    sess: { n: 0, ok: 0 },
    sim: null,
    pick: null,
    order: [],
    confirmReset: false,
    confirmDiscard: false,
    showCustomizer: false,
    tempAvatar: null,
    customizerTab: 'base'
  };

  var app = document.getElementById('app');
  var modalContainer = document.getElementById('modalContainer');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function catOf(id) { return GEN.byId(id); }
  function colorOf(id) { return COLORS[catOf(id).tema]; }
  function sig(q) { return q.prompt + '|' + (q.code || q.sol || []).join('\n'); }

  // Syntax Highlighter (One Dark)
  var CTRL = ['def', 'if', 'elif', 'else', 'for', 'while', 'in', 'return', 'break', 'continue', 'pass', 'import', 'from', 'as', 'and', 'or', 'not', 'is'];
  var DECL = ['True', 'False', 'None'];
  var BI = ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'type', 'id', 'tuple', 'abs', 'round', 'max', 'min'];
  var MODS = ['turtle', 'math', 'random', 'm'];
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

  // Gamification & Progression
  function level(xp) { var i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return i; }
  function mastery(id) { return masteryOf(S.cat[id]); }
  function masteryOf(c) {
    c = c || { n: 0, ok: 0, rec: [] };
    var rec = c.rec || [];
    var pct = rec.length ? rec.reduce(function (a, b) { return a + b; }, 0) / rec.length : 0;
    var lab = c.n < 3 ? 'Por começar' : pct < 0.5 ? 'A aprender' : (pct < 0.8 || rec.length < 10) ? 'Quase' : 'Dominado';
    // Stars over the last 10 answers: 1 from 50% (3+ answers), 2 from 70% (6+), 3 from 85% (10)
    var stars = c.n < 3 ? 0 : pct >= 0.85 && rec.length >= 10 ? 3 : pct >= 0.7 && rec.length >= 6 ? 2 : pct >= 0.5 ? 1 : 0;
    return { n: c.n, pct: pct, lab: lab, done: lab === 'Dominado', stars: stars };
  }

  // Worlds: one per theme. The sub-worlds are the theme's categories or, when the theme has a
  // single category, that category's concepts (only those with questions to train).
  var WORLDS = [
    { id: 'T1', n: '1', nome: 'Vale do Pensamento' },
    { id: 'T2', n: '2', nome: 'Ilhas dos Objetos' },
    { id: 'T3', n: '3', nome: 'Deserto das Sequências' },
    { id: 'T4', n: '4', nome: 'Montanha da Tartaruga' },
    { id: 'Mix', n: 'B', nome: 'Castelo do Mix', bonus: true }
  ];
  function worldOf(id) { for (var i = 0; i < WORLDS.length; i++) if (WORLDS[i].id === id) return WORLDS[i]; return null; }
  function themeOf(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i][0] === id) return THEMES[i][1]; return ''; }
  function subworlds(w) {
    var cats = GEN.CATS.filter(function (c) { return c.tema === w.id; });
    if (cats.length > 1) return cats.map(function (c) { return { cat: c.id, concept: null, nome: c.nome, stat: S.cat[c.id] }; });
    var cat = cats[0].id, has = {};
    GEN.templates(cat).forEach(function (t) { has[t.concept] = true; });
    return MISC.CONCEPT_ORDER.filter(function (k) { return has[k]; }).map(function (k) {
      return { cat: cat, concept: k, nome: MISC.CONCEPTS[k].label, stat: S.con[cat + ':' + k] };
    });
  }
  function starsHTML(n) {
    var h = '<span class="stars" aria-hidden="true">';
    for (var i = 0; i < 3; i++) h += '<span class="' + (i < n ? 'on' : 'off') + '">' + PIXEL_ASSETS.renderPixelIcon('star', 16) + '</span>';
    return h + '</span><span class="fx-sr">' + n + ' de 3 estrelas</span>';
  }

  var BADGES = [
    ['primeira', 'Primeiro Passo', 'Respondeste à primeira pergunta.', function () { return S.total >= 1; }],
    ['dez', 'Em Chamas', '10 respostas certas de seguida sem falhar.', function () { return S.maxStreak >= 10; }],
    ['vinte5', 'Imparável', 'Sequência lendária de 25 acertos.', function () { return S.maxStreak >= 25; }],
    ['cem', 'Centurião', 'Já respondeste a mais de 100 perguntas.', function () { return S.total >= 100; }],
    ['sim1', 'Batismo de Fogo', 'Completaste o teu primeiro simulado cronometrado.', function () { return S.sims.length >= 1; }],
    ['sim14', 'Nota de Mérito', 'Alcançaste 14 ou mais num simulado.', function () { return S.best >= 14; }],
    ['sim18', 'Quase Perfeita', 'Tiveste 18 ou mais num simulado.', function () { return S.best >= 18; }],
    ['todas', 'Exploradora', 'Praticaste todas as categorias do exame.', function () { return GEN.CATS.every(function (c) { return (S.cat[c.id] || {}).n > 0; }); }],
    ['dom3', 'Mestrado Triplo', '3 categorias com nível Dominado.', function () { return GEN.CATS.filter(function (c) { return mastery(c.id).done; }).length >= 3; }],
    ['domall', 'Mestra Suprema', 'Todas as categorias dominadas.', function () { return GEN.CATS.every(function (c) { return mastery(c.id).done; }); }],
    ['dias3', 'Foco de Ferro', 'Treinaste 3 dias consecutivos.', function () { return S.day.top >= 3; }],
    ['erros10', 'Caçadora de Erros', 'Superaste 10 erros guardados.', function () { return S.fixed >= 10; }]
  ];

  // Trophy metal for each achievement, by difficulty
  var BADGE_TIER = {
    primeira: 'bronze', sim1: 'bronze', dias3: 'bronze',
    dez: 'silver', cem: 'silver', sim14: 'silver', todas: 'silver', dom3: 'silver', erros10: 'silver',
    vinte5: 'gold', sim18: 'gold', domall: 'gold'
  };
  function tierOf(id) { return BADGE_TIER[id] || 'gold'; }

  function checkBadges() {
    BADGES.forEach(function (b) {
      if (!S.badges[b[0]] && b[3]()) {
        S.badges[b[0]] = today();
        var tier = tierOf(b[0]);
        FX.celebrate({ kind: 'trophy', title: b[1], subtitle: b[2], tier: tier, iconHTML: PIXEL_ASSETS.renderTrophy(tier, 96), sound: SFX.achievement });
      }
    });
  }

  // Effects that need the freshly rendered screen (e.g. bursting from the right answer) run after render()
  var pendingFx = [];
  function afterRender(fn) { pendingFx.push(fn); }
  function fxOrigin() { return document.querySelector('.opt.right, .fb, .selfgrade, .grade'); }
  // Streak length to show alongside the XP of the current answer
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
      // The float is decorative: screen readers still get the (visually hidden) toast.
      // Without a float (reduced motion, card on screen, origin scrolled away) the toast is shown.
      var floated = !FX.isCelebrating() && FX.floatFrom(fxOrigin(), msg, variant);
      toast(msg, floated ? 'xp xp-sr' : 'xp');
    });
    var after = level(S.xp);
    if (after > before) {
      FX.celebrate({ kind: 'level', title: 'Nível ' + (after + 1), subtitle: LEVELS[after][1], iconHTML: PIXEL_ASSETS.renderLevelIcon(after, 80), sound: SFX.levelUp });
      updateNavAvatar();
    }
  }

  function record(q, val, silent) {
    touchDay();
    var c = S.cat[q.cat] || (S.cat[q.cat] = { n: 0, ok: 0, rec: [] });
    c.n++; c.ok += val; c.rec.push(val);
    if (c.rec.length > 10) c.rec.shift();
    var ck = q.cat + ':' + q.concept;
    if (typeof q.concept === 'string' && CON_KEY_RE.test(ck)) {
      var cc = S.con[ck] || (S.con[ck] = { n: 0, ok: 0, rec: [] });
      cc.n++; cc.ok += val; cc.rec.push(val);
      if (cc.rec.length > 10) cc.rec.shift();
    }
    S.total++; S.right += val;
    V.sess.n++; V.sess.ok += val;

    if (val === 1) {
      V.streak++;
      S.maxStreak = Math.max(S.maxStreak, V.streak);
      var combo = V.streak;
      if (combo >= 3) {
        if (!silent) comboTag = combo;
        SFX.streak(combo);
        afterRender(function () { if (!FX.isCelebrating()) launchConfetti('streak', fxOrigin()); });
      } else {
        SFX.correct();
        afterRender(function () { if (FX.isCelebrating()) return; launchConfetti('single', fxOrigin()); FX.flash('good'); });
      }
    } else {
      V.streak = 0;
      SFX.wrong();
      if (val === 0) afterRender(function () { if (FX.isCelebrating()) return; FX.shake(); FX.flash('bad'); });
    }

    if (!silent) addXP(val === 1 ? 10 + Math.min(10, 2 * Math.max(0, V.streak - 2)) : val > 0 ? 5 : 0);

    var s = sig(q), at = -1;
    for (var i = 0; i < S.errs.length; i++) if (sig(S.errs[i]) === s) { at = i; break; }
    if (val === 1 && V.mode === 'erros' && at >= 0) {
      S.errs.splice(at, 1);
      S.fixed++;
    } else if (val < 1 && at < 0) {
      S.errs.unshift(q);
      if (S.errs.length > 60) S.errs.pop();
    }

    checkBadges();
    save();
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

  function daysLeft() {
    var t = new Date(); t.setHours(0, 0, 0, 0);
    return Math.round((EXAM - t) / 86400000);
  }

  function updateNavAvatar() {
    var thumb = document.getElementById('navAvatarThumb');
    var name = document.getElementById('navAvatarName');
    if (thumb) thumb.innerHTML = PIXEL_ASSETS.renderPixelAvatar(S.avatar, 24);
    if (name) name.textContent = S.avatar.name || 'Mascote';
  }

  // Screens Rendering
  function renderHome() {
    var lv = level(S.xp), cur = LEVELS[lv][0], nxt = LEVELS[lv + 1] ? LEVELS[lv + 1][0] : null;
    var pct = nxt ? Math.round((S.xp - cur) / (nxt - cur) * 100) : 100;
    var dl = daysLeft();
    var dlTxt = dl > 1 ? dl : dl === 1 ? '1' : dl === 0 ? '0' : '–';
    var dlSub = dl > 1 ? 'Dias para o exame' : dl === 1 ? 'Dia para o exame' : dl === 0 ? 'Exame hoje!' : 'Exame realizado';
    var acc = S.total ? Math.round(S.right / S.total * 100) + '%' : '–';
    var motivation = GEN.pick(MOTIVATIONS);

    var h = '';

    // Gamified Interactive Mascot Banner
    h += '<div class="mascot-banner">';
    h += '<div class="mascot-art-wrap" data-act="open-customizer" title="Clica para personalizar">';
    h += '<div class="pixel-avatar-svg">' + PIXEL_ASSETS.renderPixelAvatar(S.avatar, 60) + '</div>';
    h += '</div>';
    h += '<div class="mascot-speech">';
    h += '<div class="speech-bubble">' + esc(motivation) + '</div>';
    h += '<div class="row" style="margin-top:6px;gap:8px;">';
    h += '<span class="pixel-level-badge">' + PIXEL_ASSETS.renderLevelIcon(lv, 20) + ' <span>Nível ' + (lv + 1) + ' · ' + esc(LEVELS[lv][1]) + '</span></span>';
    h += '</div>';
    h += '</div>';
    h += '<button class="mascot-action-btn" data-act="open-customizer">' + PIXEL_ASSETS.renderPixelIcon('pencil', 16) + ' Personalizar Mascote</button>';
    h += '</div>';

    // Simulado in progress (saved after every answer)
    var simCur = S.simCur;
    if (simCur) {
      var done = simCur.res.length, okSoFar = simCur.res.reduce(function (a, r) { return a + r.ok; }, 0);
      h += '<section class="card sim-resume" aria-label="Simulado em curso">';
      h += '<div class="stack" style="gap:6px;flex:1;min-width:220px;"><span class="eyebrow" style="color:var(--primary);">Simulado em curso · iniciado a ' + fmtDate(simCur.d) + '</span>';
      h += '<b>' + done + ' de ' + simCur.list.length + ' perguntas respondidas · ' + plural(okSoFar, 'certa', 'certas') + ' · ' + fmtT(simCur.secs) + '</b>';
      h += '<div class="prog"><i style="width:' + Math.round(done / simCur.list.length * 100) + '%"></i></div></div>';
      h += '<div class="row" style="gap:10px;"><button class="btn primary" data-act="resume">Retomar ' + PIXEL_ASSETS.renderPixelIcon('arrow_right', 16) + '</button>';
      h += '<button class="btn ghost" data-act="discard-sim">' + (V.confirmDiscard ? 'Confirmar: descartar' : 'Descartar') + '</button></div>';
      h += '</section>';
    }

    // Bento Grid Hero
    h += '<div class="hero-grid">';
    h += '<section class="card hero-main"><div class="stack" style="gap:14px">';
    h += '<span class="eyebrow" style="color:var(--primary);display:inline-flex;align-items:center;gap:6px;">';
    h += '' + PIXEL_ASSETS.renderPixelIcon('star', 16) + '';
    h += 'Preparação Intensiva · Python</span>';
    h += '<h1>Simulador da Frequência</h1>';
    h += '<p class="muted" style="font-size:16px;">Perguntas geradas proceduralmente a cada sessão. Abrange toda a matéria das aulas teóricas e práticas até ao módulo Turtle.</p>';
    h += '</div>';
    h += '<div class="row" style="margin-top:20px;gap:12px;">';
    h += '<button class="btn primary" data-act="sim">' + (simCur ? 'Retomar Simulado (' + Math.min(simCur.res.length + 1, simCur.list.length) + '/' + simCur.list.length + ')' : 'Começar Simulado (20Q)') + '</button>';
    h += '<button class="btn ghost" data-act="mix">Treino Rápido</button>';
    h += '</div></section>';

    // Countdown Card
    var ringOffset = Math.max(0, Math.min(339, Math.round(339 * (1 - Math.min(30, Math.max(0, dl)) / 30))));
    h += '<section class="card exam-countdown-card">';
    h += '<span class="eyebrow" style="display:inline-flex;align-items:center;gap:6px;">' + PIXEL_ASSETS.renderPixelIcon('calendar', 16) + 'Contagem Decrescente</span>';
    h += '<div class="ring-container">';
    h += '<svg viewBox="0 0 120 120">';
    h += '<circle class="ring-bg" cx="60" cy="60" r="54"></circle>';
    h += '<circle class="ring-progress" cx="60" cy="60" r="54" style="stroke-dashoffset:' + ringOffset + '"></circle>';
    h += '</svg>';
    h += '<div class="ring-content"><span class="ring-days">' + dlTxt + '</span><span class="ring-label">Dias</span></div>';
    h += '</div>';
    h += '<div style="font-size:14px;font-weight:700;color:var(--ink);margin-top:4px;">28 de outubro</div>';
    h += '<div class="muted" style="font-size:12.5px;">' + dlSub + '</div>';
    h += '</section>';
    h += '</div>';

    // Level Progress Card with Pixel Rank Icon
    h += '<section class="card lvl-card" aria-label="Nível">';
    h += '<div class="stack" style="gap:10px">';
    h += '<div class="row" style="justify-content:space-between">';
    h += '<div style="display:flex;align-items:center;gap:12px;">';
    h += '<div class="pixel-level-icon">' + PIXEL_ASSETS.renderLevelIcon(lv, 36) + '</div>';
    h += '<div><span class="eyebrow">Nível ' + (lv + 1) + ' de ' + LEVELS.length + '</span><h2>' + esc(LEVELS[lv][1]) + '</h2></div>';
    h += '</div>';
    h += '<span class="mono" style="font-size:14.5px;font-weight:700;color:var(--primary);background:var(--surface2);padding:4px 10px;border-radius:var(--radius-full);">' + S.xp + (nxt ? ' / ' + nxt : '') + ' XP</span>';
    h += '</div>';
    h += '<div class="bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + pct + '%"></i></div>';
    h += (nxt ? '<span class="muted" style="font-size:13px">Próximo objetivo: ' + esc(LEVELS[lv + 1][1]) + ' (' + (nxt - S.xp) + ' XP em falta)</span>' : '<span class="muted" style="font-size:13px">Nível máximo conquistado! Continua a consolidar.</span>');
    h += '</div>';

    // Stats
    h += '<div class="stats">';
    h += '<div class="stat"><b>' + PIXEL_ASSETS.renderPixelIcon('aura_flame', 16) + ' ' + (S.day.last === today() || S.day.last === yesterday() ? S.day.run : 0) + '</b><span>dias seguidos</span></div>';
    h += '<div class="stat"><b>' + PIXEL_ASSETS.renderPixelIcon('target', 16) + ' ' + acc + '</b><span>precisão</span></div>';
    h += '<div class="stat"><b>' + PIXEL_ASSETS.renderPixelIcon('medal', 16) + ' ' + (S.best ? S.best : '–') + '</b><span>melhor nota</span></div>';
    h += '</div></section>';

    // Mode Selector
    h += '<section class="sec"><h2>Escolhe o Teu Modo de Treino</h2><div class="modes">';
    h += '<button class="mode main" data-act="sim">';
    h += '<div class="mode-icon-top">' + PIXEL_ASSETS.renderPixelIcon('timer', 24) + '</div>';
    h += '<span class="eyebrow">' + (simCur ? 'Em curso · ' + simCur.res.length + '/' + simCur.list.length : 'Ambiente Real') + '</span><h3>Simulado Oficial</h3>';
    h += '<p class="muted">20 perguntas de todos os temas com ' + SIM_MIN + ' minutos recomendados. Avaliação de 0 a 20 e relatório analítico no fim.</p>';
    h += '</button>';

    h += '<button class="mode" data-act="mix">';
    h += '<div class="mode-icon-top">' + PIXEL_ASSETS.renderPixelIcon('lightning', 24) + '</div>';
    h += '<span class="eyebrow">Modo Infinito</span><h3>Treino Misturado</h3>';
    h += '<p class="muted">Prática contínua de qualquer tema com explicações passo a passo imediatas e bónus de combo.</p>';
    h += '</button>';

    h += '<button class="mode" data-act="erros"' + (S.errs.length ? '' : ' aria-disabled="true"') + '>';
    h += '<div class="mode-icon-top">' + PIXEL_ASSETS.renderPixelIcon('target', 24) + '</div>';
    h += '<span class="eyebrow">' + S.errs.length + ' Guardado' + (S.errs.length === 1 ? '' : 's') + '</span><h3>Rever Erros</h3>';
    h += '<p class="muted">' + (S.errs.length ? 'Volta às questões falhadas. Cada resposta correta remove o item da lista.' : 'Sem erros pendentes. Conforme erres no treino, eles serão guardados aqui.') + '</p>';
    h += '</button>';
    h += '</div></section>';

    // Mundos (um por tema)
    h += '<section class="sec"><h2>Explorar os Mundos</h2><div class="worlds">';
    WORLDS.forEach(function (w) {
      var subs = subworlds(w), got = 0;
      subs.forEach(function (s) { got += masteryOf(s.stat).stars; });
      h += '<article class="world" style="--c:' + COLORS[w.id] + '">';
      h += PIXEL_ASSETS.renderWorldScene(w.id);
      h += '<h3><button class="world-link" data-act="world" data-id="' + w.id + '"><span class="world-n">' + (w.bonus ? 'Mundo Bónus' : 'Mundo ' + w.n) + '</span> ' + esc(w.nome) + '</button></h3>';
      h += '<p class="muted">' + esc(themeOf(w.id)) + ' · ' + subs.length + ' submundo' + (subs.length === 1 ? '' : 's') + '</p>';
      h += '<footer><span class="world-stars">' + PIXEL_ASSETS.renderPixelIcon('star', 16) + ' ' + got + ' / ' + (subs.length * 3) + '<span class="fx-sr"> estrelas</span></span>';
      h += '<span class="bar" aria-hidden="true"><i style="width:' + Math.round(got / (subs.length * 3) * 100) + '%"></i></span></footer>';
      h += '</article>';
    });
    h += '</div></section>';

    // Histórico de Simulados e relatório cumulativo
    if (S.sims.length) {
      var last = S.sims.slice(-8), rep = REPORT.analyze(S.sims), top = rep.priorities[0];
      h += '<section class="sec"><div class="row" style="justify-content:space-between"><h2>Histórico e Relatório</h2><button class="btn ghost" data-act="report">Abrir relatório ' + PIXEL_ASSETS.renderPixelIcon('arrow_right', 16) + '</button></div><div class="card">';
      h += '<p class="muted" style="margin-bottom:12px;">' + plural(rep.count, 'fase concluída', 'fases concluídas') + ' · média ' + REPORT.numTxt(rep.avg) + (top ? ' · por onde começar: <b style="color:var(--ink)">' + esc(catOf(top.cat).nome) + '</b>' : '') + '</p>';
      h += '<div class="hist" style="display:flex;gap:12px;align-items:flex-end;height:100px;">' + last.map(function (s) {
        var col = s.nota >= 14 ? 'var(--ok)' : s.nota >= 9.5 ? 'var(--gold)' : 'var(--bad)';
        return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:var(--muted);">' +
          '<span class="mono" style="color:var(--ink);font-weight:700;">' + REPORT.numTxt(s.nota) + '</span>' +
          '<i style="display:block;width:100%;max-width:38px;height:' + Math.max(8, s.nota / 20 * 64) + 'px;border-radius:6px 6px 2px 2px;background:' + col + ';transition:height 0.4s ease;"></i>' +
          '<span>' + s.d.slice(8) + '/' + s.d.slice(5, 7) + '</span>' +
          '</div>';
      }).join('') + '</div></div></section>';
    }

    // Conquistas
    var got = BADGES.filter(function (b) { return S.badges[b[0]]; }).length;
    h += '<section class="sec"><div class="row" style="justify-content:space-between"><h2>Conquistas</h2><span class="muted" style="font-weight:700;">' + got + ' de ' + BADGES.length + ' desbloqueadas</span></div><div class="badges">';
    BADGES.forEach(function (b) {
      var on = !!S.badges[b[0]];
      h += '<div class="badge' + (on ? ' on tier-' + tierOf(b[0]) : '') + '">';
      h += '<span class="medal" aria-hidden="true">' + (on ? PIXEL_ASSETS.renderTrophy(tierOf(b[0]), 48) : PIXEL_ASSETS.renderPixelIcon('lock', 32)) + '</span>';
      h += '<div><b>' + esc(b[1]) + '</b><span>' + esc(b[2]) + '</span></div>';
      h += '</div>';
    });
    h += '</div></section>';

    // Dicas de Ouro
    h += '<section class="sec"><h2>Estratégia de Estudo</h2><div class="tips">';
    h += '<div class="tip"><b>Resolve no Papel</b>Escreve a resposta mentalmente ou numa folha antes de olhar para as opções. No exame não há escolhas múltiplas.</div>';
    h += '<div class="tip"><b>Prática Espaçada</b>15 minutos de simulador por dia fixam os conceitos com 4x mais eficácia do que estudar 4 horas na véspera.</div>';
    h += '<div class="tip"><b>Aprende com o Erro</b>Lê com atenção o porquê de cada resposta falhada e limpa regularmente a lista de «Rever Erros».</div>';
    h += '</div></section>';

    // Footer
    h += '<footer class="foot">';
    h += '<span>Dados gravados localmente no teu navegador.</span>';
    h += '<button class="linkbtn' + (V.confirmReset ? ' warn' : '') + '" data-act="reset">' + (V.confirmReset ? 'Tens a certeza? Clica outra vez para apagar todo o progresso' : 'Repor progresso') + '</button>';
    h += '</footer>';

    return h;
  }

  function yesterday() { var y = new Date(); y.setDate(y.getDate() - 1); return today(y); }

  function topBar() {
    var q = V.q, c = catOf(q.cat);
    var lv = level(S.xp);
    var h = '<div class="qtop">';
    // Training a sub-world goes back to its world's map
    h += '<button class="btn ghost" ' + (V.mode === 'cat' && V.world ? 'data-act="world" data-id="' + V.world + '"' : 'data-act="home"') + ' style="min-height:40px;padding:8px 16px;">';
    h += '' + PIXEL_ASSETS.renderPixelIcon('arrow_left', 16) + ' Voltar</button>';

    h += '<div class="row" style="align-items:center;">';
    // Mini Mascot Presence in Quiz
    h += '<div style="display:inline-flex;align-items:center;gap:6px;background:var(--surface2);padding:2px 8px;border-radius:var(--radius-full);border:1px solid var(--line);">';
    h += '<div style="width:24px;height:24px;">' + PIXEL_ASSETS.renderPixelAvatar(S.avatar, 24) + '</div>';
    h += '<span style="font-size:12px;font-weight:700;">' + esc(S.avatar.name) + '</span>';
    h += '</div>';

    if (V.mode === 'sim') {
      h += '<span class="chip mono">Pergunta ' + (V.sim.i + 1) + ' de ' + V.sim.list.length + '</span>';
      h += '<span class="chip mono" id="timer" style="font-weight:800;">00:00</span>';
    } else {
      if (V.streak >= 3) {
        h += '<span class="streak-badge"><span class="flame-icon">' + PIXEL_ASSETS.renderPixelIcon('aura_flame', 16) + '</span> ' + V.streak + ' Seguidas!</span>';
      }
      h += '<span class="chip">' + V.sess.ok + ' / ' + V.sess.n + ' certas</span>';
    }
    h += '</div></div>';

    if (V.mode === 'sim') {
      var pct = Math.round(V.sim.i / V.sim.list.length * 100);
      h += '<div class="prog-wrap"><div class="prog"><i style="width:' + pct + '%"></i></div></div>';
    }

    h += '<div class="qhead">';
    h += '<span class="pill" style="--c:' + colorOf(q.cat) + '">' + c.tema + '</span>';
    h += '<span class="muted" style="font-weight:700;font-size:14.5px;">' + esc(c.nome) + (V.mode === 'cat' && V.concept && MISC.CONCEPTS[V.concept] ? ' · ' + esc(MISC.CONCEPTS[V.concept].label) : '') + '</span>';
    if (V.mode === 'erros') h += '<span class="chip" style="font-size:12px;background:var(--badbg);color:var(--bad);border-color:rgba(239,68,68,0.2);">Revisão de Erro</span>';
    h += '</div>';
    return h;
  }

  function nextBtn() {
    return '<div class="row" style="margin-top:14px;"><button class="btn primary" data-act="next" id="nextbtn">Seguinte ' + PIXEL_ASSETS.renderPixelIcon('arrow_right', 16) + '</button><span class="hint">ou prime <kbd>Enter</kbd></span></div>';
  }

  function renderQ() {
    var q = V.q;
    var h = topBar() + '<div class="qcard card" style="margin-top:16px;">';
    h += '<p class="qprompt">' + esc(q.prompt) + '</p>';

    if (q.kind === 'mc') {
      if (q.code) h += codeHTML(q.code);
      var mono = !!(q.code || q.mono) && q.cat !== 'turtle' || /^\(|^<class|^Dá erro/.test(q.opts[q.ans]);
      h += '<div class="opts" role="group" aria-label="Opções de resposta">';
      q.opts.forEach(function (o, i) {
        var cls = 'opt' + (mono ? ' mono' : '');
        if (V.done) {
          if (i === q.ans) cls += ' right';
          else if (i === V.pick) cls += ' wrong';
          else cls += ' dim';
        }
        h += '<button class="' + cls + '" data-act="opt" data-i="' + i + '"' + (V.done ? ' aria-disabled="true"' : '') + '>';
        h += '<span class="k">' + (i + 1) + '</span>';
        h += '<span class="t">' + esc(o) + '</span>';
        h += '</button>';
      });
      h += '</div>';

      if (!V.done) {
        h += '<span class="hint">Dica: podes responder com as teclas numéricas <kbd>1</kbd>–<kbd>' + q.opts.length + '</kbd> ou clicando na opção.</span>';
      } else {
        var ok = V.pick === q.ans;
        h += '<div class="fb ' + (ok ? 'good' : 'bad') + '" role="status">';
        h += '<div class="row" style="gap:10px;align-items:center;">';
        h += '<span class="fb-badge ' + (ok ? 'good' : 'bad') + '">' + (ok ? PIXEL_ASSETS.renderPixelIcon('check', 16) + ' Resposta Correta!' : PIXEL_ASSETS.renderPixelIcon('cross', 16) + ' Resposta Errada!') + '</span>';
        h += '<h3 style="margin:0;">' + GEN.pick(ok ? YES : NO) + '</h3>';
        h += '</div>';
        if (!ok) {
          h += '<div style="font-size:15px;margin-top:2px;">A resposta correta é: <span class="ans">' + esc(q.opts[q.ans]) + '</span></div>';
        }
        h += '<div class="fb-why-box">';
        h += '<div class="fb-why-title">' + PIXEL_ASSETS.renderPixelIcon('info', 16) + ' Explicação Detalhada:</div>';
        h += '<p style="line-height:1.6;margin:0;">' + esc(q.why) + '</p>';
        h += '</div>';
        h += '</div>' + nextBtn();
      }
    } else if (q.kind === 'order') {
      var used = V.order;
      h += '<div class="stack" style="gap:8px"><span class="eyebrow">A tua montagem de código</span><div class="zone dest">';
      if (!used.length) h += '<span class="empty">Toca nas linhas de baixo na ordem de execução correta.</span>';
      used.forEach(function (id, i) {
        var p = byPiece(q, id), st = V.done ? (q.solution[i] === id ? ' ok' : ' no') : '';
        h += '<button class="piece' + st + '" data-act="unpick" data-id="' + id + '"' + (V.done ? ' aria-disabled="true"' : '') + '><span class="n">' + (i + 1) + '</span><span class="c">' + pieceHTML(p.text) + '</span></button>';
      });
      h += '</div></div>';

      if (!V.done) {
        h += '<div class="stack" style="gap:8px"><span class="eyebrow">Linhas disponíveis</span><div class="zone">';
        q.pieces.forEach(function (p) {
          if (used.indexOf(p.id) < 0) {
            h += '<button class="piece" data-act="pickp" data-id="' + p.id + '"><span class="n">+</span><span class="c">' + pieceHTML(p.text) + '</span></button>';
          }
        });
        h += '</div></div>';
        h += '<div class="row" style="margin-top:8px;">';
        h += '<button class="btn primary" data-act="check"' + (used.length ? '' : ' disabled') + '>' + (V.mode === 'sim' ? 'Submeter Resposta' : 'Verificar Ordem') + '</button>';
        h += '<button class="btn ghost" data-act="clear"' + (used.length ? '' : ' disabled') + '>Limpar</button>';
        h += '<span class="hint">A indentação tracejada indica os níveis de bloco.</span>';
        h += '</div>';
      } else {
        var good = used.join(',') === q.solution.join(',');
        h += '<div class="fb ' + (good ? 'good' : 'bad') + '" role="status">';
        h += '<div class="row" style="gap:10px;align-items:center;">';
        h += '<span class="fb-badge ' + (good ? 'good' : 'bad') + '">' + (good ? PIXEL_ASSETS.renderPixelIcon('check', 16) + ' Sequência Correta!' : PIXEL_ASSETS.renderPixelIcon('cross', 16) + ' Sequência Incorreta!') + '</span>';
        h += '<h3 style="margin:0;">' + GEN.pick(good ? YES : NO) + '</h3>';
        h += '</div>';
        if (!good) h += '<p style="margin-top:8px;font-weight:700;">A estrutura correta:</p>' + codeHTML(q.sol);
        h += '<div class="fb-why-box">';
        h += '<div class="fb-why-title">' + PIXEL_ASSETS.renderPixelIcon('info', 16) + ' Explicação Detalhada:</div>';
        h += '<p style="line-height:1.6;margin:0;">' + esc(q.why) + '</p>';
        h += '</div>';
        h += '</div>' + nextBtn();
      }
    } else {
      // Papel / Escrita à mão
      h += '<textarea id="draft" spellcheck="false" placeholder="Rascunha aqui o teu código em Python (opcional). Como o exame é manuscrito, experimenta resolver sem recorrer ao interpretador."' + (V.selfOpen ? ' readonly' : '') + '>' + esc(V.draft || '') + '</textarea>';
      if (!V.selfOpen) {
        h += '<div class="row"><button class="btn primary" data-act="reveal">Revelar Solução</button><span class="hint">Escreve primeiro o esboço da função antes de consultar a solução.</span></div>';
      } else {
        h += '<div class="stack"><span class="eyebrow">Solução Sugerida de Exame</span>' + codeHTML(q.sol) + '</div>';
        h += '<div class="fb-why-box" style="margin-top:12px;">';
        h += '<div class="fb-why-title">' + PIXEL_ASSETS.renderPixelIcon('info', 16) + ' Explicação da Resolução:</div>';
        h += '<p style="line-height:1.6;margin:0;">' + esc(q.why) + '</p>';
        h += '</div>';
        if (!V.done) {
          h += '<p style="font-weight:700;font-size:16px;margin-top:12px;">Avalia o teu raciocínio em comparação com a solução:</p>';
          h += '<div class="selfgrade">';
          h += '<button class="btn g1" data-act="grade" data-v="1">Acertei (100%)</button>';
          h += '<button class="btn g2" data-act="grade" data-v="0.5">Parcial (50%)</button>';
          h += '<button class="btn g3" data-act="grade" data-v="0">Preciso Rever (0%)</button>';
          h += '</div>';
        } else {
          var isOk = V.grade === 1;
          var isPart = V.grade === 0.5;
          h += '<div class="fb ' + (isOk ? 'good' : isPart ? 'neutral' : 'bad') + '" role="status">';
          h += '<div class="row" style="gap:10px;align-items:center;">';
          h += '<span class="fb-badge ' + (isOk ? 'good' : 'bad') + '">' + (isOk ? PIXEL_ASSETS.renderPixelIcon('check', 16) + ' Certo!' : isPart ? (PIXEL_ASSETS.renderPixelIcon('lightning', 12) + ' Parcial') : PIXEL_ASSETS.renderPixelIcon('cross', 16) + ' A Rever') + '</span>';
          h += '<h3 style="margin:0;">' + (isOk ? 'Excelente! Registado como acerto.' : isPart ? 'Bom esforço! Pontuação parcial atribuída.' : 'Sem problema! Fica guardado na secção de revisão.') + '</h3>';
          h += '</div>';
          h += '<p style="margin:0;line-height:1.6;">A prática contínua constrói a consistência para o dia do exame.</p>';
          h += '</div>' + nextBtn();
        }
      }
    }

    h += '</div>';
    h += '<footer class="foot" style="margin-top:36px;">';
    h += '<span>Introdução à Programação · LIACD</span>';
    h += '</footer>';
    return h;
  }

  function fmtT(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

  function fmtDate(d) { return d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4); }
  function deltaTxt(v) { v = Math.round(v * 10) / 10; return v > 0 ? '+' + REPORT.valTxt(v) : v < 0 ? '−' + REPORT.valTxt(v) : 'mesma nota'; }
  // "na última fase" / "nas últimas 3 fases"
  function lastPhasesTxt(n) { return n === 1 ? 'na última fase' : 'nas últimas ' + n + ' fases'; }
  function notaCol(n) { return n >= 14 ? 'var(--ok)' : n >= 9.5 ? 'var(--gold)' : 'var(--bad)'; }

  // A wrong answer: question, the user's answer, the right one, the explanation and the related concepts
  function wrongHTML(q, pick) {
    var c = catOf(q.cat);
    var h = '<div class="rev"><div class="qhead"><span class="pill" style="--c:' + colorOf(q.cat) + '">' + c.tema + '</span><span class="muted" style="font-weight:700;">' + esc(c.nome) + '</span></div>';
    h += '<p style="font-weight:700;font-size:17px;">' + esc(q.prompt) + '</p>';
    if (q.kind === 'mc' && q.code) h += codeHTML(q.code);
    if (q.kind === 'mc') {
      h += '<div><div class="lbl">A tua escolha</div><div class="mono mine" style="white-space:pre-wrap;">' + esc(pick) + '</div></div>';
      h += '<div><div class="lbl">Opção Correta</div><div class="mono good" style="white-space:pre-wrap;">' + esc(q.opts[q.ans]) + '</div></div>';
    } else if (q.kind === 'order') {
      h += '<div><div class="lbl">A tua ordem</div>' + codeHTML(pick.split('\n')) + '</div>';
      h += '<div><div class="lbl">A ordem correta</div>' + codeHTML(q.sol) + '</div>';
    } else {
      h += '<div><div class="lbl">A tua avaliação</div><div class="mono mine">' + esc(pick) + '</div></div>';
      h += '<div><div class="lbl">Solução</div>' + codeHTML(q.sol) + '</div>';
    }
    h += '<p class="muted" style="line-height:1.5;">' + esc(q.why) + '</p>';
    var cps = REPORT.conceptsOf(q).filter(function (cp) { return cp.label; });
    if (cps.length) h += '<div class="rep-concepts"><span class="lbl">Conceitos</span>' + cps.map(function (cp) { return '<span class="rep-chip">' + esc(cp.label) + '</span>'; }).join('') + '</div>';
    return h + '</div>';
  }

  function renderEnd() {
    var sim = V.sim, ok = 0, by = {};
    sim.res.forEach(function (r) { ok += r.ok; var b = by[r.q.cat] || (by[r.q.cat] = [0, 0]); b[0] += r.ok; b[1]++; });
    var n = sim.nota;
    var msg = n >= 17 ? 'Desempenho Notável! Nível excelente.' : n >= 14 ? 'Muito Bom! Estás no bom caminho para uma nota alta.' : n >= 9.5 ? 'Positiva alcançada. Afina os temas mais frágeis.' : 'Ainda requer estudo. Foca-te no treino temático.';
    var col = n >= 14 ? 'var(--ok)' : n >= 9.5 ? 'var(--gold)' : 'var(--bad)';
    var tier = n >= 17 ? ['gold', 'Ouro'] : n >= 14 ? ['silver', 'Prata'] : n >= 9.5 ? ['bronze', 'Bronze'] : null;

    var h = '<div class="stack" style="gap:8px"><span class="eyebrow" style="color:var(--primary);">Relatório Final de Avaliação</span><h1>Resultado do Simulado</h1></div>';

    h += '<section class="card" style="margin-top:20px"><div class="grade">';
    h += '<div class="big" style="color:' + col + '">' + REPORT.numTxt(n) + '<small> / 20</small></div>';
    h += '<div class="stack" style="gap:8px"><h2>' + msg + '</h2>';
    h += '<p class="muted">' + ok + ' de ' + sim.list.length + ' questões corretas · Duração: ' + fmtT(sim.secs) + (sim.secs > SIM_MIN * 60 ? ' (excedeu o tempo recomendado)' : ' (dentro do tempo recomendado)') + ' · +' + sim.bonus + ' XP conquistados</p>';
    h += '</div>';
    if (tier) h += '<div class="grade-trophy tier-' + tier[0] + '"><div class="grade-trophy-art">' + PIXEL_ASSETS.renderTrophy(tier[0], 96) + '</div><span class="grade-trophy-label">Troféu de ' + tier[1] + '</span></div>';
    h += '</div></section>';

    h += '<section class="sec"><h2>Desempenho por Tema</h2><div class="card brk">';
    SIM_PLAN.forEach(function (p) {
      var b = by[p[0]] || [0, 0];
      var itemCol = b[0] === b[1] ? 'var(--ok)' : b[0] === 0 ? 'var(--bad)' : 'var(--gold)';
      h += '<div><span>' + esc(catOf(p[0]).nome) + '</span><b class="mono" style="color:' + itemCol + ';font-size:16px;">' + b[0] + '/' + b[1] + '</b></div>';
    });
    h += '</div></section>';

    var wrong = sim.res.filter(function (r) { return !r.ok; });
    h += '<section class="sec"><h2>' + (wrong.length ? 'Revisão das Respostas Erradas (' + wrong.length + ')' : 'Desempenho Perfeito! Sem qualquer erro.') + '</h2>';
    wrong.forEach(function (r) { h += wrongHTML(r.q, r.pick); });
    h += '</section>';

    // The cumulative report was just updated with this phase
    if (sim.phase) {
      var rep = REPORT.analyze(S.sims), dif = sim.reportDiff || { overcome: [], attention: [] };
      // Most urgent first, at most three names so the summary stays readable
      var names = function (list) {
        list = list.slice().sort(function (a, b) { return b.score - a.score; });
        return list.slice(0, 3).map(function (c) { return esc(catOf(c.cat).nome); }).join(', ') + (list.length > 3 ? ' e mais ' + (list.length - 3) : '');
      };
      h += '<section class="sec"><h2>Relatório Atualizado</h2><div class="card rep-update">';
      h += '<p><b>Fase ' + sim.phase.n + '</b> guardada no histórico' + (rep.prev !== null ? ' (' + deltaTxt(rep.last - rep.prev) + ' face à fase anterior).' : '. É a tua primeira fase registada.') + '</p>';
      if (dif.overcome.length) h += '<p class="rep-good">' + PIXEL_ASSETS.renderPixelIcon('check', 16) + ' Dificuldades superadas: ' + names(dif.overcome) + '.</p>';
      if (dif.attention.length) h += '<p class="rep-bad">' + PIXEL_ASSETS.renderPixelIcon('target', 16) + ' ' + (rep.count > 1 ? 'Novos pontos de atenção' : 'Pontos de atenção') + ': ' + names(dif.attention) + '.</p>';
      if (rep.priorities[0]) h += '<p>Por onde começar: <b>' + esc(catOf(rep.priorities[0].cat).nome) + '</b>' + (rep.priorities[0].topConcepts[0] ? ', em particular ' + esc(rep.priorities[0].topConcepts[0].label) + '.' : '.') + '</p>';
      h += '<div class="row"><button class="btn primary" data-act="report">Ver relatório completo</button></div>';
      h += '</div></section>';
    }

    h += '<div class="row" style="margin-top:32px;gap:14px;">';
    h += '<button class="btn primary" data-act="sim">Repetir Novo Simulado</button>';
    if (S.errs.length) h += '<button class="btn ghost" data-act="erros">Rever Questões com Erro (' + S.errs.length + ')</button>';
    h += '<button class="btn ghost" data-act="home">Voltar ao Painel</button>';
    h += '</div>';

    h += '<footer class="foot" style="margin-top:36px;">';
    h += '<span>Introdução à Programação · LIACD</span>';
    h += '</footer>';

    return h;
  }

  // Cumulative report of all completed phases (simulados)
  var STATUS = {
    attention: ['Precisa de atenção', 'bad'],
    worse: ['A piorar', 'bad'],
    improving: ['A melhorar', 'gold'],
    steady: ['Estável', 'muted'],
    overcome: ['Superado', 'ok'],
    ok: ['Sem erros', 'ok']
  };
  function statusChip(st) { var x = STATUS[st] || STATUS.steady; return '<span class="rep-status rep-' + x[1] + '">' + x[0] + '</span>'; }
  function pctTxt(v) { return Math.round(v * 100) + '%'; }
  function phaseNo(p, i) { return p.n || i + 1; } // every phase has n after sanitize; the index is a fallback
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function phaseBodyHTML(i) {
    var p = S.sims[i];
    if (!p) return '';
    if (!p.by) return '<p class="muted">Fase anterior ao relatório: só a nota ficou guardada.</p>';
    var h = '<div class="brk rep-phase-brk">';
    SIM_PLAN.forEach(function (sp) {
      var b = p.by[sp[0]];
      if (!b) return;
      var col = b[0] === b[1] ? 'var(--ok)' : b[0] === 0 ? 'var(--bad)' : 'var(--gold)';
      h += '<div><span>' + esc(catOf(sp[0]).nome) + '</span><b class="mono" style="color:' + col + ';">' + b[0] + '/' + b[1] + '</b></div>';
    });
    h += '</div>';
    if (!p.wrong.length) return h + '<p class="rep-good">Sem erros nesta fase.</p>';
    h += '<h3 class="rep-sub">Respostas erradas (' + p.wrong.length + ')</h3>';
    p.wrong.forEach(function (w) { h += wrongHTML(w.q, w.pick); });
    return h;
  }

  function renderReport() {
    var r = REPORT.analyze(S.sims), recentN = Math.min(REPORT.RECENT, r.detailedCount);
    var h = '<div class="qtop"><button class="btn ghost" data-act="home" style="min-height:40px;padding:8px 16px;">' + PIXEL_ASSETS.renderPixelIcon('arrow_left', 16) + ' Voltar</button></div>';
    h += '<div class="stack" style="gap:8px;margin-top:16px;"><span class="eyebrow" style="color:var(--primary);">Relatório cumulativo · ' + plural(r.count, 'fase', 'fases') + '</span><h1>Relatório de Progresso</h1>';
    h += '<p class="muted">Atualizado no fim de cada simulado: o que erraste, os temas e conceitos a rever, a tua evolução e por onde começar.</p></div>';

    if (!r.count) {
      h += '<section class="card" style="margin-top:20px;"><p>Ainda não concluíste nenhum simulado. Cada simulado terminado é uma fase e alimenta este relatório.</p>';
      h += '<div class="row" style="margin-top:14px;"><button class="btn primary" data-act="sim">' + (S.simCur ? 'Retomar Simulado' : 'Começar Simulado (20Q)') + '</button></div></section>';
      return h;
    }

    // Summary
    h += '<section class="card" style="margin-top:20px;"><div class="stats rep-stats">';
    h += '<div class="stat"><b>' + r.count + '</b><span>' + (r.count === 1 ? 'fase concluída' : 'fases concluídas') + '</span></div>';
    h += '<div class="stat"><b>' + REPORT.numTxt(r.avg) + '</b><span>média</span></div>';
    h += '<div class="stat"><b>' + REPORT.numTxt(r.best) + '</b><span>melhor nota</span></div>';
    h += '<div class="stat"><b style="color:' + notaCol(r.last) + '">' + REPORT.numTxt(r.last) + '</b><span>última' + (r.prev !== null ? ' (' + deltaTxt(r.last - r.prev) + ')' : '') + '</span></div>';
    h += '</div>';
    if (r.trend !== null) h += '<p class="muted rep-note">' + (r.trend > 0 ? 'Tendência positiva: as notas recentes estão ' + REPORT.valTxt(r.trend) + ' acima das anteriores.' : r.trend < 0 ? 'As notas recentes estão ' + REPORT.valTxt(r.trend) + ' abaixo das anteriores: revê as prioridades abaixo.' : 'Notas estáveis entre as fases recentes e as anteriores.') + '</p>';
    if (r.detailedCount < r.count) h += '<p class="muted rep-note">' + plural(r.count - r.detailedCount, 'fase anterior', 'fases anteriores') + ' a este relatório só ' + (r.count - r.detailedCount === 1 ? 'tem' : 'têm') + ' a nota guardada.</p>';
    h += '</section>';

    // Where to start
    h += '<section class="sec"><h2>Por onde começar</h2>';
    if (!r.priorities.length) {
      h += '<div class="card"><p>' + (r.detailedCount ? 'Não há dificuldades por resolver nas fases registadas. Faz mais um simulado para confirmar o nível.' : 'As tuas fases anteriores só guardaram a nota. Conclui um novo simulado para receberes recomendações personalizadas.') + '</p></div>';
    } else {
      h += '<ol class="rep-prio">';
      r.priorities.forEach(function (c, i) {
        var cat = catOf(c.cat), saved = S.errs.filter(function (e) { return e.cat === c.cat; }).length;
        h += '<li class="card rep-prio-item" style="--c:' + COLORS[cat.tema] + '">';
        h += '<div class="rep-prio-head"><span class="rep-rank" aria-label="Prioridade ' + (i + 1) + '">' + (i + 1) + '</span><span class="pill" style="--c:' + COLORS[cat.tema] + '">' + cat.tema + '</span><h3>' + esc(cat.nome) + '</h3>' + statusChip(c.status) + '</div>';
        h += '<p class="muted">Erraste ' + c.wrong + ' de ' + c.n + ' (' + pctTxt(c.rate) + ')' + (c.recentN ? ', ' + pctTxt(c.rateRecent) + ' ' + lastPhasesTxt(recentN) : '') + '. Erros em ' + plural(c.phasesWithErr, 'fase', 'fases') + '.</p>';
        if (c.topConcepts.length) {
          h += '<ul class="rep-tips">' + c.topConcepts.map(function (cp) { return '<li><b>' + esc(cp.label) + '.</b> ' + esc(cp.tip) + '</li>'; }).join('') + '</ul>';
        }
        h += '<div class="row" style="gap:10px;">';
        h += '<button class="btn primary" data-act="cat" data-id="' + c.cat + '">Treinar este tema</button>';
        if (saved) h += '<button class="btn ghost" data-act="erros-cat" data-id="' + c.cat + '">Rever ' + plural(saved, 'erro guardado', 'erros guardados') + '</button>';
        h += '</div></li>';
      });
      h += '</ol>';
    }
    h += '</section>';

    // Evolution
    var shown = S.sims.slice(-20), off = S.sims.length - shown.length;
    h += '<section class="sec"><h2>Evolução do Desempenho</h2><div class="card">';
    h += '<div class="hist rep-hist" role="img" aria-label="Notas por fase: ' + shown.map(function (p, k) { return 'fase ' + phaseNo(p, off + k) + ', ' + REPORT.numTxt(p.nota); }).join('; ') + '">';
    shown.forEach(function (p, k) {
      h += '<div class="rep-bar"><span class="mono">' + REPORT.numTxt(p.nota) + '</span><i style="height:' + Math.max(8, p.nota / 20 * 96) + 'px;background:' + notaCol(p.nota) + ';"></i><span>F' + phaseNo(p, off + k) + '</span></div>';
    });
    h += '</div></div>';
    h += '<div class="rep-cols">';
    h += '<div class="card"><h3 class="rep-sub">Dificuldades superadas</h3>';
    h += r.overcome.length ? '<ul class="rep-list">' + r.overcome.map(function (c) { return '<li><b>' + esc(catOf(c.cat).nome) + '</b>: ' + plural(c.earlyWrong, 'erro', 'erros') + ' nas primeiras fases, nenhum ' + lastPhasesTxt(recentN) + '.</li>'; }).join('') + '</ul>'
      : '<p class="muted">Ainda nenhuma. Um tema conta como superado quando tinha erros e deixou de os ter nas fases recentes.</p>';
    h += '</div><div class="card"><h3 class="rep-sub">Ainda precisam de atenção</h3>';
    h += r.attention.length ? '<ul class="rep-list">' + r.attention.map(function (c) { return '<li><b>' + esc(catOf(c.cat).nome) + '</b>: ' + pctTxt(c.rateRecent) + ' de erro nas fases recentes' + (c.status === 'worse' ? ', pior do que no início' : '') + '.</li>'; }).join('') + '</ul>'
      : '<p class="muted">Nada urgente nas fases recentes.</p>';
    h += '</div></div>';
    if (r.detailedCount) {
      h += '<div class="card rep-table-wrap"><table class="rep-table"><caption class="fx-sr">Taxa de erro por tema</caption><thead><tr><th scope="col">Tema</th><th scope="col">Erro total</th><th scope="col">Início → recente</th><th scope="col">Estado</th></tr></thead><tbody>';
      SIM_PLAN.forEach(function (sp) {
        var c = r.cats[sp[0]];
        if (!c) return;
        h += '<tr><th scope="row">' + esc(catOf(sp[0]).nome) + '</th><td class="mono">' + pctTxt(c.rate) + '</td><td class="mono">' + (c.rateEarly === null ? '–' : pctTxt(c.rateEarly)) + ' → ' + pctTxt(c.rateRecent) + '</td><td>' + statusChip(c.status) + '</td></tr>';
      });
      h += '</tbody></table></div>';
    }
    h += '</section>';

    // Recurring errors and difficulties
    h += '<section class="sec"><h2>Erros Recorrentes e Dificuldades</h2>';
    if (r.insights.length) h += '<div class="card"><ul class="rep-list">' + r.insights.map(function (x) { return '<li>' + esc(x.text) + '</li>'; }).join('') + '</ul></div>';
    if (r.concepts.length) {
      h += '<div class="card rep-table-wrap"><table class="rep-table"><caption class="fx-sr">Conceitos com mais erros</caption><thead><tr><th scope="col">Conceito</th><th scope="col">Erros</th><th scope="col">Fases</th><th scope="col">Temas</th></tr></thead><tbody>';
      r.concepts.slice(0, 12).forEach(function (e) {
        h += '<tr><th scope="row">' + esc(e.label) + (e.recurring ? (e.recent ? ' <span class="rep-status rep-bad">Recorrente</span>' : ' <span class="rep-status rep-ok">Já não aparece</span>') : '') + '</th><td class="mono">' + e.count + '</td><td class="mono">' + e.phaseCount + '</td><td>' + Object.keys(e.cats).map(function (id) { return esc(catOf(id).nome); }).join(', ') + '</td></tr>';
      });
      h += '</tbody></table></div>';
    } else if (!r.insights.length) {
      h += '<div class="card"><p>' + (r.detailedCount ? 'Sem erros registados nas fases concluídas.' : 'Os erros passam a ser registados a partir do próximo simulado que concluíres.') + '</p></div>';
    }
    h += '</section>';

    // History of phases (newest first; details are rendered when opened)
    h += '<section class="sec"><h2>Histórico das Fases</h2><div class="rep-phases">';
    for (var i = S.sims.length - 1; i >= 0; i--) {
      var p = S.sims[i], newest = i === S.sims.length - 1;
      h += '<details class="card rep-phase" data-phase="' + i + '"' + (newest ? ' open' : '') + '><summary>';
      h += '<span class="rep-phase-n">Fase ' + phaseNo(p, i) + '</span><span class="muted">' + fmtDate(p.d) + '</span><b class="mono" style="color:' + notaCol(p.nota) + ';">' + REPORT.numTxt(p.nota) + ' / 20</b>';
      if (p.by) h += '<span class="muted">' + p.ok + '/' + p.total + ' certas · ' + fmtT(p.secs) + ' · ' + plural(p.wrong.length, 'erro', 'erros') + '</span>';
      h += '</summary><div class="rep-phase-body">' + (newest ? phaseBodyHTML(i) : '') + '</div></details>';
    }
    h += '</div></section>';
    return h;
  }

  // Pixel Avatar Customizer Modal
  var BASES = [
    { id: 'coder', name: 'Dev Pitónico' },
    { id: 'turtle', name: 'Tartaruga' },
    { id: 'mage', name: 'Feiticeira' },
    { id: 'cyber', name: 'Cyberpunk' },
    { id: 'cat', name: 'Gato Coder' },
    { id: 'bot', name: 'Robô IA' },
    { id: 'penguin', name: 'Pinguim' },
    { id: 'ghost', name: 'Fantasma' },
    { id: 'dino', name: 'Dino' },
    { id: 'astro', name: 'Astronauta' },
    { id: 'snake', name: 'Cobra Python' }
  ];

  var HATS = [
    { id: 'none', name: 'Sem chapéu', reqLvl: 0 },
    { id: 'headphones', name: 'Fones RGB', reqLvl: 0 },
    { id: 'glasses', name: 'Óculos Deal With It', reqLvl: 0 },
    { id: 'beanie', name: 'Gorro Vermelho', reqLvl: 0 },
    { id: 'cap', name: 'Boné', reqLvl: 0 },
    { id: 'bow', name: 'Laço', reqLvl: 0 },
    { id: 'catears', name: 'Orelhas de Gato', reqLvl: 1 },
    { id: 'pirate', name: 'Chapéu Pirata', reqLvl: 1 },
    { id: 'wizard', name: 'Chapéu Mágico', reqLvl: 2 },
    { id: 'party', name: 'Chapéu de Festa', reqLvl: 2 },
    { id: 'crown', name: 'Coroa Real', reqLvl: 3 },
    { id: 'laurel', name: 'Coroa de Louros', reqLvl: 4 },
    { id: 'halo', name: 'Auréola Dourada', reqLvl: 5 }
  ];

  var AURAS = [
    { id: 'none', name: 'Nenhuma' },
    { id: 'sparkles', name: 'Estrelas Douradas' },
    { id: 'flame', name: 'Chamas Pixel' },
    { id: 'matrix', name: 'Chuva Matrix' },
    { id: 'hearts', name: 'Corações' },
    { id: 'bubbles', name: 'Bolhas' },
    { id: 'notes', name: 'Notas Musicais' },
    { id: 'binary', name: 'Código Binário' },
    { id: 'snow', name: 'Neve' },
    { id: 'lightning', name: 'Relâmpagos' }
  ];

  var COLORS_LIST = ['#4F46E5', '#10B981', '#EC4899', '#F97316', '#06B6D4', '#EAB308'];

  function openCustomizerModal() {
    SFX.open();
    V.tempAvatar = JSON.parse(JSON.stringify(S.avatar));
    V.showCustomizer = true;
    V.customizerTab = V.customizerTab || 'base';
    var cfg = V.tempAvatar;
    var curLvl = level(S.xp);

    var h = '<div class="pixel-modal-overlay" id="modalOverlay">';
    h += '<div class="pixel-modal-card" id="modalCard">';
    h += '<div class="customizer-header">';
    h += '<div><span class="eyebrow" style="color:var(--primary);">Gamificação 8-Bit</span><h2>Personalizar Mascote</h2></div>';
    h += '<button class="icon-btn" data-act="close-customizer" title="Fechar">' + PIXEL_ASSETS.renderPixelIcon('close', 16) + '</button>';
    h += '</div>';

    h += '<div class="customizer-body">';

    // Left Column: Preview Box
    h += '<div class="customizer-preview-box">';
    h += '<div class="preview-avatar-large" id="modalPreviewAvatar">' + PIXEL_ASSETS.renderPixelAvatar(cfg, 96) + '</div>';
    h += '<div id="modalPreviewName" style="margin-top:12px;font-weight:800;font-size:16px;">' + esc(cfg.name) + '</div>';
    h += '<span class="pixel-level-badge" style="margin-top:6px;">' + PIXEL_ASSETS.renderLevelIcon(curLvl, 18) + ' Nível ' + (curLvl + 1) + ' · ' + esc(LEVELS[curLvl][1]) + '</span>';
    h += '</div>';

    // Right Column: Tab Navigation & Panels
    h += '<div style="display:flex;flex-direction:column;">';
    h += '<div class="customizer-tabs" role="tablist">';
    h += '<button class="customizer-tab-btn' + (V.customizerTab === 'base' ? ' active' : '') + '" data-act="tab-customizer" data-tab="base">' + PIXEL_ASSETS.renderPixelIcon('tab_base', 16) + ' Personagem</button>';
    h += '<button class="customizer-tab-btn' + (V.customizerTab === 'hat' ? ' active' : '') + '" data-act="tab-customizer" data-tab="hat">' + PIXEL_ASSETS.renderPixelIcon('tab_hat', 16) + ' Chapéus</button>';
    h += '<button class="customizer-tab-btn' + (V.customizerTab === 'aura' ? ' active' : '') + '" data-act="tab-customizer" data-tab="aura">' + PIXEL_ASSETS.renderPixelIcon('tab_aura', 16) + ' Auras</button>';
    h += '<button class="customizer-tab-btn' + (V.customizerTab === 'color' ? ' active' : '') + '" data-act="tab-customizer" data-tab="color">' + PIXEL_ASSETS.renderPixelIcon('tab_color', 16) + ' Cores</button>';
    h += '</div>';

    // Panel: Base
    h += '<div class="customizer-panel" id="panel-base" style="' + (V.customizerTab === 'base' ? '' : 'display:none;') + '">';
    h += '<div class="customizer-section-title">Escolhe o teu Personagem Base</div>';
    h += '<div class="selector-grid">';
    BASES.forEach(function (b) {
      var sel = cfg.base === b.id;
      h += '<button class="select-item-btn' + (sel ? ' selected' : '') + '" data-act="set-base" data-val="' + b.id + '">';
      h += '<div style="width:28px;height:28px;display:flex;align-items:center;justify-content:center;">' + PIXEL_ASSETS.renderPixelAvatar({ base: b.id, hat: 'none', aura: 'none', color: cfg.color || '#4F46E5' }, 28) + '</div>';
      h += '<span>' + esc(b.name) + '</span>';
      h += '</button>';
    });
    h += '</div></div>';

    // Panel: Hat
    h += '<div class="customizer-panel" id="panel-hat" style="' + (V.customizerTab === 'hat' ? '' : 'display:none;') + '">';
    h += '<div class="customizer-section-title">Chapéus & Acessórios</div>';
    h += '<div class="selector-grid">';
    HATS.forEach(function (ht) {
      var locked = curLvl < ht.reqLvl;
      var sel = cfg.hat === ht.id;
      h += '<button class="select-item-btn' + (sel ? ' selected' : '') + '" data-act="set-hat" data-val="' + ht.id + '"' + (locked ? ' disabled title="Desbloqueia no Nível ' + (ht.reqLvl + 1) + '"' : '') + '>';
      if (locked) h += '<span class="lock-badge">Nv.' + (ht.reqLvl + 1) + '</span>';
      h += '<div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;">' + PIXEL_ASSETS.renderPixelIcon('hat_' + ht.id, 24) + '</div>';
      h += '<span>' + esc(ht.name) + '</span>';
      h += '</button>';
    });
    h += '</div></div>';

    // Panel: Aura
    h += '<div class="customizer-panel" id="panel-aura" style="' + (V.customizerTab === 'aura' ? '' : 'display:none;') + '">';
    h += '<div class="customizer-section-title">Efeito de Aura Mágica</div>';
    h += '<div class="selector-grid">';
    AURAS.forEach(function (au) {
      var sel = cfg.aura === au.id;
      h += '<button class="select-item-btn' + (sel ? ' selected' : '') + '" data-act="set-aura" data-val="' + au.id + '">';
      h += '<div style="width:24px;height:24px;display:flex;align-items:center;justify-content:center;">' + PIXEL_ASSETS.renderPixelIcon('aura_' + au.id, 24) + '</div>';
      h += '<span>' + esc(au.name) + '</span>';
      h += '</button>';
    });
    h += '</div></div>';

    // Panel: Color
    h += '<div class="customizer-panel" id="panel-color" style="' + (V.customizerTab === 'color' ? '' : 'display:none;') + '">';
    h += '<div class="customizer-section-title">Cor da Roupa / Destaque</div>';
    h += '<div class="color-swatches">';
    COLORS_LIST.forEach(function (c) {
      var sel = cfg.color === c;
      h += '<button class="color-swatch-btn' + (sel ? ' selected' : '') + '" style="background:' + c + ';" data-act="set-color" data-val="' + c + '"></button>';
    });
    h += '</div></div>';

    h += '</div>'; // closes right column
    h += '</div>'; // closes customizer-body

    // Modal Actions
    h += '<div class="row" style="margin-top:16px;justify-content:space-between;border-top:1px solid var(--line);padding-top:14px;">';
    h += '<button class="btn ghost" data-act="randomize-avatar" style="display:inline-flex;align-items:center;gap:6px;">' + PIXEL_ASSETS.renderPixelIcon('dice', 16) + ' Aleatório</button>';
    h += '<div class="row" style="gap:10px;">';
    h += '<button class="btn ghost" data-act="close-customizer">Cancelar</button>';
    h += '<button class="btn primary" data-act="save-avatar">Salvar e Equipar</button>';
    h += '</div>';
    h += '</div>';

    h += '</div></div>';
    modalContainer.innerHTML = h;

    // Close when clicking directly on overlay background
    var overlay = document.getElementById('modalOverlay');
    if (overlay) {
      overlay.addEventListener('click', function(ev) {
        if (ev.target === overlay) closeCustomizerModal();
      });
    }
  }

  function updateCustomizerLiveUI() {
    var cfg = V.tempAvatar;
    if (!cfg) return;
    var elPrev = document.getElementById('modalPreviewAvatar');
    var elName = document.getElementById('modalPreviewName');
    if (elPrev) elPrev.innerHTML = PIXEL_ASSETS.renderPixelAvatar(cfg, 96);
    if (elName) elName.textContent = cfg.name;

    // Update active tab buttons and panel visibility
    var tabBtns = modalContainer.querySelectorAll('[data-act="tab-customizer"]');
    for (var t = 0; t < tabBtns.length; t++) {
      var tabId = tabBtns[t].getAttribute('data-tab');
      var isActive = tabId === V.customizerTab;
      tabBtns[t].classList.toggle('active', isActive);
      var p = document.getElementById('panel-' + tabId);
      if (p) p.style.display = isActive ? '' : 'none';
    }

    var baseBtns = modalContainer.querySelectorAll('[data-act="set-base"]');
    for (var i = 0; i < baseBtns.length; i++) {
      baseBtns[i].classList.toggle('selected', baseBtns[i].getAttribute('data-val') === cfg.base);
    }
    var hatBtns = modalContainer.querySelectorAll('[data-act="set-hat"]');
    for (var j = 0; j < hatBtns.length; j++) {
      hatBtns[j].classList.toggle('selected', hatBtns[j].getAttribute('data-val') === cfg.hat);
    }
    var auraBtns = modalContainer.querySelectorAll('[data-act="set-aura"]');
    for (var k = 0; k < auraBtns.length; k++) {
      auraBtns[k].classList.toggle('selected', auraBtns[k].getAttribute('data-val') === cfg.aura);
    }
    var colBtns = modalContainer.querySelectorAll('[data-act="set-color"]');
    for (var m = 0; m < colBtns.length; m++) {
      colBtns[m].classList.toggle('selected', colBtns[m].getAttribute('data-val') === cfg.color);
    }
  }

  function closeCustomizerModal() {
    V.showCustomizer = false;
    V.tempAvatar = null;
    modalContainer.innerHTML = '';
  }

  // A world's map: its sub-worlds in order along a path, each with up to 3 stars
  function renderWorld() {
    var w = worldOf(V.world), subs = subworlds(w), got = 0;
    subs.forEach(function (s) { got += masteryOf(s.stat).stars; });
    var h = '<div class="qtop"><button class="btn ghost" data-act="home" style="min-height:40px;padding:8px 16px;">' + PIXEL_ASSETS.renderPixelIcon('arrow_left', 16) + ' Mundos</button></div>';
    h += '<section class="world-hero" style="--c:' + COLORS[w.id] + '">' + PIXEL_ASSETS.renderWorldScene(w.id);
    h += '<div class="world-hero-txt"><span class="eyebrow">' + (w.bonus ? 'Mundo Bónus' : 'Mundo ' + w.n) + ' · ' + w.id + '</span><h1>' + esc(w.nome) + '</h1>';
    h += '<p class="muted">' + esc(themeOf(w.id)) + '</p>';
    h += '<span class="world-stars">' + PIXEL_ASSETS.renderPixelIcon('star', 16) + ' ' + got + ' / ' + (subs.length * 3) + ' estrelas</span></div></section>';
    h += '<ol class="sw-path" style="--c:' + COLORS[w.id] + '">';
    subs.forEach(function (s, i) {
      var m = masteryOf(s.stat);
      h += '<li><button class="sw-node' + (m.stars === 3 ? ' done' : '') + '" data-act="sub" data-cat="' + s.cat + '"' + (s.concept ? ' data-concept="' + s.concept + '"' : '') + '>';
      h += '<span class="sw-num">' + w.n + '-' + (i + 1) + '</span>';
      h += '<span class="sw-body"><span class="sw-name">' + esc(s.nome) + '</span>';
      h += '<span class="sw-sub">' + (m.n ? m.n + ' respondida' + (m.n === 1 ? '' : 's') + ' · ' + Math.round(m.pct * 100) + '% nas últimas ' + Math.min(10, (s.stat.rec || []).length) : 'Ainda por explorar') + '</span></span>';
      h += starsHTML(m.stars) + '</button></li>';
    });
    h += '</ol>';
    var star = PIXEL_ASSETS.renderPixelIcon('star', 16);
    h += '<p class="muted sw-legend"><span>' + star + ' 50% de acerto</span><span>' + star + star + ' 70% em 6 respostas</span><span>' + star + star + star + ' 85% nas últimas 10</span></p>';
    return h;
  }
  function openWorld(id) {
    if (!worldOf(id)) return;
    SFX.click();
    V.world = id; V.screen = 'world'; V.mode = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  var tick = null;
  function render() {
    if (tick) { clearInterval(tick); tick = null; }
    app.innerHTML = V.screen === 'home' ? renderHome() : V.screen === 'world' ? renderWorld() : V.screen === 'end' ? renderEnd() : V.screen === 'report' ? renderReport() : renderQ();
    updateNavAvatar();

    if (V.screen === 'q' && V.mode === 'sim') {
      var upd = function () {
        var el = document.getElementById('timer');
        if (!el) return;
        var s = Math.round((Date.now() - V.sim.t0) / 1000);
        el.textContent = fmtT(s);
        el.style.color = s > SIM_MIN * 60 ? 'var(--bad)' : '';
      };
      upd();
      tick = setInterval(upd, 1000);
    }

    var nb = document.getElementById('nextbtn');
    if (nb) nb.focus({ preventScroll: true });
    var rh = document.querySelector('.rep-hist');
    if (rh) rh.scrollLeft = rh.scrollWidth; // newest phases first in view when the chart scrolls

    var fx = pendingFx; pendingFx = [];
    fx.forEach(function (fn) { fn(); });
  }

  // Question Flow Logic
  // A question not seen recently; a concept narrows it to one sub-world (only formats this app renders)
  function fresher(id, concept) {
    var q, tries = 0, opts = concept ? { concept: concept, kinds: GEN.LEGACY_KINDS } : undefined;
    do { q = GEN.make(id, opts); tries++; } while (V.recent.indexOf(sig(q)) >= 0 && tries < 15);
    V.recent.push(sig(q)); if (V.recent.length > 30) V.recent.shift();
    return q;
  }

  function nextQ() {
    if (V.mode === 'sim' && V.done) {
      V.sim.i++;
      if (V.sim.i >= V.sim.list.length) return simEnd();
    }
    V.done = false; V.pick = null; V.order = []; V.selfOpen = false; V.grade = null; V.draft = '';
    if (V.mode === 'sim') {
      V.q = V.sim.list[V.sim.i];
    } else if (V.mode === 'erros') {
      var errs = V.cat ? S.errs.filter(function (e) { return e.cat === V.cat; }) : S.errs;
      if (!errs.length) {
        launchConfetti('grand');
        toast(V.cat ? 'Já não tens erros guardados neste tema!' : 'Todos os erros foram resolvidos! Parabéns!');
        return home();
      }
      var pool = errs.filter(function (e) { return sig(e) !== (V.q ? sig(V.q) : ''); });
      var base = GEN.pick(pool.length ? pool : errs);
      V.q = JSON.parse(JSON.stringify(base));
      if (V.q.kind === 'mc' && V.q.cat !== 'bug') {
        var right = V.q.opts[V.q.ans];
        V.q.opts = GEN.shuffle(V.q.opts);
        V.q.ans = V.q.opts.indexOf(right);
      }
      if (V.q.kind === 'order') V.q.pieces = GEN.shuffle(V.q.pieces);
    } else if (V.mode === 'mix') {
      V.q = fresher(GEN.pick(GEN.CATS.filter(function (c) { return c.id !== 'papel'; })).id);
    } else {
      V.q = fresher(V.cat, V.concept);
    }
    V.screen = 'q';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function start(mode, cat, concept) {
    SFX.click();
    V.mode = mode; V.cat = cat || null; V.concept = concept || null; V.streak = 0; V.sess = { n: 0, ok: 0 }; V.q = null;
    if (mode === 'sim') {
      var list = [];
      SIM_PLAN.forEach(function (p) { for (var i = 0; i < p[1]; i++) list.push(fresher(p[0])); });
      V.sim = { id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), list: list, i: 0, res: [], t0: Date.now(), d: today() };
      persistSim(true);
    }
    nextQ();
  }

  // The simulado in progress survives leaving the screen, reloading or closing the tab
  function simElapsed() { return Math.max(0, Math.round((Date.now() - V.sim.t0) / 1000)); }
  // Only the tab that owns the stored simulado may write it: if another tab finished, discarded or
  // replaced it, this (stale) tab must not bring it back. `isNew` is for a simulado just started here.
  function persistSim(isNew) {
    if (!V.sim || V.sim.finished) return;
    var stored = load().simCur;
    if (!isNew && (!stored || stored.id !== V.sim.id)) return;
    S.simCur = { id: V.sim.id, list: V.sim.list, res: V.sim.res.map(function (r) { return { pick: r.pick, ok: r.ok }; }), secs: simElapsed(), d: V.sim.d };
    save();
  }
  function resumeSim() {
    var c = S.simCur;
    if (!c) return start('sim');
    SFX.click();
    V.mode = 'sim'; V.cat = null; V.streak = 0; V.sess = { n: 0, ok: 0 }; V.q = null; V.done = false;
    // Time away from the simulado does not count: the clock restarts from the saved duration
    V.sim = {
      id: c.id, list: c.list, i: c.res.length, t0: Date.now() - c.secs * 1000, d: c.d,
      res: c.res.map(function (r, k) { return { q: c.list[k], pick: r.pick, ok: r.ok }; })
    };
    if (V.sim.i >= V.sim.list.length) return simEnd();
    nextQ();
  }
  function discardSim() {
    S.simCur = null;
    V.sim = null;
    save();
  }

  function openReport() {
    SFX.click();
    V.screen = 'report';
    V.mode = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function home() {
    SFX.click();
    if (V.screen === 'q' && V.mode === 'sim') persistSim();
    V.screen = 'home';
    V.mode = null;
    V.world = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function choose(i) {
    var q = V.q; if (V.done || q.kind !== 'mc') return;
    var ok = i === q.ans ? 1 : 0;
    V.pick = i;
    V.done = true;
    if (V.mode === 'sim') {
      V.sim.res.push({ q: q, pick: q.opts[i], ok: ok });
    }
    record(q, ok);
    if (V.mode === 'sim') persistSim();
    render();
  }

  function checkOrder() {
    var q = V.q; if (V.done || !V.order.length) return;
    var ok = V.order.join(',') === q.solution.join(',') ? 1 : 0;
    V.done = true;
    if (V.mode === 'sim') {
      V.sim.res.push({ q: q, pick: V.order.map(function (id) { return byPiece(q, id).text; }).join('\n'), ok: ok });
    }
    record(q, ok);
    if (V.mode === 'sim') persistSim();
    render();
  }

  function byPiece(q, id) {
    for (var i = 0; i < q.pieces.length; i++) if (q.pieces[i].id === id) return q.pieces[i];
    return null;
  }

  function selfGrade(v) {
    if (V.done) return;
    V.done = true;
    V.grade = v;
    if (V.mode === 'sim') {
      V.sim.res.push({ q: V.q, pick: v === 1 ? 'Acertei (100%)' : v === 0.5 ? 'Parcial (50%)' : 'Errei (0%)', ok: v });
    }
    record(V.q, v);
    if (V.mode === 'sim') persistSim();
    render();
  }

  function simEnd() {
    var sim = V.sim, ok = 0;
    sim.res.forEach(function (r) { ok += r.ok; });
    var nota = Math.round(ok / sim.list.length * 20 * 10) / 10;
    sim.nota = nota;
    sim.secs = Math.round((Date.now() - sim.t0) / 1000);
    V.streak = 0;

    // Each completed simulado is a phase of the cumulative report
    var before = REPORT.analyze(S.sims);
    var last = S.sims[S.sims.length - 1];
    var by = {}, wrong = [];
    sim.res.forEach(function (r) {
      var b = by[r.q.cat] || (by[r.q.cat] = [0, 0]);
      b[0] += r.ok; b[1]++;
      if (r.ok < 1) wrong.push({ q: r.q, pick: r.pick });
    });
    var phase = { n: (last ? last.n || S.sims.length : 0) + 1, d: today(), nota: nota, ok: ok, total: sim.list.length, secs: sim.secs, by: by, wrong: wrong };
    S.sims.push(phase);
    if (S.sims.length > MAX_PHASES) S.sims.shift();
    S.simCur = null;
    sim.finished = true;
    sim.phase = phase;
    sim.reportDiff = REPORT.diff(before, REPORT.analyze(S.sims));
    S.best = Math.max(S.best, nota);
    var bonus = ok * 10 + Math.round(nota * 5);
    checkBadges();
    save();
    addXP(bonus);
    save();
    sim.bonus = bonus;
    V.screen = 'end';
    if (nota >= 14 && !FX.isCelebrating()) launchConfetti('grand');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Copies a code block's text (rebuilt from the rendered lines, never from HTML)
  function copyCode(btn) {
    var box = btn.closest('.code-container');
    if (!box) return;
    var txt = Array.prototype.map.call(box.querySelectorAll('.lcode'), function (l) { return l.textContent; }).join('\n');
    var done = function () {
      btn.textContent = 'Copiado!';
      setTimeout(function () { btn.textContent = 'Copiar'; }, 1500);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () {});
  }

  // Event Delegations
  document.addEventListener('click', function (e) {
    if (FX.isCelebrating()) return; // a celebration card is on top
    var b = e.target.closest('[data-act]');
    if (!b || b.getAttribute('aria-disabled') === 'true' || b.disabled) return;
    var a = b.getAttribute('data-act');
    if (a !== 'reset') V.confirmReset = false;
    if (a !== 'discard-sim') V.confirmDiscard = false;

    if (a === 'copy') { copyCode(b); return; }
    if (a === 'sim' && S.simCur) resumeSim();
    else if (a === 'resume') resumeSim();
    else if (a === 'discard-sim') {
      if (V.confirmDiscard) { discardSim(); V.confirmDiscard = false; toast('Simulado em curso descartado.'); } else V.confirmDiscard = true;
      render();
      var keep = document.querySelector('[data-act="discard-sim"]') || document.querySelector('.hero-main [data-act="sim"]');
      if (keep) keep.focus({ preventScroll: true });
    }
    else if (a === 'report') openReport();
    else if (a === 'erros-cat') start('erros', b.getAttribute('data-id'));
    else if (a === 'sim' || a === 'mix' || a === 'erros') start(a);
    else if (a === 'cat') { V.world = null; start('cat', b.getAttribute('data-id')); }
    else if (a === 'world') openWorld(b.getAttribute('data-id'));
    else if (a === 'sub') start('cat', b.getAttribute('data-cat'), b.getAttribute('data-concept'));
    else if (a === 'home') home();
    else if (a === 'opt') choose(+b.getAttribute('data-i'));
    else if (a === 'next') nextQ();
    else if (a === 'pickp') { SFX.click(); V.order.push(b.getAttribute('data-id')); render(); }
    else if (a === 'unpick') { SFX.click(); var id = b.getAttribute('data-id'); V.order = V.order.filter(function (x) { return x !== id; }); render(); }
    else if (a === 'clear') { SFX.click(); V.order = []; render(); }
    else if (a === 'check') checkOrder();
    else if (a === 'reveal') { SFX.click(); var d = document.getElementById('draft'); V.draft = d ? d.value : ''; V.selfOpen = true; render(); }
    else if (a === 'grade') selfGrade(+b.getAttribute('data-v'));
    else if (a === 'reset') {
      if (V.confirmReset) {
        S = fresh();
        save();
        V.confirmReset = false;
        toast('Todo o progresso foi reiniciado.');
      } else {
        V.confirmReset = true;
      }
      render();
    }
    // Customizer actions
    else if (a === 'tab-customizer') {
      SFX.click();
      V.customizerTab = b.getAttribute('data-tab');
      updateCustomizerLiveUI();
    }
    else if (a === 'open-customizer') {
      openCustomizerModal();
    }
    else if (a === 'close-customizer') {
      SFX.click();
      closeCustomizerModal();
    }
    else if (a === 'set-base') {
      SFX.pixelBlip();
      var val = b.getAttribute('data-val');
      V.tempAvatar.base = val;
      var found = BASES.find(function(x){ return x.id === val; });
      if (found) V.tempAvatar.name = found.name;
      updateCustomizerLiveUI();
    }
    else if (a === 'set-hat') {
      SFX.pixelBlip();
      V.tempAvatar.hat = b.getAttribute('data-val');
      updateCustomizerLiveUI();
    }
    else if (a === 'set-aura') {
      SFX.pixelBlip();
      V.tempAvatar.aura = b.getAttribute('data-val');
      updateCustomizerLiveUI();
    }
    else if (a === 'set-color') {
      SFX.pixelBlip();
      V.tempAvatar.color = b.getAttribute('data-val');
      updateCustomizerLiveUI();
    }
    else if (a === 'randomize-avatar') {
      SFX.pixelBlip();
      var curLvl = level(S.xp);
      var randBase = GEN.pick(BASES);
      var availHats = HATS.filter(function(h){ return curLvl >= h.reqLvl; });
      var randHat = GEN.pick(availHats);
      var randAura = GEN.pick(AURAS);
      var randCol = GEN.pick(COLORS_LIST);
      V.tempAvatar = {
        base: randBase.id,
        hat: randHat.id,
        aura: randAura.id,
        color: randCol,
        name: randBase.name
      };
      updateCustomizerLiveUI();
    }
    else if (a === 'save-avatar') {
      SFX.levelUp();
      launchConfetti('streak');
      S.avatar = JSON.parse(JSON.stringify(V.tempAvatar));
      save();
      closeCustomizerModal();
      render();
      toast('Mascote ' + S.avatar.name + ' equipada com sucesso!');
    }
  });

  document.getElementById('openCustomizerBtnNav').addEventListener('click', function () {
    openCustomizerModal();
  });

  // Report: a phase's wrong answers are only rendered when its <details> is opened
  app.addEventListener('toggle', function (e) {
    var d = e.target;
    if (!d.classList || !d.classList.contains('rep-phase') || !d.open) return;
    var body = d.querySelector('.rep-phase-body');
    if (body && !body.innerHTML) body.innerHTML = phaseBodyHTML(+d.getAttribute('data-phase'));
  }, true);

  // Another tab changed the saved progress: adopt it, so this tab never writes back an old snapshot
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY) return;
    S = load();
    if (V.mode === 'sim' && V.sim && !V.sim.finished && V.screen === 'q') {
      if (!S.simCur || S.simCur.id !== V.sim.id) {
        V.sim = null; V.mode = null; V.screen = 'home';
        toast('Este simulado foi concluído ou descartado noutro separador.');
        render();
      } else if (S.simCur.res.length !== V.sim.res.length) {
        V.mode = null; V.screen = 'home';
        toast('Este simulado avançou noutro separador. Retoma-o aqui para continuar.');
        render();
      }
    } else if (V.screen === 'home' || V.screen === 'report' || V.screen === 'world') {
      render();
    }
  });

  // Keep the simulado in progress (answers and time) when the tab is hidden or closed
  document.addEventListener('visibilitychange', function () { if (document.hidden && V.screen === 'q' && V.mode === 'sim') persistSim(); });
  window.addEventListener('pagehide', function () { if (V.screen === 'q' && V.mode === 'sim') persistSim(); });

  app.addEventListener('input', function (e) { if (e.target.id === 'draft') V.draft = e.target.value; });
  app.addEventListener('keydown', function (e) {
    if (e.target.id === 'draft' && e.key === 'Tab') {
      e.preventDefault();
      var t = e.target, s = t.selectionStart;
      t.value = t.value.slice(0, s) + '    ' + t.value.slice(t.selectionEnd);
      t.selectionStart = t.selectionEnd = s + 4;
      V.draft = t.value;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && V.showCustomizer) {
      closeCustomizerModal();
      return;
    }
    if (V.screen !== 'q' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (FX.isCelebrating()) return; // a celebration card owns the keyboard
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
    var q = V.q;
    if (!V.done && q.kind === 'mc' && /^[1-9]$/.test(e.key)) {
      var i = +e.key - 1;
      if (i < q.opts.length) { e.preventDefault(); choose(i); }
    } else if (V.done && e.key === 'Enter') {
      e.preventDefault();
      nextQ();
    }
  });

  // Theme Switcher Logic
  var themeToggle = document.getElementById('themeToggle');
  function applyTheme(th) {
    document.documentElement.setAttribute('data-theme', th);
    try { localStorage.setItem('simfreq-theme', th); } catch (e) {}
    themeToggle.innerHTML = PIXEL_ASSETS.renderPixelIcon(th === 'dark' ? 'sun' : 'moon', 20);
  }
  var savedTheme = 'light';
  try {
    savedTheme = localStorage.getItem('simfreq-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  } catch (e) {}
  applyTheme(savedTheme);

  themeToggle.addEventListener('click', function () {
    SFX.click();
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(cur);
  });

  // Sound Switcher Logic
  var soundToggle = document.getElementById('soundToggle');
  function updateSoundIcon(en) {
    soundToggle.innerHTML = PIXEL_ASSETS.renderPixelIcon(en ? 'sound_on' : 'sound_off', 20);
    soundToggle.style.opacity = en ? '1' : '0.5';
  }
  updateSoundIcon(SFX.isEnabled());
  soundToggle.addEventListener('click', function () {
    var en = SFX.toggle();
    updateSoundIcon(en);
    if (en) SFX.click();
    toast(en ? 'Sons ativados' : 'Sons silenciados');
  });

  V.draft = '';
  render();
})();
