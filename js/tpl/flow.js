// Pacote de templates de controlo de fluxo: if/elif/else, while, break e continue (cond); range, for e acumuladores (range).
(function () {
  'use strict';
  var h = GEN.h;
  var I1 = '    ', I2 = '        ', I3 = '            ';

  // ---------- shared helpers ----------
  // Prompt phrasings per format (the first one is the engine default).
  var ASK = {
    mc: ['O que aparece no ecrã?', 'O que mostra este programa?', 'Ao correr este programa, o que fica escrito no ecrã?',
      'Qual é o resultado deste programa no ecrã?'],
    output: ['Escreve exatamente o que aparece no ecrã.', 'Escreve o output completo deste programa, tal como aparece no ecrã.',
      'O que escreve este programa? Responde exatamente como aparece no ecrã.'],
    trace: ['Preenche a tabela: uma linha nova sempre que uma variável muda de valor. A primeira linha já está preenchida.',
      'Faz o rastreio: acrescenta uma linha à tabela sempre que uma das variáveis muda de valor. A primeira linha já está feita.',
      'Completa a tabela de rastreio, com uma linha por cada mudança de valor. A primeira linha já está preenchida.'],
    fill: ['Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.',
      'Que linha falta no lugar de ____ para o programa mostrar exatamente o resultado indicado?',
      'Escreve a linha que substitui ____, de modo a obter exatamente o resultado indicado.'],
    reverse: ['Que código mostra exatamente este resultado no ecrã?', 'Qual destes programas mostra exatamente este resultado?',
      'Só um destes programas produz este resultado no ecrã. Qual?'],
    traceback: ['Ao correr este código, que erro aparece e em que linha?', 'Este código tem um erro. Que erro indica o Python, e em que linha?',
      'Que erro aparece quando corres este código, e em que linha?'],
    explain: ['O que faz este código?', 'Qual é a melhor descrição do que este programa faz?', 'Em poucas palavras, o que faz este programa?'],
    bug: ['Em que linha está o erro?', 'O Python recusa este programa. Em que linha está o erro?', 'Este programa não chega a correr. Qual é a linha com o erro?']
  };
  function ask(r, fmt, inputs) {
    var p = ASK[fmt], s;
    if (!p) return undefined;
    s = r.pick(p);
    if (inputs && inputs.length && (fmt === 'mc' || fmt === 'output' || fmt === 'trace')) {
      s = 'Quando o programa pede, escreves ' + inputs.join(' e depois ') + ' e carregas Enter. ' + s;
    }
    return s;
  }
  // Counters for the count format (res is a PYMINI.run result).
  function nl(res) { return res.out === '' ? 0 : res.out.split('\n').length; }
  function ntok(res) { var s = h.trim(res.out); return s ? s.split(/\s+/).length : 0; }
  function linesNot(w) {
    return function (res) {
      var L = res.out === '' ? [] : res.out.split('\n'), n = 0;
      for (var k = 0; k < L.length; k++) if (h.trim(L[k]) !== w) n++;
      return n;
    };
  }
  function linesEq(w) {
    return function (res) {
      var L = res.out === '' ? [] : res.out.split('\n'), n = 0;
      for (var k = 0; k < L.length; k++) if (h.trim(L[k]) === w) n++;
      return n;
    };
  }
  // Formats whose distractors are outcomes of code variants.
  function outFmt(fmt) { return fmt === 'mc' || fmt === 'output' || fmt === 'count' || fmt === 'traceback'; }
  // Distractor computed from a code variant, in the terms of the format.
  function alt(fmt, lines, tag, counter, inputs) {
    if (!outFmt(fmt)) return null;
    var v = h.run(lines, { input: inputs || [] });
    if (v.fatal) return null;
    var e = v.res.error;
    if (fmt === 'count') return e ? null : { t: String((counter || nl)(v.res)), tag: tag };
    if (fmt === 'output') return e || v.res.out === '' ? null : { t: v.res.out, tag: tag };
    if (fmt === 'traceback') return { t: e ? h.errLabel(e.type, e.line) : h.noErrText(v.res.out), tag: tag };
    return { t: v.text, tag: tag };
  }
  function add(list, d) { if (d) list.push(d); return list; }
  function set(code, k, line) { var c = code.slice(); c[k] = line; return c; }
  // Untagged padding computed from a code variant (outcome text).
  function fb(lines, inputs) { var v = h.run(lines, { input: inputs || [] }); return v.fatal ? [] : [v.text]; }
  // x += k or x = x + k (surface variation chosen once per item).
  function upd(st, v, op, k) { return st ? v + ' ' + op + '= ' + k : v + ' = ' + v + ' ' + op + ' ' + k; }
  // print of a loop value: one per line, or on one line with end=.
  function pseq(v, mode) {
    if (mode === 1) return 'print(' + v + ", end=' ')";
    if (mode === 2) return 'print(' + v + ", end=', ')";
    return 'print(' + v + ')';
  }
  function rg(a, b, c) {
    if (b === undefined) return 'range(' + a + ')';
    return 'range(' + a + ', ' + b + (c === undefined || c === 1 ? '' : ', ' + c) + ')';
  }
  function listTxt(vals) { return vals.length ? vals.join(', ') : 'nenhum valor'; }
  function sum(vals) { var s = 0; for (var k = 0; k < vals.length; k++) s += vals[k]; return s; }
  var WORDS3 = [['grande', 'normal', 'pequeno'], ['quente', 'ameno', 'frio'], ['A', 'B', 'C'], ['ouro', 'prata', 'bronze'],
    ['cheio', 'meio', 'vazio'], ['verde', 'amarelo', 'vermelho'], ['forte', 'fraco', 'nulo']];

  GEN.register([
    // ======================= cond: if / elif / else =======================
    {
      id: 'cond.if.cadeia', cat: 'cond', concept: 'ifelif', level: 1,
      formats: ['mc', 'output', 'fill', 'reverse', 'explain'],
      desc: 'Cadeia if/elif/else: só corre o primeiro ramo verdadeiro (IF-1, IF-6).',
      gen: function (r, fmt) {
        var n = r.name('num'), qt = r.quote(), W = r.pick(WORDS3), sk = r.int(0, 3), A, B, K, v, c0, c1, t0, t1, other;
        var br = (fmt === 'reverse' || fmt === 'explain' || r.chance(0.6)) ? 0 : (r.chance(0.7) ? 1 : 2);
        if (sk === 0) {
          A = r.int(12, 30); B = r.int(3, A - 4);
          v = br === 0 ? r.int(A + 1, A + 12) : br === 1 ? r.int(B + 1, A) : r.int(B - 5, B);
          c0 = n + ' > ' + A; c1 = n + ' > ' + B; t0 = v > A; t1 = v > B; other = B - r.int(0, 3);
        } else if (sk === 1) {
          B = r.int(3, 15); A = B + r.int(4, 15);
          v = br === 0 ? r.int(B - 8, B - 1) : br === 1 ? r.int(B, A - 1) : r.int(A, A + 10);
          c0 = n + ' < ' + B; c1 = n + ' < ' + A; t0 = v < B; t1 = v < A; other = A + r.int(0, 5);
        } else if (sk === 2) {
          A = r.int(10, 20); B = A - r.int(3, 8);
          v = br === 0 ? (r.chance(0.4) ? A : r.int(A + 1, A + 6)) : br === 1 ? (r.chance(0.4) ? B : r.int(B, A - 1)) : r.int(B - 6, B - 1);
          c0 = n + ' >= ' + A; c1 = n + ' >= ' + B; t0 = v >= A; t1 = v >= B; other = B - r.int(1, 4);
        } else {
          K = r.int(5, 25);
          v = br === 0 ? 6 * r.int(Math.floor(K / 6) + 1, Math.floor(K / 6) + 4) : br === 1 ? 3 * (2 * r.int(0, 5) + 1) : r.pick([1, 5, 7, 11, 13, 17, 19, 23, 25, 29]);
          c0 = n + ' % 2 == 0 and ' + n + ' > ' + K; c1 = n + ' % 3 == 0'; t0 = v % 2 === 0 && v > K; t1 = v % 3 === 0;
          other = r.pick([1, 5, 7, 11, 13]);
        }
        var P = [];
        for (var k = 0; k < 3; k++) P.push('print(' + h.lit(W[k], qt) + ')');
        var code = [n + ' = ' + v, 'if ' + c0 + ':', I1 + P[0], 'elif ' + c1 + ':', I1 + P[1], 'else:', I1 + P[2]];
        if (fmt !== 'explain' && r.chance(0.25)) code.push('print(' + h.lit('fim', qt) + ')');
        var got = t0 ? W[0] : t1 ? W[1] : W[2];
        var sp = {
          code: code, mis: ['IF-1'], fallback: [W[0], W[1], W[2], W[0] + '\n' + W[1]], prompt: ask(r, fmt),
          why: 'Com ' + n + ' = ' + v + ', ' + (t0 ? 'a primeira condição (' + c0 + ') já é verdadeira, por isso aparece ' + got +
            (t1 ? '; a do elif também seria verdadeira, mas já nem é testada' : '') :
            t1 ? 'a condição ' + c0 + ' é falsa e ' + c1 + ' é verdadeira, por isso aparece ' + got :
              'nenhuma das condições é verdadeira, por isso corre o else e aparece ' + got) +
            '. Numa cadeia if/elif/else só corre o primeiro ramo cuja condição é verdadeira.'
        };
        if (fmt === 'fill') sp.blank = { line: 0 };
        if (fmt === 'reverse') {
          var sw = code.slice();
          sw[1] = 'if ' + c1 + ':'; sw[2] = I1 + P[1]; sw[3] = 'elif ' + c0 + ':'; sw[4] = I1 + P[0];
          sp.choices = [{ t: set(code, 3, 'if ' + c1 + ':'), tag: 'IF-1' }, { t: sw, tag: 'IF-6' }, { t: set(code, 0, n + ' = ' + other), tag: '' }];
        }
        if (fmt === 'explain') {
          sp.choices = [
            { t: 'Mostra só ' + got + ': a palavra do primeiro ramo cuja condição é verdadeira', ok: true },
            { t: 'Mostra a palavra de cada ramo cuja condição é verdadeira, uma por linha', tag: 'IF-1' },
            { t: 'Mostra ' + W[0] + ', ' + W[1] + ' e ' + W[2] + ', uma por linha', tag: '' },
            { t: 'Mostra só a palavra do último ramo cuja condição é verdadeira', tag: '' }
          ];
        }
        return sp;
      }
    },
    {
      id: 'cond.if.uma-vez', cat: 'cond', concept: 'ifelif', level: 1,
      formats: ['mc', 'output', 'count', 'concept'],
      desc: 'Um if corre o bloco no máximo uma vez; não repete como o while (IF-2).',
      gen: function (r, fmt) {
        var x = r.name('num'), qt = r.quote(), st = r.chance(0.7), k = r.pick([1, 1, 2, 3]), a = r.int(0, 4);
        var L = a + r.int(k + 1, k + 6), fin = a;
        while (fin < L) fin += k;
        var head = 'if ' + x + ' < ' + L + ':';
        if (fmt === 'concept') {
          var Q = r.int(0, 2);
          if (Q === 0) {
            return {
              prompt: r.pick(['Quantas vezes, no máximo, corre o bloco de um if?', 'Se a condição de um if for verdadeira, quantas vezes corre o seu bloco?']),
              code: null,
              choices: [
                { t: 'Uma vez: o if testa a condição uma única vez', ok: true },
                { t: 'Enquanto a condição continuar verdadeira', tag: 'IF-2' },
                { t: 'Duas vezes: uma para testar e outra para executar', tag: '' },
                { t: 'Depende de haver ou não um else', tag: '' }
              ],
              why: 'Um if testa a condição uma única vez e corre o bloco no máximo uma vez. Para repetir é preciso um while ou um for.'
            };
          }
          if (Q === 1) {
            return {
              prompt: 'Qual é a diferença entre if e while?',
              code: null,
              choices: [
                { t: 'O if testa a condição uma vez; o while repete o bloco enquanto a condição for verdadeira', ok: true },
                { t: 'Nenhuma: os dois repetem o bloco enquanto a condição for verdadeira', tag: 'IF-2' },
                { t: 'O while só pode ser usado com números', tag: '' },
                { t: 'O if repete o bloco e o while corre-o uma única vez', tag: '' }
              ],
              why: 'O if decide uma vez se corre o bloco; o while volta a testar a condição depois de cada volta e repete enquanto ela for verdadeira.'
            };
          }
          return {
            prompt: 'Depois de correr estas linhas, quanto vale ' + x + '?',
            code: [x + ' = ' + a, head, I1 + upd(st, x, '+', k)],
            choices: [{ t: String(a + k), ok: true }, { t: String(fin), tag: 'IF-2' }, { t: String(a), tag: '' }, { t: String(L), tag: '' }, { t: String(L + k), tag: '' }],
            why: 'Como ' + a + ' < ' + L + ', o bloco do if corre uma vez e ' + x + ' passa a ' + (a + k) + '. O if não volta a testar a condição.'
          };
        }
        var sk = fmt === 'count' ? 1 : r.int(0, 1), w = r.word(3, 7), code, counter = null;
        if (sk === 0) code = [x + ' = ' + a, head, I1 + upd(st, x, '+', k), 'print(' + x + ')'];
        else code = [x + ' = ' + a, head, I1 + 'print(' + h.lit(w, qt) + ')', I1 + upd(st, x, '+', k), 'print(' + x + ')'];
        if (fmt === 'count') counter = linesEq(w);
        var sp = {
          code: code, prompt: fmt === 'count' ? r.pick(['Quantas vezes aparece ' + h.lit(w, "'") + ' no ecrã?', 'Quantas vezes corre o print(' + h.lit(w, qt) + ')?']) : ask(r, fmt),
          distractors: add([], alt(fmt, set(code, 1, 'while ' + x + ' < ' + L + ':'), 'IF-2', counter)),
          why: 'O if testa a condição uma única vez: como ' + a + ' < ' + L + ', o bloco corre uma vez e ' + x + ' passa a ' + (a + k) +
            '. Só um while voltaria a testar a condição e repetiria o bloco.'
        };
        if (counter) sp.count = counter;
        return sp;
      }
    },
    {
      id: 'cond.if.ordem', cat: 'cond', concept: 'ifelif', level: 2,
      formats: ['mc', 'output', 'bug', 'explain'],
      desc: 'A condição geral antes da específica torna um ramo inalcançável (IF-6).',
      gen: function (r, fmt) {
        var qt = r.quote(), d = r.int(0, 3), x, op, neg, g, s, v, G, S, E, four = false;
        if (d === 0) {
          x = r.pick(['nota', 'classificacao', 'pontos']); op = '>='; neg = '<'; g = r.pick([9, 10]); s = r.pick([16, 17, 18]); v = r.int(s, 20);
          G = r.pick(['Suficiente', 'Positiva', 'Aprovado']); S = r.pick(['Excelente', 'Muito bom']); E = r.pick(['Insuficiente', 'Negativa', 'Reprovado']);
          four = fmt !== 'bug' && fmt !== 'explain' && r.chance(0.3);
        } else if (d === 1) {
          x = r.pick(['t', 'temp', 'graus']); op = '>'; neg = '<='; g = r.pick([10, 12, 15]); s = r.pick([25, 28, 30]); v = r.int(s + 1, s + 12);
          G = 'ameno'; S = 'quente'; E = 'frio';
        } else if (d === 2) {
          x = r.pick(['idade', 'anos']); op = '<'; neg = '>='; g = 65; s = r.pick([12, 14, 18]); v = r.int(3, s - 1);
          G = 'normal'; S = r.pick(['infantil', 'jovem']); E = 'reformado';
        } else {
          x = r.pick(['vel', 'velocidade', 'kmh']); op = '>'; neg = '<='; g = r.pick([50, 90, 100]); s = r.pick([120, 130, 140]); v = r.int(s + 1, s + 40);
          G = 'multa'; S = 'multa grave'; E = 'sem multa';
        }
        r.reserve(x);
        var pr = function (w) { return I1 + 'print(' + h.lit(w, qt) + ')'; };
        var code, mid = 0;
        if (four) {
          mid = r.int(g + 3, s - 2);
          code = [x + ' = ' + v, 'if ' + x + ' >= ' + g + ':', pr(G), 'elif ' + x + ' >= ' + mid + ':', pr('Bom'), 'elif ' + x + ' >= ' + s + ':', pr(S), 'else:', pr(E)];
        } else {
          code = [x + ' = ' + v, 'if ' + x + ' ' + op + ' ' + g + ':', pr(G), 'elif ' + x + ' ' + op + ' ' + s + ':', pr(S), 'else:', pr(E)];
        }
        var why = 'Com ' + x + ' = ' + v + ', a primeira condição (' + x + ' ' + op + ' ' + g + ') já é verdadeira, por isso aparece ' + G +
          ' e os ramos seguintes nem são testados. Como só corre o primeiro ramo verdadeiro, a condição mais específica (' + x + ' ' + op + ' ' + s +
          ') tem de vir antes da mais geral.';
        var sp = { code: code, mis: ['IF-1'], distractors: [{ t: S, tag: 'IF-6' }], fallback: [E, 'Bom'], prompt: ask(r, fmt), why: why };
        if (fmt === 'bug') {
          sp.prompt = r.pick([
            'Este programa devia mostrar ' + S + ' quando ' + x + ' ' + op + ' ' + s + ', mas isso nunca acontece. Em que linha está o erro?',
            'Com ' + x + ' = ' + v + ', este programa devia mostrar ' + S + '. Em que linha está o erro?'
          ]);
          sp.bug = { line: 1, fix: 'if ' + x + ' ' + op + ' ' + g + ' and ' + x + ' ' + neg + ' ' + s + ':' };
          sp.why = 'A linha 2 apanha também os valores com ' + x + ' ' + op + ' ' + s + ', por isso o elif nunca chega a correr. Só corre o primeiro ramo verdadeiro: ou se testa ' +
            x + ' ' + op + ' ' + s + ' primeiro, ou se limita a primeira condição (' + x + ' ' + op + ' ' + g + ' and ' + x + ' ' + neg + ' ' + s + ').';
        }
        if (fmt === 'explain') {
          sp.choices = [
            { t: 'Mostra ' + G + ' para qualquer valor com ' + x + ' ' + op + ' ' + g + '; o ramo ' + S + ' nunca chega a correr', ok: true },
            { t: 'Mostra ' + S + ' quando ' + x + ' ' + op + ' ' + s + ' e ' + G + ' nos outros casos com ' + x + ' ' + op + ' ' + g, tag: 'IF-6' },
            { t: 'Mostra ' + G + ' e, a seguir, ' + S + ' quando ' + x + ' ' + op + ' ' + s, tag: 'IF-1' },
            { t: 'Mostra sempre ' + E, tag: '' }
          ];
          sp.why = 'O primeiro ramo (' + x + ' ' + op + ' ' + g + ') apanha todos os valores do segundo (' + x + ' ' + op + ' ' + s +
            '), e só corre o primeiro ramo verdadeiro. A ordem das condições importa: a mais específica tem de vir primeiro.';
        }
        return sp;
      }
    },
    {
      id: 'cond.if.aninhado', cat: 'cond', concept: 'ifelif', level: 2,
      formats: ['mc', 'output', 'parsons'],
      desc: 'if dentro de if: a indentação decide a que if pertence o else (IF-5, IF-4).',
      gen: function (r, fmt) {
        var qt = r.quote();
        if (fmt === 'parsons') {
          var n = r.name('num'), v = r.int(-9, 30);
          var lines = [n + ' = int(input())', 'if ' + n + ' > 0:', I1 + 'if ' + n + ' % 2 == 0:', I2 + 'print(' + h.lit('positivo e par', qt) + ')',
            I1 + 'else:', I2 + 'print(' + h.lit('positivo e ímpar', qt) + ')', 'else:', I1 + 'print(' + h.lit('não positivo', qt) + ')'];
          return {
            prompt: 'Ordena as linhas para obter um programa que lê um inteiro e mostra se é positivo e par, positivo e ímpar, ou não positivo.',
            code: lines, inputs: [String(v)],
            parsons: { distractors: [{ of: 6, text: 'else ' + n + ' <= 0:', tag: 'IF-4' }], indentTag: 'IF-5', test: [] },
            why: 'O if da paridade fica dentro do if ' + n + ' > 0 (mais recuado), com o seu else ao mesmo nível. O else de fora não leva condição e apanha os não positivos.'
          };
        }
        var x = r.name('num'), y = r.name('num'), W = r.pick(WORDS3), want = r.pick([0, 0, 1, 1, 2]), cf = r.int(0, 2);
        var a = 0, b = 0, k = 0, ok = false, t1 = false, t2 = false;
        for (var tries = 0; tries < 60 && !ok; tries++) {
          a = r.int(1, 20); b = r.int(1, 20); k = r.int(2, 9);
          t1 = a > b; t2 = cf === 0 ? a % 2 === 0 : cf === 1 ? b > k : a - b > k;
          ok = want === 0 ? !t1 : want === 1 ? (t1 && !t2) : (t1 && t2);
        }
        if (!ok) return null;
        var c1 = r.chance(0.5) ? x + ' > ' + y : y + ' < ' + x;
        var c2 = cf === 0 ? x + ' % 2 == 0' : cf === 1 ? y + ' > ' + k : x + ' - ' + y + ' > ' + k;
        var P = [];
        for (var q = 0; q < 3; q++) P.push('print(' + h.lit(W[q], qt) + ')');
        var code = [x + ' = ' + a, y + ' = ' + b, 'if ' + c1 + ':', I1 + 'if ' + c2 + ':', I2 + P[0], I1 + 'else:', I2 + P[1]];
        if (fmt === 'output' || want === 0 || r.chance(0.6)) code.push(P[2]);
        var flat = code.slice();
        flat[5] = 'else:'; flat[6] = I1 + P[1];
        var got = !t1 ? 'nenhum dos dois prints de dentro' : t2 ? W[0] : W[1];
        return {
          code: code, prompt: ask(r, fmt), distractors: add([], alt(fmt, flat, 'IF-5')), fallback: [W[0], W[1], W[0] + '\n' + W[2], W[1] + '\n' + W[2]],
          why: 'O else está recuado ao nível do if de dentro, por isso pertence a esse if e só é testado quando ' + c1 + '. Com ' + x + ' = ' + a + ' e ' + y + ' = ' + b +
            ', ' + c1 + ' é ' + (t1 ? 'verdadeiro' : 'falso') + (t1 ? ' e ' + c2 + ' é ' + (t2 ? 'verdadeiro' : 'falso') : '') + ', por isso corre ' + got + '.'
        };
      }
    },
    {
      id: 'cond.if.oubool', cat: 'cond', concept: 'ifelif', level: 2,
      formats: ['mc', 'output', 'bug', 'explain'],
      desc: 'x == a or b é (x == a) or b, que conta sempre como verdadeiro (BO-1).',
      gen: function (r, fmt) {
        var qt = r.quote(), sk = (fmt === 'bug' || fmt === 'explain') ? r.int(0, 1) : r.int(0, 2), x, aL, bL, vL;
        var num = sk === 0 || (sk === 2 && r.chance(0.5));
        if (num) {
          x = r.name('num'); var ab = r.distinct(3, 1, 9); aL = String(ab[0]); bL = String(ab[1]); vL = String(ab[2]);
        } else {
          var S = r.pick([['resp', 's', 'S', 'n'], ['cor', 'azul', 'verde', 'vermelho'], ['letra', 'a', 'e', 'x'], ['opcao', 'sim', 'ok', 'nao']]);
          x = S[0]; r.reserve(x); aL = h.lit(S[1], qt); bL = h.lit(S[2], qt); vL = h.lit(S[3], qt);
        }
        var bShown = num ? bL : bL.slice(1, -1);
        var YN = r.pick([['entra', 'fica'], ['aceite', 'recusado'], ['continua', 'termina'], ['ok', 'erro'], ['sim', 'não']]);
        var cond = x + ' == ' + aL + ' or ' + bL, good = x + ' == ' + aL + ' or ' + x + ' == ' + bL, code, sp;
        var rule = 'O or liga duas expressões completas: ' + cond + ' é (' + x + ' == ' + aL + ') or ' + bL + '. Como ' + x + ' == ' + aL + ' é False, o resultado é ' +
          bShown + ', e ' + (num ? 'um número diferente de 0' : 'uma string não vazia') + ' conta como verdadeiro.';
        if (sk === 2) {
          code = [x + ' = ' + vL, 'print(' + cond + ')'];
          return {
            code: code, prompt: ask(r, fmt), distractors: [{ t: 'False', tag: 'BO-1' }], fallback: ['True', h.errText('TypeError')],
            why: rule + ' Por isso o print mostra ' + bShown + '.'
          };
        }
        code = [x + ' = ' + vL, 'if ' + cond + ':', I1 + 'print(' + h.lit(YN[0], qt) + ')', 'else:', I1 + 'print(' + h.lit(YN[1], qt) + ')'];
        sp = {
          code: code, prompt: ask(r, fmt), distractors: [{ t: YN[1], tag: 'BO-1' }], fallback: [YN[0] + '\n' + YN[1], h.errText('TypeError')],
          why: rule + ' Por isso o if entra sempre e aparece ' + YN[0] + '. Para testar os dois valores escreve-se ' + good + '.'
        };
        if (fmt === 'bug') {
          sp.prompt = 'Este programa devia mostrar ' + YN[0] + ' só quando ' + x + ' vale ' + aL + ' ou ' + bL + '. Em que linha está o erro?';
          sp.bug = { line: 1, fix: 'if ' + good + ':' };
        }
        if (fmt === 'explain') {
          sp.choices = [
            { t: 'Mostra sempre ' + YN[0] + ', seja qual for o valor de ' + x, ok: true },
            { t: 'Mostra ' + YN[0] + ' só quando ' + x + ' vale ' + aL + ' ou ' + bL, tag: 'BO-1' },
            { t: 'Dá erro, porque o or não pode ligar ' + (num ? 'números' : 'strings'), tag: '' },
            { t: 'Mostra sempre ' + YN[1], tag: '' }
          ];
        }
        return sp;
      }
    },
    {
      id: 'cond.if.sintaxe', cat: 'cond', concept: 'ifelif', level: 1,
      formats: ['traceback', 'bug'],
      desc: 'Erros de sintaxe em if/elif/else: else com condição, = em vez de ==, dois pontos e indentação.',
      gen: function (r, fmt) {
        var x = r.name('num'), qt = r.quote(), W = r.pick(WORDS3), A = r.int(5, 15), B = A - r.int(2, 4), v = r.int(0, 20);
        var base = [x + ' = ' + v, 'if ' + x + ' > ' + A + ':', I1 + 'print(' + h.lit(W[0], qt) + ')'];
        if (r.chance(0.6)) base.push('elif ' + x + ' > ' + B + ':', I1 + 'print(' + h.lit(W[1], qt) + ')');
        base.push('else:', I1 + 'print(' + h.lit(W[2], qt) + ')');
        if (r.chance(0.5)) base.push('print(' + h.lit('fim', qt) + ')');
        var iElse = base.length - (base[base.length - 1].charAt(0) === 'p' ? 3 : 2);
        var m = r.int(0, 4), bad = base.slice(), fixed = base.slice(), k, tag, why;
        var heads = [], bodies = [];
        for (var q = 1; q < base.length; q++) { if (/:$/.test(base[q])) heads.push(q); else if (base[q].charAt(0) === ' ') bodies.push(q); }
        if (m === 0) {
          k = iElse; bad[k] = 'else ' + x + ' <= ' + B + ':'; tag = 'IF-4';
          why = 'O else não leva condição: apanha todos os casos que sobram (para testar outra condição usa-se elif). O Python recusa a linha ' + (k + 1) + ' com SyntaxError antes de correr qualquer linha.';
        } else if (m === 1) {
          k = iElse; bad[k] = 'else if ' + x + ' <= ' + B + ':'; tag = 'IF-4';
          why = 'Em Python não existe else if: escreve-se elif, e o else fica sem condição. A linha ' + (k + 1) + ' dá SyntaxError e nada chega a correr.';
        } else if (m === 2) {
          k = 1; bad[k] = 'if ' + x + ' = ' + A + ':'; fixed[k] = 'if ' + x + ' == ' + A + ':'; tag = 'VA-1';
          why = 'Para comparar numa condição usa-se ==. Um só = é atribuição e, dentro do if, dá SyntaxError na linha 2, antes de o programa começar.';
        } else if (m === 3) {
          k = r.pick(heads); bad[k] = base[k].slice(0, -1); tag = 'PA-1';
          why = 'Os cabeçalhos if, elif e else terminam com dois pontos (:). Sem eles, o Python dá SyntaxError na linha ' + (k + 1) + ' e não corre nada.';
        } else {
          k = r.pick(bodies); bad[k] = h.trim(base[k]); tag = 'IF-5';
          why = 'O bloco de um if, elif ou else tem de estar indentado. A linha ' + (k + 1) + ' não tem recuo, por isso o Python dá IndentationError nessa linha.';
        }
        var ok = h.run(fixed);
        if (ok.fatal || ok.res.error) return null;
        var sp = { code: bad, prompt: ask(r, fmt), why: why };
        if (fmt === 'traceback') sp.distractors = [{ t: h.noErrText(ok.res.out), tag: tag }];
        else sp.bug = { line: k, fix: fixed[k] };
        return sp;
      }
    },
    // ======================= cond: while =======================
    {
      id: 'cond.while.conta', cat: 'cond', concept: 'while', level: 1,
      formats: ['count', 'mc', 'reverse'],
      desc: 'Quantas voltas dá um while com contador (WH-6, WH-2, WH-3).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), st = r.chance(0.7), w = r.word(2, 6), up = r.chance(0.6), a, b, k, op, t;
        var zero = fmt !== 'reverse' && r.chance(0.12);
        k = r.int(1, 3);
        if (up) { a = r.int(0, 3); b = a + r.int(4, 11); op = r.pick(['<', '<=']); } else { a = r.int(8, 15); b = r.int(0, 3); op = r.pick(['>', '>=']); }
        if (zero) { t = a; a = b; b = t; }
        var mode = fmt === 'count' ? 0 : r.int(0, 1);
        var body = fmt === 'count' ? 'print(' + h.lit(w, qt) + ')' : pseq(i, mode);
        var code = [i + ' = ' + a, 'while ' + i + ' ' + op + ' ' + b + ':', I1 + body, I1 + upd(st, i, up ? '+' : '-', k)];
        var test = function (z) { return op === '<' ? z < b : op === '<=' ? z <= b : op === '>' ? z > b : z >= b; };
        var vals = [], z = a;
        while (test(z) && vals.length < 50) { vals.push(z); z += up ? k : -k; }
        var opT = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }[op];
        var ds = [];
        add(ds, alt(fmt, set(code, 1, 'while ' + i + ' ' + opT + ' ' + b + ':'), 'WH-6'));
        if (!vals.length) { if (fmt === 'count') ds.push({ t: '1', tag: 'WH-3' }); else add(ds, alt(fmt, [code[0], body], 'WH-3')); }
        var sp = {
          code: code, mis: ['WH-2'], distractors: ds, prompt: ask(r, fmt),
          why: vals.length ? 'O ciclo corre enquanto ' + i + ' ' + op + ' ' + b + ': ' + i + ' toma os valores ' + listTxt(vals) + ', por isso o corpo corre ' + vals.length +
            ' vezes. Quando ' + i + ' chega a ' + z + ', a condição fica falsa e o ciclo termina.' :
            'A condição é testada antes da primeira volta: como ' + a + ' ' + op + ' ' + b + ' é falso logo de início, o corpo não corre nenhuma vez.'
        };
        if (fmt === 'count') {
          sp.prompt = r.pick(['Quantas vezes aparece ' + h.lit(w, "'") + ' no ecrã?', 'Quantas linhas aparecem no ecrã?', 'Quantas voltas dá este ciclo while?']);
        }
        if (fmt === 'reverse') {
          var last = vals[vals.length - 1];
          sp.choices = [
            { t: set(code, 1, 'while ' + i + ' ' + opT + ' ' + b + ':'), tag: 'WH-6' },
            { t: ['for ' + i + ' in ' + rg(a, last, up ? k : -k) + ':', I1 + body], tag: 'RG-1' },
            { t: [code[0], code[1], code[3], code[2]], tag: '' },
            { t: set(code, 0, i + ' = ' + (up ? a + 1 : a - 1)), tag: '' }
          ];
        }
        return sp;
      }
    },
    {
      id: 'cond.while.acum', cat: 'cond', concept: 'while', level: 2,
      formats: ['mc', 'output', 'trace', 'fill'],
      desc: 'while com acumulador ou contador: rastreio da variável de controlo (WH-2, WH-6).',
      gen: function (r, fmt) {
        var tr = fmt === 'trace', st = r.chance(0.7), sk = r.int(0, 3), code, op, cv, lim, trv, why, s, step, m;
        if (sk === 0) {
          var i = r.name('idx'), acc = r.name('acc');
          s = r.int(0, 3); step = r.pick([1, 2, 3]); op = r.pick(['<', '<=']);
          m = tr ? (op === '<' ? r.int(2, 3) : 2) : r.int(3, 5);
          lim = s + step * m + (tr ? 0 : r.int(0, step - 1));
          var body = [I1 + upd(st, acc, '+', i), I1 + upd(st, i, '+', step)], swapB = !tr && r.chance(0.3);
          if (swapB) body.reverse();
          code = [i + ' = ' + s, acc + ' = 0', 'while ' + i + ' ' + op + ' ' + lim + ':'].concat(body).concat(['print(' + acc + ', ' + i + ')']);
          cv = i; trv = [i, acc];
          var x0 = s, tot = 0, seen = [];
          while (op === '<' ? x0 < lim : x0 <= lim) { seen.push(x0); if (swapB) { x0 += step; tot += x0; } else { tot += x0; x0 += step; } }
          why = i + ' toma os valores ' + listTxt(seen) + ' dentro do ciclo; quando chega a ' + x0 + ', a condição ' + i + ' ' + op + ' ' + lim +
            ' fica falsa e o ciclo termina. ' + acc + ' acumula ' + (swapB ? 'os valores de ' + i + ' já atualizados' : 'esses valores') + ': ' + tot + '.';
        } else if (sk === 1) {
          var n = r.name('num'), ac2 = r.name('acc');
          step = r.int(2, 3); lim = r.int(0, 3); op = r.pick(['>', '>=']); m = tr ? 2 : r.int(3, 5);
          s = lim + step * m + r.int(0, step - 1);
          code = [n + ' = ' + s, ac2 + ' = 0', 'while ' + n + ' ' + op + ' ' + lim + ':', I1 + upd(st, ac2, '+', n), I1 + upd(st, n, '-', step), 'print(' + ac2 + ', ' + n + ')'];
          cv = n; trv = [n, ac2];
          var y0 = s, t1 = 0, seen1 = [];
          while (op === '>' ? y0 > lim : y0 >= lim) { seen1.push(y0); t1 += y0; y0 -= step; }
          why = n + ' desce ' + listTxt(seen1) + '; quando chega a ' + y0 + ', ' + n + ' ' + op + ' ' + lim + ' fica falso e o ciclo para. A soma desses valores é ' + t1 + '.';
        } else if (sk === 2) {
          var j = r.name('idx'), p = r.name('acc'), N = tr ? 3 : r.int(3, 6);
          op = r.pick(['<=', '<']); lim = op === '<=' ? N : N + 1;
          code = [j + ' = 1', p + ' = 1', 'while ' + j + ' ' + op + ' ' + lim + ':', I1 + upd(st, p, '*', j), I1 + upd(st, j, '+', 1), 'print(' + p + ')'];
          cv = j; trv = [j, p];
          var f = 1; for (var q = 2; q <= N; q++) f *= q;
          why = j + ' vai de 1 a ' + N + ' (com ' + j + ' = ' + (N + 1) + ' a condição ' + j + ' ' + op + ' ' + lim + ' já é falsa), e ' + p + ' multiplica esses valores: ' + f + '.';
        } else {
          var xv = r.name('num'), c = r.name('num'), mul = r.pick([2, 2, 3]), a = r.int(1, 5);
          lim = tr ? a * mul * mul + r.int(1, a * mul * (mul - 1)) : r.int(20, 100);
          op = '<';
          code = [xv + ' = ' + a, c + ' = 0', 'while ' + xv + ' < ' + lim + ':', I1 + (st ? xv + ' *= ' + mul : xv + ' = ' + xv + ' * ' + mul), I1 + upd(st, c, '+', 1), 'print(' + c + ', ' + xv + ')'];
          cv = xv; trv = [xv, c];
          var z = a, cc = 0, seen3 = [];
          while (z < lim) { z *= mul; cc++; seen3.push(z); }
          why = xv + ' passa por ' + listTxt(seen3) + '; o teste ' + xv + ' < ' + lim + ' só é feito no início de cada volta, por isso o ciclo para com ' + xv + ' = ' + z + ' e ' + c + ' = ' + cc + '.';
        }
        var opT = { '<': '<=', '<=': '<', '>': '>=', '>=': '>' }[op];
        var hdr = 'while ' + cv + ' ' + opT + ' ' + lim + ':';
        return {
          code: code, trace: trv, mis: ['WH-2'], blank: { line: 2 }, prompt: ask(r, fmt),
          distractors: fmt === 'fill' ? [{ t: hdr, tag: 'WH-6' }] : add([], alt(fmt, set(code, 2, hdr), 'WH-6')),
          why: why
        };
      }
    },
    {
      id: 'cond.while.corpo', cat: 'cond', concept: 'while', level: 1,
      formats: ['mc', 'output', 'count', 'trace'],
      desc: 'O corpo do while corre até ao fim mesmo quando a condição fica falsa a meio (WH-1).',
      gen: function (r, fmt) {
        var up = r.chance(0.6), i = r.name(up ? 'idx' : 'num'), st = r.chance(0.7), k = r.int(1, 3), a, b, cond;
        if (up) { a = r.int(0, 3); b = a + k * r.int(3, 5) - r.int(0, k - 1); cond = i + ' < ' + b; } else { a = r.int(5, 12); b = 0; cond = i + ' > 0'; }
        var mode = (fmt === 'count' || fmt === 'trace') ? 0 : r.int(0, 1);
        var code = [i + ' = ' + a, 'while ' + cond + ':', I1 + upd(st, i, up ? '+' : '-', k), I1 + pseq(i, mode)];
        var qt = r.quote();
        if (fmt !== 'count' && fmt !== 'trace' && r.chance(0.3)) code.push('print(' + h.lit('fim', qt) + ', ' + i + ')');
        var vals = [], z = a;
        while (up ? z < b : z > 0) { z += up ? k : -k; vals.push(z); }
        // WH-1: the student stops printing as soon as the condition turns false mid-body.
        var stop = [code[0], code[1], code[2], I1 + 'if not (' + cond + '):', I2 + 'break', code[3]].concat(code.slice(4));
        var sp = {
          code: code, trace: [i], mis: ['WH-2'], prompt: ask(r, fmt),
          distractors: add([], alt(fmt, stop, 'WH-1')),
          why: 'A condição só é testada no início de cada volta; uma volta começada corre até ao fim. Por isso ' + i + ' ainda é mostrado com ' + z +
            ', o valor que torna ' + cond + ' falso. Valores mostrados: ' + listTxt(vals) + '.'
        };
        if (fmt === 'count') sp.prompt = r.pick(['Quantas linhas aparecem no ecrã?', 'Quantos números aparecem no ecrã?', 'Quantas vezes corre o print(' + i + ')?']);
        return sp;
      }
    },
    {
      id: 'cond.while.infinito', cat: 'cond', concept: 'while', level: 2,
      formats: ['concept', 'bug'],
      desc: 'Ciclos que nunca terminam: a variável da condição não muda, afasta-se do fim ou salta-o (WH-7, ER-8).',
      gen: function (r, fmt) {
        var i = r.name('idx'), a = r.int(0, 3), b = a + r.int(3, 6), f = fmt === 'bug' ? r.int(1, 2) : r.int(0, 2), code, ch, why, seq;
        var P = r.pick(['O que acontece quando corres este programa?', 'Quando corres este código, o que acontece?', 'Descreve o que acontece ao correr este programa.']);
        if (f === 0) {
          seq = h.range(a, b).join(', ');
          code = [i + ' = ' + a, 'while ' + i + ' < ' + b + ':', I1 + 'print(' + i + ')'];
          ch = [
            { t: 'Mostra ' + a + ' sem parar: ' + i + ' nunca muda, por isso a condição nunca fica falsa', ok: true },
            { t: 'Mostra ' + seq + ' e termina', tag: 'WH-7' },
            { t: 'Mostra alguns valores e depois o Python para com uma mensagem de erro', tag: 'ER-8' },
            { t: 'Mostra ' + a + ' uma vez e termina', tag: '' }
          ];
          why = 'No while és tu que mudas a variável da condição dentro do corpo. Aqui ' + i + ' fica sempre em ' + a + ', a condição nunca fica falsa e o programa corre para sempre, sem dar erro.';
        } else if (f === 1) {
          code = [i + ' = ' + b, 'while ' + i + ' > ' + a + ':', I1 + 'print(' + i + ')', I1 + i + ' += 1'];
          ch = [
            { t: 'Mostra ' + b + ', ' + (b + 1) + ', ' + (b + 2) + ', … sem parar: ' + i + ' afasta-se de ' + a + ' e o ciclo nunca termina', ok: true },
            { t: 'Mostra ' + h.range(b, a, -1).join(', ') + ' e termina', tag: 'WH-7' },
            { t: 'O Python deteta o ciclo infinito e mostra um erro', tag: 'ER-8' },
            { t: 'Não mostra nada', tag: '' }
          ];
          why = 'A condição ' + i + ' > ' + a + ' só fica falsa se ' + i + ' descer, mas o corpo faz ' + i + ' += 1. O ciclo nunca termina; um ciclo infinito não dá erro, fica a correr.';
        } else {
          if ((b - a) % 2 === 0) b += 1;
          code = [i + ' = ' + a, 'while ' + i + ' != ' + b + ':', I1 + 'print(' + i + ')', I1 + i + ' += 2'];
          ch = [
            { t: 'Nunca termina: ' + i + ' passa por cima de ' + b + ' sem nunca lhe ser igual', ok: true },
            { t: 'Mostra ' + h.range(a, b, 2).join(', ') + ' e termina', tag: 'WH-6' },
            { t: 'Dá erro quando ' + i + ' passa ' + b, tag: 'ER-8' },
            { t: 'Mostra ' + h.range(a, b + 1, 2).join(', ') + ', ' + b + ' e termina', tag: '' }
          ];
          why = i + ' vai de 2 em 2 a partir de ' + a + ', por isso nunca vale ' + b + ' e a condição ' + i + ' != ' + b + ' nunca fica falsa. O programa corre para sempre, sem mensagem de erro.';
        }
        if (fmt === 'concept') return { prompt: P, code: code, choices: ch, why: why };
        if (f === 1) {
          return {
            prompt: 'Este programa devia mostrar os números de ' + b + ' até ' + (a + 1) + ', a descer, mas nunca termina. Em que linha está o erro?',
            code: code, bug: { line: 3, fix: I1 + i + ' -= 1' },
            why: 'Para a condição ' + i + ' > ' + a + ' ficar falsa, ' + i + ' tem de descer: a linha 4 devia ser ' + i + ' -= 1. Um ciclo infinito não dá erro; encontra-se a ler o código.'
          };
        }
        return {
          prompt: 'Este programa devia mostrar os números de ' + a + ' a ' + (b - 1) + ', de 2 em 2, mas nunca termina. Em que linha está o erro?',
          code: code, bug: { line: 1, fix: 'while ' + i + ' < ' + b + ':' },
          why: 'Com passos de 2, ' + i + ' salta o ' + b + ', por isso ' + i + ' != ' + b + ' nunca fica falso. A condição da linha 2 devia ser ' + i + ' < ' + b + '.'
        };
      }
    },
    {
      id: 'cond.while.sentinela', cat: 'cond', concept: 'while', level: 2,
      formats: ['mc', 'output', 'trace', 'parsons'],
      desc: 'Ler valores com input() até a um valor de paragem; o valor de paragem não é processado (WH-2, IF-2).',
      gen: function (r, fmt) {
        var n = r.name('num'), S = r.pick([0, -1]), cnt = fmt === 'trace' ? r.int(2, 3) : r.int(2, 4);
        var kind = fmt === 'parsons' ? 'soma' : r.pick(['soma', 'conta', 'maior', 'pares']);
        var acc = r.name(kind === 'soma' ? 'acc' : 'num'), st = r.chance(0.7);
        var xs = [];
        for (var q = 0; q < cnt; q++) xs.push(r.int(1, 20));
        var inputs = [];
        for (q = 0; q < cnt; q++) inputs.push(String(xs[q]));
        inputs.push(String(S));
        var body;
        if (kind === 'soma') body = [upd(st, acc, '+', n)];
        else if (kind === 'conta') body = [upd(st, acc, '+', 1)];
        else if (kind === 'maior') body = ['if ' + n + ' > ' + acc + ':', I1 + acc + ' = ' + n];
        else body = ['if ' + n + ' % 2 == 0:', I1 + upd(st, acc, '+', 1)];
        var proc = function (vals) {
          var t = 0;
          for (var u = 0; u < vals.length; u++) {
            if (kind === 'soma') t += vals[u]; else if (kind === 'conta') t += 1;
            else if (kind === 'maior') { if (vals[u] > t) t = vals[u]; } else if (vals[u] % 2 === 0) t += 1;
          }
          return t;
        };
        var rd = n + ' = int(input())', sk = fmt === 'parsons' || fmt === 'trace' ? 0 : r.int(0, 1), code;
        if (sk === 0) code = [acc + ' = 0', rd, 'while ' + n + ' != ' + S + ':'].concat(h.indent(body, 1)).concat([I1 + rd, 'print(' + acc + ')']);
        else code = [acc + ' = 0', 'while True:', I1 + rd, I1 + 'if ' + n + ' == ' + S + ':', I2 + 'break'].concat(h.indent(body, 1)).concat(['print(' + acc + ')']);
        var good = proc(xs), bad = proc(xs.concat([S]));
        var what = { soma: 'somado', conta: 'contado', maior: 'comparado', pares: 'contado' }[kind];
        var sp = {
          code: code, inputs: inputs, trace: [n, acc], prompt: ask(r, fmt, inputs),
          distractors: bad !== good ? [{ t: String(bad), tag: 'WH-2' }] : [], fallback: [String(xs[xs.length - 1]), String(good + 1)],
          why: 'O ciclo para assim que lê ' + S + ': esse valor só serve de sinal de paragem e não chega a ser ' + what + '. Com ' + xs.join(', ') + ', o resultado é ' + good + '.'
        };
        if (fmt === 'parsons') {
          sp.prompt = 'Ordena as linhas para obter um programa que lê inteiros até aparecer o ' + S + ' e mostra a soma dos números lidos (sem contar o ' + S + ').';
          sp.parsons = { distractors: [{ of: 2, text: 'if ' + n + ' != ' + S + ':', tag: 'IF-2' }], indentTag: 'AC-3', test: [] };
          sp.why = 'Lê-se o primeiro valor antes do ciclo; o while repete enquanto o valor for diferente de ' + S + ', soma-o e lê o seguinte no fim do corpo. O print fica depois do ciclo.';
        }
        return sp;
      }
    },
    {
      id: 'cond.while.digitos', cat: 'cond', concept: 'while', level: 3,
      formats: ['mc', 'output', 'trace', 'self'],
      desc: 'Programas completos com while: algarismos, número invertido, Collatz e mdc por subtrações.',
      gen: function (r, fmt) {
        var tr = fmt === 'trace', st = r.chance(0.7), sk = tr ? r.pick([0, 0, 3]) : r.int(0, 3), code, trv, why, v, z;
        if (fmt === 'self') {
          var SELF = [
            { p: 'Escreve à mão um programa que lê um inteiro positivo n (com input) e mostra quantos algarismos tem, usando um ciclo while.',
              s: ['n = int(input())', 'c = 0', 'while n > 0:', '    c += 1', '    n = n // 10', 'print(c)'],
              c: ['int(input()) para ler o número', 'Contador a 0 antes do while', 'Condição n > 0 com dois pontos', 'n = n // 10 dentro do ciclo (senão nunca termina)', 'print depois do ciclo, sem recuo'] },
            { p: 'Escreve à mão um programa que lê um inteiro positivo n e mostra a soma dos seus algarismos, usando um ciclo while.',
              s: ['n = int(input())', 'soma = 0', 'while n > 0:', '    soma += n % 10', '    n = n // 10', 'print(soma)'],
              c: ['soma = 0 antes do ciclo', 'n % 10 dá o último algarismo', 'n // 10 retira o último algarismo', 'print depois do ciclo'] },
            { p: 'Escreve à mão um programa que lê um inteiro positivo n e mostra o número com os algarismos pela ordem inversa (por exemplo, 123 dá 321).',
              s: ['n = int(input())', 'inv = 0', 'while n > 0:', '    inv = inv * 10 + n % 10', '    n = n // 10', 'print(inv)'],
              c: ['inv = 0 antes do ciclo', 'inv * 10 + n % 10 acrescenta um algarismo à direita', 'n // 10 dentro do ciclo', 'print(inv) depois do ciclo'] },
            { p: 'Escreve à mão um programa que lê dois inteiros positivos a e b e mostra o máximo divisor comum, subtraindo o menor ao maior até ficarem iguais.',
              s: ['a = int(input())', 'b = int(input())', 'while a != b:', '    if a > b:', '        a = a - b', '    else:', '        b = b - a', 'print(a)'],
              c: ['Condição a != b', 'if/else dentro do while, com mais recuo', 'Subtrair sempre o menor ao maior', 'print depois do ciclo'] }
          ];
          var S0 = SELF[r.int(0, SELF.length - 1)];
          return { prompt: S0.p, sol: S0.s, checklist: S0.c, why: 'Padrão do while: preparar as variáveis antes, mudar dentro do corpo a variável da condição e mostrar o resultado depois do ciclo.' };
        }
        if (sk === 0) {
          var n = r.name('num'), c = r.name('num'), s2 = r.name('acc'), both = !tr && r.chance(0.5);
          v = tr ? r.int(10, 999) : r.int(100, 99999);
          var dv = st ? n + ' //= 10' : n + ' = ' + n + ' // 10';
          code = [n + ' = ' + v, c + ' = 0'];
          if (both) code.push(s2 + ' = 0');
          code.push('while ' + n + ' > 0:', I1 + upd(st, c, '+', 1));
          if (both) code.push(I1 + upd(st, s2, '+', n + ' % 10'));
          code.push(I1 + dv, 'print(' + c + (both ? ', ' + s2 : '') + ')');
          trv = [n, c];
          var ds = String(v).split(''), sd = 0;
          for (z = 0; z < ds.length; z++) sd += +ds[z];
          why = 'Cada volta retira o último algarismo (' + n + ' // 10) e soma 1 a ' + c + (both ? ' e o algarismo (' + n + ' % 10) a ' + s2 : '') + '. ' + v + ' tem ' + ds.length +
            ' algarismos' + (both ? ', que somam ' + sd : '') + '; quando ' + n + ' chega a 0, a condição fica falsa e o ciclo termina.';
        } else if (sk === 1) {
          var m = r.name('num'), inv = r.pick(['inv', 'invertido', 'rev']);
          r.reserve(inv);
          v = r.int(12, 9876);
          code = [m + ' = ' + v, inv + ' = 0', 'while ' + m + ' > 0:', I1 + inv + ' = ' + inv + ' * 10 + ' + m + ' % 10', I1 + (st ? m + ' //= 10' : m + ' = ' + m + ' // 10'), 'print(' + inv + ')'];
          trv = [m, inv];
          why = 'Em cada volta, ' + m + ' % 10 é o último algarismo e passa para a direita de ' + inv + '; ' + m + ' // 10 retira-o. Para ' + v + ', ' + inv + ' fica ' +
            parseInt(String(v).split('').reverse().join(''), 10) + ' (zeros à esquerda não contam).';
        } else if (sk === 2) {
          var x = r.name('num'), cc = r.name('num');
          v = r.pick([3, 5, 6, 8, 10, 12, 16, 20, 32, 40, 64]);
          code = [x + ' = ' + v, cc + ' = 0', 'while ' + x + ' != 1:', I1 + 'if ' + x + ' % 2 == 0:', I2 + x + ' = ' + x + ' // 2', I1 + 'else:', I2 + x + ' = 3 * ' + x + ' + 1',
            I1 + upd(st, cc, '+', 1), 'print(' + cc + ')'];
          trv = [x, cc];
          var y = v, steps = [];
          while (y !== 1) { y = y % 2 === 0 ? y / 2 : 3 * y + 1; steps.push(y); }
          why = x + ' passa por ' + steps.join(', ') + ': são ' + steps.length + ' voltas. Quando ' + x + ' chega a 1, a condição ' + x + ' != 1 fica falsa e o ciclo termina.';
        } else {
          var A = r.name('num'), B = r.name('num'), g, xa, xb, cnt = 99, tries = 0;
          while ((cnt > (tr ? 6 : 9) || cnt < 2) && tries++ < 30) {
            g = r.int(1, 6); xa = r.int(1, 5); xb = r.int(1, 5);
            var p1 = xa, p2 = xb; cnt = 0;
            if (xa === xb || (function (u, w) { while (w) { var t = w; w = u % w; u = t; } return u; })(xa, xb) !== 1) { cnt = 99; continue; }
            while (p1 !== p2) { if (p1 > p2) p1 -= p2; else p2 -= p1; cnt++; }
          }
          if (cnt > (tr ? 6 : 9) || cnt < 2) return null;
          var va = g * xa, vb = g * xb, pb = !tr && r.chance(0.5);
          code = [A + ' = ' + va, B + ' = ' + vb, 'while ' + A + ' != ' + B + ':', I1 + 'if ' + A + ' > ' + B + ':', I2 + upd(st, A, '-', B), I1 + 'else:', I2 + upd(st, B, '-', A),
            'print(' + A + (pb ? ', ' + B : '') + ')'];
          trv = [A, B];
          why = 'Em cada volta subtrai-se o menor ao maior, até os dois ficarem iguais (' + cnt + ' voltas). Então ' + A + ' != ' + B + ' fica falso e ' + A + ' guarda o máximo divisor comum de ' +
            va + ' e ' + vb + ', que é ' + g + '.';
        }
        return { code: code, trace: trv, mis: ['WH-2'], prompt: ask(r, fmt), why: why };
      }
    },
    // ======================= cond: break / continue =======================
    {
      id: 'cond.break.for', cat: 'cond', concept: 'breakcont', level: 2,
      formats: ['mc', 'output', 'count', 'fill'],
      desc: 'break termina o ciclo (não só o if) logo que a condição se verifica (WH-4).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), st = r.chance(0.7), sk = fmt === 'count' ? r.pick([0, 1, 3, 4]) : r.int(0, 4);
        var mode = r.int(0, 1), code, brk, why, mis = ['RG-1'], a, b, k, L, t;
        if (sk === 0) {
          L = r.int(10, 60);
          code = ['for ' + i + ' in range(1, 10):', I1 + 'if ' + i + ' * ' + i + ' > ' + L + ':', I2 + 'break', I1 + pseq(i, mode)]; brk = 2;
          t = 1; while (t * t <= L) t++;
          why = 'Quando ' + i + ' chega a ' + t + ', ' + t + ' * ' + t + ' = ' + (t * t) + ' passa ' + L + ' e o break termina logo o ciclo: o print dessa volta e os valores seguintes já não correm.';
        } else if (sk === 1) {
          k = r.int(3, 7); a = r.int(1, 5); if (a % k === 0) a += 1;
          b = a + r.int(k + 1, k + 6);
          code = ['for ' + i + ' in range(' + a + ', ' + b + '):', I1 + 'if ' + i + ' % ' + k + ' == 0:', I2 + 'break', I1 + pseq(i, mode)]; brk = 2;
          t = a; while (t % k !== 0) t++;
          why = 'O primeiro múltiplo de ' + k + ' a partir de ' + a + ' é ' + t + ': aí o break termina o ciclo inteiro (não só o if), e esse valor já não é mostrado.';
        } else if (sk === 2) {
          var s = r.name('acc'), n = r.int(9, 12);
          L = r.int(8, 30);
          code = [s + ' = 0', 'for ' + i + ' in range(1, ' + n + '):', I1 + upd(st, s, '+', i), I1 + 'if ' + s + ' > ' + L + ':', I2 + 'break', 'print(' + i + ', ' + s + ')']; brk = 4;
          var tt = 0; t = 0; while (tt <= L) { t++; tt += t; }
          why = s + ' vai acumulando 1 + 2 + …; com ' + i + ' = ' + t + ', ' + s + ' = ' + tt + ' passa ' + L + ' e o break termina o ciclo. Depois do ciclo, ' + i + ' e ' + s + ' guardam esses valores.';
        } else if (sk === 3) {
          var x = r.name('num');
          a = r.int(1, 5); k = r.int(2, 4); L = a + k * r.int(2, 5) + r.int(0, k - 1);
          code = [x + ' = ' + a, 'while True:', I1 + 'if ' + x + ' > ' + L + ':', I2 + 'break', I1 + pseq(x, mode), I1 + upd(st, x, '+', k)]; brk = 3;
          mis = ['WH-2'];
          var vv = h.range(a, L + 1, k);
          why = 'while True repete sem fim; quem termina o ciclo é o break, quando ' + x + ' > ' + L + '. Antes disso são mostrados ' + listTxt(vv) + '.';
        } else {
          a = r.int(0, 4); t = a + r.int(2, 5); b = t + r.int(2, 5);
          code = ['for ' + i + ' in range(' + a + ', ' + b + '):', I1 + pseq(i, mode), I1 + 'if ' + i + ' == ' + t + ':', I2 + 'break']; brk = 3;
          if (fmt !== 'count' && fmt !== 'fill' && r.chance(0.4)) code.push('print(' + h.lit('fim', qt) + ')');
          why = 'O print vem antes do teste, por isso ' + t + ' ainda é mostrado; logo a seguir o break termina o ciclo e os valores até ' + (b - 1) + ' já não são percorridos.';
        }
        var counter = mode === 1 ? ntok : nl;
        var noBrk = code.slice(0, brk - 1).concat(code.slice(brk + 1));
        var sp = {
          code: code, mis: mis, blank: { line: brk }, prompt: ask(r, fmt), why: why,
          distractors: fmt === 'fill' ? [{ t: 'continue', tag: 'WH-4' }] : add([], alt(fmt, set(code, brk, I2 + 'continue'), 'WH-4', counter)),
          fallback: sk === 3 ? [] : fb(noBrk)
        };
        if (fmt === 'count') { sp.count = counter; sp.prompt = r.pick(['Quantos números aparecem no ecrã?', 'Quantas vezes corre o print(' + (sk === 3 ? 'x' : i).replace('x', sk === 3 ? code[0].split(' ')[0] : i) + ')?']); }
        return sp;
      }
    },
    {
      id: 'cond.continue', cat: 'cond', concept: 'breakcont', level: 2,
      formats: ['mc', 'output', 'trace', 'count'],
      desc: 'continue salta o resto da volta e passa à seguinte; não termina o ciclo (WH-5).',
      gen: function (r, fmt) {
        var tr = fmt === 'trace', st = r.chance(0.7), sk = tr ? r.pick([2, 3]) : fmt === 'count' ? r.pick([1, 3]) : r.int(0, 3);
        var mode = r.int(0, 1), code, cl, trv, why, mis, k, a, b, n, t;
        if (sk === 0) {
          var x = r.name('num'), par = r.int(0, 1);
          n = r.int(6, 10);
          code = [x + ' = ' + n, 'while ' + x + ' > 0:', I1 + upd(st, x, '-', 1), I1 + 'if ' + x + ' % 2 == ' + par + ':', I2 + 'continue', I1 + pseq(x, 1)]; cl = 4;
          trv = [x]; mis = ['WH-2'];
          why = 'Quando ' + x + ' % 2 == ' + par + ', o continue salta o print e volta ao teste do while; o ciclo continua até ' + x + ' chegar a 0. Só aparecem os ' +
            (par === 0 ? 'ímpares' : 'pares') + ' de ' + (n - 1) + ' para baixo.';
        } else if (sk === 1) {
          var i = r.name('idx');
          a = r.int(0, 4); b = a + r.int(5, 8); k = r.int(2, 4);
          var byEq = r.chance(0.35); t = r.int(a + 1, b - 2);
          code = ['for ' + i + ' in range(' + a + ', ' + b + '):', I1 + 'if ' + (byEq ? i + ' == ' + t : i + ' % ' + k + ' == 0') + ':', I2 + 'continue', I1 + pseq(i, mode)]; cl = 2;
          trv = [i]; mis = ['RG-1'];
          why = 'O continue salta só o resto da volta em que ' + (byEq ? i + ' == ' + t : i + ' é múltiplo de ' + k) + '; o for passa ao valor seguinte e vai até ' + (b - 1) + '.';
        } else if (sk === 2) {
          var j = r.name('idx'), s = r.name('acc');
          n = tr ? 4 : r.int(5, 9); k = r.int(2, 3);
          code = [s + ' = 0', 'for ' + j + ' in range(1, ' + n + '):', I1 + 'if ' + j + ' % ' + k + ' == 0:', I2 + 'continue', I1 + upd(st, s, '+', j), 'print(' + s + ')']; cl = 3;
          trv = [j, s]; mis = ['RG-1'];
          var kept = [];
          for (t = 1; t < n; t++) if (t % k !== 0) kept.push(t);
          why = 'Nas voltas em que ' + j + ' é múltiplo de ' + k + ', o continue salta a soma; nas outras soma-se ' + j + '. Somam-se ' + listTxt(kept) + ': ' + sum(kept) + '.';
        } else {
          var y = r.name('idx');
          n = tr ? r.int(4, 5) : r.int(5, 8); t = r.int(2, n - 1);
          code = [y + ' = 0', 'while ' + y + ' < ' + n + ':', I1 + upd(st, y, '+', 1), I1 + 'if ' + y + ' == ' + t + ':', I2 + 'continue', I1 + pseq(y, tr ? 0 : mode)]; cl = 4;
          trv = [y]; mis = ['WH-2'];
          why = 'O aumento de ' + y + ' vem antes do continue, por isso o ciclo avança sempre. Com ' + y + ' == ' + t + ' o print é saltado e o while volta ao teste; aparecem os valores de 1 a ' + n + ' exceto ' + t + '.';
        }
        var counter = mode === 1 && sk !== 2 ? ntok : nl;
        var noC = code.slice(0, cl - 1).concat(code.slice(cl + 1));
        var sp = {
          code: code, trace: trv, mis: mis, prompt: ask(r, fmt), why: why,
          distractors: add([], alt(fmt, set(code, cl, I2 + 'break'), 'WH-5', counter)), fallback: fb(noC)
        };
        if (fmt === 'count') { sp.count = counter; sp.prompt = r.pick(['Quantos números aparecem no ecrã?', 'Quantos valores mostra este programa?']); }
        return sp;
      }
    },
    {
      id: 'cond.break.aninhado', cat: 'cond', concept: 'breakcont', level: 3,
      formats: ['mc', 'output', 'count'],
      desc: 'break dentro de dois ciclos só termina o mais interno (WH-4).',
      gen: function (r, fmt) {
        var i = r.name('idx'), j = r.name('idx'), qt = r.quote(), a = r.int(2, 3), b = r.int(3, 4), cf = r.int(0, 2), cond, L = 0;
        if (cf === 0) cond = j + ' == ' + r.int(1, b - 1);
        else if (cf === 1) cond = j + ' > ' + i;
        else { L = r.int(2, a + b - 2); cond = i + ' + ' + j + ' >= ' + L; }
        var fim = h.lit('fim', qt);
        var loops = ['for ' + i + ' in range(' + a + '):', I1 + 'for ' + j + ' in range(' + b + '):', I2 + 'if ' + cond + ':', I3 + 'break', I2 + 'print(' + i + ', ' + j + ')'];
        var code = loops.concat(fmt === 'count' ? [] : ['print(' + fim + ')']);
        r.reserve('corre');
        var fn = ['def corre():'].concat(h.indent(set(loops, 3, I3 + 'return'), 1)).concat(['corre()']).concat(fmt === 'count' ? [] : ['print(' + fim + ')']);
        var counter = linesNot('fim'), ds = [];
        add(ds, alt(fmt, fn, 'WH-4', counter));
        add(ds, alt(fmt, set(code, 3, I3 + 'continue'), 'WH-4', counter));
        var sp = {
          code: code, mis: ['RG-1'], distractors: ds, prompt: ask(r, fmt),
          why: 'O break só termina o ciclo mais interno, o de ' + j + ': o ciclo de ' + i + ' continua com o valor seguinte e o ' + j + ' recomeça em 0. Por isso há linhas para todos os valores de ' + i +
            ' de 0 a ' + (a - 1) + ' em que o ' + j + ' chega a ser mostrado.'
        };
        if (fmt === 'count') { sp.count = counter; sp.prompt = r.pick(['Quantas vezes corre o print(' + i + ', ' + j + ')?', 'Quantas linhas aparecem no ecrã?']); }
        return sp;
      }
    },
    {
      id: 'cond.if.ciclo', cat: 'cond', concept: 'ifelif', level: 3,
      formats: ['mc', 'output', 'trace'],
      desc: 'Cadeia if/elif dentro de um for: contadores e variante tipo FizzBuzz (IF-1, IF-6).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), st = r.chance(0.7), tr = fmt === 'trace', sk = tr ? 0 : r.int(0, 2), code, why;
        var PQ = r.pick([[2, 3], [3, 5], [2, 5], [3, 4]]);
        if (r.chance(0.5)) PQ = [PQ[1], PQ[0]];
        var p = PQ[0], q = PQ[1], pq = p * q / (p % q === 0 || q % p === 0 ? Math.min(p, q) : 1);
        if (sk === 0) {
          var A = r.name('num'), B = r.name('num'), len = tr ? 3 : r.int(5, 9), x0 = r.int(1, 8);
          code = [A + ' = 0', B + ' = 0', 'for ' + i + ' in range(' + x0 + ', ' + (x0 + len) + '):', I1 + 'if ' + i + ' % ' + p + ' == 0:', I2 + upd(st, A, '+', 1),
            I1 + 'elif ' + i + ' % ' + q + ' == 0:', I2 + upd(st, B, '+', 1), 'print(' + A + ', ' + B + ')'];
          var ca = 0, cb = 0, both = [];
          for (var u = x0; u < x0 + len; u++) { if (u % p === 0) { ca++; if (u % q === 0) both.push(u); } else if (u % q === 0) cb++; }
          why = 'Para cada ' + i + ' de ' + x0 + ' a ' + (x0 + len - 1) + ' corre só o primeiro ramo verdadeiro: múltiplos de ' + p + ' contam em ' + A + ' (' + ca + '), e só os restantes múltiplos de ' + q +
            ' contam em ' + B + ' (' + cb + ')' + (both.length ? '; ' + both.join(', ') + ' é múltiplo dos dois mas só conta em ' + A : '') + '.';
          return { code: code, trace: [i, A, B], mis: ['IF-1', 'RG-1'], prompt: ask(r, fmt), why: why };
        }
        var WW = r.pick([['pim', 'pam'], ['tic', 'tac'], ['Fizz', 'Buzz'], ['ping', 'pong']]), w12 = WW[0] + WW[1];
        var ln = r.int(5, 8), mult = pq * r.int(1, 2), x1 = Math.max(1, mult - r.int(0, ln - 1));
        var hdr = 'for ' + i + ' in range(' + x1 + ', ' + (x1 + ln) + '):';
        var pl = function (w) { return I2 + 'print(' + h.lit(w, qt) + ')'; };
        var right = [hdr, I1 + 'if ' + i + ' % ' + pq + ' == 0:', pl(w12), I1 + 'elif ' + i + ' % ' + p + ' == 0:', pl(WW[0]), I1 + 'elif ' + i + ' % ' + q + ' == 0:', pl(WW[1]),
          I1 + 'else:', I2 + 'print(' + i + ')'];
        if (sk === 1) {
          code = right;
          why = 'Em cada volta só corre o primeiro ramo verdadeiro. Os múltiplos de ' + pq + ' mostram ' + w12 + ' e não chegam aos ramos de ' + p + ' e ' + q + ', porque esse teste vem primeiro.';
          return { code: code, mis: ['IF-1', 'RG-1'], prompt: ask(r, fmt), why: why };
        }
        code = [hdr, I1 + 'if ' + i + ' % ' + p + ' == 0:', pl(WW[0]), I1 + 'elif ' + i + ' % ' + q + ' == 0:', pl(WW[1]), I1 + 'elif ' + i + ' % ' + pq + ' == 0:', pl(w12),
          I1 + 'else:', I2 + 'print(' + i + ')'];
        why = 'Os múltiplos de ' + pq + ' também são múltiplos de ' + p + ', e o ramo de ' + p + ' vem primeiro: como só corre o primeiro ramo verdadeiro, ' + w12 +
          ' nunca aparece. A ordem das condições importa.';
        return { code: code, mis: ['IF-1', 'RG-1'], distractors: add([], alt(fmt, right, 'IF-6')), prompt: ask(r, fmt), why: why };
      }
    },
    // ======================= range: fim exclusivo =======================
    {
      id: 'range.fim.seq', cat: 'range', concept: 'range-fim', level: 1,
      formats: ['mc', 'output', 'reverse', 'fill', 'count'],
      desc: 'Valores gerados por range(n), range(a, b) e range(a, b, c): o fim não entra (RG-1, RG-2).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), sk = r.int(0, 2), a = 0, b, c = 1;
        if (sk === 0) b = r.int(3, 7);
        else if (sk === 1) { a = r.int(1, 5); b = a + r.int(3, 7); } else { a = r.int(0, 5); c = r.int(2, 4); b = a + r.int(6, 14); }
        var vals = h.range(a, b, c), last = vals[vals.length - 1], R = sk === 0 ? rg(b) : rg(a, b, c);
        var mode = fmt === 'count' ? r.int(0, 2) : r.pick([0, 1, 1, 2]);
        var tup = (fmt === 'mc' || fmt === 'output' || fmt === 'reverse') && r.chance(0.2);
        var code = tup ? ['print(tuple(' + R + '))'] : ['for ' + i + ' in ' + R + ':', I1 + pseq(i, mode)];
        if (!tup && fmt !== 'count' && r.chance(0.2)) code.push('print(' + h.lit('fim', qt) + ')');
        var head = function (R2) { return tup ? 'print(tuple(' + R2 + '))' : 'for ' + i + ' in ' + R2 + ':'; };
        var rg1 = sk === 0 ? rg(b - 1) : rg(a, sk === 1 ? b - 1 : last, c);
        var ds = [];
        if (sk === 0) add(ds, alt(fmt, set(code, 0, head(rg(1, b + 1))), 'RG-2', ntok));
        var sp = {
          code: code, mis: ['RG-1'], distractors: ds, blank: { line: 0 }, prompt: ask(r, fmt),
          why: R + ' gera ' + vals.join(', ') + ': começa em ' + a + (c > 1 ? ', avança de ' + c + ' em ' + c : '') + ' e para antes de ' + b + ', que nunca entra.'
        };
        if (fmt === 'fill') sp.distractors = [{ t: head(rg1), tag: 'RG-1' }];
        if (fmt === 'reverse') {
          sp.choices = [
            { t: set(code, 0, head(rg1)), tag: 'RG-1' },
            { t: set(code, 0, head(sk === 0 ? rg(1, b + 1) : rg(a + 1, b + 1, c))), tag: sk === 0 ? 'RG-2' : '' },
            { t: set(code, 0, head(rg(a, b + c, c))), tag: '' }
          ];
        }
        if (fmt === 'count') { sp.count = ntok; sp.prompt = r.pick(['Quantos números aparecem no ecrã?', 'Quantas vezes corre o corpo do ciclo?', 'Quantos valores mostra este programa?']); }
        return sp;
      }
    },
    {
      id: 'range.fim.len', cat: 'range', concept: 'range-fim', level: 1,
      formats: ['mc', 'output', 'count'],
      desc: 'Quantos valores tem um range: b − a com passo 1, menos com passo maior (RG-1).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), st = r.chance(0.7), sk = fmt === 'count' ? 3 : r.int(0, 2);
        var a = r.int(0, 4), c = r.pick([1, 2, 3, 4]), b = a + r.int(5, 15), code, R = rg(a, b, c);
        if (sk === 1) { a = 0; c = 1; b = r.int(3, 12); R = rg(b); }
        var vals = h.range(a, b, c), n = vals.length;
        if (sk === 0 || sk === 1) {
          code = r.chance(0.6) ? ['print(len(' + R + '))'] : [i + ' = ' + R, 'print(len(' + i + '))'];
        } else if (sk === 2) {
          var cn = r.name('num');
          code = [cn + ' = 0', 'for ' + i + ' in ' + R + ':', I1 + upd(st, cn, '+', 1), 'print(' + cn + ')'];
        } else {
          var w = r.word(2, 6);
          code = ['for ' + i + ' in ' + R + ':', I1 + 'print(' + h.lit(w, qt) + ')'];
        }
        var sp = {
          code: code, mis: ['RG-1'], fallback: [String(b - a), String(b - a + 1), String(n + 1)], prompt: ask(r, fmt),
          why: R + ' gera ' + vals.join(', ') + ': são ' + n + ' valores, porque o ' + b + ' nunca entra' + (c === 1 ? ' (com passo 1, são ' + b + ' − ' + a + ' = ' + n + ')' : '') + '.'
        };
        if (fmt === 'count') sp.prompt = r.pick(['Quantas vezes aparece ' + h.lit(w, "'") + ' no ecrã?', 'Quantas linhas aparecem no ecrã?', 'Quantas voltas dá este ciclo for?']);
        return sp;
      }
    },
    {
      id: 'range.fim.soma', cat: 'range', concept: 'range-fim', level: 1,
      formats: ['mc', 'output', 'trace', 'fill', 'explain', 'parsons', 'self'],
      desc: 'Soma com for e range: que valores entram na soma (RG-1, VA-4).',
      gen: function (r, fmt) {
        var acc = r.name('acc'), i = r.name('idx'), st = r.chance(0.7), tr = fmt === 'trace';
        if (fmt === 'self') {
          var V = r.int(0, 2), sol, pr, chk;
          if (V === 0) {
            pr = 'Escreve à mão um programa que lê um inteiro n (com input) e mostra a soma 1 + 2 + … + n, usando um ciclo for e range.';
            sol = ['n = int(input())', 'soma = 0', 'for i in range(1, n + 1):', '    soma += i', 'print(soma)'];
          } else if (V === 1) {
            pr = 'Escreve à mão um programa que lê um inteiro n e mostra a soma dos números pares de 2 até n (inclusive), usando range com passo.';
            sol = ['n = int(input())', 'soma = 0', 'for i in range(2, n + 1, 2):', '    soma += i', 'print(soma)'];
          } else {
            pr = 'Escreve à mão um programa que lê dois inteiros a e b (a ≤ b) e mostra a soma de todos os inteiros de a a b, incluindo os dois.';
            sol = ['a = int(input())', 'b = int(input())', 'soma = 0', 'for i in range(a, b + 1):', '    soma += i', 'print(soma)'];
          }
          chk = ['int(input()) para ler os valores como inteiros', 'soma = 0 antes do ciclo', 'Fim do range com + 1, porque o fim não entra', 'soma += i dentro do ciclo, com recuo', 'print depois do ciclo, sem recuo'];
          return { prompt: pr, sol: sol, checklist: chk, why: 'Padrão acumulador: inicializar antes do ciclo, atualizar dentro e mostrar depois. Para incluir o último valor, o fim do range é esse valor + 1.' };
        }
        var sk = (fmt === 'explain' || fmt === 'parsons') ? 0 : r.int(0, 2), code, fl, vals, why, rgl, a, b, N, k = 1;
        if (sk === 0) {
          a = r.int(1, 4); b = a + (tr ? r.int(2, 3) : r.int(3, 6)); vals = h.range(a, b);
          code = [acc + ' = 0', 'for ' + i + ' in ' + rg(a, b) + ':', I1 + upd(st, acc, '+', i), 'print(' + acc + ')']; fl = 1;
          rgl = 'for ' + i + ' in ' + rg(a, b - 1) + ':';
          why = rg(a, b) + ' gera ' + vals.join(', ') + ': o ' + b + ' não entra. A soma é ' + sum(vals) + '.';
        } else if (sk === 1) {
          var n = r.name('num');
          N = tr ? r.int(2, 3) : r.int(4, 8); vals = h.range(1, N + 1);
          code = [n + ' = ' + N, acc + ' = 0', 'for ' + i + ' in range(1, ' + n + ' + 1):', I1 + upd(st, acc, '+', i), 'print(' + acc + ')']; fl = 2;
          rgl = 'for ' + i + ' in range(1, ' + n + '):';
          why = 'range(1, ' + n + ' + 1) é range(1, ' + (N + 1) + '): gera ' + vals.join(', ') + '. O + 1 serve para incluir o ' + N + '. A soma é ' + sum(vals) + '.';
        } else {
          N = tr ? r.int(3, 4) : r.int(4, 8); k = r.int(2, 5); vals = h.range(1, N);
          code = [acc + ' = 0', 'for ' + i + ' in range(1, ' + N + '):', I1 + upd(st, acc, '+', i + ' * ' + k), 'print(' + acc + ')']; fl = 1;
          rgl = 'for ' + i + ' in range(1, ' + (N - 1) + '):';
          why = i + ' toma os valores ' + vals.join(', ') + ' (o ' + N + ' não entra) e soma-se ' + i + ' * ' + k + ' em cada volta: ' + (sum(vals) * k) + '.';
        }
        var sp = { code: code, trace: [i, acc], mis: ['RG-1'], blank: { line: fl }, prompt: ask(r, fmt), why: why };
        if (fmt === 'fill') sp.distractors = [{ t: rgl, tag: 'RG-1' }];
        if (fmt === 'explain') {
          sp.choices = [
            { t: 'Mostra a soma dos inteiros de ' + a + ' a ' + (b - 1), ok: true },
            { t: 'Mostra a soma dos inteiros de ' + a + ' a ' + b, tag: 'RG-1' },
            { t: 'Mostra cada inteiro de ' + a + ' a ' + (b - 1) + ', um por linha', tag: 'AC-3' },
            { t: 'Mostra o último valor de ' + i + ', ' + (b - 1), tag: 'VA-4' }
          ];
        }
        if (fmt === 'parsons') {
          sp.prompt = 'Ordena as linhas para obter um programa que mostra a soma dos inteiros de ' + a + ' a ' + (b - 1) + '.';
          sp.parsons = {
            distractors: [{ of: 1, text: rgl, tag: 'RG-1' }, { of: 2, text: acc + ' = ' + i, tag: 'VA-4' }],
            indentTag: 'AC-3', test: []
          };
          sp.why = 'O acumulador começa a 0 antes do ciclo, ' + rg(a, b) + ' percorre ' + a + ' a ' + (b - 1) + ' (o ' + b + ' não entra), soma-se dentro do ciclo e mostra-se depois.';
        }
        return sp;
      }
    },
    // ======================= range: passo negativo =======================
    {
      id: 'range.neg.seq', cat: 'range', concept: 'rangeneg', level: 2,
      formats: ['mc', 'output', 'reverse', 'fill', 'count'],
      desc: 'range a descer: o início é maior, o passo é negativo e o fim continua de fora (RG-1, RG-3).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), sk = r.int(0, 3), a, b, c = 1;
        if (sk === 0) { c = r.int(2, 3); a = r.int(0, 3); b = a + c * r.int(3, 5) + (r.chance(0.5) ? 0 : r.int(1, c - 1)); }
        else if (sk === 1) { b = r.int(3, 7); a = 0; }
        else if (sk === 2) { b = r.int(3, 6); a = -1; }
        else { b = r.int(5, 12); a = b - r.int(3, 6); }
        var vals = h.range(b, a, -c), last = vals[vals.length - 1], R = rg(b, a, -c);
        var mode = fmt === 'count' ? r.int(0, 1) : r.pick([0, 1, 1, 2]);
        var code = ['for ' + i + ' in ' + R + ':', I1 + pseq(i, mode)];
        if (fmt !== 'count' && r.chance(0.2)) code.push('print(' + h.lit('fim', qt) + ')');
        var hd = function (R2) { return 'for ' + i + ' in ' + R2 + ':'; };
        var ds = [];
        // RG-3: the count-down reaches the end value even off the step lattice.
        if ((b - a) % c !== 0) add(ds, alt(fmt, set(code, 0, hd(h.repr(vals.concat([a])))), 'RG-3', ntok));
        var sp = {
          code: code, mis: ['RG-1'], distractors: ds, blank: { line: 0 }, prompt: ask(r, fmt),
          why: R + ' começa em ' + b + ' e desce de ' + c + ' em ' + c + ' enquanto o valor for maior do que ' + a + ': dá ' + vals.join(', ') +
            '. Com passo negativo, o fim (' + a + ') continua a não entrar.'
        };
        if (fmt === 'fill') sp.distractors = [{ t: hd(rg(b, a)), tag: 'RG-3' }, { t: hd(rg(b, last, -c)), tag: 'RG-1' }];
        if (fmt === 'reverse') {
          sp.choices = [
            { t: set(code, 0, hd(rg(b, a))), tag: 'RG-3' },
            { t: set(code, 0, hd(rg(b, last, -c))), tag: 'RG-1' },
            { t: set(code, 0, hd(rg(last, b + 1, c))), tag: '' },
            { t: set(code, 0, hd(rg(b - c, a - c, -c))), tag: '' }
          ];
        }
        if (fmt === 'count') { sp.count = ntok; sp.prompt = r.pick(['Quantos números aparecem no ecrã?', 'Quantas vezes corre o corpo do ciclo?']); }
        return sp;
      }
    },
    {
      id: 'range.neg.vazio', cat: 'range', concept: 'rangeneg', level: 2,
      formats: ['mc', 'output', 'count', 'concept'],
      desc: 'range vazio: range(10, 0), range(0, 10, -1), range(5, 5); o for corre zero vezes, sem erro (RG-3, RG-4).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), st = r.chance(0.7), e = fmt === 'concept' ? r.int(0, 2) : r.pick([0, 0, 1, 1, 2, 3]), a, b, c, R, why;
        if (e === 0) { a = r.int(0, 3); b = a + r.int(3, 6); R = rg(b, a); why = 'Sem passo, o range conta para cima (passo 1): de ' + b + ' a subir nunca se chega a ' + a + ', por isso ' + R + ' está vazio e o corpo não corre.'; }
        else if (e === 1) { a = r.int(0, 3); b = a + r.int(3, 8); c = r.int(1, 2); R = rg(a, b, -c); why = 'Com passo negativo e início menor do que o fim, ' + R + ' fica vazio: o for corre zero vezes, sem erro.'; }
        else if (e === 2) { a = r.int(2, 9); R = rg(a, a); why = R + ' não tem valores: começa em ' + a + ' e para antes de ' + a + '. O for corre zero vezes.'; }
        else { b = r.int(4, 8); a = r.int(0, 2); R = rg(b, a, -1); why = R + ' desce de ' + b + ' até ' + (a + 1) + ': o fim ' + a + ' não entra.'; }
        if (fmt === 'concept') {
          var P = 'Quantas vezes corre o corpo do ciclo for ' + i + ' in ' + R + '?', ch;
          if (e === 0) ch = [{ t: 'Nenhuma: o range fica vazio', ok: true }, { t: (b - a) + ' vezes, a contar de ' + b + ' para baixo', tag: 'RG-3' },
            { t: 'Dá erro, porque o início é maior do que o fim', tag: 'RG-4' }, { t: 'Uma vez', tag: '' }];
          else if (e === 1) ch = [{ t: 'Nenhuma: com passo negativo e início menor do que o fim, o range fica vazio', ok: true },
            { t: 'Infinitas vezes, sempre a descer', tag: 'RG-4' }, { t: 'Dá erro, porque o passo é negativo', tag: 'RG-4' }, { t: Math.ceil((b - a) / c) + ' vezes', tag: '' }];
          else ch = [{ t: 'Nenhuma: ' + R + ' não tem valores', ok: true }, { t: 'Uma vez, com ' + i + ' = ' + a, tag: 'RG-1' },
            { t: 'Dá erro, porque o início e o fim são iguais', tag: '' }, { t: a + ' vezes', tag: '' }];
          return { prompt: P, code: null, choices: ch, why: why };
        }
        var acc = fmt === 'mc' && r.chance(0.35), code, cn = r.name('num');
        if (acc) code = [cn + ' = 0', 'for ' + i + ' in ' + R + ':', I1 + upd(st, cn, '+', 1), 'print(' + cn + ')'];
        else code = ['for ' + i + ' in ' + R + ':', I1 + 'print(' + i + ')', 'print(' + h.lit('fim', qt) + ')'];
        var fl = acc ? 1 : 0, counter = linesNot('fim'), ds = [];
        var hd = function (R2) { return 'for ' + i + ' in ' + R2 + ':'; };
        if (e === 0) add(ds, alt(fmt, set(code, fl, hd(rg(b, a, -1))), 'RG-3', counter));
        if (e === 1 && fmt === 'mc') ds.push({ t: h.errText('ValueError'), tag: 'RG-4' });
        var sp = { code: code, mis: ['RG-1'], distractors: ds, prompt: ask(r, fmt), why: why };
        if (fmt === 'count') { sp.count = counter; sp.prompt = r.pick(['Quantas vezes corre o corpo do ciclo for?', 'Quantos números aparecem no ecrã antes de fim?']); }
        return sp;
      }
    },
    // ======================= range: variável do for =======================
    {
      id: 'range.var.depois', cat: 'range', concept: 'for-var', level: 2,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Depois do for, a variável fica com o último valor dado; com range vazio, nem chega a ser criada (RG-6).',
      gen: function (r, fmt) {
        var i = r.name('idx'), acc = r.name('acc'), qt = r.quote(), st = r.chance(0.7), sk = fmt === 'traceback' ? 4 : r.int(0, 3), code, why, ds = [], a, b, c, last, v0;
        if (sk === 0) {
          a = r.int(0, 4); b = a + r.int(3, 7); last = b - 1;
          code = [acc + ' = 0', 'for ' + i + ' in ' + rg(a, b) + ':', I1 + upd(st, acc, '+', i), 'print(' + acc + ', ' + i + ')'];
          add(ds, alt(fmt, set(code, 3, 'print(' + acc + ', ' + b + ')'), 'RG-6'));
          why = 'A soma usa ' + h.range(a, b).join(', ') + '. No fim do for, ' + i + ' fica com o último valor que recebeu, ' + last + '; o ' + b + ' nunca chega a ser dado a ' + i + '.';
        } else if (sk === 1) {
          var cn = r.name('num');
          a = r.int(0, 4); c = r.int(2, 3); b = a + r.int(6, 12); last = h.range(a, b, c).pop();
          code = [cn + ' = 0', 'for ' + i + ' in ' + rg(a, b, c) + ':', I1 + upd(st, cn, '+', 1), 'print(' + cn + ', ' + i + ')'];
          add(ds, alt(fmt, set(code, 3, 'print(' + cn + ', ' + b + ')'), 'RG-6'));
          why = rg(a, b, c) + ' dá ' + h.range(a, b, c).join(', ') + ': o ciclo corre ' + h.range(a, b, c).length + ' vezes e ' + i + ' termina no último valor, ' + last + ', não em ' + b + '.';
        } else if (sk === 2) {
          v0 = r.int(20, 99); b = r.int(3, 6); last = b - 1;
          code = [i + ' = ' + v0, 'for ' + i + ' in ' + rg(b) + ':', I1 + pseq(i, 0), 'print(' + h.lit('fim', qt) + ', ' + i + ')'];
          add(ds, alt(fmt, set(code, 3, 'print(' + h.lit('fim', qt) + ', ' + b + ')'), 'RG-6'));
          why = 'O for volta a atribuir ' + i + ' em cada volta, por isso o ' + v0 + ' perde-se logo. No fim, ' + i + ' fica com o último valor de ' + rg(b) + ', que é ' + last + '.';
        } else {
          v0 = r.int(20, 99); a = r.int(0, 3); b = a + r.int(3, 6);
          code = [i + ' = ' + v0, 'for ' + i + ' in ' + rg(b, a) + ':', I1 + pseq(i, 0), 'print(' + i + ')'];
          add(ds, alt(fmt, set(code, 1, 'for ' + i + ' in ' + rg(b, a, -1) + ':'), 'RG-3'));
          add(ds, alt(fmt, set(code, 3, 'print(' + a + ')'), 'RG-6'));
          why = rg(b, a) + ' está vazio (sem passo negativo não desce), por isso o for não corre e não muda ' + i + ': continua ' + v0 + '.';
        }
        if (sk === 4) {
          a = r.int(0, 3); b = a + r.int(3, 6);
          code = ['for ' + i + ' in ' + rg(b, a) + ':', I1 + 'print(' + i + ')', 'print(' + h.lit('fim', qt) + ')', 'print(' + i + ')'];
          add(ds, alt(fmt, set(code, 0, 'for ' + i + ' in ' + rg(b, a, -1) + ':'), 'RG-3'));
          ds.push({ t: h.noErrText('fim\n' + a), tag: 'RG-6' });
          why = rg(b, a) + ' está vazio, por isso o corpo nunca corre e ' + i + ' nunca recebe valor. Na linha 4, ' + i + ' não existe: NameError.';
        }
        return { code: code, mis: ['RG-1'], distractors: ds, prompt: ask(r, fmt), why: why };
      }
    },
    {
      id: 'range.var.reatrib', cat: 'range', concept: 'for-var', level: 3,
      formats: ['mc', 'output', 'trace', 'count'],
      desc: 'Mudar a variável do for dentro do corpo não altera a volta seguinte (RG-5).',
      gen: function (r, fmt) {
        var i = r.name('idx'), tr = fmt === 'trace', st = r.chance(0.7), sk = fmt === 'count' ? r.pick([0, 2]) : tr ? r.int(0, 2) : r.int(0, 3), code, why, n, a, b, k;
        if (sk === 0) {
          n = tr ? 3 : r.int(3, 5); var big = r.int(10, 50);
          code = ['for ' + i + ' in ' + rg(n) + ':', I1 + 'print(' + i + ')', I1 + i + ' = ' + big];
          if (fmt !== 'count' && r.chance(0.5)) code.push('print(' + i + ')');
          why = 'No início de cada volta, o for dá a ' + i + ' o valor seguinte de ' + rg(n) + ', seja o que for que o corpo lhe tenha feito: aparecem ' + h.range(n).join(', ') + '.' +
            (code.length > 3 ? ' Depois do ciclo, ' + i + ' fica com a última atribuição, ' + big + '.' : '');
        } else if (sk === 1) {
          a = r.int(1, 3); b = a + (tr ? 3 : r.int(3, 5));
          code = ['for ' + i + ' in ' + rg(a, b) + ':', I1 + (st ? i + ' *= 2' : i + ' = ' + i + ' * 2'), I1 + pseq(i, tr ? 0 : 1)];
          var dbl = []; for (var u = a; u < b; u++) dbl.push(2 * u);
          why = 'O corpo duplica ' + i + ', mas na volta seguinte o for volta a dar-lhe o próximo valor de ' + rg(a, b) + '. Aparecem ' + dbl.join(', ') + '.';
        } else if (sk === 2) {
          a = r.int(0, 2); b = a + (tr ? 3 : r.int(4, 6)); k = r.int(2, 4);
          code = ['for ' + i + ' in ' + rg(a, b) + ':', I1 + 'if ' + i + ' % 2 == 0:', I2 + upd(st, i, '+', k), I1 + 'print(' + i + ')'];
          why = 'Quando ' + i + ' é par soma-se ' + k + ' antes do print, mas isso não salta valores do range: o for continua com ' + i + ' + 1 do range, não do valor alterado.';
        } else {
          var s = r.name('acc');
          n = r.int(3, 5);
          code = [s + ' = 0', 'for ' + i + ' in ' + rg(n) + ':', I1 + upd(st, i, '+', 1), I1 + upd(st, s, '+', i), 'print(' + s + ')'];
          why = 'Em cada volta ' + i + ' recebe 0, 1, …, ' + (n - 1) + ' do range e o corpo soma-lhe 1, por isso somam-se 1 a ' + n + ': ' + (n * (n + 1) / 2) + '. Mudar ' + i + ' não altera a volta seguinte.';
        }
        var sp = { code: code, trace: [i], mis: ['RG-5', 'RG-1'], prompt: ask(r, fmt), why: why };
        if (fmt === 'count') sp.prompt = r.pick(['Quantas linhas aparecem no ecrã?', 'Quantas vezes corre o print(' + i + ')?']);
        return sp;
      }
    },
    {
      id: 'range.var.equiv', cat: 'range', concept: 'for-var', level: 2,
      formats: ['reverse', 'explain', 'mc', 'fill', 'concept'],
      desc: 'for com range e o while equivalente: quem faz avançar a variável e onde para (RG-1, WH-6, WH-7).',
      gen: function (r, fmt) {
        var i = r.name('idx'), st = r.chance(0.7);
        if (fmt === 'concept') {
          var Q = r.int(0, 1);
          if (Q === 0) {
            return {
              prompt: 'Qual é a diferença fundamental entre for e while?', code: null,
              choices: [
                { t: 'O for percorre os valores de uma sequência; o while repete enquanto a condição for verdadeira', ok: true },
                { t: 'São iguais: os dois fazem avançar sozinhos a variável da condição', tag: 'WH-7' },
                { t: 'O while percorre uma sequência fixa e o for só repete com condições', tag: '' },
                { t: 'O for só funciona com range', tag: '' }
              ],
              why: 'O for percorre uma sequência (por exemplo, um range) e dá à variável cada valor; o while só testa a condição, e quem muda a variável és tu, no corpo.'
            };
          }
          return {
            prompt: 'No ciclo for ' + i + ' in range(…), quem faz avançar ' + i + ' para o valor seguinte?', code: null,
            choices: [
              { t: 'O próprio for: em cada volta dá a ' + i + ' o valor seguinte do range', ok: true },
              { t: 'Uma linha ' + i + ' += 1 no corpo do ciclo', tag: 'RG-5' },
              { t: 'Ninguém: ' + i + ' fica sempre no primeiro valor', tag: '' },
              { t: 'O range, que soma 1 a ' + i + ' só no fim do ciclo', tag: '' }
            ],
            why: 'No for, é o próprio ciclo que dá a ' + i + ' o próximo valor da sequência no início de cada volta; no while é o corpo que tem de mudar a variável.'
          };
        }
        var a = r.int(0, 4), c = r.pick([1, 2, 3]), m = r.int(3, 5), b = a + c * m, mode = r.int(0, 1);
        var vals = h.range(a, b, c), args = c === 1 ? a + ', ' + b : a + ', ' + b + ', ' + c;
        var F = ['for ' + i + ' in range(' + args + '):', I1 + pseq(i, mode)];
        var W = [i + ' = ' + a, 'while ' + i + ' < ' + b + ':', I1 + pseq(i, mode), I1 + upd(st, i, '+', c)];
        var WLE = set(W, 1, 'while ' + i + ' <= ' + b + ':');
        var FR1 = set(F, 0, 'for ' + i + ' in ' + rg(a, b - c, c) + ':');
        var why = 'O while começa com ' + i + ' = ' + a + ', testa ' + i + ' < ' + b + ' e soma ' + c + ' no fim de cada volta: percorre ' + vals.join(', ') +
          ', tal como range(' + args + '). O ' + b + ' fica de fora nos dois casos.';
        if (fmt === 'reverse') {
          var useF = r.chance(0.5);
          return {
            code: useF ? F : W, prompt: ask(r, fmt), why: why,
            choices: [{ t: WLE, tag: 'WH-6' }, { t: FR1, tag: 'RG-1' }, { t: [W[0], W[1], W[3], W[2]], tag: '' }, { t: set(F, 0, 'for ' + i + ' in ' + rg(a, b + 1, c) + ':'), tag: '' }]
          };
        }
        if (fmt === 'explain') {
          return {
            code: W, prompt: ask(r, fmt), why: why,
            choices: [
              { t: 'Faz o mesmo que for ' + i + ' in range(' + args + '): ' + h.trim(F[1]), ok: true },
              { t: 'Faz o mesmo que for ' + i + ' in ' + rg(a, b - c, c) + ': ' + h.trim(F[1]), tag: 'RG-1' },
              { t: 'Faz o mesmo que for ' + i + ' in ' + rg(a, b + 1, c) + ': ' + h.trim(F[1]), tag: 'WH-6' },
              { t: 'Faz o mesmo que for ' + i + ' in ' + rg(a + c, b + c, c) + ': ' + h.trim(F[1]), tag: '' }
            ]
          };
        }
        return {
          code: W, mis: ['WH-2'], blank: { line: 1 }, prompt: ask(r, fmt), why: why,
          distractors: fmt === 'fill' ? [{ t: 'while ' + i + ' <= ' + b + ':', tag: 'WH-6' }] : add([], alt(fmt, WLE, 'WH-6'))
        };
      }
    },
    // ======================= range: acumuladores =======================
    {
      id: 'range.acum.produto', cat: 'range', concept: 'acum', level: 2,
      formats: ['mc', 'output', 'trace', 'fill', 'bug', 'parsons', 'self'],
      desc: 'Produto acumulado (fatorial, potência): começa em 1 e inicializa-se fora do ciclo (AC-2, AC-1).',
      gen: function (r, fmt) {
        var p = r.name('acc'), i = r.name('idx'), st = r.chance(0.7), tr = fmt === 'trace';
        if (fmt === 'self') {
          var V = r.int(0, 1);
          return V === 0 ? {
            prompt: 'Escreve à mão um programa que lê um inteiro n (com input) e mostra o fatorial de n, isto é, 1 × 2 × … × n, usando um ciclo for.',
            sol: ['n = int(input())', 'produto = 1', 'for i in range(1, n + 1):', '    produto *= i', 'print(produto)'],
            checklist: ['Produto iniciado a 1 (com 0 dava sempre 0)', 'Inicialização antes do ciclo, não dentro', 'range(1, n + 1) para incluir o n', 'produto *= i dentro do ciclo', 'print depois do ciclo'],
            why: 'No produto, o valor inicial é 1, o elemento neutro da multiplicação; o fim do range é n + 1 para o n entrar.'
          } : {
            prompt: 'Escreve à mão um programa que lê dois inteiros b e e (e ≥ 0) e mostra b elevado a e, sem usar **, multiplicando num ciclo for.',
            sol: ['b = int(input())', 'e = int(input())', 'p = 1', 'for i in range(e):', '    p = p * b', 'print(p)'],
            checklist: ['p = 1 antes do ciclo', 'range(e) dá exatamente e voltas', 'p = p * b dentro do ciclo', 'print depois do ciclo'],
            why: 'range(e) dá e voltas e cada volta multiplica por b; começando em 1, o resultado é b elevado a e (e com e = 0 dá 1).'
          };
        }
        var sk = fmt === 'parsons' ? 0 : r.int(0, 2), code, il, fl, val, desc, n, why;
        if (sk === 0) {
          n = r.name('num'); var N = tr ? 3 : r.int(3, 6);
          code = [n + ' = ' + N, p + ' = 1', 'for ' + i + ' in range(1, ' + n + ' + 1):', I1 + upd(st, p, '*', i), 'print(' + p + ')']; il = 1; fl = 2;
          val = 1; for (var u = 2; u <= N; u++) val *= u;
          desc = 'o fatorial de ' + N; why = p + ' começa em 1 e é multiplicado por ' + h.range(1, N + 1).join(', ') + ': ' + N + '! = ' + val + '.';
        } else if (sk === 1) {
          var base = r.int(2, 5), e = tr ? 3 : r.int(2, 5);
          code = [p + ' = 1', 'for ' + i + ' in ' + rg(e) + ':', I1 + upd(st, p, '*', base), 'print(' + p + ')']; il = 0; fl = 1;
          val = Math.pow(base, e); desc = base + ' elevado a ' + e;
          why = rg(e) + ' dá ' + e + ' voltas e cada uma multiplica ' + p + ' por ' + base + ': começando em 1, fica ' + val + '.';
        } else {
          var a = r.int(2, 3), b = a + (tr ? 3 : r.int(2, 4));
          code = [p + ' = 1', 'for ' + i + ' in ' + rg(a, b) + ':', I1 + upd(st, p, '*', i), 'print(' + p + ')']; il = 0; fl = 1;
          val = 1; for (var w = a; w < b; w++) val *= w;
          desc = 'o produto ' + h.range(a, b).join(' × '); why = p + ' começa em 1 e multiplica ' + h.range(a, b).join(', ') + ' (o ' + b + ' não entra): ' + val + '.';
        }
        var zero = set(code, il, p + ' = 0');
        var inside = code.slice(0, il).concat(code.slice(il + 1, fl + 1)).concat([I1 + p + ' = 1']).concat(code.slice(fl + 1));
        var ds = [];
        add(ds, alt(fmt, zero, 'AC-2'));
        add(ds, alt(fmt, inside, 'AC-1'));
        var sp = { code: code, trace: [i, p], mis: ['RG-1'], blank: { line: il }, distractors: ds, prompt: ask(r, fmt), why: why + ' Começar em 0 dava sempre 0.' };
        if (fmt === 'fill') sp.distractors = [{ t: p + ' = 0', tag: 'AC-2' }];
        if (fmt === 'bug') {
          if (r.chance(0.6)) {
            sp.code = zero; sp.bug = { line: il, fix: p + ' = 1' };
            sp.prompt = 'Este programa devia mostrar ' + desc + ' (' + val + '), mas mostra 0. Em que linha está o erro?';
            sp.why = 'O produto começa em 0, e 0 vezes qualquer número dá 0. O valor inicial de um produto é 1, o elemento neutro da multiplicação.';
          } else {
            var wrong = h.run(inside);
            if (wrong.fatal || wrong.res.error) return null;
            sp.code = inside; sp.bug = { line: fl - (il < fl ? 0 : 1) };
            sp.bug.line = indexOfLine(inside, I1 + p + ' = 1');
            sp.prompt = 'Este programa devia mostrar ' + desc + ' (' + val + '), mas mostra ' + wrong.res.out + '. Em que linha está o erro?';
            sp.why = p + ' = 1 está dentro do ciclo, por isso o produto volta a 1 em cada volta e só fica a última multiplicação. A inicialização faz-se uma vez, antes do for.';
          }
        }
        if (fmt === 'parsons') {
          sp.prompt = 'Ordena as linhas para obter um programa que mostra o fatorial de ' + code[0].split(' = ')[1] + '.';
          sp.parsons = { distractors: [{ of: 1, text: p + ' = 0', tag: 'AC-2' }, { of: 2, text: 'for ' + i + ' in range(1, ' + n + '):', tag: 'RG-1' }], indentTag: 'AC-3', test: [] };
        }
        return sp;
      }
    },
    {
      id: 'range.acum.conta', cat: 'range', concept: 'acum', level: 2,
      formats: ['mc', 'output', 'count', 'trace'],
      desc: 'Contadores, somas condicionais e strings acumuladas; print dentro ou fora do ciclo (AC-1, AC-3).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), tr = fmt === 'trace', st = r.chance(0.7), sk = fmt === 'count' ? 2 : tr ? r.pick([0, 1]) : r.int(0, 3);
        var code, il, why, acc, a, b, k, n, trv;
        if (sk === 0) {
          acc = r.name('num'); a = r.int(1, 5); b = a + (tr ? 4 : r.int(6, 12)); k = r.int(2, 4);
          code = [acc + ' = 0', 'for ' + i + ' in ' + rg(a, b) + ':', I1 + 'if ' + i + ' % ' + k + ' == 0:', I2 + upd(st, acc, '+', 1), 'print(' + acc + ')']; il = 0;
          var mm = []; for (var u = a; u < b; u++) if (u % k === 0) mm.push(u);
          why = 'Contam-se os múltiplos de ' + k + ' em ' + rg(a, b) + ' (o ' + b + ' não entra): ' + listTxt(mm) + ', ou seja, ' + mm.length + '.';
        } else if (sk === 1) {
          acc = r.name('str'); n = tr ? 3 : r.int(3, 6); k = r.int(1, 3);
          var pre = r.chance(0.3), term = k === 1 ? 'str(' + i + ')' : 'str(' + i + ' * ' + k + ')';
          code = [acc + ' = ' + h.lit('', qt), 'for ' + i + ' in ' + rg(n) + ':', I1 + (pre ? acc + ' = ' + term + ' + ' + acc : (st ? acc + ' += ' + term : acc + ' = ' + acc + ' + ' + term)), 'print(' + acc + ')']; il = 0;
          var parts = []; for (var w = 0; w < n; w++) parts.push(String(w * k));
          if (pre) parts.reverse();
          why = acc + ' começa vazia e, em cada volta, junta ' + term + (pre ? ' à esquerda' : ' à direita') + ': fica ' + h.lit(parts.join(''), "'") + '. Uma string acumulada começa em \'\'.';
        } else if (sk === 2) {
          acc = r.name('acc'); a = r.int(1, 4); b = a + r.int(3, 5);
          var inside = fmt === 'count' ? r.chance(0.7) : r.chance(0.5);
          code = [acc + ' = 0', 'for ' + i + ' in ' + rg(a, b) + ':', I1 + upd(st, acc, '+', i), (inside ? I1 : '') + 'print(' + acc + ')']; il = 0;
          why = inside ? 'O print está recuado, dentro do ciclo, por isso mostra o valor de ' + acc + ' em cada volta (' + (b - a) + ' linhas).' :
            'O print está ao nível do for, por isso corre uma vez, depois do ciclo, e mostra só o total: ' + sum(h.range(a, b)) + '.';
        } else {
          acc = r.name('acc'); n = r.int(5, 10); var par = r.int(0, 1);
          code = [acc + ' = 0', 'for ' + i + ' in ' + rg(1, n) + ':', I1 + 'if ' + i + ' % 2 == ' + par + ':', I2 + upd(st, acc, '+', i), 'print(' + acc + ')']; il = 0;
          var sel = []; for (var z = 1; z < n; z++) if (z % 2 === par) sel.push(z);
          why = 'Somam-se só os ' + (par ? 'ímpares' : 'pares') + ' de ' + rg(1, n) + ': ' + listTxt(sel) + ' = ' + sum(sel) + '. O acumulador começa a 0 antes do ciclo.';
        }
        trv = [i, acc];
        var last = code[code.length - 1], tog = set(code, code.length - 1, last.charAt(0) === ' ' ? h.trim(last) : I1 + last);
        var inLoop = code.slice(1, 2).concat([I1 + code[0]]).concat(code.slice(2));
        var ds = [];
        add(ds, alt(fmt, inLoop, 'AC-1'));
        if (sk !== 1) add(ds, alt(fmt, tog, 'AC-3'));
        var sp = { code: code, trace: trv, mis: ['RG-1'], distractors: ds, prompt: ask(r, fmt), why: why };
        if (fmt === 'count') sp.prompt = r.pick(['Quantas linhas aparecem no ecrã?', 'Quantas vezes corre o print(' + acc + ')?']);
        return sp;
      }
    },
    {
      id: 'range.acum.aninhado', cat: 'range', concept: 'acum', level: 3,
      formats: ['mc', 'output', 'count'],
      desc: 'Ciclos for encaixados: quantas vezes corre o corpo de dentro e o que acumula (AC-1, RG-1).',
      gen: function (r, fmt) {
        var i = r.name('idx'), j = r.name('idx'), st = r.chance(0.7), code, why, c, a, b, n, sk;
        if (fmt === 'count') {
          sk = r.int(0, 2); a = r.int(2, 4); b = r.int(2, 4); n = r.int(3, 5);
          var hd2 = sk === 0 ? ['for ' + i + ' in ' + rg(a) + ':', I1 + 'for ' + j + ' in ' + rg(b) + ':'] :
            sk === 1 ? ['for ' + i + ' in ' + rg(1, n) + ':', I1 + 'for ' + j + ' in ' + rg(i) + ':'] :
              ['for ' + i + ' in ' + rg(1, n) + ':', I1 + 'for ' + j + ' in range(' + i + ', ' + n + '):'];
          code = hd2.concat([I2 + 'print(' + i + ', ' + j + ')']);
          var tot = sk === 0 ? a * b : sk === 1 ? n * (n - 1) / 2 : (n - 1) * n / 2;
          return {
            code: code, mis: ['RG-1'], prompt: r.pick(['Quantas linhas aparecem no ecrã?', 'Quantas vezes corre o print(' + i + ', ' + j + ')?']),
            why: 'Para cada valor de ' + i + ', o ciclo de ' + j + ' corre do princípio ao fim. ' + (sk === 0 ? 'São ' + a + ' × ' + b + ' = ' + tot + ' voltas, porque o fim de cada range não entra.' :
              'Somando as voltas do ciclo de dentro para cada ' + i + ' dá ' + tot + '.')
          };
        }
        sk = r.int(0, 3);
        c = r.name(sk === 3 ? 'acc' : 'num');
        if (sk === 0) {
          a = r.int(2, 4); b = r.int(2, 5);
          code = [c + ' = 0', 'for ' + i + ' in ' + rg(a) + ':', I1 + 'for ' + j + ' in ' + rg(b) + ':', I2 + upd(st, c, '+', 1), 'print(' + c + ')'];
          why = 'O corpo de dentro corre ' + b + ' vezes por cada um dos ' + a + ' valores de ' + i + ': ' + a + ' × ' + b + ' = ' + (a * b) + '.';
        } else if (sk === 1) {
          n = r.int(3, 6);
          code = [c + ' = 0', 'for ' + i + ' in ' + rg(1, n) + ':', I1 + 'for ' + j + ' in ' + rg(i) + ':', I2 + upd(st, c, '+', 1), 'print(' + c + ')'];
          why = 'Com ' + i + ' = 1, 2, …, ' + (n - 1) + ', o ciclo de dentro dá ' + i + ' voltas: 1 + 2 + … + ' + (n - 1) + ' = ' + (n * (n - 1) / 2) + '.';
        } else if (sk === 2) {
          n = r.int(3, 5);
          code = ['for ' + i + ' in ' + rg(1, n) + ':', I1 + 'for ' + j + ' in ' + rg(i) + ':', I2 + 'print(' + j + ", end=' ')", I1 + 'print()'];
          why = 'Para cada ' + i + ' de 1 a ' + (n - 1) + ', o ciclo de dentro mostra 0 até ' + i + ' − 1 na mesma linha, e o print() de fora muda de linha: ' + (n - 1) + ' linhas.';
        } else {
          a = r.int(2, 4); b = r.int(2, 4);
          code = [c + ' = 0', 'for ' + i + ' in ' + rg(a) + ':', I1 + 'for ' + j + ' in ' + rg(b) + ':', I2 + upd(st, c, '+', i + ' * ' + j), 'print(' + c + ')'];
          why = 'Soma-se ' + i + ' * ' + j + ' para todos os pares, com ' + i + ' de 0 a ' + (a - 1) + ' e ' + j + ' de 0 a ' + (b - 1) + ': (' + h.range(a).join(' + ') + ') × (' + h.range(b).join(' + ') + ') = ' +
            (sum(h.range(a)) * sum(h.range(b))) + '.';
        }
        var ds = [];
        if (sk !== 2) add(ds, alt(fmt, [code[1], I1 + code[0]].concat(code.slice(2)), 'AC-1'));
        return { code: code, mis: ['RG-1'], distractors: ds, prompt: ask(r, fmt), why: why };
      }
    },
    {
      id: 'range.neg.acum', cat: 'range', concept: 'rangeneg', level: 3,
      formats: ['mc', 'output', 'trace', 'fill'],
      desc: 'Programas com range a descer: somas, string invertida, contagens e a variável no fim (RG-1, RG-3, RG-6).',
      gen: function (r, fmt) {
        var i = r.name('idx'), qt = r.quote(), st = r.chance(0.7), tr = fmt === 'trace', sk = tr ? r.pick([0, 3]) : r.int(0, 3), code, why, trv, fl, bad, ds = [];
        if (sk === 0) {
          var s = r.name('acc'), c = r.int(1, 3), a = r.int(0, 2), b = a + c * (tr ? 3 : r.int(3, 5)) + (tr || c === 1 || r.chance(0.5) ? 0 : r.int(1, c - 1));
          var vals = h.range(b, a, -c), last = vals[vals.length - 1];
          code = [s + ' = 0', 'for ' + i + ' in ' + rg(b, a, -c) + ':', I1 + upd(st, s, '+', i), 'print(' + s + ')']; fl = 1; trv = [i, s];
          bad = 'for ' + i + ' in ' + rg(b, last, -c) + ':';
          ds.push({ t: bad, tag: 'RG-1' });
          why = rg(b, a, -c) + ' dá ' + vals.join(', ') + ' (o ' + a + ' não entra); a soma é ' + sum(vals) + '.';
        } else if (sk === 1) {
          var w = r.word(4, 7), v = r.name('str'), inv = r.name('str');
          code = [v + ' = ' + h.lit(w, qt), inv + ' = ' + h.lit('', qt), 'for ' + i + ' in range(len(' + v + ') - 1, -1, -1):', I1 + (st ? inv + ' += ' + v + '[' + i + ']' : inv + ' = ' + inv + ' + ' + v + '[' + i + ']'), 'print(' + inv + ')'];
          fl = 2; trv = [i, inv];
          ds.push({ t: 'for ' + i + ' in range(len(' + v + ') - 1, 0, -1):', tag: 'RG-3' });
          why = 'range(len(' + v + ') - 1, -1, -1) dá os índices ' + (w.length - 1) + ', ' + (w.length - 2) + ', …, 0: o fim -1 não entra, por isso o último índice usado é 0. ' + inv + ' fica com as letras pela ordem inversa.';
        } else if (sk === 2) {
          var n = r.int(6, 10), par = r.int(0, 1);
          code = ['for ' + i + ' in ' + rg(n, 0, -1) + ':', I1 + 'if ' + i + ' % 2 == ' + par + ':', I2 + 'print(' + i + ", end=' ')"]; fl = 0; trv = [i];
          if (r.chance(0.4)) code.push('print(' + h.lit('fim', qt) + ')');
          ds.push({ t: 'for ' + i + ' in ' + rg(n, 1, -1) + ':', tag: 'RG-3' });
          var sel = []; for (var z = n; z > 0; z--) if (z % 2 === par) sel.push(z);
          why = rg(n, 0, -1) + ' desce de ' + n + ' até 1 (o 0 não entra) e só os ' + (par ? 'ímpares' : 'pares') + ' são mostrados: ' + sel.join(' ') + '.';
        } else {
          var cn = r.name('num'), k = r.int(2, 4), b2 = r.int(8, 14), a2 = b2 - (tr ? 3 : r.int(4, 7));
          code = [cn + ' = 0', 'for ' + i + ' in ' + rg(b2, a2, -1) + ':', I1 + 'if ' + i + ' % ' + k + ' == 0:', I2 + upd(st, cn, '+', 1), 'print(' + cn + ', ' + i + ')']; fl = 1; trv = [i, cn];
          ds.push({ t: 'for ' + i + ' in ' + rg(b2, a2 + 1, -1) + ':', tag: 'RG-3' });
          var mk = []; for (var y = b2; y > a2; y--) if (y % k === 0) mk.push(y);
          why = rg(b2, a2, -1) + ' desce de ' + b2 + ' até ' + (a2 + 1) + ': os múltiplos de ' + k + ' são ' + listTxt(mk) + '. No fim, ' + i + ' fica com o último valor dado, ' + (a2 + 1) + ', e não ' + a2 + '.';
          if (fmt !== 'fill') add(ds, alt(fmt, set(code, 4, 'print(' + cn + ', ' + a2 + ')'), 'RG-6'));
        }
        if (fmt !== 'fill') {
          var lines = [];
          for (var q = 0; q < ds.length; q++) if (ds[q].t.indexOf('for ') === 0) lines.push(ds[q]);
          var keep = [];
          for (q = 0; q < ds.length; q++) if (ds[q].t.indexOf('for ') !== 0) keep.push(ds[q]);
          for (q = 0; q < lines.length; q++) add(keep, alt(fmt, set(code, fl, lines[q].t), lines[q].tag));
          ds = keep;
        }
        return { code: code, trace: trv, mis: ['RG-1'], blank: { line: fl }, distractors: ds, prompt: ask(r, fmt), why: why };
      }
    },
    {
      id: 'cond.while.destrutivo', cat: 'cond', concept: 'while', level: 2,
      formats: ['mc', 'output', 'trace'],
      desc: 'Ciclo while com continue, decrementos e acumulações (Questão 7 do exame e variantes).',
      gen: function (r, fmt) {
        var n = r.name('num'), s = r.name('acc');
        // Trace tables are capped at 8 rows: only 4 and 5 fit.
        var initN = r.pick(fmt === 'trace' ? [4, 5] : [6, 4, 8, 5, 7]);
        var mod = 2;
        var code = [
          n + ' = ' + initN,
          s + ' = 0',
          'while ' + n + ' > 0:',
          I1 + n + ' = ' + n + ' - 1',
          I1 + 'if ' + n + ' % ' + mod + ' == 0:',
          I2 + n + ' = ' + n + ' - 1',
          I2 + 'continue',
          I1 + s + ' = ' + s + ' + ' + n,
          'print((' + n + ', ' + s + '))'
        ];
        var tn = initN, ts = 0;
        while (tn > 0) {
          tn = tn - 1;
          if (tn % mod === 0) {
            tn = tn - 1;
            continue;
          }
          ts = ts + tn;
        }
        var targetTuple = '(' + tn + ', ' + ts + ')';
        var badS = 0, bn = initN;
        while (bn > 0) {
          bn = bn - 1;
          if (bn % mod === 0) bn = bn - 1;
          badS = badS + bn;
        }
        var distractors = [
          { t: '(0, ' + ts + ')', tag: 'WH-5' },
          { t: '(0, ' + (ts + 1) + ')', tag: 'WH-1' },
          { t: '(-1, ' + (ts + 1) + ')', tag: 'WH-2' },
          { t: '(' + tn + ', ' + badS + ')', tag: 'WH-4' }
        ];
        var why = 'Simulação passo a passo do ciclo while:\n' +
          '1. ' + n + ' começa em ' + initN + ' e ' + s + ' em 0.\n' +
          '2. Em cada volta decrementa ' + n + ' em 1.\n' +
          '3. Se ' + n + ' % 2 == 0, decrementa ' + n + ' mais uma vez e o continue salta a instrução ' + s + ' = ' + s + ' + ' + n + '.\n' +
          '4. Na última volta em que ' + n + ' é 1, passa a 0 (que é par!), volta a ser decrementado para -1 e o continue termina a volta.\n' +
          '5. Como -1 > 0 é falso, o ciclo termina e o tuplo final impresso é ' + targetTuple + '.';
        return {
          code: code,
          trace: [n, s],
          distractors: distractors,
          prompt: ask(r, fmt),
          why: why
        };
      }
    }
  ]);

  // Index of an exact line in a code array (-1 if absent).
  function indexOfLine(code, line) { for (var k = 0; k < code.length; k++) if (code[k] === line) return k; return -1; }
})();
