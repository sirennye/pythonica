// Motor de perguntas com semente (GEN v2): categorias, gerador pseudoaleatório, templates, construção, validação e correção.
var GEN = (function () {
  'use strict';

  // ---------- UI-only randomness (legacy helpers for app.js; never used to build items) ----------
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // ---------- small helpers ----------
  var hasOwn = Object.prototype.hasOwnProperty;
  var LIM = { str: 2000, arr: 50, optMin: 2, optMax: 6, rows: 8, ans: 500, fill: 200, wrong: 10, pieces: 30 };
  function own(o, k) { return o !== null && typeof o === 'object' && hasOwn.call(o, k); }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isInt(v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v; }
  function isStr(v, max) { return typeof v === 'string' && v.length <= (max || LIM.str); }
  function indexOf(a, v) { for (var i = 0; i < a.length; i++) if (a[i] === v) return i; return -1; }
  function has(a, v) { return indexOf(a, v) >= 0; }
  function rep(s, n) { var o = ''; for (var i = 0; i < n; i++) o += s; return o; }
  function trim(s) { return String(s).replace(/^\s+|\s+$/g, ''); }
  function rtrim(s) { return String(s).replace(/\s+$/, ''); }
  function lead(s) { return /^ */.exec(s)[0].length; }
  function fmtF(x) { return (isFinite(x) && x % 1 === 0) ? x.toFixed(1) : String(x); }
  function strArr(a, max) {
    if (!Array.isArray(a)) return [];
    var o = [];
    for (var i = 0; i < a.length && o.length < (max || 500); i++) if (typeof a[i] === 'string') o.push(a[i]);
    return o;
  }
  function isStrList(a, maxLen, maxItem) {
    if (!Array.isArray(a) || a.length > (maxLen || LIM.arr)) return false;
    for (var i = 0; i < a.length; i++) if (!isStr(a[i], maxItem)) return false;
    return true;
  }
  // Output normalisation: CRLF, trailing spaces per line, trailing/leading blank lines.
  function normOut(s) {
    var L = String(s).replace(/\r\n?/g, '\n').split('\n');
    for (var i = 0; i < L.length; i++) L[i] = rtrim(L[i]);
    return L.join('\n').replace(/\n+$/, '').replace(/^\n+/, '');
  }
  // Collapse whitespace outside string literals (for textual code comparison).
  function squash(s) {
    var o = '', q = '', sp = false, i, c;
    s = trim(s);
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (q) { o += c; if (c === '\\' && i + 1 < s.length) { o += s.charAt(++i); } else if (c === q) q = ''; continue; }
      if (c === ' ' || c === '\t') { sp = true; continue; }
      if (sp && o) o += ' ';
      sp = false;
      if (c === "'" || c === '"') q = c;
      o += c;
    }
    return o;
  }

  // ---------- hashing and seeded rng (sfc32 seeded by cyrb128; ES5, no Math.imul) ----------
  function imul(a, b) {
    var ah = (a >>> 16) & 0xffff, al = a & 0xffff, bh = (b >>> 16) & 0xffff, bl = b & 0xffff;
    return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0)) | 0;
  }
  function cyrb128(str) {
    var h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762, i, k;
    for (i = 0; i < str.length; i++) {
      k = str.charCodeAt(i);
      h1 = h2 ^ imul(h1 ^ k, 597399067);
      h2 = h3 ^ imul(h2 ^ k, 2869860233);
      h3 = h4 ^ imul(h3 ^ k, 951274213);
      h4 = h1 ^ imul(h4 ^ k, 2716044179);
    }
    h1 = imul(h3 ^ (h1 >>> 18), 597399067);
    h2 = imul(h4 ^ (h2 >>> 22), 2869860233);
    h3 = imul(h1 ^ (h3 >>> 17), 951274213);
    h4 = imul(h2 ^ (h4 >>> 19), 2716044179);
    h1 ^= (h2 ^ h3 ^ h4); h2 ^= h1; h3 ^= h1; h4 ^= h1;
    return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
  }
  // Stable short hash (≤ 13 chars, base36).
  function hash(str) {
    var h = cyrb128(String(str));
    return h[0].toString(36) + (h[1] >>> 12).toString(36);
  }
  function sfc32(a, b, c, d) {
    return function () {
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      var t = (a + b) | 0;
      a = b ^ (b >>> 9); b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11); d = (d + 1) | 0;
      t = (t + d) | 0; c = (c + t) | 0;
      return (t >>> 0) / 4294967296;
    };
  }

  // Identifier pools (never Python keywords or builtins), split by language.
  var NAMES = {
    num: { pt: ['n', 'x', 'total', 'valor', 'num', 'idade', 'nota', 'k', 'm', 'limite', 'qtd', 'pontos', 'conta'], en: ['count', 'value', 'score', 'size', 'limit', 'num', 'total', 'level'] },
    str: { pt: ['s', 'texto', 'palavra', 'frase', 'nome', 'msg', 'linha', 'cadeia'], en: ['text', 'word', 'name', 'line', 'msg', 'label'] },
    tup: { pt: ['t', 'tup', 'valores', 'notas', 'dados', 'numeros', 'medidas'], en: ['values', 'data', 'nums', 'items', 'scores'] },
    list: { pt: ['lista', 'lst', 'valores', 'notas', 'nomes', 'itens', 'dados'], en: ['items', 'nums', 'values', 'data', 'scores'] },
    dict: { pt: ['d', 'dicio', 'mapa', 'tabela', 'contagem', 'registo', 'codigos'], en: ['d', 'counts', 'data', 'mapping', 'table'] },
    func: { pt: ['f', 'g', 'calcula', 'processa', 'transforma', 'aplica', 'funcao'], en: ['compute', 'process', 'apply', 'calc', 'func'] },
    idx: { pt: ['i', 'j', 'k', 'pos', 'idx', 'p'], en: ['i', 'j', 'index', 'pos'] },
    bool: { pt: ['ok', 'achou', 'valido', 'existe', 'ativo', 'pronto'], en: ['found', 'done', 'valid', 'flag', 'ready'] },
    acc: { pt: ['soma', 'total', 'acc', 'res', 'resultado', 'acumulado'], en: ['acc', 'total', 'result', 'tally', 'running'] }
  };
  // Words for string values: lowercase ASCII (no accents), and a separate accented list.
  var WORDS = ['programa', 'tartaruga', 'python', 'algoritmo', 'teclado', 'janela', 'caneta', 'banana', 'castelo', 'girafa',
    'abacaxi', 'livro', 'ciclo', 'gato', 'mesa', 'porta', 'casa', 'barco', 'pato', 'bola', 'dado', 'cubo', 'folha', 'papel',
    'escola', 'planeta', 'estrela', 'cometa', 'sapato', 'camisa', 'ponte', 'torre', 'viagem', 'rato', 'queijo', 'tomate',
    'cenoura', 'morango', 'laranja', 'chave', 'tecla', 'sol', 'lua', 'mar', 'rio', 'computador', 'coimbra', 'lisboa', 'porto',
    'amarelo', 'azul', 'verde', 'janeiro', 'domingo', 'pirata', 'robot', 'violino', 'piano', 'tambor', 'museu', 'jardim'];
  var WORDS_ACC = ['ecrã', 'avó', 'café', 'pão', 'limão', 'maçã', 'lápis', 'coração', 'ação', 'fácil', 'música', 'árvore'];

  function seedStr(seed) {
    if (typeof seed === 'number' && isFinite(seed)) return String(seed);
    if (typeof seed === 'string' && seed.length > 0 && seed.length <= 64) return seed;
    return '';
  }

  function rng(seed) {
    var s = cyrb128('pythonica|' + (typeof seed === 'string' ? seed : String(seed)));
    var f = sfc32(s[0], s[1], s[2], s[3]), i;
    for (i = 0; i < 12; i++) f();
    var used = {}, lang = null;
    var r = {
      next: function () { return f(); },
      int: function (a, b) { if (b < a) { var t = a; a = b; b = t; } return a + Math.floor(f() * (b - a + 1)); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      shuffle: function (arr) {
        var a = arr.slice();
        for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(f() * (k + 1)); var t = a[k]; a[k] = a[j]; a[j] = t; }
        return a;
      },
      chance: function (p) { return f() < p; },
      // Distinct identifier of a kind; one language per rng (75% pt, 25% en); never repeats within this rng.
      name: function (kind, lg) {
        var pool = NAMES[kind] || NAMES.num, k, c, cand;
        if (!lang) lang = f() < 0.75 ? 'pt' : 'en';
        var order = [lg || lang, (lg || lang) === 'pt' ? 'en' : 'pt'];
        for (k = 0; k < 2; k++) {
          cand = [];
          for (c = 0; c < pool[order[k]].length; c++) if (!used[pool[order[k]][c]]) cand.push(pool[order[k]][c]);
          if (cand.length) { var nm = cand[Math.floor(f() * cand.length)]; used[nm] = true; return nm; }
        }
        for (k = 2; ; k++) { nm = pool.pt[0] + k; if (!used[nm]) { used[nm] = true; return nm; } }
      },
      // Mark identifiers as taken (e.g. fixed names already in the code).
      reserve: function () { for (var k = 0; k < arguments.length; k++) used[arguments[k]] = true; },
      // Lowercase ASCII word, optional length bounds; distinct within this rng while possible.
      word: function (min, max) {
        var cand = [], c, w;
        min = min || 1; max = max || 99;
        for (c = 0; c < WORDS.length; c++) { w = WORDS[c]; if (w.length >= min && w.length <= max && !used['w:' + w]) cand.push(w); }
        if (!cand.length) for (c = 0; c < WORDS.length; c++) if (WORDS[c].length >= min && WORDS[c].length <= max) cand.push(WORDS[c]);
        if (!cand.length) cand = WORDS;
        w = cand[Math.floor(f() * cand.length)];
        used['w:' + w] = true;
        return w;
      },
      wordAcc: function () { return WORDS_ACC[Math.floor(f() * WORDS_ACC.length)]; },
      // k distinct integers in [lo, hi] (in random order).
      distinct: function (k, lo, hi) {
        var o = [], guard = 0;
        if (hi - lo + 1 < k) k = hi - lo + 1;
        while (o.length < k && guard++ < 10000) { var v = lo + Math.floor(f() * (hi - lo + 1)); if (indexOf(o, v) < 0) o.push(v); }
        return o;
      },
      // Quote style for string literals: mostly single quotes, sometimes double.
      quote: function () { return f() < 0.8 ? "'" : '"'; }
    };
    return r;
  }

  // ---------- categories and formats ----------
  var CATS = [
    { id: 'teoria', nome: 'Conceitos e algoritmos', tema: 'T1' },
    { id: 'expr', nome: 'Operadores, precedência e print', tema: 'T2' },
    { id: 'tipos', nome: 'Tipos, conversões e input', tema: 'T2' },
    { id: 'cond', nome: 'if, while, break e continue', tema: 'T2' },
    { id: 'range', nome: 'range e ciclos for', tema: 'T3' },
    { id: 'str', nome: 'Strings: índices, fatias e métodos', tema: 'T3' },
    { id: 'tup', nome: 'Tuplos e memória', tema: 'T3' },
    { id: 'func', nome: 'Funções: return, print e parâmetros', tema: 'T3' },
    { id: 'colecoes', nome: 'Tuplos, listas e dicionários: diferenças', tema: 'T4' },
    { id: 'listas', nome: 'Listas: mutabilidade, métodos e cópias', tema: 'T4' },
    { id: 'dict', nome: 'Dicionários: chaves, valores e métodos', tema: 'T4' },
    { id: 'turtle', nome: 'Turtle, math e random', tema: 'T5' },
    { id: 'fich', nome: 'Ficheiros: ler, escrever e processar', tema: 'T6' },
    { id: 'missao', nome: 'Missão: analisador de registos', tema: 'Mix' },
    { id: 'bug', nome: 'Encontra o erro', tema: 'Mix' },
    { id: 'order', nome: 'Ordena o código', tema: 'Mix' },
    { id: 'papel', nome: 'Escrever à mão', tema: 'Mix' }
  ];
  function byId(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }

  var FORMATS = ['mc', 'concept', 'explain', 'traceback', 'reverse', 'bug', 'output', 'count', 'trace', 'fill', 'parsons', 'self'];
  var KIND = { mc: 'mc', concept: 'mc', explain: 'mc', traceback: 'mc', reverse: 'mc', bug: 'mc', output: 'input', count: 'input', trace: 'trace', fill: 'fill', parsons: 'order', self: 'self' };
  var LEGACY_KINDS = ['mc', 'order', 'self']; // what the pre-v2 app.js renders
  var TPL_RE = /^[a-z][a-z0-9_.\-]{1,47}$/;
  var TAG_RE = /^[A-Z]{2,3}-[0-9]{1,2}$/;
  var ID_RE = /^[A-Za-z0-9_-]{1,32}$/;
  var VAR_RE = /^[A-Za-z_][A-Za-z0-9_]{0,30}$/;
  var FATAL = { TimeoutError: 1, UnsupportedError: 1, InternalError: 1 };
  var EMPTY = '(não aparece nada no ecrã)';
  var ERR_TYPES = ['TypeError', 'NameError', 'IndexError', 'ValueError', 'ZeroDivisionError', 'SyntaxError', 'AttributeError', 'IndentationError'];
  function errText(type) { return 'Dá erro (' + type + ')'; }
  function noErrText(out) { return 'Não dá erro: mostra ' + (out === '' ? 'nada' : out.split('\n').join(' / ')); }
  function errLabel(type, line) { return type + ' na linha ' + line; }

  // Lazy access to sibling modules (ADAPT loads after this file).
  function PY() { return typeof PYMINI !== 'undefined' ? PYMINI : null; }
  function MI() { return typeof MISC !== 'undefined' ? MISC : null; }
  function AD() { return typeof ADAPT !== 'undefined' ? ADAPT : null; }

  function validTag(t) {
    if (t === '') return true;
    if (typeof t !== 'string' || !TAG_RE.test(t)) return false;
    var M = MI();
    return M && M.TAGS ? own(M.TAGS, t) : true;
  }
  function validConcept(c) {
    if (typeof c !== 'string' || !/^[a-z0-9-]{1,32}$/.test(c)) return false;
    var M = MI();
    return M && M.CONCEPTS ? own(M.CONCEPTS, c) : true;
  }
  function canonConcept(c) {
    if (typeof c !== 'string' || !c) return '';
    var M = MI();
    if (M && M.CONCEPTS && own(M.CONCEPTS, c)) return c;
    if (M && M.ALIAS && own(M.ALIAS, c)) return M.ALIAS[c];
    return M ? '' : c;
  }
  function misSupported(tag) { var P = PY(); return !!(P && P.MIS_SUPPORTED && has(P.MIS_SUPPORTED, tag)); }

  // ---------- execution ----------
  function exec(src, o, B, role, tag) {
    var P = PY(), res;
    o = o || {};
    if (!P) res = { out: '', error: { type: 'UnsupportedError', line: 0, msg: 'PYMINI em falta' }, steps: 0, trace: null };
    else {
      try {
        res = P.run(src, { input: o.input || [], files: o.files || (B && B.spec && B.spec.files) || null, maxSteps: o.maxSteps || 20000, mis: o.mis || null, trace: o.trace || null });
      } catch (e) {
        res = { out: '', error: { type: 'InternalError', line: 0, msg: String(e && e.message || e) }, steps: 0, trace: null };
      }
    }
    if (B && B.dbg) {
      B.dbg.execs.push({
        role: role || 'main', tag: tag || '', src: src, inputs: (o.input || []).slice(), out: res.out,
        error: res.error ? { type: res.error.type, line: res.error.line } : null,
        trace: o.trace ? { vars: o.trace.slice(), rows: traceRows(res, o.trace), lines: traceLines(res) } : null
      });
    }
    return res;
  }
  function isFatal(res) { return !!(res.error && FATAL[res.error.type]); }
  function outcome(res) {
    if (!res.error) return res.out === '' ? EMPTY : res.out;
    return (res.out ? res.out + '\n' : '') + errText(res.error.type);
  }
  function traceRows(res, vars) {
    var rows = [], t = res.trace || [], i, j, row;
    for (i = 0; i < t.length; i++) {
      row = [];
      for (j = 0; j < vars.length; j++) row.push(own(t[i].values, vars[j]) ? String(t[i].values[vars[j]]) : '');
      rows.push(row);
    }
    return rows;
  }
  function traceLines(res) { var o = [], t = res.trace || []; for (var i = 0; i < t.length; i++) o.push(t[i].line); return o; }

  // ---------- registry ----------
  var REG = {};       // id -> template
  var ORDER = [];     // registration order of ids
  var TPL_KEYS = ['id', 'cat', 'concept', 'level', 'formats', 'gen', 'desc', 'variants', 'builtin'];

  function register(list) {
    if (!Array.isArray(list)) list = [list];
    var i, k, t, f, staged = [];
    for (i = 0; i < list.length; i++) {
      t = list[i];
      var where = 'GEN.register: template #' + i + (t && typeof t.id === 'string' ? ' (' + t.id + ')' : '');
      if (!isObj(t)) throw new Error(where + ': não é um objeto');
      for (k in t) if (own(t, k) && !has(TPL_KEYS, k)) throw new Error(where + ": chave desconhecida '" + k + "'");
      if (typeof t.id !== 'string' || !TPL_RE.test(t.id)) throw new Error(where + ': id inválido (use /^[a-z][a-z0-9_.-]{1,47}$/)');
      if (own(REG, t.id) && !REG[t.id].builtin) throw new Error(where + ': id repetido');
      for (k = 0; k < staged.length; k++) if (staged[k].id === t.id) throw new Error(where + ': id repetido no mesmo pacote');
      if (!byId(t.cat)) throw new Error(where + ": categoria inválida '" + t.cat + "'");
      if (!validConcept(t.concept)) throw new Error(where + ": conceito inválido '" + t.concept + "' (use um id canónico de MISC.CONCEPTS)");
      if (!isInt(t.level) || t.level < 1 || t.level > 3) throw new Error(where + ': level tem de ser 1, 2 ou 3');
      if (!Array.isArray(t.formats) || !t.formats.length) throw new Error(where + ': formats vazio');
      for (k = 0; k < t.formats.length; k++) {
        f = t.formats[k];
        if (!has(FORMATS, f)) throw new Error(where + ": formato desconhecido '" + f + "'");
        if (indexOf(t.formats, f) !== k) throw new Error(where + ": formato repetido '" + f + "'");
      }
      if (typeof t.gen !== 'function') throw new Error(where + ': gen tem de ser uma função');
      if (t.variants !== undefined && (!isInt(t.variants) || t.variants < 1)) throw new Error(where + ': variants tem de ser um inteiro positivo');
      staged.push({ id: t.id, cat: t.cat, concept: t.concept, level: t.level, formats: t.formats.slice(), gen: t.gen, desc: typeof t.desc === 'string' ? t.desc : '', variants: t.variants || 0, builtin: !!t.builtin });
    }
    for (i = 0; i < staged.length; i++) {
      if (!own(REG, staged[i].id)) ORDER.push(staged[i].id);
      REG[staged[i].id] = staged[i];
    }
    bags = {};
    return staged.length;
  }
  function pub(t) { return { id: t.id, cat: t.cat, concept: t.concept, level: t.level, formats: t.formats.slice(), gen: t.gen, desc: t.desc, variants: t.variants, builtin: t.builtin }; }
  // Active templates of a category: pack templates replace the built-in fallbacks once any exist.
  function active(cat) {
    var ext = [], base = [], i, t;
    for (i = 0; i < ORDER.length; i++) {
      t = REG[ORDER[i]];
      if (cat && t.cat !== cat) continue;
      (t.builtin ? base : ext).push(t);
    }
    if (!cat) return ext.concat(base);
    return ext.length ? ext : base;
  }
  function templates(cat) { var a = active(cat), o = []; for (var i = 0; i < a.length; i++) o.push(pub(a[i])); return o; }
  function template(id) { return typeof id === 'string' && own(REG, id) ? pub(REG[id]) : null; }
  function formatsOf(cat) {
    var a = active(cat), o = [], i, j;
    for (i = 0; i < a.length; i++) for (j = 0; j < a[i].formats.length; j++) if (!has(o, a[i].formats[j])) o.push(a[i].formats[j]);
    return o;
  }

  // ---------- builder ----------
  function Reject(msg) { this.msg = msg; }
  function SpecErr(msg) { this.msg = msg; }
  function reject(msg) { throw new Reject(msg); }
  function specErr(msg) { throw new SpecErr(msg); }

  var DEFAULT_PROMPT = {
    mc: 'O que aparece no ecrã?',
    output: 'Escreve exatamente o que aparece no ecrã.',
    count: 'Quantas linhas aparecem no ecrã?',
    trace: 'Preenche a tabela: uma linha nova sempre que uma variável muda de valor. A primeira linha já está preenchida.',
    fill: 'Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.',
    parsons: 'Ordena as linhas e acerta a indentação para obter o programa pedido.',
    explain: 'O que faz este código?',
    reverse: 'Que código mostra exatamente este resultado no ecrã?',
    traceback: 'Ao correr este código, que erro aparece e em que linha?',
    bug: 'Em que linha está o erro?'
  };

  function inputsLead(inputs) {
    if (!inputs || !inputs.length) return '';
    return 'Quando o programa pede, escreves ' + inputs.join(' e depois ') + ' e carregas Enter. ';
  }

  // Virtual text files given to the interpreter: {name: content}
  function validFiles(f) {
    if (!isObj(f)) return false;
    var n = 0;
    for (var k in f) {
      if (!own(f, k)) continue;
      if (++n > 4 || !/^[A-Za-z0-9_.\-]{1,40}$/.test(k) || !isStr(f[k], 4000)) return false;
    }
    return true;
  }
  function copyFiles(f) { var o = {}; for (var k in f) if (own(f, k)) o[k] = f[k]; return o; }

  function checkSpec(spec, fmt) {
    if (!isObj(spec)) specErr('gen tem de devolver um objeto (ou null para rejeitar)');
    if (spec.code !== undefined && spec.code !== null && !isStrList(spec.code, LIM.arr)) specErr('code tem de ser um array de strings (≤ 50)');
    if (spec.code) for (var i = 0; i < spec.code.length; i++) if (/[\n\r]/.test(spec.code[i])) specErr('code: cada linha sem \\n');
    if (spec.run !== undefined && !isStrList(spec.run, 200)) specErr('run tem de ser um array de strings');
    if (typeof spec.why !== 'string' || !trim(spec.why)) specErr('why em falta');
    if (spec.prompt !== undefined && (typeof spec.prompt !== 'string' || !trim(spec.prompt))) specErr('prompt tem de ser uma string não vazia');
    if (spec.answer !== undefined && typeof spec.answer !== 'string') specErr('answer tem de ser uma string');
    if (spec.mis !== undefined && !isStrList(spec.mis, 20)) specErr('mis tem de ser um array de etiquetas');
    if (spec.mis) for (i = 0; i < spec.mis.length; i++) if (!validTag(spec.mis[i]) || !spec.mis[i]) specErr("mis: etiqueta desconhecida '" + spec.mis[i] + "'");
    if (spec.inputs !== undefined && !isStrList(spec.inputs, 20, 200)) specErr('inputs tem de ser um array de strings');
    if (spec.files !== undefined && !validFiles(spec.files)) specErr('files tem de ser um objeto {nome: texto} (≤ 4 ficheiros)');
    if (spec.distractors !== undefined) {
      if (!Array.isArray(spec.distractors) || spec.distractors.length > 20) specErr('distractors tem de ser um array (≤ 20)');
      for (i = 0; i < spec.distractors.length; i++) {
        var d = spec.distractors[i];
        if (!isObj(d) || (typeof d.t !== 'string' && typeof d.t !== 'number')) specErr('distractors[' + i + '].t em falta');
        if (d.tag !== undefined && !validTag(d.tag)) specErr("distractors: etiqueta desconhecida '" + d.tag + "'");
      }
    }
    if (spec.fallback !== undefined && !Array.isArray(spec.fallback)) specErr('fallback tem de ser um array');
    if (spec.choices !== undefined) {
      if (!Array.isArray(spec.choices) || spec.choices.length > 12) specErr('choices tem de ser um array (≤ 12)');
      for (i = 0; i < spec.choices.length; i++) {
        var c = spec.choices[i];
        if (!isObj(c) || (typeof c.t !== 'string' && !isStrList(c.t))) specErr('choices[' + i + '].t em falta');
        if (c.tag !== undefined && !validTag(c.tag)) specErr("choices: etiqueta desconhecida '" + c.tag + "'");
      }
    }
    if (spec.count !== undefined && typeof spec.count !== 'function') specErr('count tem de ser uma função(res) -> inteiro');
    if (fmt === 'trace' && (!isStrList(spec.trace, 6) || !spec.trace.length)) specErr('trace: lista de variáveis em falta');
    if (spec.trace) for (i = 0; i < spec.trace.length; i++) if (!VAR_RE.test(spec.trace[i])) specErr("trace: nome inválido '" + spec.trace[i] + "'");
  }

  function srcOf(spec) { return (spec.run || spec.code || []).join('\n'); }
  function needCode(spec) { if (!spec.code || !spec.code.length) specErr('code em falta'); }

  // Correct run (rejects the instance when PYMINI cannot execute it).
  function mainRun(B, o) {
    var spec = B.spec, res = exec(srcOf(spec), { input: spec.inputs, trace: o && o.trace }, B, 'main');
    if (isFatal(res)) reject('execução impossível: ' + res.error.type + ' (' + res.error.msg + ')');
    return res;
  }
  // Runs every supported mis tag; returns [{tag, res}] for non-fatal runs.
  function misRuns(B, o) {
    var spec = B.spec, out = [], i, tag, res;
    if (!spec.mis || spec.noRun) return out;
    for (i = 0; i < spec.mis.length; i++) {
      tag = spec.mis[i];
      if (!misSupported(tag)) { B.warn('mis: etiqueta ' + tag + ' não é simulada pelo PYMINI (ignorada)'); continue; }
      var m = {}; m[tag] = true;
      res = exec(srcOf(spec), { input: spec.inputs, mis: m, trace: o && o.trace }, B, 'mis', tag);
      if (!isFatal(res)) out.push({ tag: tag, res: res });
    }
    return out;
  }
  // Correct answer text for output-like formats: spec.answer wins, else execution.
  function correctOutcome(B) {
    var spec = B.spec;
    if (spec.noRun) {
      if (typeof spec.answer !== 'string') specErr('noRun exige answer');
      return { text: spec.answer, res: null };
    }
    var res = exec(srcOf(spec), { input: spec.inputs }, B, 'main');
    if (typeof spec.answer === 'string') {
      if (!isFatal(res) && normOut(outcome(res)) !== normOut(spec.answer)) B.warn('answer difere do PYMINI: «' + spec.answer + '» vs «' + outcome(res) + '»');
      return { text: spec.answer, res: isFatal(res) ? null : res };
    }
    if (isFatal(res)) reject('execução impossível: ' + res.error.type + ' (' + res.error.msg + ')');
    return { text: outcome(res), res: res };
  }

  // Plausible untagged fallbacks derived from the answer's shape.
  function autoFallback(ans) {
    var o = [], v, L, T, i, m = /^Dá erro \((\w+)\)$/.exec(ans);
    if (m) { for (i = 0; i < ERR_TYPES.length; i++) if (ERR_TYPES[i] !== m[1]) o.push(errText(ERR_TYPES[i])); return o; }
    if (/^-?\d+$/.test(ans)) { v = parseInt(ans, 10); return [String(v + 1), String(v - 1), String(v * 2), String(v + 2), String(-v), String(v + 10), fmtF(v)]; }
    if (/^-?\d+\.\d+$/.test(ans)) { v = parseFloat(ans); return [String(Math.floor(v)), fmtF(v + 1), fmtF(v * 2), fmtF(v - 1), String(Math.round(v))]; }
    if (ans === 'True' || ans === 'False') return [ans === 'True' ? 'False' : 'True', 'None', errText('TypeError'), ans === 'True' ? '1' : '0'];
    L = ans.split('\n');
    if (L.length > 1) {
      o.push(L.join(' '));
      o.push(L.slice(0, -1).join('\n'));
      o.push(L.slice().reverse().join('\n'));
      o.push(L.concat([L[L.length - 1]]).join('\n'));
      o.push(L[L.length - 1]);
      return o;
    }
    T = ans.split(' ');
    if (T.length > 1) {
      o.push(T.slice().reverse().join(' '));
      o.push(T.slice(1).join(' '));
      o.push(T.slice(0, -1).join(' '));
      o.push(T.join(''));
      o.push(T.join('\n'));
      return o;
    }
    if (ans === EMPTY) return ['None', errText('TypeError'), '0'];
    o.push("'" + ans + "'");
    if (ans.length > 1) { o.push(ans.slice(1)); o.push(ans.slice(0, -1)); }
    o.push(ans + ans.charAt(ans.length - 1));
    o.push(errText('TypeError'));
    return o;
  }

  // Assemble MC options: tagged candidates first (random subset), then untagged padding.
  function assemble(B, correct, tagged, untagged, opt) {
    opt = opt || {};
    var k = B.k, min = Math.min(3, k), seen = [normOut(correct)], picked = [], i, c, t;
    function take(list, max) {
      var out = [];
      for (i = 0; i < list.length && out.length < max; i++) {
        c = list[i]; t = String(c.t);
        var n = normOut(t);
        if (!n || t.length > LIM.str || has(seen, n)) continue;
        seen.push(n); out.push({ t: t, tag: c.tag || '' });
      }
      return out;
    }
    // Dedupe in priority order (mis runs first), then pick a random subset.
    var tg = B.r.shuffle(take(tagged, 99)).slice(0, k - 1);
    picked = tg;
    if (picked.length < k - 1) picked = picked.concat(take(untagged, k - 1 - picked.length));
    if (picked.length + 1 < min) reject('opções insuficientes (' + (picked.length + 1) + ')');
    var all = [{ t: correct, tag: '' }].concat(picked);
    if (opt.sortBy) all.sort(opt.sortBy);
    else all = B.r.shuffle(all);
    var opts = [], tags = [], ans = -1;
    for (i = 0; i < all.length; i++) { opts.push(all[i].t); tags.push(all[i].tag); if (all[i].t === correct && ans < 0) ans = i; }
    return { opts: opts, tags: tags, ans: ans };
  }
  function strList(x) { return Array.isArray(x) ? x.join('\n') : String(x); }
  function specDistractors(spec) {
    var o = [], d = spec.distractors || [];
    for (var i = 0; i < d.length; i++) o.push({ t: String(d[i].t), tag: d[i].tag || '' });
    return o;
  }
  function fallbacks(spec, ans) {
    var o = [], i, f = spec.fallback || [];
    for (i = 0; i < f.length; i++) o.push({ t: String(f[i]), tag: '' });
    var a = autoFallback(ans);
    for (i = 0; i < a.length; i++) o.push({ t: a[i], tag: '' });
    return o;
  }

  var BUILD = {};

  // Predict the output, multiple choice.
  BUILD.mc = function (B, it) {
    var spec = B.spec;
    needCode(spec);
    var c = correctOutcome(B);
    if (c.text.length > LIM.ans) reject('resposta demasiado longa');
    var tagged = [], ms = misRuns(B), i;
    for (i = 0; i < ms.length; i++) tagged.push({ t: outcome(ms[i].res), tag: ms[i].tag });
    tagged = tagged.concat(specDistractors(spec));
    var a = assemble(B, c.text, tagged, fallbacks(spec, c.text));
    it.opts = a.opts; it.tags = a.tags; it.ans = a.ans;
    return it;
  };

  // Typed output.
  BUILD.output = function (B, it) {
    var spec = B.spec, i;
    needCode(spec);
    var c = correctOutcome(B);
    if (c.res && c.res.error && typeof spec.answer !== 'string') reject('output com erro (use mc/traceback)');
    var ans = c.text;
    if (ans === EMPTY || !normOut(ans)) reject('output vazio');
    if (ans.length > 400 || ans.split('\n').length > 10) reject('output demasiado longo para escrever');
    it.answer = ans;
    it.accept = [ans];
    if (normOut(ans) !== ans) it.accept.push(normOut(ans));
    it.numeric = /^-?\d+(\.\d+)?(e[+-]?\d+)?$/.test(ans);
    it.wrong = wrongList(B, ans, misRuns(B), function (res) { return res.error ? null : res.out; });
    return it;
  };
  function wrongList(B, ans, ms, toText) {
    var o = [], seen = [normOut(ans)], i, t, d = specDistractors(B.spec);
    for (i = 0; i < ms.length; i++) {
      t = toText(ms[i].res);
      if (t === null || t === undefined) continue;
      t = String(t);
      if (!normOut(t) || has(seen, normOut(t))) continue;
      seen.push(normOut(t)); o.push({ t: t, tag: ms[i].tag });
    }
    for (i = 0; i < d.length && o.length < LIM.wrong; i++) {
      if (!d[i].tag || !normOut(d[i].t) || has(seen, normOut(d[i].t))) continue;
      seen.push(normOut(d[i].t)); o.push({ t: d[i].t, tag: d[i].tag });
    }
    return o.slice(0, LIM.wrong);
  }

  // How many lines/times (integer typed answer).
  BUILD.count = function (B, it) {
    var spec = B.spec;
    needCode(spec);
    var counter = spec.count || function (res) { return res.out === '' ? 0 : res.out.split('\n').length; };
    var n;
    if (typeof spec.answer === 'string') n = spec.answer;
    else {
      var res = mainRun(B);
      if (res.error) reject('count com erro');
      n = counter(res);
      if (!isInt(n) || n < 0 || n > 1000) reject('contagem inválida');
      n = String(n);
    }
    if (!/^\d+$/.test(n)) specErr('count: answer tem de ser um inteiro');
    it.answer = n; it.accept = [n]; it.numeric = true;
    it.wrong = wrongList(B, n, misRuns(B), function (r) {
      if (r.error) return null;
      var v = counter(r);
      return isInt(v) && v >= 0 ? String(v) : null;
    });
    return it;
  };

  // Trace table.
  BUILD.trace = function (B, it) {
    var spec = B.spec, i;
    needCode(spec);
    if (spec.noRun) specErr('trace exige execução');
    var res = mainRun(B, { trace: spec.trace });
    if (res.error) reject('trace com erro');
    var rows = traceRows(res, spec.trace), lines = traceLines(res);
    // Drop trailing rows where every traced variable became unbound (function frame ended).
    while (rows.length > 1 && rows[rows.length - 1].join('') === '') { rows.pop(); lines.pop(); }
    if (rows.length < 2) reject('tabela com menos de 2 linhas');
    if (rows.length > LIM.rows) reject('tabela com mais de ' + LIM.rows + ' linhas');
    it.vars = spec.trace.slice(); it.rows = rows; it.lines = lines;
    var ms = misRuns(B, { trace: spec.trace }), key = JSON.stringify(rows), seen = [key];
    it.wrong = [];
    for (i = 0; i < ms.length; i++) {
      if (ms[i].res.error) continue;
      var wr = traceRows(ms[i].res, spec.trace);
      while (wr.length > 1 && wr[wr.length - 1].join('') === '') wr.pop();
      var wk = JSON.stringify(wr);
      if (has(seen, wk) || wk.length > LIM.str) continue;
      seen.push(wk); it.wrong.push({ t: wk, tag: ms[i].tag });
    }
    return it;
  };

  // Fill the blank line (graded by execution).
  BUILD.fill = function (B, it) {
    var spec = B.spec, i;
    needCode(spec);
    if (spec.run) specErr('fill não aceita run (o código mostrado é o executado)');
    var bl = isObj(spec.blank) ? spec.blank.line : spec.blank;
    if (!isInt(bl) || bl < 0 || bl >= spec.code.length) specErr('blank.line inválido');
    var line = spec.code[bl], answer = trim(line);
    if (!answer) specErr('blank aponta para uma linha vazia');
    var res = mainRun(B);
    if (res.error) reject('fill com erro');
    if (res.out === '') reject('fill sem output');
    var target = res.out;
    var probe = spec.code.slice(); probe[bl] = rep(' ', lead(line)) + 'pass';
    var pr = exec(probe.join('\n'), { input: spec.inputs }, B, 'probe');
    if (!pr.error && pr.out === target) reject('a linha em falta não muda o resultado');
    var shown = spec.code.slice(); shown[bl] = rep(' ', lead(line)) + '____';
    it.code = shown; it.blankLine = bl; it.answer = answer; it.target = target;
    // Alternative input sets make execution-equivalence harder to game.
    if (spec.tests !== undefined) {
      if (!Array.isArray(spec.tests) || spec.tests.length > 5) specErr('tests tem de ser um array (≤ 5) de arrays de inputs');
      it.tests = [];
      for (i = 0; i < spec.tests.length; i++) {
        if (!isStrList(spec.tests[i], 20, 200)) specErr('tests[' + i + '] tem de ser um array de strings');
        var tr = exec(spec.code.join('\n'), { input: spec.tests[i] }, B, 'test');
        if (tr.error) reject('teste alternativo com erro');
        it.tests.push({ inputs: spec.tests[i].slice(), out: tr.out });
      }
    }
    // Tagged wrong lines: diagnosed textually or by their (different) output.
    it.wrong = [];
    var d = specDistractors(spec);
    for (i = 0; i < d.length && it.wrong.length < LIM.wrong; i++) {
      if (!d[i].tag || squash(d[i].t) === squash(answer) || /\n/.test(d[i].t)) continue;
      var alt = spec.code.slice(); alt[bl] = rep(' ', lead(line)) + trim(d[i].t);
      var ar = exec(alt.join('\n'), { input: spec.inputs }, B, 'alt', d[i].tag);
      if (isFatal(ar)) continue;
      if (!ar.error && ar.out === target) { B.warn('fill: distrator «' + d[i].t + '» produz o resultado certo (ignorado)'); continue; }
      it.wrong.push({ t: trim(d[i].t), tag: d[i].tag, out: outcome(ar) });
    }
    return it;
  };

  // Parsons (2D: order + indentation; paired distractors in practice mode).
  BUILD.parsons = function (B, it) {
    var spec = B.spec, P = spec.parsons || {}, i, j;
    var lines = P.lines || spec.sol || spec.code;
    if (!isStrList(lines, LIM.pieces) || lines.length < 2) specErr('parsons: linhas em falta');
    var sol = [];
    for (i = 0; i < lines.length; i++) if (trim(lines[i])) sol.push(rtrim(lines[i]));
    var unit = 0;
    for (i = 0; i < sol.length; i++) { var l0 = lead(sol[i]); if (l0 && (!unit || l0 < unit)) unit = l0; }
    unit = unit || 4;
    var levels = [];
    for (i = 0; i < sol.length; i++) {
      if (lead(sol[i]) % unit) specErr('parsons: indentação irregular na linha ' + (i + 1));
      levels.push(lead(sol[i]) / unit);
    }
    var Py = PY();
    if (Py) { var ce = Py.check(sol.join('\n')); if (ce) specErr('parsons: solução não compila (' + ce.type + ' na linha ' + ce.line + ')'); }
    var dis = [];
    var indent = B.legacy ? false : (P.indent !== false);
    if (!B.exam && P.distractors) {
      if (!Array.isArray(P.distractors) || P.distractors.length > 4) specErr('parsons.distractors tem de ser um array (≤ 4)');
      for (i = 0; i < P.distractors.length; i++) {
        var d = P.distractors[i];
        if (!isObj(d) || typeof d.text !== 'string' || !trim(d.text)) specErr('parsons.distractors[' + i + '].text em falta');
        if (!isInt(d.of) || d.of < 0 || d.of >= sol.length) specErr('parsons.distractors[' + i + '].of inválido');
        if (!d.tag || !validTag(d.tag)) specErr('parsons.distractors[' + i + '].tag em falta ou desconhecida');
        var dt = indent ? trim(d.text) : rtrim(d.text);
        if (!indent && !lead(dt) && levels[d.of]) dt = rep(' ', levels[d.of] * unit) + dt;
        for (j = 0; j < sol.length; j++) if ((indent ? trim(sol[j]) : sol[j]) === dt) specErr('parsons: distrator igual a uma linha da solução');
        dis.push({ text: dt, of: d.of, tag: d.tag });
      }
    }
    var n = sol.length + dis.length, perm = B.r.shuffle(seq(n)), pieces = [], solution = [], pairs = [];
    for (i = 0; i < sol.length; i++) { pieces.push({ id: 'b' + (perm[i] + 1), text: indent ? trim(sol[i]) : sol[i] }); solution.push('b' + (perm[i] + 1)); }
    for (i = 0; i < dis.length; i++) {
      var did = 'b' + (perm[sol.length + i] + 1);
      pieces.push({ id: did, text: dis[i].text, tag: dis[i].tag });
      pairs.push([solution[dis[i].of], did]);
    }
    var shown = B.r.shuffle(pieces);
    for (i = 0; i < 5 && n > 2 && sameOrder(shown, solution); i++) shown = B.r.shuffle(pieces);
    it.code = null;
    it.pieces = shown; it.solution = solution; it.sol = sol; it.levels = levels; it.indent = indent;
    it.pairs = pairs; it.decoy = dis.length ? trim(dis[0].text) : '';
    if (P.indentTag !== undefined) { if (!validTag(P.indentTag) || !P.indentTag) specErr('parsons.indentTag desconhecida'); it.indentTag = P.indentTag; }
    if (P.test !== undefined) {
      if (!isStrList(P.test, 10)) specErr('parsons.test tem de ser um array de linhas');
      var tr = exec(sol.concat(P.test).join('\n'), { input: spec.inputs }, B, 'main');
      if (isFatal(tr)) reject('parsons: teste impossível de executar');
      if (tr.error) reject('parsons: a solução dá erro no teste');
      it.test = P.test.slice(); it.expect = tr.out;
    }
    if (!spec.prompt) specErr('parsons: prompt em falta (descreve o programa pedido)');
    if (pairs.length) it.prompt = spec.prompt + ' Atenção: há linhas a mais, que não pertencem à solução.';
    return it;
  };
  function seq(n) { var o = []; for (var i = 0; i < n; i++) o.push(i); return o; }
  function sameOrder(pieces, ids) { if (pieces.length !== ids.length) return false; for (var i = 0; i < ids.length; i++) if (pieces[i].id !== ids[i]) return false; return true; }

  // Text choices (concept / explain).
  function buildChoices(B, it, needCodeToo) {
    var spec = B.spec, ch = spec.choices, i, ok = null, tagged = [], untagged = [];
    if (needCodeToo) needCode(spec);
    if (!ch || ch.length < 2) specErr('choices em falta');
    for (i = 0; i < ch.length; i++) {
      var t = strList(ch[i].t);
      if (ch[i].ok) { if (ok !== null) specErr('choices: mais de uma opção correta'); ok = t; }
      else if (ch[i].tag) tagged.push({ t: t, tag: ch[i].tag });
      else untagged.push({ t: t, tag: '' });
    }
    if (ok === null) specErr('choices: nenhuma opção correta (ok: true)');
    var a = assemble(B, ok, tagged, B.r.shuffle(untagged));
    it.opts = a.opts; it.tags = a.tags; it.ans = a.ans;
    return it;
  }
  BUILD.concept = function (B, it) { if (!B.spec.prompt) specErr('concept: prompt em falta'); return buildChoices(B, it, false); };
  BUILD.explain = function (B, it) { return buildChoices(B, it, true); };

  // Which code produces this output? Options are code snippets, checked by execution for uniqueness.
  BUILD.reverse = function (B, it) {
    var spec = B.spec, i, target, ch = spec.choices || [], tagged = [], untagged = [];
    needCode(spec);
    if (spec.noRun) {
      if (typeof spec.target !== 'string') specErr('reverse com noRun exige target');
      target = spec.target;
    } else {
      var res = mainRun(B);
      if (res.error) reject('reverse com erro');
      if (res.out === '') reject('reverse sem output');
      target = res.out;
      if (typeof spec.target === 'string' && spec.target !== target) B.warn('target difere do PYMINI');
    }
    var correct = spec.code.join('\n');
    for (i = 0; i < ch.length; i++) {
      if (ch[i].ok) continue;
      var t = strList(ch[i].t);
      if (!spec.noRun) {
        var rr = exec(t, { input: spec.inputs }, B, 'opt', ch[i].tag || '');
        if (isFatal(rr)) continue;
        if (!rr.error && rr.out === target) { B.warn('reverse: opção «' + t + '» também produz o resultado (ignorada)'); continue; }
      }
      (ch[i].tag ? tagged : untagged).push({ t: t, tag: ch[i].tag || '' });
    }
    var a = assemble(B, correct, tagged, untagged);
    it.code = null; it.target = target;
    it.opts = a.opts; it.tags = a.tags; it.ans = a.ans;
    return it;
  };

  // Which error and where (computed by PYMINI on buggy code).
  BUILD.traceback = function (B, it) {
    var spec = B.spec, i;
    needCode(spec);
    var res = mainRun(B);
    if (!res.error) reject('traceback sem erro');
    var type = res.error.type, line = res.error.line, correct = errLabel(type, line);
    var tagged = [], untagged = [], ms = misRuns(B);
    for (i = 0; i < ms.length; i++) {
      var e = ms[i].res.error;
      tagged.push({ t: e ? errLabel(e.type, e.line) : noErrText(ms[i].res.out), tag: ms[i].tag });
    }
    tagged = tagged.concat(specDistractors(spec));
    var n = spec.code.length;
    if (type === 'TypeError') tagged.push({ t: errLabel('ValueError', line), tag: 'ER-5' });
    if (type === 'ValueError') tagged.push({ t: errLabel('TypeError', line), tag: 'ER-5' });
    for (i = 0; i < ERR_TYPES.length; i++) if (ERR_TYPES[i] !== type) untagged.push({ t: errLabel(ERR_TYPES[i], line), tag: '' });
    untagged = B.r.shuffle(untagged);
    var near = [];
    for (i = 1; i <= n; i++) if (i !== line && trim(spec.code[i - 1])) near.push({ t: errLabel(type, i), tag: '', d: Math.abs(i - line) });
    near.sort(function (a, b) { return a.d - b.d; });
    untagged = near.slice(0, 2).concat(untagged).concat([{ t: noErrText(''), tag: '' }]);
    var a = assemble(B, correct, tagged, untagged);
    it.opts = a.opts; it.tags = a.tags; it.ans = a.ans;
    return it;
  };

  // Find the faulty line; options are "Linha N: code", shown in line order.
  BUILD.bug = function (B, it) {
    var spec = B.spec, bg = spec.bug, i;
    needCode(spec);
    if (!isObj(bg) || !isInt(bg.line) || bg.line < 0 || bg.line >= spec.code.length || !trim(spec.code[bg.line])) specErr('bug.line inválido');
    var tags = isObj(bg.tags) ? bg.tags : {};
    if (bg.fix !== undefined) {
      if (typeof bg.fix !== 'string') specErr('bug.fix tem de ser uma string');
      var fixed = spec.code.slice(), fl = bg.fix;
      if (!lead(fl)) fl = rep(' ', lead(spec.code[bg.line])) + trim(fl);
      fixed[bg.line] = fl;
      it.fix = fl;
      if (!spec.noRun) {
        var rb = exec(spec.code.join('\n'), { input: spec.inputs }, B, 'bug');
        var rf = exec(fixed.join('\n'), { input: spec.inputs }, B, 'fix');
        if (!isFatal(rb) && !isFatal(rf)) {
          if (rf.error) reject('bug: a correção ainda dá erro');
          if (!rb.error && rb.out === rf.out) reject('bug: a correção não muda o resultado');
        }
      }
    }
    var label = function (k) { return 'Linha ' + (k + 1) + ': ' + trim(spec.code[k]); };
    var tagged = [], untagged = [];
    for (i = 0; i < spec.code.length; i++) {
      if (i === bg.line || !trim(spec.code[i])) continue;
      var tg = own(tags, String(i)) ? tags[String(i)] : '';
      if (tg && !validTag(tg)) specErr('bug.tags: etiqueta desconhecida ' + tg);
      (tg ? tagged : untagged).push({ t: label(i), tag: tg, k: i });
    }
    untagged.sort(function (a, b) { return Math.abs(a.k - bg.line) - Math.abs(b.k - bg.line); });
    var a = assemble(B, label(bg.line), tagged, untagged, {
      sortBy: function (x, y) { return parseInt(x.t.slice(6), 10) - parseInt(y.t.slice(6), 10); }
    });
    it.opts = a.opts; it.tags = a.tags; it.ans = a.ans;
    return it;
  };

  // Self-assessed handwriting.
  BUILD.self = function (B, it) {
    var spec = B.spec, sol = spec.sol || spec.code;
    if (!isStrList(sol, LIM.arr) || !sol.length) specErr('self: sol em falta');
    if (!spec.prompt) specErr('self: prompt em falta');
    it.code = spec.sol ? (spec.code || null) : null;
    it.sol = sol.slice();
    if (spec.checklist !== undefined) { if (!isStrList(spec.checklist, 8, 300)) specErr('checklist tem de ser um array (≤ 8)'); it.checklist = spec.checklist.slice(); }
    return it;
  };

  function answerKey(it) {
    switch (it.kind) {
      case 'mc': return it.opts[it.ans];
      case 'input': return it.answer;
      case 'trace': return JSON.stringify(it.rows);
      case 'fill': return it.answer + '\u0001' + it.target;
      case 'order': return it.sol.join('\n');
      default: return (it.sol || []).join('\n');
    }
  }

  // Build one item from a template; returns {item, reason, warnings}.
  function build(t, seed, fmt, o, dbg) {
    o = o || {};
    var warnings = [];
    var r = rng(t.id + '|' + fmt + '|' + seed);
    var B = { t: t, seed: seed, fmt: fmt, r: r, exam: !!o.exam, legacy: !!o.legacy, dbg: dbg || null, k: 4, spec: null,
      warn: function (m) { if (indexOf(warnings, m) < 0) warnings.push(m); } };
    if (isInt(o.k) && o.k >= 2 && o.k <= 6) B.k = o.k;
    try {
      if (!has(t.formats, fmt)) specErr('formato ' + fmt + ' não declarado');
      var spec = t.gen(r, fmt, { level: t.level, exam: B.exam, format: fmt, h: H });
      if (spec === null || spec === undefined) reject('gen devolveu null');
      checkSpec(spec, fmt);
      B.spec = spec;
      var prompt = spec.prompt || (DEFAULT_PROMPT[fmt] ? (has(['mc', 'output', 'count', 'trace'], fmt) ? inputsLead(spec.inputs) : '') + DEFAULT_PROMPT[fmt] : '');
      var it = {
        tpl: t.id, seed: seed, cat: t.cat, concept: t.concept, level: t.level, format: fmt, kind: KIND[fmt],
        prompt: prompt, code: spec.code ? spec.code.slice() : null, why: spec.why, hash: ''
      };
      if (B.exam) it.exam = true;
      if (spec.inputs && spec.inputs.length) it.inputs = spec.inputs.slice();
      if (spec.files) it.files = copyFiles(spec.files);
      it = BUILD[fmt](B, it);
      it.hash = hash([it.tpl, it.format, (it.code || []).join('\n'), it.prompt, answerKey(it)].join('\u0001'));
      var bad = validate(it);
      if (bad) specErr('item inválido: ' + bad);
      return { item: it, reason: '', warnings: warnings };
    } catch (e) {
      if (e instanceof Reject) return { item: null, reason: 'reject: ' + e.msg, warnings: warnings };
      if (e instanceof SpecErr) return { item: null, reason: 'spec: ' + e.msg, warnings: warnings };
      return { item: null, reason: 'spec: exceção em ' + t.id + ': ' + String(e && e.message || e), warnings: warnings };
    }
  }
  function buildSafe(t, seed, fmt, o) {
    try { return build(t, seed, fmt, o, null).item; } catch (e) { return null; }
  }

  // ---------- selection ----------
  var bags = {}, nBags = 0, uiCount = 0;
  function uiSeed() { uiCount++; return 'u' + Math.floor(Math.random() * 2176782336).toString(36) + uiCount.toString(36); }
  function fromBag(key, pool, r) {
    var ids = [], i;
    for (i = 0; i < pool.length; i++) ids.push(pool[i].id);
    var sig = ids.join(','), b = bags[key];
    if (!b || b.sig !== sig) {
      if (++nBags > 300) { bags = {}; nBags = 1; }
      b = bags[key] = { sig: sig, list: [], last: null };
    }
    if (!b.list.length) {
      b.list = r.shuffle(ids);
      if (b.list.length > 1 && b.list[0] === b.last) { var t = b.list[0]; b.list[0] = b.list[b.list.length - 1]; b.list[b.list.length - 1] = t; }
    }
    var id = b.list.shift();
    b.last = id;
    return REG[id];
  }
  function lru(cands, hist, r) {
    var last = hist.length ? hist[hist.length - 1] : null, best = null, bs = -1e9, i, j;
    for (i = 0; i < cands.length; i++) {
      if (cands[i] === last && cands.length > 1) continue;
      var age = hist.length + 2;
      for (j = hist.length - 1; j >= 0; j--) if (hist[j] === cands[i]) { age = hist.length - j; break; }
      var s = age + 2 * r.next();
      if (s > bs) { bs = s; best = cands[i]; }
    }
    return best || cands[0];
  }
  function formatCands(t, kinds, bad) {
    var o = [], i;
    for (i = 0; i < t.formats.length; i++) {
      var f = t.formats[i];
      if (kinds && !has(kinds, KIND[f])) continue;
      if (bad && bad[f] >= 2) continue;
      o.push(f);
    }
    return o;
  }
  function chooseFmt(t, want, kinds, hist, bad, r) {
    var c = formatCands(t, kinds, bad);
    if (!c.length) return null;
    if (want && has(c, want)) return want;
    var A = AD(), f = null;
    if (A && typeof A.chooseFormat === 'function') { try { f = A.chooseFormat(c, hist, r); } catch (e) { f = null; } }
    return (f && has(c, f)) ? f : lru(c, hist, r);
  }
  function nearestLevel(pool, lv) {
    var best = 99, o = [], i, d;
    for (i = 0; i < pool.length; i++) { d = Math.abs(pool[i].level - lv) * 2 + (pool[i].level > lv ? 1 : 0); if (d < best) best = d; }
    for (i = 0; i < pool.length; i++) { d = Math.abs(pool[i].level - lv) * 2 + (pool[i].level > lv ? 1 : 0); if (d === best) o.push(pool[i]); }
    return o;
  }

  // GEN.make(cat, opts): never throws; null when nothing can be built.
  function make(cat, opts) {
    try { return make0(cat, opts); } catch (e) { return null; }
  }
  function make0(cat, opts) {
    // legacy: one-dimensional Parsons (indentation comes with the pieces); also asked for with opts.legacy
    var legacy = opts === undefined || opts === null || (isObj(opts) && opts.legacy === true);
    opts = isObj(opts) ? opts : {};
    if (!byId(cat)) return null;
    var kinds = Array.isArray(opts.kinds) ? strArr(opts.kinds, 12) : (legacy ? LEGACY_KINDS : null);
    var seed = seedStr(opts.seed) || uiSeed();
    var avoid = isObj(opts.avoid) ? opts.avoid : {};
    var hist = strArr(avoid.formats, 50), avoidH = strArr(avoid.hashes, 1000);
    var bo = { exam: !!opts.exam, k: opts.k, legacy: legacy };
    var pool = [], all = active(cat), i;
    for (i = 0; i < all.length; i++) if (formatCands(all[i], kinds, null).length) pool.push(all[i]);
    if (!pool.length) return null;
    var concept = canonConcept(opts.concept), sub;
    if (concept) { sub = filter(pool, function (t) { return t.concept === concept; }); if (sub.length) pool = sub; else concept = ''; }
    var want = typeof opts.format === 'string' && has(FORMATS, opts.format) && (!kinds || has(kinds, KIND[opts.format])) ? opts.format : null;
    if (want) { sub = filter(pool, function (t) { return has(t.formats, want); }); if (sub.length) pool = sub; else want = null; }
    var lv = isInt(opts.level) ? opts.level : 0;
    if (lv) pool = nearestLevel(pool, lv);
    var r0 = rng(seed + '|make');
    var key = [cat, concept || '*', lv || '*', want || '*', kinds ? kinds.join(',') : '*', bo.exam ? 'x' : ''].join('|');
    var t = null, bad = {}, fmt, item, s;
    for (var a = 0; a < 12; a++) {
      if (!t || a === 6 || a === 9) { t = fromBag(key, pool, r0); bad = {}; }
      fmt = chooseFmt(t, want, kinds, hist, bad, r0);
      if (!fmt) { t = null; continue; }
      s = a === 0 ? seed : (seed + ':' + a).slice(-64);
      item = buildSafe(t, s, fmt, bo);
      if (!item) { bad[fmt] = (bad[fmt] || 0) + 1; continue; }
      if (has(avoidH, item.hash)) continue;
      return item;
    }
    return null;
  }
  function filter(a, fn) { var o = []; for (var i = 0; i < a.length; i++) if (fn(a[i])) o.push(a[i]); return o; }

  // GEN.makeFrom(tplId, seed, format, opts): deterministic; retries seed, seed:1 … seed:11.
  function makeFrom(tplId, seed, format, opts) {
    try {
      if (typeof tplId !== 'string' || !own(REG, tplId)) return null;
      var t = REG[tplId], o = isObj(opts) ? opts : {};
      var fmt = typeof format === 'string' && has(t.formats, format) ? format : t.formats[0];
      var s = seedStr(seed) || '0', bo = { exam: !!o.exam, k: o.k, legacy: !!o.legacy };
      for (var a = 0; a < 12; a++) {
        var item = buildSafe(t, a ? (s + ':' + a).slice(-64) : s, fmt, bo);
        if (item) return item;
      }
    } catch (e) { /* never throw */ }
    return null;
  }
  // Harness/debug: one build with full diagnostics (execution log, reason, warnings).
  function debugBuild(tplId, seed, format, opts) {
    if (!own(REG, tplId)) return { item: null, reason: 'spec: template desconhecido', warnings: [], execs: [] };
    var dbg = { execs: [] }, o = isObj(opts) ? opts : {};
    var res = build(REG[tplId], seedStr(seed) || '0', format, { exam: !!o.exam, k: o.k, legacy: !!o.legacy }, dbg);
    res.execs = dbg.execs;
    return res;
  }

  // ---------- validation (untrusted items, e.g. from localStorage) ----------
  var KEYS = {
    common: ['tpl', 'seed', 'cat', 'concept', 'level', 'format', 'kind', 'prompt', 'code', 'why', 'hash', 'exam', 'inputs', 'target', 'files'],
    mc: ['opts', 'tags', 'ans', 'fix'],
    input: ['answer', 'accept', 'numeric', 'wrong'],
    trace: ['vars', 'rows', 'lines', 'wrong'],
    fill: ['blankLine', 'answer', 'wrong', 'tests'],
    order: ['pieces', 'solution', 'sol', 'levels', 'indent', 'pairs', 'decoy', 'test', 'expect', 'indentTag'],
    self: ['sol', 'checklist']
  };
  function validWrong(w, extra) {
    if (!Array.isArray(w) || w.length > LIM.wrong) return false;
    for (var i = 0; i < w.length; i++) {
      var x = w[i];
      if (!isObj(x) || !isStr(x.t) || !x.t || typeof x.tag !== 'string' || !validTag(x.tag)) return false;
      for (var k in x) if (own(x, k) && k !== 't' && k !== 'tag' && !(extra && k === extra)) return false;
      if (extra && x[extra] !== undefined && !isStr(x[extra])) return false;
    }
    return true;
  }
  function validate(it) {
    try { return validate0(it); } catch (e) { return 'exceção na validação'; }
  }
  function validate0(it) {
    var k, i, j;
    if (!isObj(it)) return 'não é um objeto';
    if (!own(KIND, it.format) || typeof it.format !== 'string') return 'format inválido';
    if (it.kind !== KIND[it.format]) return 'kind não corresponde ao format';
    var allowed = KEYS.common.concat(KEYS[it.kind]);
    for (k in it) if (own(it, k) && !has(allowed, k)) return 'chave desconhecida: ' + k;
    if (typeof it.tpl !== 'string' || !TPL_RE.test(it.tpl)) return 'tpl inválido';
    if (!(isStr(it.seed, 64) && it.seed) && !(isInt(it.seed) && it.seed >= 0)) return 'seed inválida';
    if (!byId(it.cat)) return 'cat inválida';
    if (!validConcept(it.concept)) return 'concept inválido';
    if (!isInt(it.level) || it.level < 1 || it.level > 3) return 'level inválido';
    if (!isStr(it.prompt) || !trim(it.prompt)) return 'prompt inválido';
    if (!isStr(it.why)) return 'why inválido';
    if (typeof it.hash !== 'string' || !/^[a-z0-9]{1,64}$/.test(it.hash)) return 'hash inválido';
    if (it.code !== null && !(isStrList(it.code) && it.code.length > 0)) return 'code inválido';
    if (it.exam !== undefined && typeof it.exam !== 'boolean') return 'exam inválido';
    if (it.inputs !== undefined && !isStrList(it.inputs, 20, 200)) return 'inputs inválido';
    if (it.target !== undefined && !isStr(it.target)) return 'target inválido';
    if (it.files !== undefined && !validFiles(it.files)) return 'files inválido';
    switch (it.kind) {
      case 'mc':
        if (!isStrList(it.opts, LIM.optMax) || it.opts.length < LIM.optMin) return 'opts inválidas';
        for (i = 0; i < it.opts.length; i++) {
          if (!trim(it.opts[i])) return 'opção vazia';
          for (j = 0; j < i; j++) if (normOut(it.opts[j]) === normOut(it.opts[i])) return 'opções repetidas';
        }
        if (!Array.isArray(it.tags) || it.tags.length !== it.opts.length) return 'tags desalinhadas';
        for (i = 0; i < it.tags.length; i++) if (typeof it.tags[i] !== 'string' || !validTag(it.tags[i])) return 'tag inválida';
        if (!isInt(it.ans) || it.ans < 0 || it.ans >= it.opts.length) return 'ans fora do intervalo';
        if (it.tags[it.ans] !== '') return 'a opção correta tem etiqueta';
        if (it.fix !== undefined && !isStr(it.fix, 500)) return 'fix inválido';
        if (it.format === 'reverse' && (it.code !== null || !isStr(it.target))) return 'reverse sem target';
        if (it.format === 'explain' && it.code === null) return 'explain sem código';
        break;
      case 'input':
        if (!isStr(it.answer, LIM.ans) || !trim(it.answer)) return 'answer inválida';
        if (!isStrList(it.accept, 10, LIM.ans) || !has(it.accept, it.answer)) return 'accept inválido';
        if (typeof it.numeric !== 'boolean') return 'numeric inválido';
        if (it.format === 'count' && (!it.numeric || !/^\d+$/.test(it.answer))) return 'count não inteiro';
        if (it.wrong !== undefined && !validWrong(it.wrong)) return 'wrong inválido';
        break;
      case 'trace':
        if (!isStrList(it.vars, 6, 31) || !it.vars.length) return 'vars inválidas';
        for (i = 0; i < it.vars.length; i++) if (!VAR_RE.test(it.vars[i])) return 'nome de variável inválido';
        if (!Array.isArray(it.rows) || it.rows.length < 2 || it.rows.length > LIM.rows) return 'rows inválidas';
        for (i = 0; i < it.rows.length; i++) if (!isStrList(it.rows[i], 6, 200) || it.rows[i].length !== it.vars.length) return 'linha da tabela inválida';
        if (it.lines !== undefined) {
          if (!Array.isArray(it.lines) || it.lines.length !== it.rows.length) return 'lines inválidas';
          for (i = 0; i < it.lines.length; i++) if (!isInt(it.lines[i]) || it.lines[i] < 0 || it.lines[i] > 10000) return 'lines inválidas';
        }
        if (it.wrong !== undefined && !validWrong(it.wrong)) return 'wrong inválido';
        if (it.code === null) return 'trace sem código';
        break;
      case 'fill':
        if (it.code === null) return 'fill sem código';
        if (!isInt(it.blankLine) || it.blankLine < 0 || it.blankLine >= it.code.length) return 'blankLine inválido';
        if (trim(it.code[it.blankLine]) !== '____') return 'linha em branco sem ____';
        if (!isStr(it.answer, LIM.fill) || !trim(it.answer) || /\n/.test(it.answer)) return 'answer inválida';
        if (!isStr(it.target) || !it.target) return 'target inválido';
        if (it.wrong !== undefined && !validWrong(it.wrong, 'out')) return 'wrong inválido';
        if (it.tests !== undefined) {
          if (!Array.isArray(it.tests) || it.tests.length > 5) return 'tests inválidos';
          for (i = 0; i < it.tests.length; i++) {
            var tt = it.tests[i];
            if (!isObj(tt) || !isStrList(tt.inputs, 20, 200) || !isStr(tt.out)) return 'tests inválidos';
            for (k in tt) if (own(tt, k) && k !== 'inputs' && k !== 'out') return 'tests inválidos';
          }
        }
        break;
      case 'order':
        if (!Array.isArray(it.pieces) || it.pieces.length < 2 || it.pieces.length > LIM.pieces) return 'pieces inválidas';
        var ids = [];
        for (i = 0; i < it.pieces.length; i++) {
          var p = it.pieces[i];
          if (!isObj(p) || typeof p.id !== 'string' || !ID_RE.test(p.id) || !isStr(p.text, 300)) return 'peça inválida';
          for (k in p) if (own(p, k) && k !== 'id' && k !== 'text' && k !== 'tag') return 'peça com chave desconhecida';
          if (p.tag !== undefined && (typeof p.tag !== 'string' || !validTag(p.tag))) return 'tag de peça inválida';
          if (has(ids, p.id)) return 'ids de peças repetidos';
          ids.push(p.id);
        }
        if (!isStrList(it.solution, LIM.pieces) || it.solution.length < 2) return 'solution inválida';
        for (i = 0; i < it.solution.length; i++) {
          if (!has(ids, it.solution[i])) return 'solution refere peça inexistente';
          if (indexOf(it.solution, it.solution[i]) !== i) return 'solution repetida';
        }
        if (!isStrList(it.sol, LIM.pieces, 300) || it.sol.length !== it.solution.length) return 'sol inválida';
        if (!Array.isArray(it.levels) || it.levels.length !== it.solution.length) return 'levels inválidos';
        for (i = 0; i < it.levels.length; i++) if (!isInt(it.levels[i]) || it.levels[i] < 0 || it.levels[i] > 8) return 'levels inválidos';
        if (typeof it.indent !== 'boolean') return 'indent inválido';
        if (!Array.isArray(it.pairs) || it.pairs.length > 4) return 'pairs inválidos';
        for (i = 0; i < it.pairs.length; i++) {
          var pr = it.pairs[i];
          if (!Array.isArray(pr) || pr.length !== 2 || !has(it.solution, pr[0]) || !has(ids, pr[1]) || has(it.solution, pr[1])) return 'pairs inválidos';
        }
        if (it.solution.length + it.pairs.length !== it.pieces.length) return 'peças a mais sem par';
        if (!isStr(it.decoy, 300)) return 'decoy inválido';
        if (it.test !== undefined && !isStrList(it.test, 10, 300)) return 'test inválido';
        if (it.expect !== undefined && !isStr(it.expect)) return 'expect inválido';
        if ((it.test === undefined) !== (it.expect === undefined)) return 'test sem expect';
        if (it.indentTag !== undefined && (!validTag(it.indentTag) || !it.indentTag)) return 'indentTag inválida';
        break;
      case 'self':
        if (!isStrList(it.sol) || !it.sol.length) return 'sol inválida';
        if (it.checklist !== undefined && !isStrList(it.checklist, 8, 300)) return 'checklist inválida';
        break;
    }
    return null;
  }

  // ---------- grading ----------
  function res0(ok, tag, shown, extra) {
    var o = { ok: !!ok, tag: tag || '', shown: shown };
    if (extra) for (var k in extra) if (own(extra, k)) o[k] = extra[k];
    return o;
  }
  // Trace cell equality: '' ~ '-'; a str repr may be written with either quote or (if unambiguous) without quotes.
  function cellNorm(s) { s = trim(String(s === undefined || s === null ? '' : s)); return (s === '-' || s === '—' || s === '–') ? '' : s; }
  function cellEq(exp, got) {
    exp = cellNorm(exp); got = cellNorm(got);
    if (exp === got) return true;
    var m = /^'(.*)'$|^"(.*)"$/.exec(exp);
    if (m) {
      var inner = m[1] !== undefined ? m[1] : m[2];
      if (got === "'" + inner + "'" || got === '"' + inner + '"') return true;
      if (got === inner && !/^[-+]?\d+(\.\d*)?$|^(True|False|None)$|^\(.*\)$/.test(inner) && inner !== '') return true;
      return false;
    }
    if (/^\(.*\)$|^\[.*\]$|^\{.*\}$/.test(exp)) return squash(exp).replace(/ /g, '') === squash(got).replace(/ /g, '');
    return false;
  }
  function gradeTrace(it, rows) {
    if (!Array.isArray(rows)) return res0(false, '', JSON.stringify(it.rows), { score: 0 });
    if (rows.length === it.rows.length - 1) rows = [it.rows[0]].concat(rows);
    var total = 0, good = 0, i, j;
    for (i = 1; i < it.rows.length; i++) for (j = 0; j < it.vars.length; j++) {
      total++;
      var g = Array.isArray(rows[i]) ? rows[i][j] : undefined;
      if (cellEq(it.rows[i][j], g)) good++;
    }
    var ok = good === total && rows.length === it.rows.length, tag = '';
    if (!ok && it.wrong) {
      for (var w = 0; w < it.wrong.length && !tag; w++) {
        var wr; try { wr = JSON.parse(it.wrong[w].t); } catch (e) { continue; }
        if (!Array.isArray(wr) || wr.length !== rows.length) continue;
        var same = true;
        for (i = 1; i < wr.length && same; i++) for (j = 0; j < it.vars.length; j++) if (!cellEq(wr[i][j], Array.isArray(rows[i]) ? rows[i][j] : undefined)) { same = false; break; }
        if (same) tag = it.wrong[w].tag;
      }
    }
    return res0(ok, tag, JSON.stringify(it.rows), { score: total ? good / total : 0 });
  }
  function gradeInput(it, text) {
    if (typeof text !== 'string' && typeof text !== 'number') return res0(false, '', it.answer);
    text = String(text);
    if (text.length > 4000) return res0(false, '', it.answer);
    var n = normOut(text), i;
    if (it.format === 'count') {
      var v = trim(text);
      var ok = /^\+?\d+$/.test(v) && parseInt(v, 10) === parseInt(it.answer, 10);
      var tg = '';
      if (!ok && it.wrong) for (i = 0; i < it.wrong.length; i++) if (/^\+?\d+$/.test(v) && parseInt(v, 10) === parseInt(it.wrong[i].t, 10)) { tg = it.wrong[i].tag; break; }
      return res0(ok, tg, it.answer);
    }
    for (i = 0; i < it.accept.length; i++) if (normOut(it.accept[i]) === n) return res0(true, '', it.answer);
    if (it.wrong) for (i = 0; i < it.wrong.length; i++) if (normOut(it.wrong[i].t) === n) return res0(false, it.wrong[i].tag, it.answer);
    return res0(false, '', it.answer);
  }
  // Fill: substitute the student's single line into the blank and run (equivalence by execution).
  function gradeFill(it, text) {
    var shown = it && it.answer;
    try {
      if (!isObj(it) || it.kind !== 'fill') return res0(false, '', shown, { reason: 'item inválido' });
      if (typeof text !== 'string') return res0(false, '', shown, { reason: 'resposta vazia' });
      if (/[\n\r]/.test(text)) return res0(false, '', shown, { reason: 'só uma linha' });
      if (text.length > LIM.fill) return res0(false, '', shown, { reason: 'linha demasiado longa' });
      var t = trim(text), i;
      if (!t) return res0(false, '', shown, { reason: 'resposta vazia' });
      if (squash(t) === squash(it.answer)) return res0(true, '', shown);
      var tag = '';
      if (it.wrong) for (i = 0; i < it.wrong.length; i++) if (squash(it.wrong[i].t) === squash(t)) { tag = it.wrong[i].tag; break; }
      if (/\bprint\s*\(/.test(t) && !/\bprint\s*\(/.test(it.answer)) return res0(false, tag, shown, { reason: 'a linha em falta não é um print' });
      var P = PY();
      if (!P) return res0(false, tag, shown, { reason: 'sem interpretador' });
      var lines = it.code.slice();
      var ind = 0;
      // Indentation of the blank comes from the shown code ('    ____').
      ind = lead(lines[it.blankLine]);
      lines[it.blankLine] = rep(' ', ind) + t;
      var src = lines.join('\n');
      var ce = P.check(src);
      if (ce) return res0(false, tag, shown, { reason: ce.type, error: { type: ce.type, line: ce.line } });
      var runs = [{ inputs: it.inputs || [], out: it.target }].concat(it.tests || []);
      var first = null;
      for (i = 0; i < runs.length; i++) {
        var r = P.run(src, { input: runs[i].inputs, files: it.files || null, maxSteps: 20000 });
        if (i === 0) first = r;
        if (r.error || r.out !== runs[i].out) {
          var oc = outcome(r);
          if (!tag && it.wrong) for (var w = 0; w < it.wrong.length; w++) if (it.wrong[w].out !== undefined && normOut(it.wrong[w].out) === normOut(oc)) { tag = it.wrong[w].tag; break; }
          return res0(false, tag, shown, { out: oc, error: r.error ? { type: r.error.type, line: r.error.line } : null });
        }
      }
      return res0(true, '', shown, { out: first ? first.out : '' });
    } catch (e) {
      return res0(false, '', shown, { reason: 'erro interno' });
    }
  }
  function gradeOrder(it, resp) {
    var shown = it.sol.join('\n');
    if (!Array.isArray(resp) || resp.length > 60) return res0(false, '', shown);
    var byPid = {}, i, seen = {}, solSet = {}, tag = '';
    for (i = 0; i < it.pieces.length; i++) byPid[it.pieces[i].id] = it.pieces[i];
    for (i = 0; i < it.solution.length; i++) solSet[it.solution[i]] = i;
    var seqT = [], seqL = [], oneD = false;
    for (i = 0; i < resp.length; i++) {
      var x = resp[i], id, lv;
      if (typeof x === 'string') { id = x; lv = null; oneD = true; }
      else if (isObj(x) && typeof x.id === 'string') { id = x.id; lv = isInt(x.indent) ? x.indent : 0; }
      else return res0(false, '', shown);
      if (!own(byPid, id) || own(seen, id)) return res0(false, '', shown);
      seen[id] = true;
      if (!own(solSet, id)) { if (!tag) tag = byPid[id].tag || ''; }
      seqT.push(trim(byPid[id].text)); seqL.push(lv);
    }
    if (tag) return res0(false, tag, shown);
    if (resp.length !== it.solution.length) return res0(false, '', shown);
    var textOk = true, lvOk = true;
    for (i = 0; i < it.sol.length; i++) {
      if (seqT[i] !== trim(it.sol[i])) textOk = false;
      if (it.indent && !oneD && seqL[i] !== it.levels[i]) lvOk = false;
    }
    if (textOk && lvOk) return res0(true, '', shown);
    // Alternative valid orders: execute with the test lines and compare the output.
    if (it.test && it.indent && !oneD) {
      var P = PY();
      if (P) {
        var L = [];
        for (i = 0; i < seqT.length; i++) L.push(rep('    ', seqL[i]) + seqT[i]);
        var r = P.run(L.concat(it.test).join('\n'), { input: it.inputs || [], files: it.files || null, maxSteps: 20000 });
        if (!r.error && r.out === it.expect) return res0(true, '', shown, { alt: true });
      }
    }
    if (textOk && !lvOk) return res0(false, it.indentTag || 'IF-5', shown);
    return res0(false, '', shown);
  }
  // GEN.grade(item, response) -> {ok, tag, shown, ...}; never throws.
  function grade(it, resp) {
    try {
      if (!isObj(it)) return res0(false, '', '');
      switch (it.kind) {
        case 'mc':
          var ok = resp === it.ans;
          return res0(ok, ok ? '' : (isInt(resp) && resp >= 0 && resp < it.tags.length ? it.tags[resp] : ''), it.opts[it.ans]);
        case 'input': return gradeInput(it, resp);
        case 'trace': return gradeTrace(it, resp);
        case 'fill': return gradeFill(it, resp);
        case 'order': return gradeOrder(it, resp);
        case 'self': return res0(resp === true, '', (it.sol || []).join('\n'));
      }
    } catch (e) { /* fall through */ }
    return res0(false, '', '');
  }

  // ---------- helpers for template packs (GEN.h) ----------
  // Python string literal with the chosen quote.
  function lit(s, q) {
    q = q === '"' ? '"' : "'";
    var o = '', i, c;
    s = String(s);
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === '\\') o += '\\\\';
      else if (c === q) o += '\\' + q;
      else if (c === '\n') o += '\\n';
      else if (c === '\t') o += '\\t';
      else o += c;
    }
    return q + o + q;
  }
  // Python repr of simple JS values: ints, strings, booleans, null, arrays as tuples, {f: x} as float.
  function prepr(v) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return v.indexOf("'") >= 0 && v.indexOf('"') < 0 ? '"' + v + '"' : lit(v, "'");
    if (isObj(v) && typeof v.f === 'number') return fmtF(v.f);
    if (Array.isArray(v)) { var p = []; for (var i = 0; i < v.length; i++) p.push(prepr(v[i])); return '(' + p.join(', ') + (v.length === 1 ? ',' : '') + ')'; }
    return String(v);
  }
  function pyRange(a, b, c) {
    var o = [], i;
    if (b === undefined) { b = a; a = 0; }
    c = c || 1;
    if (c > 0) { for (i = a; i < b && o.length < 10000; i += c) o.push(i); } else { for (i = a; i > b && o.length < 10000; i += c) o.push(i); }
    return o;
  }
  // Python slicing semantics for strings/arrays (null for omitted bounds).
  function pySlice(seqv, a, b, step) {
    step = step || 1;
    var n = seqv.length, out = [], i, s, e;
    if (step > 0) {
      s = a == null ? 0 : (a < 0 ? Math.max(0, n + a) : Math.min(a, n));
      e = b == null ? n : (b < 0 ? Math.max(0, n + b) : Math.min(b, n));
      for (i = s; i < e; i += step) out.push(seqv[i]);
    } else {
      s = a == null ? n - 1 : (a < 0 ? n + a : Math.min(a, n - 1));
      e = b == null ? -1 : (b < 0 ? Math.max(-1, n + b) : b);
      for (i = s; i > e; i += step) out.push(seqv[i]);
    }
    return typeof seqv === 'string' ? out.join('') : out;
  }
  function ind(n) { return rep('    ', n || 0); }
  function indent(lines, n) { var o = []; for (var i = 0; i < lines.length; i++) o.push(lines[i] ? ind(n) + lines[i] : lines[i]); return o; }
  function codeLines(s) { return String(s).replace(/\r\n?/g, '\n').split('\n'); }
  // Run code through PYMINI (no logging) and get the outcome text used for options.
  function runOut(src, o) {
    var res = exec(Array.isArray(src) ? src.join('\n') : src, o || {}, null);
    return { res: res, text: outcome(res), fatal: isFatal(res) };
  }
  // Minimal turtle simulator: cmds [['forward', 50], ['left', 90], ['penup'], ['goto', 10, 20], ...].
  // o.swapTurns (left/right swapped), o.backAsForward: misconception variants for distractors.
  function turtle(cmds, o) {
    o = o || {};
    var x = 0, y = 0, h = 0, pen = true, segs = [], i;
    function rd(v) { v = Math.round(v * 1e6) / 1e6; return v === 0 ? 0 : v; }
    function norm(a) { return ((a % 360) + 360) % 360; }
    for (i = 0; i < cmds.length; i++) {
      var c = cmds[i][0], v = cmds[i][1];
      if (o.swapTurns) { if (c === 'left' || c === 'lt') c = 'right'; else if (c === 'right' || c === 'rt') c = 'left'; }
      if (o.backAsForward && (c === 'backward' || c === 'back' || c === 'bk')) c = 'forward';
      if (c === 'left' || c === 'lt') h = norm(h + v);
      else if (c === 'right' || c === 'rt') h = norm(h - v);
      else if (c === 'setheading' || c === 'seth') h = norm(v);
      else if (c === 'penup' || c === 'pu' || c === 'up') pen = false;
      else if (c === 'pendown' || c === 'pd' || c === 'down') pen = true;
      else if (c === 'forward' || c === 'fd' || c === 'backward' || c === 'back' || c === 'bk' || c === 'goto' || c === 'home') {
        var nx, ny;
        if (c === 'goto') { nx = v; ny = cmds[i][2]; }
        else if (c === 'home') { nx = 0; ny = 0; h = 0; }
        else {
          var s = (c === 'forward' || c === 'fd') ? 1 : -1, rad = h * Math.PI / 180;
          nx = rd(x + s * v * Math.cos(rad)); ny = rd(y + s * v * Math.sin(rad));
        }
        if (pen && (nx !== x || ny !== y)) segs.push([x, y, nx, ny]);
        x = nx; y = ny;
      }
    }
    return { x: rd(x), y: rd(y), h: rd(h), pen: pen, segs: segs };
  }
  function turtleText(st) {
    function f(v) { return v % 1 === 0 ? String(v) : v.toFixed(1); }
    return '(' + f(st.x) + ', ' + f(st.y) + ') · ' + f(st.h) + '°';
  }

  var H = {
    lit: lit, repr: prepr, fmtF: fmtF, range: pyRange, slice: pySlice, ind: ind, indent: indent, lines: codeLines,
    rep: rep, trim: trim, normOut: normOut, squash: squash, errText: errText, noErrText: noErrText, errLabel: errLabel,
    EMPTY: EMPTY, ERR_TYPES: ERR_TYPES.slice(), run: runOut, outcome: outcome, turtle: turtle, turtleText: turtleText,
    NAMES: NAMES, WORDS: WORDS.slice(), WORDS_ACC: WORDS_ACC.slice(), hash: hash
  };

  // ---------- built-in fallback templates (one per category; packs replace them) ----------
  var BUILTIN = [
    {
      id: 'core.teoria.pensamento', cat: 'teoria', concept: 'pensamento', level: 1, formats: ['concept'], variants: 4, builtin: true,
      gen: function (r) {
        var Q = [
          { q: 'Partir um problema grande em partes mais pequenas chama-se…', a: 'Decomposição', d: [['Abstração', 'TE-1'], ['Reconhecimento de padrões', 'TE-1'], ['Algoritmo', '']], w: 'Decompor é dividir o problema em subproblemas mais fáceis de resolver.' },
          { q: 'Ficar só com a informação que interessa e ignorar o detalhe chama-se…', a: 'Abstração', d: [['Decomposição', 'TE-1'], ['Reconhecimento de padrões', 'TE-1'], ['Interpretação', '']], w: 'Abstrair é filtrar os detalhes desnecessários para focar no essencial.' },
          { q: 'Uma sequência finita de passos bem definidos para resolver um problema é…', a: 'Um algoritmo', d: [['Um módulo', ''], ['Um interpretador', ''], ['Uma variável', '']], w: 'Um algoritmo é uma sequência finita e não ambígua de instruções.' },
          { q: 'Reparar que dois problemas têm a mesma estrutura com valores diferentes é…', a: 'Reconhecimento de padrões', d: [['Abstração', 'TE-1'], ['Decomposição', 'TE-1'], ['Algoritmo', '']], w: 'Reconhecer padrões é ver semelhanças que permitem reutilizar a mesma solução.' }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },
    {
      id: 'core.expr.prec', cat: 'expr', concept: 'prec', level: 1, formats: ['mc', 'output', 'trace'], builtin: true,
      gen: function (r) {
        var x = r.name('num'), y = r.name('num'), a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9);
        return {
          code: [x + ' = ' + a, y + ' = ' + x + ' + ' + b + ' * ' + c, 'print(' + y + ')'],
          trace: [x, y], mis: ['AR-7'], fallback: [String(a + b + c), String(a * b + c)],
          why: 'A multiplicação tem prioridade sobre a soma: primeiro ' + b + ' * ' + c + ' = ' + (b * c) + ', depois ' + a + ' + ' + (b * c) + ' = ' + (a + b * c) + '.'
        };
      }
    },
    {
      id: 'core.tipos.int', cat: 'tipos', concept: 'conv', level: 1, formats: ['mc', 'output'], builtin: true,
      gen: function (r) {
        var v = r.name('num'), a = r.int(2, 9), d = r.int(5, 9);
        return {
          code: [v + ' = ' + a + '.' + d, 'print(int(' + v + '))'], mis: ['TY-2'],
          distractors: [{ t: a + '.' + d, tag: 'TY-5' }],
          why: 'int() corta a parte decimal (trunca em direção a zero): int(' + a + '.' + d + ') dá ' + a + ', sem arredondar.'
        };
      }
    },
    {
      id: 'core.cond.elif', cat: 'cond', concept: 'ifelif', level: 1, formats: ['mc', 'output', 'count'], builtin: true,
      gen: function (r, fmt) {
        var n = r.name('num'), A = r.int(10, 20), Bv = r.int(3, A - 3), v = r.chance(0.75) ? r.int(A + 1, A + 15) : r.int(Bv + 1, A);
        var w = r.shuffle(['alto', 'médio', 'baixo', 'grande', 'pequeno', 'quente', 'frio']).slice(0, 3), q = r.quote();
        return {
          prompt: fmt === 'count' ? 'Quantas linhas aparecem no ecrã?' : undefined,
          code: [n + ' = ' + v, 'if ' + n + ' > ' + A + ':', '    print(' + lit(w[0], q) + ')', 'elif ' + n + ' > ' + Bv + ':', '    print(' + lit(w[1], q) + ')', 'else:', '    print(' + lit(w[2], q) + ')'],
          mis: ['IF-1'], fallback: [w[0], w[1], w[2]],
          why: 'Numa cadeia if/elif/else só corre o primeiro ramo cuja condição é verdadeira; os restantes são ignorados.'
        };
      }
    },
    {
      id: 'core.range.soma', cat: 'range', concept: 'range-fim', level: 1, formats: ['mc', 'output', 'trace', 'fill', 'explain', 'parsons'], builtin: true,
      gen: function (r, fmt) {
        var acc = r.name('acc'), i = r.name('idx'), a = r.int(1, 4), b = a + (fmt === 'trace' ? r.int(2, 3) : r.int(3, 6));
        var code = [acc + ' = 0', 'for ' + i + ' in range(' + a + ', ' + b + '):', '    ' + acc + ' += ' + i, 'print(' + acc + ')'];
        var s = 0; for (var k = a; k < b; k++) s += k;
        var sp = {
          code: code, trace: [i, acc], mis: ['RG-1'], blank: { line: 1 },
          distractors: [{ t: 'for ' + i + ' in range(' + a + ', ' + (b - 1) + '):', tag: 'RG-1' }],
          why: 'range(' + a + ', ' + b + ') gera ' + pyRange(a, b).join(', ') + ': o ' + b + ' não entra. A soma é ' + s + '.'
        };
        if (fmt === 'explain') sp.choices = [
          { t: 'Mostra a soma dos inteiros de ' + a + ' a ' + (b - 1), ok: true },
          { t: 'Mostra a soma dos inteiros de ' + a + ' a ' + b, tag: 'RG-1' },
          { t: 'Mostra cada inteiro de ' + a + ' a ' + (b - 1) + ', um por linha', tag: '' },
          { t: 'Mostra o último valor de ' + i + ', ' + (b - 1), tag: '' }
        ];
        if (fmt === 'parsons') {
          sp.prompt = 'Ordena as linhas para obter um programa que mostra a soma dos inteiros de ' + a + ' a ' + (b - 1) + '.';
          sp.parsons = { distractors: [{ of: 1, text: 'for ' + i + ' in range(' + a + ', ' + (b - 1) + '):', tag: 'RG-1' }], indentTag: 'AC-3' };
        }
        return sp;
      }
    },
    {
      id: 'core.str.fatia', cat: 'str', concept: 'slice', level: 1, formats: ['mc', 'output', 'reverse'], builtin: true,
      gen: function (r) {
        var v = r.name('str'), w = r.word(6, 10), n = w.length, a = r.int(1, n - 4), b = r.int(a + 2, n - 1), q = r.quote();
        return {
          code: [v + ' = ' + lit(w, q), 'print(' + v + '[' + a + ':' + b + '])'], mis: ['ST-3', 'ST-1'],
          choices: [
            { t: [v + ' = ' + lit(w, q), 'print(' + v + '[' + a + ':' + (b - 1) + '])'], tag: 'ST-3' },
            { t: [v + ' = ' + lit(w, q), 'print(' + v + '[' + (a + 1) + ':' + (b + 1) + '])'], tag: 'ST-1' },
            { t: [v + ' = ' + lit(w, q), 'print(' + v + '[' + (a - 1) + ':' + b + '])'], tag: '' }
          ],
          why: v + '[' + a + ':' + b + '] começa no índice ' + a + ' (o primeiro é 0) e para antes do índice ' + b + ': dá ' + lit(pySlice(w, a, b), "'") + '.'
        };
      }
    },
    {
      id: 'core.tup.um', cat: 'tup', concept: 'tup1', level: 1, formats: ['mc', 'output'], builtin: true,
      gen: function (r) {
        var a = r.name('num'), b = r.name('tup'), k = r.int(2, 9), last = r.chance(0.5) ? 'print(type(' + a + '), type(' + b + '))' : 'print(' + a + ' * 2, ' + b + ' * 2)';
        return {
          code: [a + ' = (' + k + ')', b + ' = (' + k + ',)', last], mis: ['TU-1'],
          why: 'Os parênteses sozinhos só agrupam: (' + k + ') é o inteiro ' + k + '. O que cria um tuplo de um elemento é a vírgula: (' + k + ',).'
        };
      }
    },
    {
      id: 'core.listas.append', cat: 'listas', concept: 'list-metodos', level: 1, formats: ['mc', 'output'], builtin: true,
      gen: function (r) {
        var L = r.name('list'), x = r.name('num'), a = r.int(1, 5), b = r.int(6, 9), c = r.int(10, 15);
        return {
          code: [L + ' = [' + a + ', ' + b + ']', x + ' = ' + L + '.append(' + c + ')', 'print(' + L + ', ' + x + ')'],
          mis: ['LI-1'],
          why: 'append(' + c + ') altera a lista ' + L + ' no lugar (in-place) e devolve None, que fica guardado em ' + x + '.'
        };
      }
    },
    {
      id: 'core.dict.get', cat: 'dict', concept: 'dict-metodos', level: 1, formats: ['mc', 'output'], builtin: true,
      gen: function (r) {
        var d = r.name('dict'), a = r.int(1, 5), b = r.int(6, 9);
        return {
          code: [d + " = {'a': " + a + ", 'b': " + b + '}', "print(" + d + ".get('a', 0), " + d + ".get('z', 0), len(" + d + '))'],
          mis: ['DI-2'],
          why: "d.get('a', 0) devolve o valor da chave 'a' (" + a + ") e d.get('z', 0) devolve o valor por omissão (0) sem alterar o dicionário."
        };
      }
    },
    {
      id: 'core.colecoes.in', cat: 'colecoes', concept: 'col-acesso-fatias', level: 1, formats: ['mc', 'output'], builtin: true,
      gen: function (r) {
        var k = r.int(1, 4), v = r.int(10, 20);
        return {
          code: ['t = (' + v + ',)', 'L = [' + v + ']', 'd = {' + k + ': ' + v + '}', 'print(' + v + ' in t, ' + v + ' in L, ' + v + ' in d)'],
          mis: ['DI-1'],
          why: 'Em tuplos e listas, o operador in procura nos elementos; num dicionário, in procura apenas nas chaves (' + v + ' é valor e não chave de d).'
        };
      }
    },
    {
      id: 'core.func.retnone', cat: 'func', concept: 'retnone', level: 1, formats: ['mc', 'output'], builtin: true,
      gen: function (r) {
        var f = r.name('func'), x = r.name('num'), y = r.name('num'), k = r.int(2, 5), n = r.int(2, 9);
        return {
          code: ['def ' + f + '(' + x + '):', '    print(' + x + ' * ' + k + ')', '', y + ' = ' + f + '(' + n + ')', 'print(' + y + ')'],
          mis: ['FN-2'], distractors: [{ t: String(n * k), tag: 'FN-12' }],
          why: 'A função mostra ' + (n * k) + ' com print, mas não tem return: devolve None, que fica em ' + y + '.'
        };
      }
    },
    {
      id: 'core.turtle.math', cat: 'turtle', concept: 'imports', level: 1, formats: ['mc', 'output', 'traceback'], builtin: true,
      gen: function (r, fmt) {
        var sq = r.pick([4, 9, 16, 25, 36, 49, 64, 81]), x = r.name('num'), rt = Math.sqrt(sq);
        if (fmt === 'traceback') {
          return {
            code: ['import math', x + ' = ' + sq, 'print(sqrt(' + x + '))'],
            distractors: [{ t: noErrText(fmtF(rt)), tag: 'MO-1' }],
            why: 'Com import math, a função só existe como math.sqrt; sqrt sozinho não está definido e dá NameError na linha 3.'
          };
        }
        return {
          code: ['import math', x + ' = ' + sq, 'print(math.sqrt(' + x + '))'],
          distractors: [{ t: String(rt), tag: 'MO-4' }, { t: errText('NameError'), tag: 'MO-2' }],
          why: 'math.sqrt devolve sempre um float: math.sqrt(' + sq + ') mostra ' + fmtF(rt) + '.'
        };
      }
    },
    {
      id: 'core.bug.igual', cat: 'bug', concept: 'sintaxe', level: 1, formats: ['bug', 'traceback'], builtin: true,
      gen: function (r) {
        var n = r.name('num'), v = r.int(1, 30), q = r.quote();
        return {
          code: [n + ' = ' + v, 'if ' + n + ' % 2 = 0:', '    print(' + lit('par', q) + ')', 'else:', '    print(' + lit('ímpar', q) + ')'],
          bug: { line: 1, fix: 'if ' + n + ' % 2 == 0:' },
          distractors: [{ t: noErrText(v % 2 === 0 ? 'par' : 'ímpar'), tag: 'VA-1' }],
          why: 'Para comparar usa-se ==. Um só = é atribuição e, dentro de um if, dá SyntaxError na linha 2.'
        };
      }
    },
    {
      id: 'core.order.fatorial', cat: 'order', concept: 'bloco', level: 1, formats: ['parsons'], builtin: true,
      gen: function (r) {
        var f = r.pick(['fatorial', 'produto_ate']), p = r.pick(['produto', 'res', 'acc']), i = r.name('idx'), k = r.int(3, 6);
        return {
          prompt: 'Ordena as linhas para definir a função ' + f + '(n), que devolve o produto 1 × 2 × … × n.',
          code: ['def ' + f + '(n):', '    ' + p + ' = 1', '    for ' + i + ' in range(1, n + 1):', '        ' + p + ' *= ' + i, '    return ' + p],
          parsons: { distractors: [{ of: 1, text: p + ' = 0', tag: 'AC-2' }], indentTag: 'AC-3', test: ['print(' + f + '(' + k + '))'] },
          why: 'O produto começa em 1 (começar em 0 dava sempre 0) e o return fica fora do ciclo, ao nível do for.'
        };
      }
    },
    {
      id: 'core.papel.conta', cat: 'papel', concept: 'papel-func', level: 1, formats: ['self'], variants: 4, builtin: true,
      gen: function (r) {
        var f = r.pick(['conta_maiores', 'quantos_acima']), k = r.pick(['k', 'limite']);
        return {
          prompt: 'Escreve à mão a função ' + f + '(t, ' + k + '), que devolve quantos números do tuplo t são maiores do que ' + k + '.',
          sol: ['def ' + f + '(t, ' + k + '):', '    conta = 0', '    for x in t:', '        if x > ' + k + ':', '            conta += 1', '    return conta'],
          checklist: ['Dois pontos (:) no def, no for e no if', 'Indentação consistente em cada bloco', 'conta = 0 antes do ciclo', 'return fora do ciclo'],
          why: 'Padrão contador: inicializar antes do ciclo, incrementar dentro do if e devolver depois do ciclo.'
        };
      }
    }
  ];
  register(BUILTIN);

  return {
    VERSION: 2,
    CATS: CATS, byId: byId, pick: pick, shuffle: shuffle, R: R,
    FORMATS: FORMATS.slice(), KIND: KIND, LEGACY_KINDS: LEGACY_KINDS.slice(), EMPTY: EMPTY,
    rng: rng, hash: hash,
    register: register, templates: templates, template: template, formatsOf: formatsOf,
    make: make, makeFrom: makeFrom, debugBuild: debugBuild, resetBags: function () { bags = {}; nBags = 0; },
    validate: validate, grade: grade, gradeFill: gradeFill,
    h: H
  };
})();
