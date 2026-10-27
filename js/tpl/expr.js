// Pacote de templates: operadores, precedência e print (expr); tipos, conversões e input (tipos).
(function () {
  'use strict';
  var h = GEN.h;

  // ---------- shared helpers ----------
  var ASK = {
    mc: ['O que aparece no ecrã?', 'Que resultado mostra este programa?', 'Ao correr este código, o que fica escrito no ecrã?'],
    output: ['Escreve exatamente o que aparece no ecrã.', 'Escreve o resultado que o programa mostra, tal e qual.',
      'O que mostra este programa? Escreve a resposta exata, com os espaços.'],
    trace: ['Preenche a tabela: uma linha nova sempre que uma variável muda de valor. A primeira linha já está preenchida.',
      'Segue o programa linha a linha e regista na tabela cada mudança de valor. A primeira linha já está feita.'],
    fill: ['Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.',
      'Escreve a linha que falta (____) para o programa mostrar exatamente o resultado indicado.'],
    reverse: ['Que código mostra exatamente este resultado no ecrã?', 'Qual destes programas mostra exatamente o resultado indicado?',
      'Escolhe o código que produz exatamente este resultado.'],
    traceback: ['Ao correr este código, que erro aparece e em que linha?', 'Este programa termina com um erro. Que erro é e em que linha aparece?',
      'Que erro dá este código, e em que linha?'],
    explain: ['O que faz este código?', 'Qual é o objetivo deste programa?', 'Que tarefa cumpre este programa?']
  };
  // Same sentence the engine prepends for input(); needed when the prompt is custom.
  function lead(inputs) { return inputs && inputs.length ? 'Quando o programa pede, escreves ' + inputs.join(' e depois ') + ' e carregas Enter. ' : ''; }
  function ask(r, fmt, inputs) { var l = ASK[fmt]; return l ? lead(inputs) + r.pick(l) : undefined; }
  function run(lines, inputs, tag) {
    var o = { input: inputs || [] };
    if (tag) { o.mis = {}; o.mis[tag] = true; }
    return h.run(lines, o);
  }
  // stdout of a clean run, or null on error.
  function out(lines, inputs) { var x = run(lines, inputs); return x.fatal || x.res.error ? null : x.res.out; }
  // Outcome text (as used in mc options) of a code variant, or null when it cannot run.
  function txt(lines, inputs) { var x = run(lines, inputs); return x.fatal ? null : x.text; }
  function val(e) { return out(['print(' + e + ')']); }
  function longF(s) { return s === null || /\d\.\d{5,}|e[+-]\d/.test(s); }
  function D(t, tag) { return t === null || t === undefined ? null : { t: String(t), tag: tag || '' }; }
  function clean(list) { var o = []; for (var i = 0; i < list.length; i++) if (list[i]) o.push(list[i]); return o; }
  function swapLine(code, i, line) { var c = code.slice(); c[i] = line; return c; }
  function insertAt(code, i, line) { return code.slice(0, i).concat([line]).concat(code.slice(i)); }
  function cls(t) { return "<class '" + t + "'>"; }
  function pyFloor(a, b) { return Math.floor(a / b); }
  function pyMod(a, b) { return a - b * Math.floor(a / b); }
  function truncDiv(a, b) { var q = Math.floor(Math.abs(a) / Math.abs(b)); return (a < 0) !== (b < 0) ? -q : q; }
  // Values of names after running body (str form), joined as 'a = 1, b = 2'.
  function valsOf(body, names, inputs) {
    var o = out(body.concat(['print(' + names.join(', ') + ", sep='\\n')"]), inputs);
    if (o === null) return '';
    var v = o.split('\n'), p = [];
    for (var i = 0; i < names.length; i++) p.push(names[i] + ' = ' + v[i]);
    return p.join(', ');
  }
  // Reverse spec: keeps wrong snippets whose output differs; untagged ones get the simulated belief that yields the target.
  function revSpec(r, code, wrongs, why, tags, inputs) {
    var target = out(code, inputs), ch = [], seen = [code.join('\n')], i, j;
    if (target === null || target === '') return null;
    for (i = 0; i < wrongs.length; i++) {
      var lines = wrongs[i].t, key = lines.join('\n');
      if (seen.indexOf(key) >= 0) continue;
      seen.push(key);
      var x = run(lines, inputs);
      if (x.fatal || (!x.res.error && x.res.out === target)) continue;
      var tag = wrongs[i].tag;
      if (tag === undefined) {
        tag = '';
        for (j = 0; tags && j < tags.length && !tag; j++) {
          var y = run(lines, inputs, tags[j]);
          if (!y.fatal && !y.res.error && y.res.out === target) tag = tags[j];
        }
      }
      ch.push({ t: lines, tag: tag });
    }
    if (ch.length < 2) return null;
    var spec = { code: code, choices: ch, why: why, prompt: ask(r, 'reverse', inputs) };
    if (inputs && inputs.length) spec.inputs = inputs;
    return spec;
  }
  // Wraps an expression in one of the small code skeletons (print, assignment + print).
  function wrapExpr(r, e) {
    if (r.chance(0.5)) return ['print(' + e + ')'];
    var x = r.name('num');
    return [x + ' = ' + e, 'print(' + x + ')'];
  }
  var PREC_NOTE = ' Ordem: parênteses, depois **, depois o sinal - unário, depois * / // %, por fim + -; no mesmo nível, da esquerda para a direita (exceto **).';

  // ---------- expr: precedence (level 1) ----------
  var PREC1 = [
    { f: function (A, B, C) { return A + ' + ' + B + ' * ' + C; },
      w: function (A, B, C) { return 'O * tem prioridade sobre o +: primeiro ' + B + ' * ' + C + ' = ' + val(B + ' * ' + C) + ', depois soma-se ' + A + '.'; } },
    { f: function (A, B, C) { return A + ' - ' + B + ' * ' + C; },
      w: function (A, B, C) { return 'O * faz-se antes do -: ' + B + ' * ' + C + ' = ' + val(B + ' * ' + C) + ', depois ' + A + ' - ' + val(B + ' * ' + C) + '.'; } },
    { f: function (A, B, C, E) { return A + ' * ' + B + ' + ' + C + ' * ' + E; },
      w: function (A, B, C, E) { return 'As duas multiplicações vêm primeiro (' + val(A + ' * ' + B) + ' e ' + val(C + ' * ' + E) + ') e só depois a soma.'; } },
    { f: function (A, B) { return A + ' + ' + B + ' ** 2'; },
      w: function (A, B) { return 'O ** tem a prioridade mais alta: ' + B + ' ** 2 = ' + val(B + ' ** 2') + ', depois soma-se ' + A + '.'; } },
    { f: function (A, B, C) { return A + ' + ' + B + ' // ' + C; },
      w: function (A, B, C) { return 'O // está ao nível do * e faz-se antes do +: ' + B + ' // ' + C + ' = ' + val(B + ' // ' + C) + ', depois soma-se ' + A + '.'; } },
    { f: function (A, B, C) { return A + ' + ' + B + ' % ' + C; },
      w: function (A, B, C) { return 'O % (resto) está ao nível do * e faz-se antes do +: ' + B + ' % ' + C + ' = ' + val(B + ' % ' + C) + ', depois soma-se ' + A + '.'; } },
    { f: function (A, B, C) { return A + ' + ' + B + ' / ' + C; }, prod: true,
      w: function (A, B, C) { return 'A divisão faz-se antes da soma e o / dá sempre float: ' + B + ' / ' + C + ' = ' + val(B + ' / ' + C) + ', depois soma-se ' + A + '.'; } },
    { f: function (A, B, C, E) { return A + ' * ' + B + ' - ' + C + ' // ' + E; },
      w: function (A, B, C, E) { return 'O * e o // fazem-se antes do -: ' + val(A + ' * ' + B) + ' - ' + val(C + ' // ' + E) + '.'; } }
  ];
  var PREC_FAM = [
    function (a, b, c) { return ['(' + a + ' + ' + b + ') * ' + c, a + ' + ' + b + ' * ' + c, a + ' * (' + b + ' + ' + c + ')', a + ' * ' + b + ' + ' + c, a + ' + ' + c + ' * ' + b]; },
    function (a, b, c) { return ['(' + a + ' - ' + b + ') * ' + c, a + ' - ' + b + ' * ' + c, a + ' * ' + c + ' - ' + b, a + ' - ' + c + ' * ' + b]; },
    function (a, b) { return ['(' + a + ' + ' + b + ') ** 2', a + ' + ' + b + ' ** 2', a + ' ** 2 + ' + b, '(' + a + ' + ' + b + ') * 2']; },
    function (a, b, c) { return ['(' + a + ' + ' + b + ') // ' + c, a + ' + ' + b + ' // ' + c, a + ' // ' + c + ' + ' + b, '(' + a + ' + ' + b + ') % ' + c]; }
  ];

  function precBasic(r, fmt) {
    var v = r.distinct(4, 2, 9), a = v[0], b = v[1], c = v[2], d = v[3];
    if (fmt === 'reverse') {
      var forms = r.pick(PREC_FAM)(a, b, c), k = r.int(0, forms.length - 1), useVar = r.chance(0.4), x = r.name('num');
      var mk = function (e) { return useVar ? [x + ' = ' + e, 'print(' + x + ')'] : ['print(' + e + ')']; };
      var wr = [];
      for (var i = 0; i < forms.length; i++) if (i !== k) wr.push({ t: mk(forms[i]) });
      return revSpec(r, mk(forms[k]), wr, 'Só ' + forms[k] + ' dá ' + val(forms[k]) + '. Sem parênteses, os operadores de prioridade mais alta (**, depois * / // %) fazem-se antes de + e -; os parênteses mudam essa ordem.', ['AR-7', 'AR-4']);
    }
    var sh = r.pick(PREC1);
    if (sh.prod) b = b * c;
    var S = [String(a), String(b), String(c), String(d)];
    var why = sh.w(S[0], S[1], S[2], S[3]) + ' Resultado: ' + val(sh.f(S[0], S[1], S[2], S[3])) + '.';
    var code, sk = r.int(0, 2);
    if (sk < 2) code = wrapExpr(r, sh.f(S[0], S[1], S[2], S[3]));
    else {
      var p = r.name('num'), q = r.name('num');
      code = [p + ' = ' + a, q + ' = ' + b, 'print(' + sh.f(p, q, S[2], S[3]) + ')'];
      why = 'Com ' + p + ' = ' + a + ' e ' + q + ' = ' + b + ': ' + why;
    }
    return { code: code, prompt: ask(r, fmt), mis: ['AR-7', 'AR-1'], why: why };
  }

  // ---------- expr: ** associativity and unary minus (level 2) ----------
  function powTriple(r) {
    for (var g = 0; g < 40; g++) {
      var b = r.int(2, 5), e1 = r.int(1, 3), e2 = r.int(1, 3);
      var ok = Math.pow(b, Math.pow(e1, e2)), ar = Math.pow(Math.pow(b, e1), e2);
      if (ok !== ar && ok <= 100000) return [b, e1, e2];
    }
    return [2, 3, 2];
  }
  function powConcept(r) {
    var t = powTriple(r), b = t[0], e1 = t[1], e2 = t[2], a = r.int(2, 9), kind = r.int(0, 3);
    if (kind === 0) {
      return {
        prompt: 'Como é que o Python calcula ' + b + ' ** ' + e1 + ' ** ' + e2 + '?',
        choices: [
          { t: 'Como ' + b + ' ** (' + e1 + ' ** ' + e2 + '): o ** agrupa da direita para a esquerda, e dá ' + val(b + ' ** ' + e1 + ' ** ' + e2) + '.', ok: true },
          { t: 'Como (' + b + ' ** ' + e1 + ') ** ' + e2 + ': da esquerda para a direita, como o * e o +, e dá ' + val('(' + b + ' ** ' + e1 + ') ** ' + e2) + '.', tag: 'AR-4' },
          { t: 'Como ' + b + ' ^ ' + e1 + ' ^ ' + e2 + ', que é a forma normal de escrever potências.', tag: 'AR-8' },
          { t: 'Dá erro: com dois ** seguidos é obrigatório usar parênteses.' }
        ],
        why: 'O ** é o único operador aritmético que agrupa da direita para a esquerda: ' + e1 + ' ** ' + e2 + ' = ' + val(e1 + ' ** ' + e2) + ' e só depois ' + b + ' ** ' + val(e1 + ' ** ' + e2) + '.'
      };
    }
    if (kind === 1) {
      return {
        prompt: 'Qual é o valor de -' + a + ' ** 2 em Python?',
        choices: [
          { t: String(-a * a) + ': primeiro a potência, depois o sinal menos, ou seja -(' + a + ' ** 2).', ok: true },
          { t: String(a * a) + ': o sinal menos aplica-se primeiro ao ' + a + ', ou seja (-' + a + ') ** 2.', tag: 'AR-5' },
          { t: String(-2 * a) + ': o ** 2 duplica o número.' },
          { t: 'Dá erro: não se pode elevar um número negativo.' }
        ],
        why: 'O ** tem prioridade sobre o sinal menos unário: -' + a + ' ** 2 = -(' + a + ' ** 2) = ' + (-a * a) + '. Para elevar o negativo escreve-se (-' + a + ') ** 2.'
      };
    }
    if (kind === 2) {
      var e = r.int(2, 4);
      return {
        prompt: 'Que expressão calcula ' + a + ' elevado a ' + e + ' em Python?',
        choices: [
          { t: a + ' ** ' + e, ok: true },
          { t: a + ' ^ ' + e, tag: 'AR-8' },
          { t: a + ' * ' + e },
          { t: e + ' ** ' + a }
        ],
        why: 'A potência escreve-se com **: ' + a + ' ** ' + e + ' = ' + val(a + ' ** ' + e) + '. O ^ é outro operador (ou exclusivo bit a bit): ' + a + ' ^ ' + e + ' dá ' + val(a + ' ^ ' + e) + '.'
      };
    }
    return {
      prompt: 'Em ' + a + ' + 2 * -' + b + ' ** 2, qual é a primeira operação que o Python faz?',
      choices: [
        { t: b + ' ** 2', ok: true },
        { t: '-' + b + ' (o sinal menos)', tag: 'AR-5' },
        { t: a + ' + 2', tag: 'AR-7' },
        { t: '2 * -' + b }
      ],
      why: 'O ** tem a prioridade mais alta, acima do sinal menos e do *: ' + b + ' ** 2 = ' + (b * b) + ', depois o sinal menos, depois 2 * ' + (-b * b) + ', e por fim a soma: ' + val(a + ' + 2 * -' + b + ' ** 2') + '.'
    };
  }
  function precPow(r, fmt) {
    if (fmt === 'concept') return powConcept(r);
    var t = powTriple(r), b = t[0], e1 = t[1], e2 = t[2], a = r.int(2, 9), c = r.int(1, 20), k = r.int(2, 5);
    if (fmt === 'reverse') {
      var fam = r.int(0, 2), forms, kk = 0, extra = [];
      if (fam === 0) { forms = ['(-' + a + ') ** 2', '-' + a + ' ** 2', a + ' * -2', '-' + a + ' * ' + a + ' * -1']; kk = r.int(0, 1); }
      else if (fam === 1) { forms = [b + ' ** ' + e1 + ' ** ' + e2, '(' + b + ' ** ' + e1 + ') ** ' + e2, b + ' * ' + e1 + ' * ' + e2, e2 + ' ** ' + e1 + ' ** ' + b]; kk = r.int(0, 1); }
      else { var ex = r.int(2, 4); forms = [a + ' ** ' + ex, a + ' * ' + ex, ex + ' ** ' + a]; extra = [{ t: ['print(' + a + ' ^ ' + ex + ')'], tag: 'AR-8' }]; }
      var wr = [];
      for (var i = 0; i < forms.length; i++) if (i !== kk) wr.push({ t: ['print(' + forms[i] + ')'] });
      wr = extra.concat(wr);
      return revSpec(r, ['print(' + forms[kk] + ')'], wr, 'Só ' + forms[kk] + ' dá ' + val(forms[kk]) + '. O ** faz-se antes do sinal menos unário e agrupa da direita para a esquerda; a potência escreve-se com **, nunca com ^.', ['AR-4', 'AR-5', 'AR-7']);
    }
    var kind = r.int(0, 5), code, why, e;
    if (kind === 0 || kind === 5) {
      if (kind === 5) {
        var p = r.name('num'), q = r.name('num');
        code = [p + ' = ' + b, q + ' = ' + e1, 'print(' + p + ' ** ' + q + ' ** ' + e2 + ')'];
      } else code = wrapExpr(r, b + ' ** ' + e1 + ' ** ' + e2);
      why = 'O ** agrupa da direita para a esquerda: primeiro ' + e1 + ' ** ' + e2 + ' = ' + val(e1 + ' ** ' + e2) + ', depois ' + b + ' ** ' + val(e1 + ' ** ' + e2) + ' = ' + val(b + ' ** ' + e1 + ' ** ' + e2) + '.';
    } else if (kind === 1) {
      code = wrapExpr(r, '-' + a + ' ** 2');
      why = 'O ** tem prioridade sobre o sinal menos: -' + a + ' ** 2 = -(' + a + ' ** 2) = ' + (-a * a) + '.';
    } else if (kind === 2) {
      e = '-' + a + ' ** 2 + ' + c;
      code = wrapExpr(r, e);
      why = 'Primeiro ' + a + ' ** 2 = ' + (a * a) + ', depois o sinal menos (' + (-a * a) + ') e por fim + ' + c + ' = ' + val(e) + '.';
    } else if (kind === 3) {
      e = k + ' * ' + a + ' ** 2';
      code = wrapExpr(r, e);
      why = 'O ** faz-se antes do *: ' + a + ' ** 2 = ' + (a * a) + ', depois ' + k + ' * ' + (a * a) + ' = ' + val(e) + '.';
    } else {
      var x = r.name('num');
      code = [x + ' = -' + a, 'print(' + x + ' ** 2, -' + x + ' ** 2)'];
      why = x + ' guarda o número -' + a + ', por isso ' + x + ' ** 2 = (-' + a + ') ** 2 = ' + (a * a) + '. Em -' + x + ' ** 2 a potência vem primeiro: -(' + x + ' ** 2) = ' + (-a * a) + '.';
    }
    return { code: code, prompt: ask(r, fmt), mis: ['AR-4', 'AR-5', 'AR-7'], why: why };
  }

  // ---------- expr: mixed precedence program (level 3) ----------
  var EXP3 = [
    function (x, y, k) { return { e: x + ' + ' + y + ' * ' + k }; },
    function (x, y, k) { return { e: '(' + x + ' + ' + y + ') // ' + k }; },
    function (x, y) { return { e: x + ' - ' + y + ' ** 2' }; },
    function (x, y, k) { return { e: x + ' % ' + y + ' * ' + k }; },
    function (x, y) { return { e: x + ' // ' + y + ' + ' + x + ' % ' + y }; },
    function (x, y, k) { return { e: x + ' / ' + y + ' * ' + k, ar6: x + ' / (' + y + ' * ' + k + ')' }; },
    function (x, y) { return { e: '-' + x + ' ** 2 + ' + y }; },
    function (x, y) { return { e: x + ' ** 2 // ' + y }; },
    function (x, y, k) { return { e: k + ' + ' + x + ' * ' + y + ' % ' + k }; },
    function (x, y, k) { return { e: '-' + x + ' // ' + k + ' + ' + y }; },
    function (x, y, k) { return { e: x + ' - ' + y + ' - ' + k }; },
    function (x, y, k) { return { e: x + ' * ' + k + ' / ' + y, ar6: x + ' * (' + k + ' / ' + y + ')' }; }
  ];
  function precMixed(r, fmt) {
    var a = r.name('num'), b = r.name('num'), c = r.name('num'), d = r.name('num');
    var A = r.int(5, 20), B = r.int(2, 6), k1 = r.int(2, 4), k2 = r.int(2, 5);
    var f1 = r.pick(EXP3)(a, b, k1), f2 = r.pick(EXP3)(c, r.chance(0.5) ? a : b, k2);
    var body = [a + ' = ' + A, b + ' = ' + B, c + ' = ' + f1.e, d + ' = ' + f2.e], f3 = null;
    if (fmt !== 'trace' || r.chance(0.5)) {
      if (r.chance(0.4)) { f3 = r.pick(EXP3)(d, a, r.int(2, 3)); body.push(a + ' = ' + f3.e); }
    }
    var shown = f3 ? [a, c, d] : [c, d];
    var code = body.concat(['print(' + shown.join(', ') + ')']);
    var o = out(code);
    if (o === null || longF(o) || o.length > 40) return null;
    var dis = [];
    // AR-6: division taken after the multiplication ("multiplication always first").
    var fs = [f1, f2, f3];
    for (var i = 0; i < fs.length; i++) {
      if (!fs[i] || !fs[i].ar6) continue;
      var alt = code.slice(), li = i + 2;
      alt[li] = alt[li].replace(fs[i].e, fs[i].ar6);
      var at = txt(alt);
      if (at !== null && !longF(at)) dis.push({ t: at, tag: 'AR-6' });
    }
    return {
      code: code, prompt: ask(r, fmt), trace: [a, b, c, d], mis: ['AR-7', 'AR-4', 'AR-5', 'AR-1', 'AR-2'], distractors: dis,
      why: 'No fim: ' + valsOf(body, [a, b, c, d]) + '.' + PREC_NOTE
    };
  }

  // ---------- expr: real division (levels 1 and 2) ----------
  function divrealConcept(r) {
    var b = r.int(2, 9), k = r.int(2, 9), a = b * k, kind = r.int(0, 2);
    if (kind === 0) {
      return {
        prompt: 'Qual é o resultado de ' + a + ' / ' + b + ' em Python 3?',
        choices: [
          { t: k + '.0 (um float)', ok: true },
          { t: k + ' (um int, porque a divisão é exata)', tag: 'AR-1' },
          { t: k + '.00' },
          { t: 'Dá erro: para inteiros é obrigatório usar //.' }
        ],
        why: 'O / é a divisão real: devolve sempre um float, mesmo quando a divisão é exata. ' + a + ' / ' + b + ' = ' + k + '.0; ' + a + ' // ' + b + ' = ' + k + '.'
      };
    }
    if (kind === 1) {
      return {
        prompt: 'Qual destas expressões dá um valor do tipo int?',
        choices: [
          { t: a + ' // ' + b, ok: true },
          { t: a + ' / ' + b, tag: 'AR-1' },
          { t: a + ' / 1', tag: 'TY-6' },
          { t: a + ' * 1.0' }
        ],
        why: 'Só o // entre inteiros dá int (' + a + ' // ' + b + ' = ' + k + '). O / dá sempre float (' + a + ' / ' + b + ' = ' + k + '.0) e qualquer conta com um float dá float.'
      };
    }
    var c = r.int(2, 9) * 2 + 1;
    return {
      prompt: 'Qual é o valor de ' + c + ' / 2 em Python 3?',
      choices: [
        { t: val(c + ' / 2'), ok: true },
        { t: String((c - 1) / 2), tag: 'AR-1' },
        { t: String((c + 1) / 2) },
        { t: String((c - 1) / 2) + ' e resto 1' }
      ],
      why: 'Em Python 3, / entre inteiros é a divisão real: ' + c + ' / 2 = ' + val(c + ' / 2') + '. Para a parte inteira usa-se //: ' + c + ' // 2 = ' + ((c - 1) / 2) + '.'
    };
  }
  function divrealBasic(r, fmt) {
    if (fmt === 'concept') return divrealConcept(r);
    var b = r.pick([2, 4, 5, 8, 10]), k = r.int(2, 9), exact = r.chance(0.5), a = exact ? b * k : b * k + r.int(1, b - 1), c = r.int(1, 9);
    if (fmt === 'reverse') {
      var forms = [a + ' / ' + b, a + ' // ' + b, a + ' % ' + b, '(' + a + ' + ' + b + ') / ' + b], kk = r.int(0, 1);
      var wr = [];
      for (var i = 0; i < forms.length; i++) if (i !== kk) wr.push({ t: ['print(' + forms[i] + ')'] });
      return revSpec(r, ['print(' + forms[kk] + ')'], wr, 'Só ' + forms[kk] + ' dá ' + val(forms[kk]) + '. O / é a divisão real e dá sempre float; o // é a divisão inteira; o % é o resto.', ['AR-1', 'AR-3']);
    }
    var kind = r.int(0, 3), code, e;
    if (kind === 0) code = wrapExpr(r, a + ' / ' + b);
    else if (kind === 1) code = ['print(' + a + ' / ' + b + ', ' + a + ' // ' + b + ')'];
    else if (kind === 2) { var x = r.name('num'); code = [x + ' = ' + a + ' / ' + b, 'print(' + x + ' + ' + c + ')']; }
    else { e = a + ' / ' + b + ' * 2'; code = wrapExpr(r, e); }
    var o = out(code);
    if (longF(o)) return null;
    return {
      code: code, prompt: ask(r, fmt), mis: ['AR-1'],
      why: 'O / é a divisão real: o resultado é sempre float, mesmo quando a divisão é exata (' + a + ' / ' + b + ' = ' + val(a + ' / ' + b) + '). O // dá a parte inteira (' + val(a + ' // ' + b) + ').'
    };
  }
  function divrealProg(r, fmt) {
    var A = r.int(5, 19), B = r.int(5, 19), C = r.int(5, 19), three = r.chance(0.35);
    var a = r.name('num'), b = r.name('num'), c = r.name('num'), m = r.pick(['media', 'm', 'resultado']);
    r.reserve(m);
    var good = three ? '(' + a + ' + ' + b + ' + ' + c + ') / 3' : '(' + a + ' + ' + b + ') / 2';
    var bad = three ? a + ' + ' + b + ' + ' + c + ' / 3' : a + ' + ' + b + ' / 2';
    var head = three ? [a + ' = ' + A, b + ' = ' + B, c + ' = ' + C] : [a + ' = ' + A, b + ' = ' + B];
    if (three && (A + B + C) % 3 !== 0 && (A + B + C) % 3 !== 0) { C += 3 - (A + B + C) % 3; head[2] = c + ' = ' + C; }
    var li = head.length, fin = 'print(' + m + ')';
    if (fmt === 'bug') {
      var codeB = head.concat([m + ' = ' + bad, fin]);
      return {
        code: codeB, bug: { line: li, fix: m + ' = ' + good },
        prompt: 'Este programa devia mostrar a média de ' + (three ? a + ', ' + b + ' e ' + c : a + ' e ' + b) + ', mas mostra outro valor. Em que linha está o erro?',
        why: 'Na linha ' + (li + 1) + ' a divisão faz-se antes da soma, porque / tem prioridade sobre +. Para dividir a soma toda é preciso parênteses: ' + m + ' = ' + good + '.'
      };
    }
    var useBad = (fmt === 'mc' || fmt === 'output') && r.chance(0.5);
    var code = head.concat([m + ' = ' + (useBad ? bad : good), fin]);
    if (longF(out(code))) return null;
    var dis = [];
    if (fmt === 'fill') dis = [{ t: m + ' = ' + bad, tag: 'AR-7' }, { t: m + ' = ' + good.replace(' / ', ' // '), tag: 'AR-1' }];
    return {
      code: code, prompt: ask(r, fmt), mis: ['AR-7', 'AR-1'], blank: { line: li }, distractors: dis,
      why: useBad ? 'Sem parênteses, o / faz-se antes do +: ' + bad + ' = ' + out(code) + '. A média exige ' + good + '.' :
        'Os parênteses obrigam a somar primeiro; depois / divide e dá sempre float: ' + m + ' = ' + out(code) + '.'
    };
  }

  // ---------- expr: // and % ----------
  function divmodBasic(r, fmt) {
    var a = r.int(11, 99), b = r.int(3, 9);
    if (a % b === 0) a++;
    var q = pyFloor(a, b), m = pyMod(a, b);
    var whyQ = a + ' // ' + b + ' = ' + q + ' (quantas vezes ' + b + ' cabe em ' + a + ') e ' + a + ' % ' + b + ' = ' + m + ' (o que sobra: ' + a + ' - ' + q + ' * ' + b + ').';
    if (fmt === 'fill') {
      var n = r.int(0, 1) ? r.int(12, 98) : r.int(102, 987), x = r.name('num'), dz = r.pick(['d', 'dezenas']), un = r.pick(['u', 'unidades']);
      r.reserve(dz, un);
      var three = n >= 100, dl = dz + ' = ' + x + (three ? ' // 10 % 10' : ' // 10'), ul = un + ' = ' + x + ' % 10';
      var codeF = [x + ' = ' + n, dl, ul, 'print(' + (r.chance(0.5) ? dz + ', ' + un : un + ', ' + dz) + ')'];
      var bl = r.int(1, 2), ds;
      if (bl === 1) ds = [{ t: dz + ' = ' + x + ' / 10', tag: 'AR-1' }, { t: dz + ' = ' + x + ' % 10', tag: 'AR-3' }];
      else ds = [{ t: un + ' = ' + x + ' // 10', tag: 'AR-3' }, { t: un + ' = ' + x + ' / 10', tag: 'AR-1' }];
      return {
        code: codeF, blank: { line: bl }, distractors: ds, prompt: ask(r, fmt),
        why: x + ' // 10 tira o último algarismo (' + pyFloor(n, 10) + ') e ' + x + ' % 10 dá o último algarismo (' + (n % 10) + ')' + (three ? '; ' + x + ' // 10 % 10 dá o algarismo das dezenas.' : '.')
      };
    }
    if (fmt === 'reverse') {
      var code0 = ['print(' + a + ' // ' + b + ', ' + a + ' % ' + b + ')'];
      return revSpec(r, code0, [
        { t: ['print(' + a + ' % ' + b + ', ' + a + ' // ' + b + ')'], tag: 'AR-3' },
        { t: ['print(' + a + ' / ' + b + ', ' + a + ' % ' + b + ')'] },
        { t: ['print(' + a + ' // ' + b + ', ' + a + ' - ' + b + ')'] },
        { t: ['print(' + a + ' // ' + b + ', ' + b + ' % ' + a + ')'] }
      ], whyQ, ['AR-1']);
    }
    var kind = r.int(0, 4), code, dis = [], p = r.name('num'), s = r.name('num');
    if (kind === 0) { code = ['print(' + a + ' // ' + b + ', ' + a + ' % ' + b + ')']; dis = [D(m + ' ' + q, 'AR-3')]; }
    else if (kind === 1) { code = [p + ' = ' + a + ' // ' + b, s + ' = ' + a + ' % ' + b, 'print(' + p + ', ' + s + ')']; dis = [D(m + ' ' + q, 'AR-3')]; }
    else if (kind === 2) { code = wrapExpr(r, a + ' % ' + b); dis = [D(q, 'AR-3')]; }
    else if (kind === 3) { code = wrapExpr(r, a + ' // ' + b); dis = [D(m, 'AR-3')]; }
    else { code = [p + ' = ' + a, s + ' = ' + b, 'print(' + p + ' // ' + s + ', ' + p + ' % ' + s + ')']; dis = [D(m + ' ' + q, 'AR-3')]; }
    return {
      code: code, prompt: ask(r, fmt), mis: ['AR-1', 'AR-2'], distractors: clean(dis),
      fallback: [h.fmtF(a / b) + ' ' + m, (q + 1) + ' ' + m],
      why: whyQ
    };
  }
  function divmodNegConcept(r, a, b) {
    var fq = pyFloor(-a, b), tq = truncDiv(-a, b), fm = pyMod(-a, b), tm = -a - b * tq;
    if (r.chance(0.5)) {
      return {
        prompt: 'Quanto vale -' + a + ' // ' + b + ' em Python?',
        choices: [
          { t: fq + ': o // arredonda sempre para baixo (para o inteiro menor).', ok: true },
          { t: tq + ': o // corta as casas decimais.', tag: 'AR-2' },
          { t: val('-' + a + ' / ' + b) + ': o // dá o valor exato.' },
          { t: 'Dá erro: o // não aceita números negativos.' }
        ],
        why: '-' + a + ' / ' + b + ' = ' + val('-' + a + ' / ' + b) + ' e o // arredonda para baixo, para ' + fq + ' (não para ' + tq + ').'
      };
    }
    return {
      prompt: 'Quanto vale -' + a + ' % ' + b + ' em Python?',
      choices: [
        { t: fm + ': o resto tem o sinal do divisor (' + b + ').', ok: true },
        { t: tm + ': o resto tem o sinal de -' + a + '.', tag: 'AR-2' },
        { t: String(fq) + ': é o resultado da divisão.', tag: 'AR-3' },
        { t: 'Dá erro: o % não aceita números negativos.' }
      ],
      why: 'Em Python, -' + a + ' // ' + b + ' = ' + fq + ' e o resto acerta a conta: -' + a + ' - (' + fq + ') * ' + b + ' = ' + fm + '.'
    };
  }
  function divmodNeg(r, fmt) {
    var a = r.int(5, 29), b = r.int(2, 9);
    if (a % b === 0) a++;
    if (fmt === 'concept') return divmodNegConcept(r, a, b);
    var kind = r.int(0, 5), code, dis = [], A = -a, B = b, x = r.name('num');
    if (kind === 1) { A = a; B = -b; }
    if (kind === 3) { A = a; B = -b; }
    var fq = pyFloor(A, B), fm = pyMod(A, B), tq = truncDiv(A, B), tm = A - B * tq;
    if (kind === 0 || kind === 1) code = wrapExpr(r, A + ' // ' + B);
    else if (kind === 2 || kind === 3) { code = wrapExpr(r, A + ' % ' + B); dis = [D(tm, 'AR-2'), D(fq, 'AR-3')]; }
    else if (kind === 4) { code = ['print(' + A + ' // ' + B + ', ' + A + ' % ' + B + ')']; dis = [D(tq + ' ' + tm, 'AR-2')]; }
    else { code = [x + ' = ' + A, 'print(' + x + ' // ' + B + ', ' + x + ' % ' + B + ')']; dis = [D(tq + ' ' + tm, 'AR-2')]; }
    return {
      code: code, prompt: ask(r, fmt), mis: ['AR-2'], distractors: clean(dis),
      why: A + ' / ' + B + ' = ' + val(A + ' / ' + B) + '; o // arredonda para baixo e dá ' + fq + ' (não ' + tq + '). O resto acerta a conta: ' + A + ' - (' + fq + ') * ' + B + ' = ' + fm + ', com o sinal do divisor.'
    };
  }
  // Swap // and % everywhere (the AR-3 reading of the program).
  function swapDivMod(lines) {
    var o = [];
    for (var i = 0; i < lines.length; i++) o.push(lines[i].replace(/ \/\/ /g, ' @@ ').replace(/ % /g, ' // ').replace(/ @@ /g, ' % '));
    return o;
  }
  function divmodApp(r, fmt) {
    var kinds = fmt === 'parsons' || fmt === 'self' ? [0, 2, 4] : [0, 1, 2, 3, 4, 5], kind = r.pick(kinds);
    var code, why, expl, sol, prompt, pd = [], v, t, m, s, n, c, d, u, e;
    if (kind === 0) {
      t = r.pick(['t', 'segundos', 'tempo']); m = r.pick(['m', 'minutos']); s = r.pick(['s', 'resto']); v = r.int(61, 599);
      r.reserve(t, m, s);
      code = [t + ' = ' + v, m + ' = ' + t + ' // 60', s + ' = ' + t + ' % 60', r.chance(0.5) ? 'print(' + m + ', ' + s + ')' : 'print(' + m + ", 'min', " + s + ", 's')"];
      why = v + ' segundos: ' + v + ' // 60 = ' + pyFloor(v, 60) + ' minutos completos e ' + v + ' % 60 = ' + (v % 60) + ' segundos que sobram.';
      expl = [{ t: 'Converte ' + v + ' segundos em minutos e segundos.', ok: true }, { t: 'Mostra primeiro os segundos que sobram e depois os minutos.', tag: 'AR-3' },
        { t: 'Mostra quantos minutos são, com casas decimais, e a percentagem de segundos.', tag: 'AR-3' }, { t: 'Divide ' + v + ' por 60 e arredonda o resultado.', tag: 'TY-2' }];
      pd = [{ of: 1, text: m + ' = ' + t + ' / 60', tag: 'AR-1' }, { of: 2, text: s + ' = ' + t + ' // 60', tag: 'AR-3' }];
      prompt = 'Organiza o programa que converte ' + v + ' segundos em minutos e segundos.';
      sol = [t + ' = int(input())', m + ' = ' + t + ' // 60', s + ' = ' + t + ' % 60', 'print(' + m + ', ' + s + ')'];
    } else if (kind === 1) {
      t = r.pick(['t', 'segundos']); v = r.int(3601, 9999); e = r.pick(['h', 'horas']); m = 'm'; s = 's';
      r.reserve(t, e, m, s);
      code = [t + ' = ' + v, e + ' = ' + t + ' // 3600', m + ' = ' + t + ' % 3600 // 60', s + ' = ' + t + ' % 60', 'print(' + e + ', ' + m + ', ' + s + ')'];
      why = v + ' // 3600 = ' + pyFloor(v, 3600) + ' horas; ' + v + ' % 3600 = ' + (v % 3600) + ' segundos sobram, que dão ' + pyFloor(v % 3600, 60) + ' minutos; ' + v + ' % 60 = ' + (v % 60) + ' segundos. % e // têm a mesma prioridade e avaliam-se da esquerda para a direita.';
      expl = [{ t: 'Converte ' + v + ' segundos em horas, minutos e segundos.', ok: true }, { t: 'Calcula a percentagem de horas, de minutos e de segundos.', tag: 'AR-3' },
        { t: 'Divide ' + v + ' por 3600, por 60 e por 60, sempre com casas decimais.', tag: 'AR-1' }, { t: 'Mostra as horas, os minutos e os segundos arredondados.', tag: 'TY-2' }];
    } else if (kind === 2) {
      n = r.pick(['n', 'num', 'numero']); v = r.int(102, 987); c = 'c'; d = 'd'; u = 'u';
      r.reserve(n, c, d, u);
      code = [n + ' = ' + v, c + ' = ' + n + ' // 100', d + ' = ' + n + ' // 10 % 10', u + ' = ' + n + ' % 10', 'print(' + c + ' + ' + d + ' + ' + u + ')'];
      why = 'Centenas: ' + v + ' // 100 = ' + pyFloor(v, 100) + '; dezenas: ' + v + ' // 10 % 10 = ' + (pyFloor(v, 10) % 10) + '; unidades: ' + v + ' % 10 = ' + (v % 10) + '. A soma dos algarismos é ' + (pyFloor(v, 100) + pyFloor(v, 10) % 10 + v % 10) + '.';
      expl = [{ t: 'Soma os três algarismos de ' + v + '.', ok: true }, { t: 'Soma os restos da divisão de ' + v + ' por 100, por 10 e por 10.', tag: 'AR-3' },
        { t: 'Soma ' + v + ' / 100, ' + v + ' / 10 e ' + v + ' % 10, com casas decimais.', tag: 'AR-1' }, { t: 'Mostra os algarismos de ' + v + ' pela ordem inversa.' }];
      pd = [{ of: 1, text: c + ' = ' + n + ' % 100', tag: 'AR-3' }, { of: 3, text: u + ' = ' + n + ' / 10', tag: 'AR-1' }];
      prompt = 'Organiza o programa que mostra a soma dos algarismos de ' + v + '.';
      sol = [n + ' = int(input())', c + ' = ' + n + ' // 100', d + ' = ' + n + ' // 10 % 10', u + ' = ' + n + ' % 10', 'print(' + c + ' + ' + d + ' + ' + u + ')'];
    } else if (kind === 3) {
      n = r.pick(['n', 'num']); v = r.int(1, 9) * 10 + r.int(1, 9); e = r.pick(['inv', 'invertido']);
      r.reserve(n, e);
      code = [n + ' = ' + v, e + ' = ' + n + ' % 10 * 10 + ' + n + ' // 10', 'print(' + e + ')'];
      why = v + ' % 10 = ' + (v % 10) + ' (unidades) vezes 10 dá ' + (v % 10 * 10) + '; ' + v + ' // 10 = ' + pyFloor(v, 10) + ' (dezenas). Somando: ' + (v % 10 * 10 + pyFloor(v, 10)) + '.';
      expl = [{ t: 'Troca a ordem dos dois algarismos de ' + v + '.', ok: true }, { t: 'Calcula 10 % de ' + v + ' e soma-lhe o resto.', tag: 'AR-3' },
        { t: 'Multiplica ' + v + ' por 10 e divide por 10, voltando ao mesmo número.' }, { t: 'Calcula o dobro das dezenas de ' + v + '.' }];
    } else if (kind === 4) {
      c = r.pick(['cent', 'centimos']); e = r.pick(['euros', 'e']); s = r.pick(['resto', 'c']); v = r.int(101, 999);
      if (v % 100 === 0) v++;
      r.reserve(c, e, s);
      code = [c + ' = ' + v, e + ' = ' + c + ' // 100', s + ' = ' + c + ' % 100', 'print(' + e + ", 'euros e', " + s + ", 'cêntimos')"];
      why = v + ' cêntimos: ' + v + ' // 100 = ' + pyFloor(v, 100) + ' euros completos e ' + v + ' % 100 = ' + (v % 100) + ' cêntimos que sobram.';
      expl = [{ t: 'Converte ' + v + ' cêntimos em euros e cêntimos.', ok: true }, { t: 'Calcula que percentagem de 100 são os cêntimos.', tag: 'AR-3' },
        { t: 'Divide ' + v + ' por 100 e mostra o valor com casas decimais.', tag: 'AR-1' }, { t: 'Arredonda ' + v + ' cêntimos ao euro mais próximo.', tag: 'TY-2' }];
      pd = [{ of: 1, text: e + ' = ' + c + ' / 100', tag: 'AR-1' }, { of: 2, text: s + ' = ' + c + ' // 100', tag: 'AR-3' }];
      prompt = 'Organiza o programa que converte ' + v + ' cêntimos em euros e cêntimos.';
      sol = [c + ' = int(input())', e + ' = ' + c + ' // 100', s + ' = ' + c + ' % 100', 'print(' + e + ", 'euros e', " + s + ", 'cêntimos')"];
    } else {
      n = r.pick(['n', 'num', 'qtd']); v = r.int(11, 99); e = r.pick(['metade', 'q']); s = r.pick(['par', 'ok']);
      r.reserve(n, e, s);
      code = [n + ' = ' + v, e + ' = ' + n + ' // 2', s + ' = ' + n + ' % 2 == 0', 'print(' + e + ', ' + s + ')'];
      why = v + ' // 2 = ' + pyFloor(v, 2) + '; ' + v + ' % 2 = ' + (v % 2) + ', por isso ' + n + ' % 2 == 0 é ' + (v % 2 === 0 ? 'True' : 'False') + '. O % faz-se antes do ==.';
      expl = [{ t: 'Calcula a parte inteira de metade de ' + v + ' e diz se ' + v + ' é par.', ok: true }, { t: 'Calcula metade de ' + v + ' e diz se 2 % de ' + v + ' é zero.', tag: 'AR-3' },
        { t: 'Calcula metade de ' + v + ' com casas decimais e diz se é ímpar.', tag: 'AR-1' }, { t: 'Diz se ' + v + ' é divisível por 2 e por 0.' }];
    }
    if (fmt === 'explain') return { code: code, choices: expl, prompt: ask(r, fmt), why: why };
    if (fmt === 'parsons') return { prompt: prompt, code: code, parsons: { distractors: pd, test: [] }, why: why };
    if (fmt === 'self') {
      var sp = kind === 0 ? 'Escreve um programa que lê um número inteiro de segundos e mostra quantos minutos e quantos segundos são (por exemplo, 135 dá 2 15).' :
        kind === 2 ? 'Escreve um programa que lê um número inteiro de três algarismos e mostra a soma dos seus algarismos (por exemplo, 482 dá 14).' :
          'Escreve um programa que lê uma quantia em cêntimos e mostra quantos euros e quantos cêntimos são (por exemplo, 245 dá 2 euros e 45 cêntimos).';
      return {
        prompt: sp, sol: sol, why: why,
        checklist: ['Converteste o input() com int()', 'Usaste // para a parte inteira', 'Usaste % para o resto', 'Mostraste os valores com print']
      };
    }
    var sw = txt(swapDivMod(code));
    var tv = [];
    for (var i = 0; i < code.length; i++) { var am = /^(\w+) = /.exec(code[i]); if (am) tv.push(am[1]); }
    return { code: code, prompt: ask(r, fmt), trace: tv, mis: ['AR-7', 'AR-2'], distractors: clean([D(sw, 'AR-3')]), why: why };
  }

  // ---------- expr: assignment ----------
  function atribConcept(r) {
    var a = r.name('num'), b = r.name('num'), A = r.int(2, 9), B = r.int(10, 30);
    if (r.chance(0.5)) {
      return {
        prompt: 'O que faz a instrução ' + a + ' = ' + b + '?',
        choices: [
          { t: 'Copia o valor de ' + b + ' para ' + a + '; ' + b + ' fica igual.', ok: true },
          { t: 'Copia o valor de ' + a + ' para ' + b + '.', tag: 'VA-2' },
          { t: a + ' passa a acompanhar ' + b + ': se ' + b + ' mudar depois, ' + a + ' muda também.', tag: 'VA-3' },
          { t: 'Compara ' + a + ' com ' + b + ' e dá True ou False.', tag: 'VA-1' }
        ],
        why: 'Numa atribuição calcula-se o lado direito e guarda-se o valor no nome da esquerda. Só ' + a + ' muda, e só nesse momento.'
      };
    }
    return {
      prompt: 'Depois de ' + a + ' = ' + A + ' e, na linha seguinte, ' + a + ' = ' + B + ', o que guarda ' + a + '?',
      choices: [
        { t: 'Só ' + B + ': o valor anterior foi substituído.', ok: true },
        { t: 'Os dois valores, ' + A + ' e ' + B + '.', tag: 'VA-4' },
        { t: String(A + B) + ': o valor novo junta-se ao antigo.', tag: 'VA-4' },
        { t: 'Só ' + A + ': uma variável não pode mudar de valor.' }
      ],
      why: 'Uma variável guarda um valor de cada vez: a segunda atribuição substitui o ' + A + ' por ' + B + '.'
    };
  }
  function atribSeq(r, fmt) {
    if (fmt === 'concept') return atribConcept(r);
    var a = r.name('num'), b = r.name('num'), v = r.distinct(3, 2, 30), A = v[0], B = v[1], C = v[2], k = r.int(2, 9), kind = r.int(0, 3);
    var code, alt = null, tag = '', why, dis = [], tr = [a, b];
    if (kind === 0) {
      var op = r.pick(['+', '*', '-']);
      code = [a + ' = ' + A, b + ' = ' + a + ' ' + op + ' ' + k, a + ' = ' + C, 'print(' + (r.chance(0.5) ? b : a + ', ' + b) + ')'];
      alt = insertAt(code, 3, b + ' = ' + a + ' ' + op + ' ' + k); tag = 'VA-3';
      why = b + ' recebeu ' + val(A + ' ' + op + ' ' + k) + ' na linha 2. Mudar ' + a + ' depois não recalcula ' + b + ': a variável guarda um valor, não a fórmula.';
    } else if (kind === 1) {
      code = [a + ' = ' + A, b + ' = ' + B, a + ' = ' + b, 'print(' + a + ', ' + b + ')'];
      alt = swapLine(code, 2, b + ' = ' + a); tag = 'VA-2';
      why = 'Em ' + a + ' = ' + b + ' o valor da direita (' + B + ') é copiado para a variável da esquerda; ' + b + ' não muda. Ficam as duas com ' + B + '.';
    } else if (kind === 2) {
      code = [a + ' = ' + A, a + ' = ' + B, 'print(' + a + ')'];
      if (r.chance(0.5)) code = [a + ' = ' + A, b + ' = ' + k, a + ' = ' + B, 'print(' + a + ' + ' + b + ')'];
      dis = code.length === 3 ? [D(A + ' ' + B, 'VA-4'), D(A + B, 'VA-4')] : [D(A + k, 'VA-4'), D(A + B + k, 'VA-4')];
      if (code.length === 3) tr = [a];
      why = 'Uma atribuição substitui o valor anterior: depois de ' + a + ' = ' + B + ', o ' + A + ' perde-se.';
    } else {
      code = [a + ' = ' + A, b + ' = ' + a, a + ' = ' + a + ' + ' + k, 'print(' + a + ', ' + b + ')'];
      alt = insertAt(code, 3, b + ' = ' + a); tag = 'VA-3';
      why = b + ' = ' + a + ' copia o valor ' + A + '. Quando ' + a + ' passa a ' + (A + k) + ', ' + b + ' continua com ' + A + '.';
    }
    if (alt) dis.push(D(txt(alt), tag));
    return { code: code, prompt: ask(r, fmt), trace: tr, distractors: clean(dis), why: why };
  }
  var DEP_OPS = [
    function (x, y) { return x + ' + ' + y; }, function (x, y) { return x + ' * 2 - ' + y; },
    function (x, y) { return '(' + x + ' + ' + y + ') // 2'; }, function (x, y) { return x + ' - ' + y + ' * 2'; }
  ];
  var CHG_OPS = [
    function (x, y, k) { return x + ' * ' + k; }, function (x, y) { return x + ' + ' + y; },
    function (x, y, k) { return x + ' - ' + k; }, function (x, y, k) { return x + ' // ' + k; }, function (x, y, k) { return x + ' % ' + k + ' + ' + y; }
  ];
  var FIN_OPS = [
    function (z, x) { return z + ' - ' + x; }, function (z, x, k) { return z + ' // ' + k; },
    function (z, x) { return z + ' + ' + x + ' * 2'; }, function (z, x, k) { return z + ' % ' + k + ' + ' + x; }
  ];
  function atribTrace(r, fmt) {
    var x = r.name('num'), y = r.name('num'), z = r.name('num'), A = r.int(2, 15), B = r.int(2, 15), k = r.int(2, 4);
    var dep = r.pick(DEP_OPS)(x, y), chg = r.pick(CHG_OPS)(x, y, k), fin = r.pick(FIN_OPS)(z, x, k);
    var body = [x + ' = ' + A, y + ' = ' + B, z + ' = ' + dep, x + ' = ' + chg, y + ' = ' + fin];
    var code = body.concat(['print(' + x + ', ' + y + ', ' + z + ')']);
    var o = out(code);
    if (o === null) return null;
    // VA-3: the student recomputes z when x changes (z "follows" its formula).
    var alt = insertAt(code, 4, z + ' = ' + dep);
    return {
      code: code, prompt: ask(r, fmt), trace: [x, y, z], mis: ['AR-7', 'AR-2'], distractors: clean([D(txt(alt), 'VA-3')]),
      why: 'Cada linha usa os valores atuais e só altera a variável da esquerda; ' + z + ' não é recalculado quando ' + x + ' muda. No fim: ' + valsOf(body, [x, y, z]) + '.'
    };
  }

  // ---------- expr: augmented assignment ----------
  function augChain(r, fmt) {
    var x = r.name(r.chance(0.5) ? 'acc' : 'num'), X0 = r.int(1, 9), n = fmt === 'trace' ? r.int(3, 4) : r.int(3, 4);
    var OPS = ['+=', '-=', '*=', '//=', '%='], lines = [], expr = String(X0), i, op, v, li;
    var first = r.pick(['+=', '-=']);
    for (i = 0; i < n; i++) {
      op = i === 0 ? first : r.pick(OPS);
      v = op === '//=' ? r.int(2, 3) : op === '%=' ? r.int(4, 9) : r.int(2, 9);
      var base = op.slice(0, -1);
      lines.push({ op: op, v: v, t: r.chance(0.3) ? x + ' = ' + x + ' ' + base + ' ' + v : x + ' ' + op + ' ' + v });
      expr = (i === 0 ? expr : '(' + expr + ')') + ' ' + base + ' ' + v;
    }
    var code = [x + ' = ' + X0];
    for (i = 0; i < lines.length; i++) code.push(lines[i].t);
    code.push('print(' + x + ')');
    var tr = run(code.slice(0, -1).concat(['pass']), [], null);
    var seq = [String(X0)], body = [x + ' = ' + X0];
    for (i = 0; i < lines.length; i++) { body.push(lines[i].t); seq.push(out(body.concat(['print(' + x + ')']))); }
    if (tr.fatal || seq[seq.length - 1] === null) return null;
    // Untagged: reading the chain as one expression with normal precedence.
    var flat = String(X0);
    for (i = 0; i < lines.length; i++) flat += ' ' + lines[i].op.slice(0, -1) + ' ' + lines[i].v;
    var dis = [D(seq.join(' '), 'VA-4')];
    if (fmt === 'fill') {
      li = 1;
      var L = lines[0], neg = L.op === '-=' ? '=-' : '=+';
      dis = [{ t: x + ' ' + neg + ' ' + L.v, tag: 'VA-8' }, { t: x + ' = ' + L.v, tag: 'VA-4' }];
    }
    return {
      code: code, prompt: ask(r, fmt), trace: [x], blank: { line: 1 }, distractors: clean(dis), fallback: [val(flat)],
      why: 'Cada atribuição aumentada usa o valor atual de ' + x + ' (' + x + ' += 3 é ' + x + ' = ' + x + ' + 3). Valores: ' + seq.join(' → ') + '.'
    };
  }
  function augTrap(r, fmt) {
    var x = r.name(r.chance(0.5) ? 'acc' : 'num'), A = r.int(1, 9), B = r.int(2, 9), C = r.int(2, 9), E = r.int(2, 4);
    if (fmt === 'traceback') {
      var y = r.name('num'), kind = r.int(0, 2), codeT;
      if (kind === 0) codeT = [y + ' = ' + A, x + ' += ' + y, 'print(' + x + ')'];
      else if (kind === 1) codeT = [y + ' = ' + A, 'print(' + y + ')', x + ' = ' + x + ' + ' + y, 'print(' + x + ')'];
      else codeT = [y + ' = ' + A, x + ' *= ' + y, x + ' += 1', 'print(' + x + ')'];
      var bad = kind === 1 ? 3 : 2;
      return {
        code: codeT, prompt: ask(r, fmt), distractors: [{ t: h.noErrText(kind === 1 ? A + '\n' + A : kind === 2 ? '1' : String(A)) }],
        why: 'Na linha ' + bad + ', ' + x + ' é usado antes de ter valor: ' + x + ' += ... precisa do valor atual de ' + x + '. Falta inicializar (por exemplo, ' + x + ' = 0) antes.'
      };
    }
    var sign = r.chance(0.6) ? '+' : '-', trap = x + ' =' + sign + ' ' + C, good = x + ' ' + sign + '= ' + C;
    var code = [x + ' = ' + A, x + ' += ' + B, trap, x + ' *= ' + E, 'print(' + x + ')'];
    if (r.chance(0.4)) code = [x + ' = ' + A, trap, x + ' += ' + B, 'print(' + x + ')'];
    var ti = code.indexOf(trap), alt = swapLine(code, ti, good);
    if (fmt === 'bug') {
      return {
        code: code, bug: { line: ti, fix: good },
        prompt: 'Quem escreveu este programa queria ' + (sign === '+' ? 'somar ' : 'subtrair ') + C + ' ao valor de ' + x + ' a meio das contas, mas o resultado sai diferente. Em que linha está o erro?',
        why: 'Na linha ' + (ti + 1) + ', ' + x + ' =' + sign + ' ' + C + ' quer dizer ' + x + ' = ' + sign + C + ': o valor anterior perde-se. A forma certa é ' + good + '.'
      };
    }
    return {
      code: code, prompt: ask(r, fmt), distractors: clean([D(txt(alt), 'VA-8')]),
      why: x + ' =' + sign + ' ' + C + ' não é uma atribuição aumentada: lê-se ' + x + ' = ' + sign + C + ', e o valor anterior de ' + x + ' perde-se. Só ' + sign + '= (com o sinal antes do =) acumula. Resultado: ' + out(code) + '.'
    };
  }

  // ---------- expr: booleans ----------
  function boolPrec(r, fmt) {
    var v = r.distinct(3, 1, 9), a = v[0], b = v[1], c = v[2];
    if (fmt === 'concept') {
      if (r.chance(0.5)) {
        return {
          prompt: 'Em A or B and C, qual é a operação que o Python faz primeiro?',
          choices: [
            { t: 'B and C: o and tem prioridade sobre o or.', ok: true },
            { t: 'A or B: avaliam-se da esquerda para a direita.', tag: 'BO-3' },
            { t: 'Avalia sempre as três condições ao mesmo tempo.', tag: 'BO-2' },
            { t: 'Depende dos valores de A, B e C.' }
          ],
          why: 'A ordem é: comparações, depois not, depois and, por fim or. A or B and C lê-se A or (B and C).'
        };
      }
      return {
        prompt: 'Que valor mostra print(True or False and False)?',
        choices: [
          { t: 'True', ok: true },
          { t: 'False', tag: 'BO-3' },
          { t: 'Dá erro (TypeError)' },
          { t: 'None' }
        ],
        why: 'O and faz-se primeiro: False and False é False; depois True or False é True. Ler da esquerda para a direita daria False.'
      };
    }
    var forms = [
      a + ' > ' + b + ' and ' + b + ' < ' + c, 'not ' + a + ' == ' + b, a + ' < ' + b + ' or ' + b + ' == ' + c,
      a + ' % 2 == 0 and not ' + b + ' > ' + c, a + ' < ' + b + ' < ' + c,
      a + ' > ' + b + ' or ' + b + ' > ' + c + ' and ' + c + ' > ' + a, 'not ' + a + ' > ' + b + ' or ' + c + ' > ' + b,
      r.pick(['True', 'False']) + ' or ' + r.pick(['True', 'False']) + ' and ' + r.pick(['True', 'False'])
    ];
    if (fmt === 'reverse') {
      var kk = r.int(0, forms.length - 1), wr = [];
      for (var i = 0; i < forms.length; i++) if (i !== kk) wr.push({ t: ['print(' + forms[i] + ')'] });
      return revSpec(r, ['print(' + forms[kk] + ')'], r.shuffle(wr).slice(0, 5), 'Só ' + forms[kk] + ' dá ' + val(forms[kk]) + '. Ordem: comparações, depois not, depois and, por fim or.', ['BO-3']);
    }
    var kind = r.int(0, forms.length), e, code, dis = [], why;
    if (kind === forms.length) {
      // BO-1: x == A or B reads as (x == A) or B.
      var xv = r.name('num'), X = r.int(3, 9);
      e = xv + ' == ' + a + ' or ' + b;
      code = [xv + ' = ' + X, 'print(' + e + ')'];
      if (X === a) code[0] = xv + ' = ' + (X + 1);
      dis = [D('False', 'BO-1')];
      why = 'Lê-se (' + xv + ' == ' + a + ') or ' + b + '. Como a comparação é False, o or devolve o segundo operando, ' + b + '. Para testar os dois valores escreve-se ' + xv + ' == ' + a + ' or ' + xv + ' == ' + b + '.';
    } else {
      e = forms[kind];
      if (r.chance(0.35) && kind < 7) {
        var p = r.name('num'), q = r.name('num'), cc = r.name('num');
        code = [p + ' = ' + a, q + ' = ' + b, cc + ' = ' + c, 'print(' + e.split(String(a)).join('@').split(String(b)).join('#').split(String(c)).join('$').split('@').join(p).split('#').join(q).split('$').join(cc) + ')'];
        if (a === 2 || b === 2 || c === 2 || a === 0) code = wrapExpr(r, e);
      } else code = wrapExpr(r, e);
      why = 'Primeiro as comparações (e os operadores aritméticos), depois not, depois and, por fim or. ' + e + ' dá ' + val(e) + '.';
    }
    return { code: code, prompt: ask(r, fmt), mis: ['BO-3'], distractors: clean(dis), why: why };
  }
  function boolShort(r, fmt) {
    var x = r.name('num'), k = r.int(10, 50), kind;
    if (fmt === 'traceback') {
      kind = r.int(0, 2);
      var codeT;
      if (kind === 0) codeT = [x + ' = 0', 'print(' + k + ' // ' + x + ' > 1 and ' + x + ' != 0)'];
      else if (kind === 1) codeT = [x + ' = 0', 'ok = ' + k + ' / ' + x + ' > 1 or ' + x + ' == 0', 'print(ok)'];
      else codeT = [x + ' = 0', 'if ' + k + ' % ' + x + ' == 0 and ' + x + ' > 0:', "    print('divide')", 'else:', "    print('não divide')"];
      return {
        code: codeT, prompt: ask(r, fmt), distractors: [{ t: h.noErrText(kind === 0 ? 'False' : kind === 1 ? 'True' : 'não divide') }],
        why: 'O and e o or avaliam da esquerda para a direita e só param depois do primeiro operando. Aqui a divisão por ' + x + ' (que vale 0) vem primeiro, por isso dá ZeroDivisionError antes de o teste ' + x + ' != 0 servir de proteção.'
      };
    }
    kind = r.int(0, 3);
    var code, dis = [], why;
    if (kind === 0) {
      var A = r.pick([0, r.int(2, 9)]), B = r.int(2, 9), C = r.pick([0, r.int(2, 9)]), E = r.int(2, 9);
      code = wrapExprPair(r, A + ' or ' + B, C + ' and ' + E);
      // BO-2: both sides evaluated, the last one is returned.
      dis = [D(B + ' ' + E, 'BO-2'), D((A || B ? 'True' : 'False') + ' ' + (C && E ? 'True' : 'False'))];
      why = 'O or devolve o primeiro operando verdadeiro (ou o último, se nenhum for), e o and devolve o primeiro falso (ou o último). Não convertem para True/False: ' + A + ' or ' + B + ' dá ' + val(A + ' or ' + B) + ' e ' + C + ' and ' + E + ' dá ' + val(C + ' and ' + E) + '.';
    } else if (kind === 1) {
      var w = r.word(3, 7), q = r.quote(), s1 = r.chance(0.5) ? h.lit('', q) : h.lit(w, q), s2 = h.lit(r.word(3, 7), q);
      var n = r.name('str');
      code = [n + ' = ' + s1, 'print(' + n + ' or ' + s2 + ')'];
      dis = [D(out(['print(' + s2 + ')']), 'BO-2'), D('True')];
      why = 'A string vazia conta como falsa e qualquer outra como verdadeira. O or devolve o primeiro operando verdadeiro: ' + n + ' or ' + s2 + ' dá ' + val(s1 + ' or ' + s2) + '.';
    } else if (kind === 2) {
      code = [x + ' = 0', 'print(' + x + ' != 0 and ' + k + ' // ' + x + ' > 1)'];
      dis = [D(h.errText('ZeroDivisionError'), 'BO-2')];
      why = x + ' != 0 é False, e o and para logo aí (avaliação em curto-circuito): a divisão por zero nunca chega a ser feita. Resultado: False.';
    } else {
      code = [x + ' = 0', 'if ' + x + ' == 0 or ' + k + ' / ' + x + ' > 2:', "    print('A')", 'else:', "    print('B')"];
      dis = [D(h.errText('ZeroDivisionError'), 'BO-2'), D('B')];
      why = x + ' == 0 é True, e o or já não precisa do segundo operando (curto-circuito): ' + k + ' / ' + x + ' nunca é calculado. Mostra A.';
    }
    return { code: code, prompt: ask(r, fmt), distractors: clean(dis), why: why };
  }
  function wrapExprPair(r, e1, e2) {
    if (r.chance(0.5)) return ['print(' + e1 + ', ' + e2 + ')'];
    var p = r.name('num'), q = r.name('num');
    return [p + ' = ' + e1, q + ' = ' + e2, 'print(' + p + ', ' + q + ')'];
  }

  // ---------- expr: print sep and end ----------
  function quoted(lits) { var o = []; for (var i = 0; i < lits.length; i++) o.push(lits[i].s ? h.lit(lits[i].lit, '"') : lits[i].lit); return o; }
  function printSep(r, fmt) {
    var q = r.quote(), w1 = r.word(3, 7), w2 = r.word(3, 7), n = r.int(2, 99), S = r.pick(['-', '', ', ', ' | ', '*', '/', '...']);
    var L1 = h.lit(w1, q), L2 = h.lit(w2, q), Ls = h.lit(S, q);
    if (fmt === 'reverse') {
      var target = ['print(' + L1 + ', ' + L2 + ', sep=' + Ls + ')'];
      var wr = [
        { t: ['print(' + L1 + ', ' + Ls + ', ' + L2 + ')'], tag: S === '' || S.charAt(0) === ' ' ? '' : 'PR-1' },
        { t: ['print(' + L1 + ', ' + L2 + ')'] },
        { t: ['print(' + L1 + ', ' + L2 + ', end=' + Ls + ')'] },
        { t: ['print(' + L1 + ' + ' + L2 + ')'], tag: S === '' ? '' : undefined }
      ];
      if (S === '') return null;
      return revSpec(r, target, wr, 'O sep= troca o espaço que o print põe entre os valores: sep=' + Ls + ' dá ' + out(target) + '. Pôr ' + Ls + ' como mais um valor também leva os espaços de cada vírgula.', []);
    }
    if (fmt === 'fill') {
      var a = r.name('str'), b = r.name('num'), useSep = S !== '' && S.charAt(0) !== ' ' && r.chance(0.6);
      var pl = useSep ? 'print(' + a + ', ' + b + ', sep=' + Ls + ')' : 'print(' + a + ", '=', " + b + ')';
      var codeF = [a + ' = ' + L1, b + ' = ' + n, pl];
      var ds = useSep ? [{ t: 'print(' + a + ', ' + Ls + ', ' + b + ')', tag: 'PR-1' }] : [{ t: 'print(' + a + " + '=' + str(" + b + '))', tag: 'PR-1' }, { t: 'print(' + h.lit(a, q) + ", '=', " + b + ')', tag: 'TY-8' }];
      return {
        code: codeF, blank: { line: 2 }, distractors: ds, prompt: ask(r, fmt),
        why: 'Cada vírgula no print põe um espaço entre os valores (o sep, por omissão, é um espaço); com sep= escolhes outro separador. As strings aparecem sem aspas.'
      };
    }
    var kind = r.int(0, 4), code, dis = [], why;
    if (kind === 0) {
      code = ['print(' + L1 + ', ' + n + ', ' + L2 + ')'];
      dis = [D(w1 + n + w2, 'PR-1'), D(w1 + ', ' + n + ', ' + w2, 'PR-1'), D(out(['print(' + h.lit(L1, '"') + ', ' + n + ', ' + h.lit(L2, '"') + ')']), 'PR-2')];
      why = 'O print separa os valores com um espaço e mostra as strings sem aspas (e sem as vírgulas do código).';
    } else if (kind === 1) {
      code = ['print(' + L1 + ', ' + L2 + ', ' + n + ', sep=' + Ls + ')'];
      dis = [D(w1 + ' ' + w2 + ' ' + n), D(out(['print(' + h.lit(L1, '"') + ', ' + h.lit(L2, '"') + ', ' + n + ', sep=' + Ls + ')']), 'PR-2')];
      why = 'Com sep=' + Ls + ', o print põe ' + (S === '' ? 'nada' : '«' + S + '»') + ' entre os valores, em vez do espaço habitual.';
    } else if (kind === 2) {
      var x = r.name('str'), y = r.name('num');
      code = [x + ' = ' + L1, y + ' = ' + n, 'print(' + x + ", 'vale', " + y + ')'];
      dis = [D(w1 + 'vale' + n, 'PR-1'), D(x + ' vale ' + y, 'TY-8'), D(out(['print(' + h.lit(L1, '"') + ", 'vale', " + n + ')']), 'PR-2')];
      why = 'O print mostra o valor das variáveis (não o nome), separa os valores com espaços e mostra as strings sem aspas.';
    } else if (kind === 3) {
      code = ['print(' + L1 + ' + ' + L2 + ', ' + n + ')'];
      dis = [D(w1 + ' ' + w2 + ' ' + n), D(w1 + w2 + n, 'PR-1'), D(out(['print(' + h.lit(L1 + ' + ' + L2, '"') + ', ' + n + ')']), 'PR-2')];
      why = 'O + junta as duas strings sem espaço (' + w1 + w2 + '); a vírgula do print é que acrescenta um espaço antes de ' + n + '.';
    } else {
      code = ['print(' + L1 + ', ' + n + ", sep='')"];
      if (q === '"') code = ['print(' + L1 + ', ' + n + ', sep="")'];
      dis = [D(w1 + ' ' + n), D(out(['print(' + h.lit(L1, '"') + ', ' + n + ", sep='')"]), 'PR-2')];
      why = "Com sep='' não há nada entre os valores: aparecem colados, " + w1 + n + '.';
    }
    return { code: code, prompt: ask(r, fmt), distractors: clean(dis), why: why };
  }
  function printEnd(r, fmt) {
    var q = r.quote(), np = r.int(2, 4), i, code = [], ends = 0, nolf = [];
    var ENDS = ['', ' ', '-', '!', ', ', '...'];
    var vals = [h.lit(r.word(2, 6), q), String(r.int(1, 99)), h.lit(r.word(2, 6), q), String(r.int(1, 9)), h.lit(r.word(2, 6), q)];
    for (i = 0; i < np; i++) {
      var args = r.chance(0.35) ? vals[i] + ', ' + vals[i + 1] : vals[i];
      var e = '';
      if (i === 0 || r.chance(0.5)) { e = ', end=' + h.lit(r.pick(ENDS), q); ends++; }
      if (args.indexOf(', ') > 0 && r.chance(0.4)) e += ', sep=' + h.lit(r.pick(['', '-', ':']), q);
      code.push('print(' + args + e + ')');
      nolf.push('print(' + args + (e.indexOf('sep') >= 0 ? e.slice(e.indexOf(', sep')) : '') + ')');
    }
    var o = out(code);
    if (o === null || o === '') return null;
    var noEnd = txt(nolf);
    var why = 'Cada print termina com uma mudança de linha, a não ser que o end= diga outra coisa: com end=' + h.lit('', q) + ' o próximo print continua na mesma linha. O sep= é o que fica entre os valores de um mesmo print.';
    if (fmt === 'count') {
      return {
        code: code, prompt: r.pick(['Quantas linhas aparecem no ecrã?', 'Em quantas linhas do ecrã fica o resultado deste programa?']), why: why
      };
    }
    if (fmt === 'fill') {
      var bl = 0;
      return { code: code, blank: { line: bl }, distractors: [{ t: nolf[0], tag: 'PR-1' }], prompt: ask(r, fmt), why: why };
    }
    return { code: code, prompt: ask(r, fmt), fallback: [noEnd], why: why };
  }

  // ---------- tipos: type() ----------
  function typeItems(r) {
    var v = r.distinct(2, 2, 9), a = v[0], b = v[1], d = r.int(1, 9), q = r.quote(), w = r.word(2, 4);
    return [
      { e: a + ' / ' + b, t: 'float' }, { e: a + ' // ' + b, t: 'int', tags: { float: 'AR-1' } },
      { e: h.lit(String(a), q) + ' + ' + h.lit(String(b), q), t: 'str', tags: { int: 'TY-9' } },
      { e: 'int(' + h.lit(String(a), q) + ') + ' + b, t: 'int' }, { e: a + ' * 1.0', t: 'float', tags: { int: 'TY-6' } },
      { e: 'True + ' + a, t: 'int' }, { e: '(' + a + ')', t: 'int' }, { e: '(' + a + ',)', t: 'tuple' },
      { e: h.lit(w, q) + ' * ' + a, t: 'str' }, { e: a + ' > ' + b, t: 'bool' }, { e: 'float(' + h.lit(String(a), q) + ')', t: 'float', tags: { int: 'TY-6' } },
      { e: 'str(' + a + ') + ' + h.lit(w, q), t: 'str' }, { e: a + ' == ' + a + '.0', t: 'bool' }, { e: '(' + a + ', ' + b + ')', t: 'tuple' },
      { e: (a * b) + ' / ' + b, t: 'float', tags: { int: 'TY-6' } }, { e: h.lit(String(a), q) + ' * ' + b, t: 'str', tags: { int: 'TY-9' } },
      { e: a + ' ** 2', t: 'int' }, { e: a + '.0 + ' + b, t: 'float', tags: { int: 'TY-6' } },
      { e: h.lit(a + '.' + d, q), t: 'str', tags: { float: 'TY-8' } }, { e: 'int(' + a + '.' + d + ')', t: 'int', tags: { float: 'TY-5' } },
      { e: 'round(' + a + '.' + d + ')', t: 'int' }, { e: a + ' % ' + b + ' == 0', t: 'bool', tags: { int: 'AR-3' } },
      { e: 'not ' + a, t: 'bool' }, { e: 'str(' + a + ' + ' + b + ')', t: 'str', tags: { int: 'TY-5' } }
    ];
  }
  var TYPES = ['int', 'float', 'str', 'bool', 'tuple'];
  function typeLit(r, fmt) {
    var it = r.pick(typeItems(r)), i, why = 'O valor de ' + it.e + ' é ' + val(it.e) + ', do tipo ' + it.t + '.', tg = it.tags || {};
    if (it.t === 'float') why += ' Uma conta com / ou com um float dá sempre float, mesmo sem casas decimais.';
    if (it.t === 'tuple') why += ' É a vírgula que faz o tuplo.';
    if (it.e.charAt(0) === '(' && it.t === 'int') why += ' Os parênteses sozinhos só agrupam; sem vírgula não há tuplo.';
    if (fmt === 'concept') {
      var ch = [{ t: it.t, ok: true }];
      for (i = 0; i < TYPES.length; i++) if (TYPES[i] !== it.t) ch.push({ t: TYPES[i], tag: tg[TYPES[i]] || '' });
      if (it.e.charAt(0) === '(' && it.t === 'int') ch[1 + TYPES.indexOf('tuple') - (TYPES.indexOf('tuple') > TYPES.indexOf(it.t) ? 1 : 0)].tag = 'TU-1';
      return { prompt: r.pick(['Qual é o tipo do valor de ' + it.e + '?', 'De que tipo é o resultado de ' + it.e + '?']), choices: ch, why: why };
    }
    var code = r.chance(0.5) ? ['print(type(' + it.e + '))'] : [r.name('num') + ' = ' + it.e];
    if (code.length === 1 && code[0].indexOf('print') !== 0) code.push('print(type(' + code[0].split(' = ')[0] + '))');
    var dis = [];
    for (var k in tg) if (Object.prototype.hasOwnProperty.call(tg, k)) dis.push({ t: cls(k), tag: tg[k] });
    var fb = [];
    for (i = 0; i < TYPES.length; i++) if (TYPES[i] !== it.t) fb.push(cls(TYPES[i]));
    return { code: code, prompt: ask(r, fmt), mis: ['AR-1', 'TU-1'], distractors: dis, fallback: r.shuffle(fb), why: why };
  }
  var TV = [
    [function (a, b) { return a + ' / ' + b; }, function (c) { return c + ' * 2'; }],
    [function (a, b) { return a + ' // ' + b; }, function (c) { return c + ' * 2'; }],
    [function (a) { return a + ' * 1.0'; }, function (c, b) { return c + ' + ' + b; }],
    [function (a, b) { return 'int(' + a + ' / ' + b + ')'; }, function (c) { return c + ' + 1'; }],
    [function (a, b) { return a + ' > ' + b; }, function (c) { return c + ' + 1'; }],
    [function (a) { return 'str(' + a + ')'; }, function (c) { return c + ' * 2'; }],
    [function (a, b) { return a + ' / ' + b; }, function (c) { return 'int(' + c + ')'; }],
    [function (a) { return 'float(' + a + ')'; }, function (c) { return c + ' // 2'; }],
    [function (a, b) { return a + ' % ' + b; }, function (c) { return c + ' / 1'; }],
    [function (a, b) { return 'str(' + a + ') + str(' + b + ')'; }, function (c) { return 'int(' + c + ') + 1'; }]
  ];
  function typeVar(r, fmt) {
    var a = r.name('num'), b = r.name('num'), c = r.name('num'), d = r.name('num');
    var B = r.pick([2, 4, 5]), A = r.chance(0.5) ? B * r.int(2, 6) : r.int(3, 19), pair = r.pick(TV);
    var body = [a + ' = ' + A, b + ' = ' + B, c + ' = ' + pair[0](a, b), d + ' = ' + pair[1](c, b)];
    var code = body.concat(['print(' + d + ', type(' + d + '))']);
    var o = out(code);
    if (o === null || longF(o)) return null;
    var dis = [], m = /^(-?\d+)\.0 <class 'float'>$/.exec(o);
    if (m) dis.push({ t: m[1] + ".0 <class 'int'>", tag: 'TY-6' });
    if (/^(\d)\1 <class 'str'>$/.test(o) || /^\d+ <class 'str'>$/.test(o)) dis.push(D(txt(swapLine(code, 3, d + ' = int(' + c + ') * 2')), 'TY-9'));
    return {
      code: code, prompt: ask(r, fmt), trace: [a, b, c, d], mis: ['AR-1', 'TY-2'], distractors: clean(dis),
      why: 'Valores: ' + valsOf(body, [c, d]) + '. O tipo vem da operação: / dá float, // entre int dá int, str() dá str e uma comparação dá bool (que somado com um int dá int).'
    };
  }

  // ---------- tipos: conversions ----------
  function convConcept(r) {
    var a = r.int(2, 9), d = r.int(5, 9), kind = r.int(0, 2);
    if (kind === 0) {
      return {
        prompt: 'O que dá int(' + a + '.' + d + ')?',
        choices: [{ t: a + ': o int() corta a parte decimal.', ok: true }, { t: (a + 1) + ': o int() arredonda para o inteiro mais próximo.', tag: 'TY-2' },
          { t: a + '.0: o int() tira as casas decimais mas fica float.', tag: 'TY-6' }, { t: 'Dá erro: o int() só aceita strings.' }],
        why: 'O int() de um float trunca (corta as casas decimais, em direção a zero): int(' + a + '.' + d + ') = ' + a + '. Para arredondar usa-se round().'
      };
    }
    if (kind === 1) {
      return {
        prompt: "O que acontece com int('" + a + '.' + d + "')?",
        choices: [{ t: 'Dá erro (ValueError): a string não tem o aspeto de um inteiro.', ok: true }, { t: 'Dá ' + a + ': o int() corta a parte decimal.', tag: 'TY-3' },
          { t: 'Dá ' + (a + 1) + ': o int() arredonda.', tag: 'TY-2' }, { t: 'Dá erro (TypeError): o int() não aceita strings.', tag: 'ER-5' }],
        why: "O int() de uma string só aceita algarismos (com sinal e espaços à volta). '" + a + '.' + d + "' tem um ponto, por isso dá ValueError; int(float('" + a + '.' + d + "')) daria " + a + '.'
      };
    }
    return {
      prompt: 'Qual é o resultado de str(' + a + ') + str(' + d + ')?',
      choices: [{ t: "'" + a + d + "'", ok: true }, { t: String(a + d), tag: 'TY-9' }, { t: "'" + a + ' ' + d + "'" }, { t: 'Dá erro (TypeError)', tag: 'TY-4' }],
      why: 'str() converte cada número em texto e o + entre strings junta-as (concatenação): ' + "'" + a + "' + '" + d + "' = '" + a + d + "'."
    };
  }
  function convBasic(r, fmt) {
    if (fmt === 'concept') return convConcept(r);
    var a = r.int(2, 9), b = r.int(2, 9), d = r.int(1, 9), q = r.quote(), w = r.word(3, 7), code, dis = [], why;
    if (fmt === 'traceback') {
      var x = r.name('str'), n = r.name('num'), kind = r.int(0, 2);
      if (kind === 0) {
        code = [x + ' = ' + h.lit(a + '.' + d, q), n + ' = int(' + x + ')', 'print(' + n + ' + 1)'];
        if (r.chance(0.5)) code = insertAt(code, 1, 'print(' + x + ')');
        dis = [{ t: h.noErrText((code.length === 4 ? a + '.' + d + ' / ' : '') + (a + 1)), tag: 'TY-3' }];
        why = "int() de uma string só aceita algarismos: '" + a + '.' + d + "' tem um ponto e dá ValueError. Seria preciso int(float(" + x + ')).';
      } else if (kind === 1) {
        code = [n + ' = ' + a, x + ' = ' + h.lit(w + ': ', q) + ' + ' + n, 'print(' + x + ')'];
        if (r.chance(0.5)) code = insertAt(code, 1, 'print(' + n + ')');
        dis = [{ t: h.noErrText((code.length === 4 ? a + ' / ' : '') + w + ': ' + a), tag: 'TY-4' }];
        why = 'O + não junta uma str com um int: o Python não converte sozinho, por isso dá TypeError. A correção é str(' + n + ').';
      } else {
        code = [x + ' = ' + h.lit(w, q), n + ' = int(' + x + ')', 'print(' + n + ')'];
        dis = [{ t: h.noErrText(w), tag: 'TY-8' }];
        why = "int() só converte strings com algarismos; '" + w + "' não é um número, por isso dá ValueError.";
      }
      return { code: code, prompt: ask(r, fmt), distractors: dis, why: why };
    }
    var kind2 = r.int(0, 8);
    if (kind2 === 0) { code = wrapExpr(r, 'int(' + a + '.' + d + ')'); dis = [D(a + '.' + d, 'TY-6')]; why = 'int() trunca: deita fora as casas decimais sem arredondar.'; }
    else if (kind2 === 1) { code = wrapExpr(r, 'float(' + a + ')'); dis = [D(a, 'TY-6')]; why = 'float() converte o inteiro ' + a + ' no float ' + a + '.0.'; }
    else if (kind2 === 2) { code = wrapExpr(r, 'str(' + a + ') + str(' + b + ')'); dis = [D(a + b, 'TY-9'), D(a + ' ' + b, 'PR-1')]; why = 'Com strings, o + junta os textos (concatenação): ' + "'" + a + "' + '" + b + "' = '" + a + b + "'."; }
    else if (kind2 === 3) { code = wrapExpr(r, 'int(' + h.lit(String(a), q) + ') + ' + b); dis = [D('' + a + b, 'TY-4')]; why = 'int(' + h.lit(String(a), q) + ') converte a string no número ' + a + ', e a soma com ' + b + ' é aritmética: ' + (a + b) + '.'; }
    else if (kind2 === 4) { code = wrapExpr(r, h.lit(String(a), q) + ' + ' + b); dis = [D('' + a + b, 'TY-4'), D(a + b, 'TY-9')]; why = 'O Python não converte sozinho: somar uma str com um int dá TypeError.'; }
    else if (kind2 === 5) { code = wrapExpr(r, 'int(-' + a + '.' + d + ')'); why = 'int() trunca em direção a zero: int(-' + a + '.' + d + ') = -' + a + ' (não -' + (a + 1) + ').'; }
    else if (kind2 === 6) { code = wrapExpr(r, 'float(' + h.lit(a + '.' + d, q) + ') + 1'); dis = [D(h.errText('TypeError'), 'TY-4')]; why = 'float() aceita uma string com ponto decimal e dá o número ' + a + '.' + d + '; somado com 1 dá ' + val(a + '.' + d + ' + 1') + '.'; }
    else if (kind2 === 7) { code = wrapExpr(r, 'int(' + (a * b + r.int(1, b - 1 > 0 ? b - 1 : 1)) + ' / ' + b + ')'); why = 'Primeiro a divisão real (float) e depois int() corta as casas decimais, sem arredondar.'; }
    else { code = wrapExpr(r, 'str(' + a + ') * ' + b); dis = [D(a * b, 'TY-9')]; why = 'str(' + a + ") é o texto '" + a + "', e texto vezes " + b + ' repete-o ' + b + ' vezes.'; }
    if (longF(out(code))) return null;
    return { code: code, prompt: ask(r, fmt), mis: ['TY-2'], distractors: clean(dis), why: why + ' Resultado: ' + txt(code).replace(/\n/g, ' ') + '.' };
  }
  var BOOLV = [
    { e: "'False'", v: 'True', mis: 'False', tag: 'BO-7' }, { e: "''", v: 'False' }, { e: "' '", v: 'True' },
    { e: "'0'", v: 'True', mis: 'False', tag: 'BO-7' }, { e: '0', v: 'False' }, { e: '0.0', v: 'False' }, { e: '-1', v: 'True' },
    { e: "'abc'", v: 'True' }, { e: 'None', v: 'False' }, { e: "'não'", v: 'True', mis: 'False', tag: 'BO-7' }
  ];
  function convBool(r, fmt) {
    if (fmt === 'concept') {
      var s = r.pick(["'False'", "'0'", "'não'"]);
      if (r.chance(0.5)) {
        return {
          prompt: 'Quanto vale bool(' + s + ')?',
          choices: [{ t: 'True: só a string vazia dá False.', ok: true }, { t: 'False, por causa do que o texto diz.', tag: 'BO-7' },
            { t: 'Dá erro (ValueError).', tag: 'TY-3' }, { t: s }],
          why: 'bool() de uma string só olha para o comprimento: a string vazia dá False e qualquer outra, incluindo ' + s + ', dá True.'
        };
      }
      return {
        prompt: 'Qual destas expressões dá False?',
        choices: [{ t: "bool('')", ok: true }, { t: 'bool(' + s + ')', tag: 'BO-7' }, { t: "bool(' ')" }, { t: 'bool(-1)' }],
        why: "Dão False: 0, 0.0, None e a string vazia ''. Uma string com qualquer carácter (mesmo ' ' ou " + s + ') dá True.'
      };
    }
    var kind = r.int(0, 2), code, dis = [], inputs, why;
    if (kind === 0) {
      var pk = r.shuffle(BOOLV).slice(0, r.int(2, 3)), ex = [], mv = [], hasMis = false;
      for (var i = 0; i < pk.length; i++) { ex.push('bool(' + pk[i].e + ')'); mv.push(pk[i].mis || pk[i].v); if (pk[i].mis) hasMis = true; }
      code = ['print(' + ex.join(', ') + ')'];
      if (hasMis) dis.push(D(mv.join(' '), 'BO-7'));
      why = 'Dão False: 0, 0.0, None e a string vazia. Qualquer string não vazia dá True, seja qual for o texto.';
    } else {
      var t = r.pick(BOOLV.slice(0, 4).concat([BOOLV[9]])), n = r.name('str'), yes = r.pick(['sim', 'A', 'verdade']), no = r.pick(['não', 'B', 'falso']);
      if (kind === 1) code = [n + ' = ' + t.e, 'if ' + n + ':', '    print(' + h.lit(yes) + ')', 'else:', '    print(' + h.lit(no) + ')'];
      else {
        inputs = [t.e.slice(1, -1) || 'False'];
        if (!t.e.slice(1, -1)) t = BOOLV[0];
        code = [n + ' = bool(input())', 'print(' + n + ')'];
      }
      if (t.mis) dis.push(D(kind === 1 ? no : t.mis, 'BO-7'));
      why = 'Numa condição (ou com bool()), uma string conta como verdadeira sempre que não é vazia; o texto não interessa. ' + (t.e === "''" ? 'Aqui a string é vazia, por isso conta como falsa.' : '');
    }
    var spec = { code: code, prompt: ask(r, fmt, inputs), distractors: clean(dis), why: why };
    if (inputs) spec.inputs = inputs;
    return spec;
  }
  function convInplace(r, fmt) {
    var q = r.quote(), kind = r.int(0, 3), x = r.name(kind === 2 ? 'num' : 'str'), a = r.int(2, 9), b = r.int(1, 9), k = r.int(2, 3), inputs;
    var init, call, fix, use;
    if (kind === 0) { init = x + ' = ' + h.lit('' + a + b, q); call = 'int(' + x + ')'; use = 'print(' + x + ' * ' + k + ')'; }
    else if (kind === 1) { init = x + ' = ' + a + '.' + b; call = 'int(' + x + ')'; use = 'print(' + x + ')'; }
    else if (kind === 2) { init = x + ' = ' + a; call = 'str(' + x + ')'; use = 'print(' + x + ' * ' + k + ')'; }
    else { init = x + ' = input()'; call = 'int(' + x + ')'; use = 'print(' + x + ' + ' + x + ')'; inputs = [String(a * 10 + b)]; }
    fix = x + ' = ' + call;
    var bad = [init, call, use], good = [init, fix, use], target = out(good, inputs);
    if (target === null) return null;
    var why = call + ' devolve um valor novo mas não altera ' + x + '; sem guardar o resultado (' + fix + '), ' + x + ' continua igual.';
    var spec;
    if (fmt === 'bug') {
      spec = {
        code: bad, bug: { line: 1, fix: fix, tags: { '2': 'TY-5' } },
        prompt: lead(inputs) + 'Este programa devia mostrar ' + target + ', mas não mostra. Em que linha está o erro?', why: why
      };
    } else if (fmt === 'fill') {
      spec = { code: good, blank: { line: 1 }, distractors: [{ t: call, tag: 'TY-5' }], prompt: lead(inputs) + r.pick(ASK.fill), why: 'É preciso guardar o resultado da conversão: ' + fix + '. ' + why };
      if (inputs) spec.tests = [[String(r.int(11, 49))], [String(r.int(51, 99))]];
    } else {
      spec = { code: bad, prompt: ask(r, fmt, inputs), mis: ['TY-1'], distractors: clean([D(txt(good, inputs), 'TY-5')]), why: why + ' Resultado: ' + out(bad, inputs) + '.' };
    }
    if (inputs) spec.inputs = inputs;
    return spec;
  }
  function convChain(r, fmt) {
    var q = r.quote(), a = r.int(2, 9), b = r.int(1, 9), k = r.int(2, 3), kind = r.int(0, 3);
    var s = r.name('str'), f = r.name('num'), n = r.name('num'), t = r.name('str'), body, alt = null, fin;
    if (kind === 0) {
      body = [s + ' = ' + h.lit(a + '.' + b, q), f + ' = float(' + s + ')', n + ' = int(' + f + ')', t + ' = str(' + n + ') * ' + k];
      fin = 'print(' + t + ', ' + n + ' + 1)';
      alt = swapLine(body, 3, t + ' = ' + n + ' * ' + k);
    } else if (kind === 1) {
      body = [f + ' = ' + a + '.' + b, n + ' = int(' + f + ')', s + ' = str(' + n + ')', t + ' = ' + s + ' + ' + s];
      fin = 'print(' + t + ', ' + n + ' * 2)';
      alt = swapLine(body, 3, t + ' = ' + n + ' + ' + n);
    } else if (kind === 2) {
      body = [s + ' = ' + h.lit(String(a), q), n + ' = int(' + s + ') * ' + k, f + ' = float(' + n + ') / 2', t + ' = ' + s + ' * ' + k];
      fin = 'print(' + n + ', ' + f + ', ' + t + ')';
      alt = swapLine(body, 3, t + ' = ' + n);
    } else {
      body = [s + ' = ' + h.lit(String(a), q), t + ' = ' + s + ' * 2', n + ' = int(' + t + ') + 1', f + ' = ' + n + ' / ' + r.pick([2, 4, 5])];
      fin = 'print(' + t + ', ' + n + ', ' + f + ')';
      alt = swapLine(body, 1, t + ' = int(' + s + ') * 2');
    }
    var code = body.concat([fin]), o = out(code);
    if (o === null || longF(o)) return null;
    var names = [s, f, n, t];
    return {
      code: code, prompt: ask(r, fmt), trace: names, mis: ['TY-2'], distractors: clean([D(txt(alt.concat([fin])), 'TY-9')]),
      why: 'Cada conversão cria um valor novo: float() aceita texto com ponto, int() corta as casas decimais, str() dá texto, e texto * n repete. Valores: ' + valsOf(body, names) + '.'
    };
  }

  // ---------- tipos: input() ----------
  function inputBasic(r, fmt) {
    var v = String(r.int(2, 9) + (r.chance(0.3) ? 10 * r.int(1, 4) : 0)), n = r.name('num'), k = r.int(2, 3), inputs = [v], code, why, dis = [];
    if (fmt === 'traceback') {
      var pr = r.pick(['', h.lit('Número: '), h.lit('Idade? '), h.lit('Valor: ')]);
      code = r.chance(0.5) ? [n + ' = input(' + pr + ')', 'print(' + n + ' + ' + k + ')'] : [n + ' = input(' + pr + ')', r.name('num') + ' = ' + n + ' - ' + k, 'print(' + n + ')'];
      return {
        code: code, inputs: inputs, prompt: ask(r, fmt, inputs), mis: ['TY-1'],
        why: "input() devolve sempre uma str ('" + v + "'), mesmo que escrevas algarismos. Fazer contas entre uma str e um int dá TypeError; é preciso int(input())."
      };
    }
    if (fmt === 'fill') {
      code = [n + ' = int(input())', 'print(' + n + ' * ' + k + ')'];
      return {
        code: code, inputs: inputs, blank: { line: 0 }, tests: [[String(r.int(11, 30))], [String(r.int(31, 60))]],
        distractors: [{ t: n + ' = input()', tag: 'TY-1' }, { t: n + ' = float(input())', tag: 'TY-6' }],
        prompt: lead(inputs) + r.pick(ASK.fill) + ' O programa tem de funcionar para qualquer número inteiro.',
        why: 'input() devolve uma str; para fazer contas é preciso converter: ' + n + ' = int(input()). Sem int(), ' + n + ' * ' + k + ' repetiria o texto.'
      };
    }
    var kind = r.int(0, 4);
    if (kind === 0) { code = [n + ' = input()', 'print(' + n + ' * ' + k + ')']; why = "input() devolve a str '" + v + "', e str * " + k + ' repete o texto ' + k + ' vezes.'; }
    else if (kind === 1) { code = [n + ' = input()', 'print(' + n + ' + ' + n + ')']; why = "input() devolve a str '" + v + "', e o + entre strings junta-as."; }
    else if (kind === 2) { code = [n + ' = input()', 'print(type(' + n + '))']; why = 'input() devolve sempre uma str, mesmo quando escreves algarismos.'; }
    else if (kind === 3) { code = [n + ' = int(input())', 'print(' + n + ' * ' + k + ')']; dis = [D(out(['print(' + h.lit(v) + ' * ' + k + ')']))]; why = 'Com int(input()), ' + n + ' passa a ser o número ' + v + ' e o * é a multiplicação.'; }
    else { code = [n + ' = input()', 'print(' + n + ' + ' + k + ')']; why = "input() devolve a str '" + v + "'; somar uma str com um int dá TypeError."; }
    if (fmt === 'output' && kind === 4) return null;
    return { code: code, inputs: inputs, prompt: ask(r, fmt, inputs), mis: ['TY-1'], distractors: clean(dis), why: why };
  }
  function inputCalc(r, fmt) {
    var A = String(r.int(2, 9)), B = String(r.int(2, 9)), inputs = [A, B], a = r.name('num'), b = r.name('num');
    var J = [
      [a + ' = input()', b + ' = input()', 'print(' + a + ' + ' + b + ')'],
      [a + ' = int(input())', b + ' = input()', 'print(' + a + ' * ' + b + ')'],
      [a + ' = input()', b + ' = int(input())', 'print(' + a + ' * ' + b + ')'],
      [a + ' = int(input())', b + ' = input()', 'print(' + a + ' + ' + b + ')'],
      [a + ' = float(input())', b + ' = int(input())', 'print(' + a + ' + ' + b + ')'],
      [a + ' = input()', b + ' = input()', 'print(int(' + a + ') + int(' + b + '), ' + a + ' + ' + b + ')'],
      [a + ' = int(input())', b + ' = int(input())', 'print(' + a + ' + ' + b + ')']
    ];
    var why = 'input() devolve sempre str: sem conversão, + junta textos e str * int repete; com int() ou float() as contas são aritméticas. Misturar str e int com + dá TypeError.';
    if (fmt === 'reverse') {
      var kk = r.pick([0, 1, 2, 5, 6]), wr = [];
      for (var i = 0; i < J.length; i++) if (i !== kk && i !== 3) wr.push({ t: J[i] });
      return revSpec(r, J[kk], r.shuffle(wr), why, ['TY-1'], inputs);
    }
    var kind;
    if (fmt === 'traceback') {
      kind = r.pick([3, 3, 7]);
      var codeT = kind === 3 ? J[3] : [a + ' = input()', b + ' = int(input())', r.name('num') + ' = ' + a + ' - ' + b, 'print(' + a + ')'];
      return { code: codeT, inputs: inputs, prompt: ask(r, fmt, inputs), mis: ['TY-1'], distractors: [{ t: h.errLabel('TypeError', 2), tag: 'ER-1' }], why: why };
    }
    kind = r.int(0, fmt === 'output' ? 5 : 6);
    if (fmt === 'output' && kind === 3) kind = 6;
    var code = J[kind], dis = [];
    if (kind === 4) dis = [D(String(parseInt(A, 10) + parseInt(B, 10)), 'TY-6')];
    return { code: code, inputs: inputs, prompt: ask(r, fmt, inputs), mis: ['TY-1'], distractors: clean(dis), why: why };
  }
  function inputProg(r, fmt) {
    var kind = r.int(0, 3), code, bad, fixL, li, inputs, sol, sp, chk, pd, tests, nm;
    if (kind === 0) {
      nm = r.pick(['idade', 'anos', 'n']); var fa = r.pick(['falta', 'faltam', 'f']); var lim = r.pick([18, 21, 65]); var v = r.int(5, lim - 2);
      r.reserve(nm, fa);
      inputs = [String(v)];
      code = [nm + ' = int(input())', fa + ' = ' + lim + ' - ' + nm, "print('Faltam ' + str(" + fa + ") + ' anos')"];
      bad = { line: 2, text: "print('Faltam ' + " + fa + " + ' anos')", tag: 'TY-4' };
      pd = [{ of: 0, text: nm + ' = input()', tag: 'TY-1' }, { of: 2, text: bad.text, tag: 'TY-4' }];
      sp = 'Escreve um programa que pede a idade ao utilizador e mostra quantos anos faltam para os ' + lim + ', numa frase como «Faltam 3 anos».';
      chk = ['Converteste o input() com int()', 'Fizeste a subtração com números', 'Usaste str() (ou vírgulas no print) para juntar o número ao texto'];
      tests = [[String(r.int(1, lim - 1))], [String(r.int(1, lim - 1))]];
    } else if (kind === 1) {
      var x = r.pick(['a', 'n1', 'nota1']), y = r.pick(['b', 'n2', 'nota2']); nm = 'media';
      r.reserve(x, y, nm);
      var A = r.int(8, 20), B = r.int(8, 20);
      inputs = [String(A), String(B)];
      code = [x + ' = float(input())', y + ' = float(input())', nm + ' = (' + x + ' + ' + y + ') / 2', "print('Média:', " + nm + ')'];
      bad = { line: 2, text: nm + ' = (' + x + ' + ' + y + ') / 2', tag: 'TY-1' };
      code[0] = x + ' = float(input())';
      pd = [{ of: 1, text: y + ' = input()', tag: 'TY-1' }, { of: 2, text: nm + ' = ' + x + ' + ' + y + ' / 2', tag: 'AR-7' }];
      sp = 'Escreve um programa que lê duas notas (podem ter casas decimais) e mostra a média, por exemplo «Média: 14.5».';
      chk = ['Converteste cada input() com float()', 'Usaste parênteses: (a + b) / 2', 'Mostraste a média com print'];
      tests = [[String(r.int(0, 20)), String(r.int(0, 20))]];
    } else if (kind === 2) {
      var p = r.pick(['preco', 'p']), qn = r.pick(['qtd', 'quantidade']); nm = 'total';
      r.reserve(p, qn, nm);
      inputs = [String(r.int(2, 9)), String(r.int(2, 6))];
      code = [p + ' = int(input())', qn + ' = int(input())', nm + ' = ' + p + ' * ' + qn, "print('Total: ' + str(" + nm + ") + ' euros')"];
      bad = { line: 3, text: "print('Total: ' + " + nm + " + ' euros')", tag: 'TY-4' };
      pd = [{ of: 1, text: qn + ' = input()', tag: 'TY-1' }, { of: 3, text: bad.text, tag: 'TY-4' }];
      sp = 'Escreve um programa que lê o preço (inteiro) de um produto e a quantidade comprada e mostra «Total: X euros».';
      chk = ['Converteste os dois input() com int()', 'Multiplicaste preço por quantidade', 'Usaste str() para juntar o total ao texto'];
      tests = [[String(r.int(10, 30)), String(r.int(2, 9))]];
    } else {
      nm = r.pick(['n', 'num', 'texto']); var dd = r.pick(['dobro', 'd']);
      r.reserve(nm, dd);
      inputs = [String(r.int(11, 99))];
      code = [nm + ' = input()', dd + ' = int(' + nm + ') * 2', "print(" + nm + " + ' x 2 = ' + str(" + dd + '))'];
      bad = { line: 1, text: dd + ' = ' + nm + ' * 2', tag: 'TY-1' };
      pd = [{ of: 1, text: bad.text, tag: 'TY-1' }, { of: 2, text: 'print(' + nm + " + ' x 2 = ' + " + dd + ')', tag: 'TY-4' }];
      sp = 'Escreve um programa que lê um número inteiro e mostra uma frase como «12 x 2 = 24».';
      chk = ['Guardaste o texto lido e converteste-o com int() para a conta', 'Usaste str() para juntar o resultado ao texto'];
      tests = [[String(r.int(100, 300))]];
    }
    var why = 'input() devolve sempre str: converte com int() ou float() antes das contas, e volta a str() para juntar números a texto com +. Misturar str e int com + dá TypeError.';
    var buggy = swapLine(code, bad.line, bad.text);
    if (kind === 1) buggy = swapLine(code, 0, x + ' = input()');
    var bline = kind === 1 ? 0 : bad.line;
    if (fmt === 'traceback') {
      var rb = run(buggy, inputs);
      if (rb.fatal || !rb.res.error) return null;
      return { code: buggy, inputs: inputs, prompt: ask(r, fmt, inputs), mis: ['TY-1'], distractors: [{ t: h.noErrText(out(code, inputs)), tag: kind === 1 || kind === 3 ? 'TY-1' : 'TY-4' }], why: why };
    }
    if (fmt === 'bug') {
      return {
        code: buggy, inputs: inputs, bug: { line: bline, fix: code[bline] },
        prompt: lead(inputs) + 'Este programa devia mostrar ' + out(code, inputs).split('\n').join(' / ') + ', mas não funciona. Em que linha está o erro?', why: why
      };
    }
    if (fmt === 'fill') {
      var bl = kind === 3 ? 1 : 0, ds = kind === 3 ? [{ t: bad.text, tag: 'TY-1' }] : [{ t: code[0].replace(/(int|float)\(input\(\)\)/, 'input()'), tag: 'TY-1' }];
      return { code: code, inputs: inputs, blank: { line: bl }, tests: tests, distractors: ds, prompt: lead(inputs) + r.pick(ASK.fill) + ' O programa tem de funcionar para outros valores escritos.', why: why };
    }
    if (fmt === 'parsons') return { prompt: sp.replace('Escreve um programa', 'Organiza o programa'), code: code, inputs: inputs, parsons: { distractors: pd, test: [] }, why: why };
    if (fmt === 'self') {
      sol = code.slice();
      return { prompt: sp, sol: sol, checklist: chk, why: why };
    }
    var useBug = r.chance(0.4), shown = useBug ? buggy : code;
    var o = txt(shown, inputs);
    if (fmt === 'output' && /Dá erro/.test(o)) shown = code;
    return { code: shown, inputs: inputs, prompt: ask(r, fmt, inputs), mis: ['TY-1'], distractors: shown === buggy ? clean([D(txt(code, inputs), kind === 1 || kind === 3 ? 'TY-1' : 'TY-4')]) : [], why: why };
  }

  // ---------- tipos: TypeError ----------
  function typeErr(r, fmt, lvl) {
    var q = r.quote(), w = r.word(3, 7), n = r.name('num'), s = r.name('str'), A = r.int(2, 30), d = r.int(2, 9), kind, bad, fix, tag, setup, why;
    if (fmt === 'concept') {
      if (r.chance(0.5)) {
        return {
          prompt: 'Porque é que ' + h.lit('Tenho ', q) + ' + ' + A + ' dá erro?',
          choices: [{ t: 'O + não junta str com int; seria preciso str(' + A + ').', ok: true }, { t: 'Não dá erro: o Python converte o ' + A + ' em texto sozinho.', tag: 'TY-4' },
            { t: 'Porque ' + A + ' é um valor inválido (ValueError).', tag: 'ER-5' }, { t: 'Porque falta um espaço depois de Tenho.' }],
          why: 'Python não faz conversões implícitas entre str e int: o + entre os dois dá TypeError. Corrige-se com str(' + A + ') ou com vírgulas no print.'
        };
      }
      return {
        prompt: 'Qual destas instruções dá TypeError?',
        choices: [{ t: 'print(' + h.lit(String(d), q) + ' + ' + A + ')', ok: true }, { t: 'print(' + h.lit(String(d), q) + ' * ' + A % 5 + ')', tag: 'TY-9' },
          { t: 'print(int(' + h.lit(String(d), q) + ') + ' + A + ')' }, { t: 'print(str(' + d + ') + ' + h.lit(String(A), q) + ')', tag: 'TY-4' }],
        why: 'str + int dá TypeError. Já str * int repete o texto, int(...) converte antes da soma, e str + str junta textos.'
      };
    }
    var KINDS = lvl === 3 ? [4, 5, 6, 7] : [0, 1, 2, 3];
    kind = r.pick(KINDS);
    if (kind === 0) { setup = [n + ' = ' + A]; bad = s + ' = ' + h.lit('Tens ', q) + ' + ' + n + ' + ' + h.lit(' anos', q); fix = bad.replace(' + ' + n + ' + ', ' + str(' + n + ') + '); tag = 'TY-4'; }
    else if (kind === 1) { setup = [n + ' = ' + A]; bad = s + ' = ' + n + ' + ' + h.lit(' pontos', q); fix = s + ' = str(' + n + ') + ' + h.lit(' pontos', q); tag = 'TY-4'; }
    else if (kind === 2) { setup = [s + ' = ' + h.lit(String(A), q)]; bad = n + ' = ' + s + ' - 1'; fix = n + ' = int(' + s + ') - 1'; tag = 'TY-4'; }
    else if (kind === 3) { setup = [s + ' = ' + h.lit(w, q)]; bad = n + ' = ' + s + ' * 2.0'; fix = n + ' = ' + s + ' * 2'; tag = 'TY-6'; }
    else if (kind === 4) { setup = [s + ' = ' + h.lit(String(d), q), n + ' = ' + h.lit(String(r.int(2, 4)), q)]; bad = r.name('num') + ' = ' + s + ' * ' + n; fix = bad.replace(' * ' + n, ' * int(' + n + ')'); tag = 'TY-9'; }
    else if (kind === 5) { setup = [s + ' = ' + h.lit(String(d), q), n + ' = int(' + s + ')']; bad = 'print(' + n + ' + ' + h.lit('1', q) + ')'; fix = 'print(str(' + n + ') + ' + h.lit('1', q) + ')'; tag = 'TY-4'; }
    else if (kind === 6) { setup = [n + ' = ' + A, s + ' = str(' + n + ')']; bad = 'print(' + s + ' - ' + d + ')'; fix = 'print(' + n + ' - ' + d + ')'; tag = 'TY-5'; }
    else { setup = [s + ' = ' + h.lit(w, q), n + ' = ' + h.lit(String(d), q)]; bad = 'print(' + s + ' * ' + n + ')'; fix = 'print(' + s + ' * int(' + n + '))'; tag = 'TY-9'; }
    // Structure: optional early print, the faulty line, then a print of the result.
    var res = /^(\w+) = /.exec(bad), code = setup.slice();
    if (r.chance(0.5)) code.push('print(' + setup[0].split(' = ')[0] + ')');
    if (lvl === 3 && r.chance(0.6)) code.push('print(' + h.lit(r.word(3, 6), q) + ' * ' + r.int(2, 3) + ')');
    var bi = code.length;
    code.push(bad);
    if (res) code.push('print(' + res[1] + ')');
    var fixed = swapLine(code, bi, fix), fo = out(fixed);
    if (fo === null) return null;
    why = 'Na linha ' + (bi + 1) + ' misturam-se tipos que o operador não aceita, e o Python não converte sozinho: dá TypeError. Corrige-se convertendo explicitamente: ' + fix + '.';
    if (fmt === 'bug') return { code: code, bug: { line: bi, fix: fix }, prompt: r.pick(['Em que linha está o erro?', 'Este programa termina com um erro. Em que linha está o problema?']), why: why };
    if (fmt === 'traceback') return { code: code, prompt: ask(r, fmt), distractors: [{ t: h.noErrText(fo), tag: tag }], why: why };
    return { code: code, prompt: ask(r, fmt), distractors: clean([D(fo, tag)]), why: why };
  }

  // ---------- tipos: concatenation and repetition ----------
  function concatRep(r, fmt) {
    var q = r.quote(), w = r.word(2, 5), a = r.int(2, 9), b = r.int(2, 9), k = r.int(2, 4), code, dis = [], why;
    if (fmt === 'reverse') {
      var fam = r.int(0, 1), tgt, wr;
      if (fam === 0) {
        tgt = ['print(' + h.lit(String(a), q) + ' + ' + h.lit(String(b), q) + ')'];
        wr = [{ t: ['print(' + a + ' + ' + b + ')'] }, { t: ['print(' + h.lit(String(a), q) + ' + ' + b + ')'], tag: 'TY-4' },
          { t: ['print(' + h.lit(String(a), q) + ' * ' + b + ')'] }, { t: ['print(' + h.lit(String(a), q) + ', ' + h.lit(String(b), q) + ')'], tag: 'PR-1' }];
        why = 'Entre strings, o + junta os textos: ' + "'" + a + "' + '" + b + "' = '" + a + b + "'. Com números faz a soma, e str + int dá TypeError.";
      } else {
        tgt = ['print(' + h.lit(w, q) + ' * ' + k + ')'];
        wr = [{ t: ['print(' + h.lit(w, q) + ' + ' + k + ')'], tag: 'TY-4' }, { t: ['print(' + h.lit(w, q) + ', ' + h.lit(w, q) + (k > 2 ? ', ' + h.lit(w, q) : '') + (k > 3 ? ', ' + h.lit(w, q) : '') + ')'], tag: 'PR-1' },
          { t: ['print(' + h.lit(w, q) + ' * ' + (k + 1) + ')'] }, { t: ['print(' + h.lit(w + w, q) + ' * ' + k + ')'] }];
        why = 'str * int repete o texto: ' + "'" + w + "' * " + k + " = '" + out(tgt) + "'. As vírgulas do print acrescentariam espaços.";
      }
      return revSpec(r, tgt, wr, why, []);
    }
    var kind = r.int(0, 6);
    if (kind === 0) { code = wrapExpr(r, h.lit(w, q) + ' * ' + k); why = 'Uma string vezes um inteiro repete o texto ' + k + ' vezes, sem espaços.'; dis = [D(h.errText('TypeError'), 'TY-4')]; }
    else if (kind === 1) { code = wrapExpr(r, h.lit(String(a), q) + ' * ' + k); dis = [D(a * k, 'TY-9')]; why = "'" + a + "' é texto: vezes " + k + ' repete-o, não multiplica.'; }
    else if (kind === 2) { code = wrapExpr(r, h.lit(String(a), q) + ' + ' + h.lit(String(b), q)); dis = [D(a + b, 'TY-9')]; why = 'Entre strings, o + junta os textos (concatenação), mesmo que sejam algarismos.'; }
    else if (kind === 3) { code = wrapExpr(r, k + ' * ' + h.lit('-', q) + ' + ' + h.lit(w, q)); why = 'O * faz-se antes do +: primeiro ' + k + " * '-' repete o traço, depois o + junta a palavra."; dis = [D(out(['print(' + k + ' * ' + h.lit('-' + w, q) + ')']), 'AR-7')]; }
    else if (kind === 4) { var x = r.name('str'); code = [x + ' = ' + h.lit(w, q), 'print(' + x + ' + ' + x + ' * ' + k + ')']; dis = [D(out(['print((' + h.lit(w, q) + ' + ' + h.lit(w, q) + ') * ' + k + ')']), 'AR-7')]; why = 'O * tem prioridade sobre o +, também com strings: ' + x + ' * ' + k + ' primeiro, e depois junta-se ' + x + ' no início.'; }
    else if (kind === 5) { code = wrapExpr(r, h.lit(w, q) + ' + str(' + a + ')'); dis = [D(h.errText('TypeError'), 'TY-5')]; why = 'str(' + a + ') transforma o número em texto, e o + junta as duas strings.'; }
    else { code = wrapExpr(r, h.lit(w, q) + ' + ' + a); dis = [D(w + a, 'TY-4'), D(w + ' ' + a, 'TY-4')]; why = 'O + não junta str com int: o Python não converte o ' + a + ' sozinho, por isso dá TypeError.'; }
    if (fmt === 'count') {
      if (kind === 6) return null;
      return { code: code, count: function (res) { return res.out.length; }, prompt: r.pick(['Quantos caracteres tem a linha que aparece no ecrã?', 'Quantos caracteres mostra o programa?']), why: why };
    }
    if (fmt === 'output' && kind === 6) return null;
    return { code: code, prompt: ask(r, fmt), distractors: clean(dis), why: why + ' Resultado: ' + txt(code) + '.' };
  }
  function concatBuild(r, fmt) {
    var q = r.quote(), w = r.word(2, 4), s = r.name('str'), n = r.name('num'), t = r.name('str'), k = r.int(2, 9), m = r.int(2, 3);
    var L2 = r.pick([s + ' = ' + s + ' * ' + m, s + ' = ' + s + ' + ' + s, s + ' += ' + h.lit('!', q)]);
    var body = [s + ' = ' + h.lit(w, q), n + ' = ' + k, L2, s + ' = ' + s + ' + str(' + n + ')', t + ' = str(' + n + ') + str(' + n + ')'];
    if (r.chance(0.5)) body.push(n + ' = ' + n + ' * 2');
    var code = body.concat(['print(' + s + ', ' + t + ', ' + n + ')']);
    var alt = swapLine(code, 4, t + ' = ' + n + ' + ' + n);
    var glued = code.slice(0, -1).concat(['print(' + s + ', ' + t + ', ' + n + ", sep='')"]);
    return {
      code: code, prompt: ask(r, fmt), trace: [s, n, t], blank: { line: 3 },
      distractors: fmt === 'fill' ? [{ t: s + ' = ' + s + ' + ' + n, tag: 'TY-4' }] : clean([D(txt(alt), 'TY-9'), D(txt(glued), 'PR-1')]),
      why: 'Com strings, + junta e * repete; str(' + n + ') transforma o número em texto antes de juntar. No fim: ' + valsOf(body, [s, t, n]) + '.'
    };
  }

  GEN.register([
    // expr
    { id: 'expr.prec.basic', cat: 'expr', concept: 'prec', level: 1, formats: ['mc', 'output', 'reverse'], gen: precBasic },
    { id: 'expr.prec.pow', cat: 'expr', concept: 'prec', level: 2, formats: ['mc', 'output', 'reverse', 'concept'], gen: precPow },
    { id: 'expr.prec.mixed', cat: 'expr', concept: 'prec', level: 3, formats: ['mc', 'output', 'trace'], gen: precMixed },
    { id: 'expr.divreal.basic', cat: 'expr', concept: 'divreal', level: 1, formats: ['mc', 'output', 'concept', 'reverse'], gen: divrealBasic },
    { id: 'expr.divreal.media', cat: 'expr', concept: 'divreal', level: 2, formats: ['mc', 'output', 'bug', 'fill'], gen: divrealProg },
    { id: 'expr.divmod.basic', cat: 'expr', concept: 'divmod', level: 1, formats: ['mc', 'output', 'fill', 'reverse'], gen: divmodBasic },
    { id: 'expr.divmod.neg', cat: 'expr', concept: 'divmod', level: 2, formats: ['mc', 'output', 'concept'], gen: divmodNeg },
    { id: 'expr.divmod.app', cat: 'expr', concept: 'divmod', level: 3, formats: ['mc', 'output', 'trace', 'explain', 'parsons', 'self'], gen: divmodApp },
    { id: 'expr.atrib.seq', cat: 'expr', concept: 'atrib', level: 1, formats: ['mc', 'output', 'trace', 'concept'], gen: atribSeq },
    { id: 'expr.atrib.trace', cat: 'expr', concept: 'atrib', level: 3, formats: ['trace', 'mc', 'output'], gen: atribTrace },
    { id: 'expr.augassign.chain', cat: 'expr', concept: 'augassign', level: 1, formats: ['mc', 'output', 'trace', 'fill'], gen: augChain },
    { id: 'expr.augassign.trap', cat: 'expr', concept: 'augassign', level: 3, formats: ['mc', 'output', 'bug', 'traceback'], gen: augTrap },
    { id: 'expr.bool.prec', cat: 'expr', concept: 'bool', level: 2, formats: ['mc', 'output', 'reverse', 'concept'], gen: boolPrec },
    { id: 'expr.bool.short', cat: 'expr', concept: 'bool', level: 3, formats: ['mc', 'output', 'traceback'], gen: boolShort },
    { id: 'expr.print.sep', cat: 'expr', concept: 'print', level: 1, formats: ['mc', 'output', 'fill', 'reverse'], gen: printSep },
    { id: 'expr.print.end', cat: 'expr', concept: 'print', level: 2, formats: ['mc', 'output', 'count', 'fill'], gen: printEnd },
    // tipos
    { id: 'tipos.type.lit', cat: 'tipos', concept: 'type', level: 1, formats: ['mc', 'output', 'concept'], gen: typeLit },
    { id: 'tipos.type.var', cat: 'tipos', concept: 'type', level: 2, formats: ['mc', 'output', 'trace'], gen: typeVar },
    { id: 'tipos.conv.basic', cat: 'tipos', concept: 'conv', level: 1, formats: ['mc', 'output', 'concept', 'traceback'], gen: convBasic },
    { id: 'tipos.conv.bool', cat: 'tipos', concept: 'conv', level: 2, formats: ['mc', 'output', 'concept'], gen: convBool },
    { id: 'tipos.conv.inplace', cat: 'tipos', concept: 'conv', level: 2, formats: ['mc', 'output', 'bug', 'fill'], gen: convInplace },
    { id: 'tipos.conv.chain', cat: 'tipos', concept: 'conv', level: 3, formats: ['mc', 'output', 'trace'], gen: convChain },
    { id: 'tipos.input.basic', cat: 'tipos', concept: 'input', level: 1, formats: ['mc', 'output', 'fill', 'traceback'], gen: inputBasic },
    { id: 'tipos.input.calc', cat: 'tipos', concept: 'input', level: 2, formats: ['mc', 'output', 'traceback', 'reverse'], gen: inputCalc },
    { id: 'tipos.input.prog', cat: 'tipos', concept: 'input', level: 3, formats: ['mc', 'output', 'traceback', 'bug', 'fill', 'parsons', 'self'], gen: inputProg },
    { id: 'tipos.typeerr.ops', cat: 'tipos', concept: 'typeerr', level: 2, formats: ['traceback', 'mc', 'bug', 'concept'], gen: function (r, fmt) { return typeErr(r, fmt, 2); } },
    { id: 'tipos.typeerr.mixed', cat: 'tipos', concept: 'typeerr', level: 3, formats: ['traceback', 'mc', 'bug'], gen: function (r, fmt) { return typeErr(r, fmt, 3); } },
    { id: 'tipos.concat.rep', cat: 'tipos', concept: 'concat', level: 1, formats: ['mc', 'output', 'reverse', 'count'], gen: concatRep },
    { id: 'tipos.concat.build', cat: 'tipos', concept: 'concat', level: 2, formats: ['trace', 'mc', 'output', 'fill'], gen: concatBuild }
  ]);
})();
