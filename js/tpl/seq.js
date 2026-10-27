// Pacote de sequências: strings (índices, fatias, imutabilidade, métodos, comparação) e tuplos (vírgula, desempacotamento, return).
(function () {
  'use strict';
  var h = GEN.h;

  // ---------- small helpers ----------
  // Prompt phrasings per format (the engine default is one of them).
  var PH = {
    mc: ['O que aparece no ecrã?', 'Qual é o output deste programa?', 'Ao correr este código, o que fica escrito no ecrã?'],
    output: ['Escreve exatamente o que aparece no ecrã.', 'Escreve o output deste programa, tal e qual.', 'Que texto mostra este programa? Escreve-o exatamente.'],
    trace: ['Preenche a tabela: uma linha nova sempre que uma variável muda de valor. A primeira linha já está preenchida.',
      'Rastreia o programa: acrescenta uma linha à tabela sempre que uma das variáveis muda. A primeira linha já está feita.'],
    fill: ['Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.',
      'Escreve a linha que falta (____) para o programa mostrar exatamente o resultado indicado.'],
    reverse: ['Que código mostra exatamente este resultado no ecrã?', 'Qual destes programas produz exatamente este output?',
      'Só um destes programas mostra exatamente o resultado indicado. Qual?'],
    traceback: ['Ao correr este código, que erro aparece e em que linha?', 'Este programa para com um erro. Qual é o erro e em que linha?',
      'Que exceção é lançada, e em que linha, quando o programa corre?'],
    explain: ['O que faz este código?', 'Qual é o objetivo deste código?']
  };
  function ph(r, fmt) { var a = PH[fmt]; return a ? r.pick(a) : undefined; }
  function q1(s) { return h.lit(s, "'"); }
  // Text that print() shows for a JS value (str raw, others as repr).
  function show(v) { return typeof v === 'string' ? v : h.repr(v); }
  function P() { var o = []; for (var i = 0; i < arguments.length; i++) o.push(show(arguments[i])); return o.join(' '); }
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function lead(s) { return /^ */.exec(s)[0]; }
  function B(x) { return x ? 'True' : 'False'; }
  function cnt(s, p) { var n = 0, i = s.indexOf(p); while (i >= 0) { n++; i = s.indexOf(p, i + p.length); } return n; }
  function cntOver(s, p) { var n = 0, i = s.indexOf(p); while (i >= 0) { n++; i = s.indexOf(p, i + 1); } return n; }
  function txt(lines) { return h.run(lines).text; }
  // Keep only snippets whose outcome differs from the target outcome (reverse options).
  function keepDiff(ch, target) {
    var o = [];
    for (var k = 0; k < ch.length; k++) { var x = h.run(ch[k].t); if (!x.fatal && x.text !== target) o.push(ch[k]); }
    return o;
  }
  // Keep only fill distractor lines that change the outcome of `code` when put at line `bl`.
  function fillKeep(code, bl, ds) {
    var base = txt(code), o = [];
    for (var k = 0; k < ds.length; k++) {
      var alt = code.slice(); alt[bl] = lead(code[bl]) + ds[k].t;
      var x = h.run(alt);
      if (!x.fatal && x.text !== base) o.push(ds[k]);
    }
    return o;
  }
  // Distractor texts from code variants (belief simulations not covered by PYMINI mis-mode).
  function variant(code, line, text, tag) {
    var alt = code.slice(); alt[line] = lead(code[line]) + text;
    var x = h.run(alt);
    return x.fatal ? null : { t: x.text, tag: tag };
  }
  function push(arr, d) { if (d) arr.push(d); return arr; }
  var VOW = 'aeiou';
  var PALIN = ['radar', 'ovo', 'asa', 'arara', 'reler', 'rever', 'osso', 'ama', 'salas'];
  // Lexicographic comparison (ASCII) and the ST-9 belief comparators.
  function cmpLex(a, b) { return a < b ? -1 : (a > b ? 1 : 0); }
  function cmpLen(a, b) { return a.length !== b.length ? (a.length < b.length ? -1 : 1) : cmpLex(a, b); }
  function cmpCi(a, b) { return cmpLex(a.toLowerCase(), b.toLowerCase()); }
  function cmpNum(a, b) { return /^\d+$/.test(a) && /^\d+$/.test(b) ? (parseInt(a, 10) - parseInt(b, 10) < 0 ? -1 : (a === b ? 0 : 1)) : cmpLex(a, b); }
  function opRes(c, op) { return op === '<' ? c < 0 : op === '>' ? c > 0 : op === '==' ? c === 0 : op === '<=' ? c <= 0 : op === '>=' ? c >= 0 : c !== 0; }

  GEN.register([
    // =====================================================================
    // STRINGS
    // =====================================================================
    {
      id: 'str.index.pos', cat: 'str', concept: 'index', level: 1,
      formats: ['mc', 'output', 'fill', 'reverse'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(5, 10), n = w.length, q = r.quote();
        var i = r.int(1, n - 2), j = r.int(2, n - 1), s0 = v + ' = ' + h.lit(w, q);
        var rule = 'Os índices começam em 0 e os negativos contam a partir do fim, com -1 no último carácter.';
        var code, d = [], sk;
        if (fmt === 'fill') {
          var p = r.name('idx'), alt = r.chance(0.5);
          code = [s0, p + ' = ' + i, alt ? 'print(' + v + '[' + p + '], ' + v + '[-' + p + '])' : 'print(' + v + '[' + p + '] + ' + v + '[' + p + ' + 1])'];
          return {
            prompt: ph(r, 'fill'), code: code, blank: { line: 1 },
            distractors: fillKeep(code, 1, [{ t: p + ' = ' + (i + 1), tag: 'ST-1' }, { t: p + ' = ' + (i - 1), tag: 'ST-1' }]),
            why: rule + ' Com ' + p + ' = ' + i + ', ' + v + '[' + p + '] é ' + q1(w.charAt(i)) +
              (alt ? ' e ' + v + '[-' + p + '] é ' + q1(w.charAt(n - i)) + '.' : ' e ' + v + '[' + p + ' + 1] é ' + q1(w.charAt(i + 1)) + '.')
          };
        }
        if (fmt === 'reverse') {
          code = [s0, 'print(' + v + '[' + i + '], ' + v + '[-' + j + '])'];
          var target = txt(code);
          return {
            prompt: ph(r, 'reverse'), code: code,
            choices: keepDiff([
              { t: [s0, 'print(' + v + '[' + (i + 1) + '], ' + v + '[-' + j + '])'], tag: 'ST-1' },
              { t: [s0, 'print(' + v + '[' + i + '], ' + v + '[-' + (j - 1 || 1) + '])'], tag: 'ST-2' },
              { t: [s0, 'print(' + v + '[' + (i - 1) + '], ' + v + '[-' + j + '])'], tag: '' },
              { t: [s0, 'print(' + v + '[' + i + '], ' + v + '[' + j + '])'], tag: '' }
            ], target),
            why: rule + ' ' + v + '[' + i + '] é ' + q1(w.charAt(i)) + ' e ' + v + '[-' + j + '] é ' + q1(w.charAt(n - j)) + '.'
          };
        }
        sk = r.int(0, 4);
        if (sk === 0) {
          code = [s0, 'print(' + v + '[' + i + '], ' + v + '[-' + j + '])'];
          d.push({ t: P(w.charAt(i), w.charAt(n - 1 - j)), tag: 'ST-2' });
        } else if (sk === 1) {
          var c = r.name('str');
          code = [s0, c + ' = ' + v + '[' + i + '] + ' + v + '[-' + j + ']', 'print(' + c + ')'];
          d.push({ t: w.charAt(i) + w.charAt(n - 1 - j), tag: 'ST-2' });
        } else if (sk === 2) {
          code = [s0, 'print(' + v + '[0], ' + v + '[len(' + v + ') - 1], ' + v + '[-1])'];
          d.push({ t: P(w.charAt(0), w.charAt(n - 2), w.charAt(n - 1)), tag: 'ST-1' });
        } else if (sk === 3) {
          code = [s0, 'print(' + v + '[-1] + ' + v + '[0] + ' + v + '[' + i + '])'];
          d.push({ t: w.charAt(n - 2) + w.charAt(0) + w.charAt(i), tag: 'ST-2' });
        } else {
          code = [s0, 'print(' + v + '[-0], ' + v + '[-1])'];
          d.push({ t: P(w.charAt(n - 1), w.charAt(n - 2)), tag: 'ST-2' });
          rule += ' E -0 é o mesmo que 0: ' + v + '[-0] é o primeiro carácter.';
        }
        return {
          prompt: ph(r, fmt), code: code, mis: ['ST-1'], distractors: d,
          why: rule + ' Em ' + q1(w) + ' o índice 0 é ' + q1(w.charAt(0)) + ' e o -1 é ' + q1(w.charAt(n - 1)) + '.'
        };
      }
    },
    {
      id: 'str.index.len', cat: 'str', concept: 'index', level: 1,
      formats: ['mc', 'output', 'concept'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(4, 10), n = w.length, q = r.quote(), s0 = v + ' = ' + h.lit(w, q), code, d = [];
        if (fmt === 'concept') {
          if (r.chance(0.5)) {
            return {
              prompt: 'A variável ' + v + ' guarda ' + h.lit(w, q) + ', que tem ' + n + ' caracteres. Qual é o índice positivo do último carácter?',
              choices: [{ t: String(n - 1), ok: true }, { t: String(n), tag: 'ST-1' }, { t: '-0', tag: 'ST-2' }, { t: String(n + 1), tag: '' }],
              why: 'Os índices vão de 0 a len(' + v + ') - 1, por isso o último é ' + (n - 1) + ' (ou -1).'
            };
          }
          return {
            prompt: 'Qual destas expressões dá o último carácter de ' + v + ' = ' + h.lit(w, q) + '?',
            choices: [{ t: v + '[-1]', ok: true }, { t: v + '[' + n + ']', tag: 'ST-1' }, { t: v + '[len(' + v + ')]', tag: 'ST-1' }, { t: v + '[-0]', tag: 'ST-2' }],
            why: 'O último carácter é ' + v + '[-1], igual a ' + v + '[len(' + v + ') - 1] = ' + v + '[' + (n - 1) + ']. ' + v + '[' + n + '] dá IndexError e ' + v + '[-0] é o primeiro.'
          };
        }
        var sk = r.int(0, 3), why;
        if (sk === 0) {
          code = [s0, 'print(len(' + v + '), ' + v + '[len(' + v + ') - 1])'];
          d.push({ t: P(n - 1, w.charAt(n - 2)), tag: 'ST-1' });
          why = 'len(' + v + ') conta os caracteres: ' + n + '. Como o primeiro índice é 0, o último é len(' + v + ') - 1 = ' + (n - 1) + ', que guarda ' + q1(w.charAt(n - 1)) + '.';
        } else if (sk === 1) {
          var a = r.name('str'), w2 = r.word(3, 7), c2 = r.name('str');
          code = [s0, a + ' = ' + h.lit(w2, q), c2 + ' = ' + v + ' + ' + a, 'print(len(' + c2 + '), ' + c2 + '[len(' + v + ')])'];
          why = '+ junta as duas strings: ' + q1(w + w2) + ' tem ' + (n + w2.length) + ' caracteres. O índice len(' + v + ') = ' + n + ' é a primeira letra da segunda parte, ' + q1(w2.charAt(0)) + '.';
        } else if (sk === 2) {
          var k = r.int(2, 3), m = r.name('num');
          code = [s0, m + ' = len(' + v + ' * ' + k + ')', 'print(' + m + ', ' + v + '[-' + n + '])'];
          d.push({ t: P(n, w.charAt(0)), tag: 'TY-9' });
          why = v + ' * ' + k + ' repete a string ' + k + ' vezes, por isso tem ' + (n * k) + ' caracteres. ' + v + '[-' + n + '] (menos o comprimento) é o primeiro carácter, ' + q1(w.charAt(0)) + '.';
        } else {
          code = [s0, 'print(len(' + v + ') - 1, ' + v + '[1], ' + v + '[-len(' + v + ')])'];
          d.push({ t: P(n - 1, w.charAt(0), w.charAt(n - 1)), tag: 'ST-1' });
          why = 'len(' + v + ') é ' + n + '. ' + v + '[1] é o segundo carácter (' + q1(w.charAt(1)) + ') e ' + v + '[-len(' + v + ')] é o primeiro (' + q1(w.charAt(0)) + ').';
        }
        return { prompt: ph(r, fmt), code: code, mis: ['ST-1'], distractors: d, why: why };
      }
    },
    {
      id: 'str.in.basic', cat: 'str', concept: 'strcmp', level: 1,
      formats: ['mc', 'output', 'concept'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(5, 10), n = w.length, q = r.quote();
        var a = r.int(0, n - 3), L = r.int(2, 3), sub = w.slice(a, a + L);
        var rev = sub.split('').reverse().join(''), up = sub.toUpperCase();
        var miss = 'xz'.charAt(r.int(0, 1)) + w.charAt(0);
        if (fmt === 'concept') {
          var ch = [{ t: h.lit(sub, q) + ' in ' + v, ok: true }, { t: h.lit(up, q) + ' in ' + v, tag: 'ST-9' }];
          if (w.indexOf(rev) < 0) ch.push({ t: h.lit(rev, q) + ' in ' + v, tag: '' });
          ch.push({ t: h.lit(miss, q) + ' in ' + v, tag: '' });
          ch.push({ t: h.lit(sub, q) + ' not in ' + v, tag: '' });
          return {
            prompt: 'Com ' + v + ' = ' + h.lit(w, q) + ', qual destas expressões vale True?', choices: ch,
            why: 'a in s é True quando a aparece em s como bloco seguido de caracteres, com as mesmas maiúsculas e minúsculas: ' + q1(sub) + ' aparece em ' + q1(w) + '.'
          };
        }
        var sk = r.int(0, 2), code, d = [], why;
        var s0 = v + ' = ' + h.lit(w, q);
        if (sk === 0) {
          code = [s0, 'print(' + h.lit(sub, q) + ' in ' + v + ', ' + h.lit(up, q) + ' in ' + v + ')'];
          d.push({ t: 'True True', tag: 'ST-9' });
          why = q1(sub) + ' aparece em ' + q1(w) + ', mas ' + q1(up) + ' não: o in distingue maiúsculas de minúsculas.';
        } else if (sk === 1) {
          var ok = w.indexOf(rev) >= 0;
          code = [s0, 'print(' + h.lit(rev, q) + ' not in ' + v + ', ' + h.lit(miss, q) + ' in ' + v + ')'];
          d.push({ t: P(ok, false), tag: '' });
          why = 'O in procura o bloco exatamente por aquela ordem: ' + q1(rev) + (ok ? ' aparece' : ' não aparece') + ' em ' + q1(w) + ', e ' + q1(miss) + ' não aparece.';
        } else {
          var c = w.charAt(r.int(0, n - 1)), x = r.chance(0.5) ? c : c.toUpperCase(), w1 = r.pick(['sim', 'encontrei', 'existe']), w0 = r.pick(['não', 'nada', 'falta']);
          code = [s0, 'if ' + h.lit(x, q) + ' in ' + v + ':', '    print(' + h.lit(w1, q) + ', ' + v + '.find(' + h.lit(x, q) + '))', 'else:', '    print(' + h.lit(w0, q) + ')'];
          if (x !== c) d.push({ t: P(w1, w.indexOf(c)), tag: 'ST-9' });
          else d.push({ t: P(w1, w.indexOf(c) + 1), tag: 'ST-1' });
          why = (x === c ? q1(x) + ' aparece em ' + q1(w) + ' e find devolve o índice da primeira ocorrência, ' + w.indexOf(c) + '.' :
            q1(x) + ' é maiúscula e não aparece em ' + q1(w) + ': o in distingue maiúsculas de minúsculas.');
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'str.slice.basic', cat: 'str', concept: 'slice', level: 1,
      formats: ['mc', 'output', 'reverse', 'fill'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(6, 10), n = w.length, q = r.quote(), s0 = v + ' = ' + h.lit(w, q);
        var a = r.int(1, n - 4), b = r.int(a + 2, n - 1), k = r.int(2, Math.min(4, n - 2));
        var rule = 'Numa fatia v[a:b] o início entra e o fim não: dá os caracteres dos índices a até b - 1.';
        if (fmt === 'fill' || fmt === 'reverse') {
          var p = r.name('str'), code = [s0, p + ' = ' + v + '[' + a + ':' + b + ']', r.chance(0.5) ? 'print(' + p + ')' : 'print(' + p + ', len(' + p + '))'];
          var why = rule + ' ' + v + '[' + a + ':' + b + '] é ' + q1(h.slice(w, a, b)) + ', com ' + (b - a) + ' caracteres.';
          if (fmt === 'fill') {
            return {
              prompt: ph(r, 'fill'), code: code, blank: { line: 1 },
              distractors: fillKeep(code, 1, [{ t: p + ' = ' + v + '[' + a + ':' + (b - 1) + ']', tag: 'ST-3' }, { t: p + ' = ' + v + '[' + (a + 1) + ':' + (b + 1) + ']', tag: 'ST-1' }]),
              why: why
            };
          }
          var target = txt(code), alt = function (x, y) { return [s0, p + ' = ' + v + '[' + x + ':' + y + ']', code[2]]; };
          return {
            prompt: ph(r, 'reverse'), code: code,
            choices: keepDiff([{ t: alt(a, b - 1), tag: 'ST-3' }, { t: alt(a + 1, b + 1), tag: 'ST-1' }, { t: alt(a - 1, b), tag: '' }, { t: alt(a, b + 1), tag: '' }], target),
            why: why
          };
        }
        var f = r.int(0, 5), ex, d = [], w2;
        if (f === 0) { ex = v + '[' + a + ':' + b + ']'; d.push({ t: h.slice(w, a - 1, b - 1), tag: 'ST-1' }); w2 = 'do índice ' + a + ' ao ' + (b - 1); }
        else if (f === 1) { ex = v + '[:' + k + ']'; w2 = 'os primeiros ' + k + ' caracteres (índices 0 a ' + (k - 1) + ')'; }
        else if (f === 2) { ex = v + '[' + k + ':]'; d.push({ t: h.slice(w, k - 1, null), tag: 'ST-1' }); w2 = 'do índice ' + k + ' até ao fim'; }
        else if (f === 3) { ex = v + '[-' + k + ':]'; w2 = 'os últimos ' + k + ' caracteres'; }
        else if (f === 4) { ex = v + '[:-' + k + ']'; w2 = 'tudo menos os últimos ' + k + ' caracteres'; }
        else { ex = v + '[' + a + ':-1]'; d.push({ t: h.slice(w, a - 1, -1), tag: 'ST-1' }); w2 = 'do índice ' + a + ' até ao penúltimo carácter (o -1 não entra)'; }
        var res = h.slice(w, null, null, 1), line;
        var sk = r.int(0, 2), cd;
        if (sk === 0) cd = [s0, 'print(' + ex + ')'];
        else if (sk === 1) { line = r.name('str'); cd = [s0, line + ' = ' + ex, 'print(' + line + ', len(' + line + '))']; d = []; }
        else cd = [s0, 'print(' + ex + ' + ' + h.lit('!', q) + ')'];
        if (sk !== 0) d = [];
        return {
          prompt: ph(r, fmt), code: cd, mis: ['ST-3', 'ST-1'], distractors: d,
          why: rule + ' ' + ex + ' dá ' + w2 + ': ' + q1(txt([s0, 'print(' + ex + ')'])) + '.' + (res ? '' : '')
        };
      }
    },
    {
      id: 'str.slice.step', cat: 'str', concept: 'slice', level: 2,
      formats: ['mc', 'output', 'reverse'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(6, 10), n = w.length, q = r.quote(), s0 = v + ' = ' + h.lit(w, q);
        var a = r.int(1, 3), b = r.int(a + 3, n - 1), k = r.int(2, 4);
        // [expression text, start, stop, step, explanation]
        var F = [
          ['[::2]', null, null, 2, 'de dois em dois a partir do índice 0'],
          ['[1::2]', 1, null, 2, 'de dois em dois a partir do índice 1'],
          ['[::-1]', null, null, -1, 'do fim para o início: a string invertida'],
          ['[::3]', null, null, 3, 'de três em três a partir do índice 0'],
          ['[' + a + ':' + b + ':2]', a, b, 2, 'do índice ' + a + ' até antes do ' + b + ', de dois em dois'],
          ['[' + b + ':' + a + ':-1]', b, a, -1, 'do índice ' + b + ' para trás, até antes do ' + a],
          ['[-1:-' + (k + 1) + ':-1]', -1, -(k + 1), -1, 'do último para trás, ' + k + ' caracteres'],
          ['[::-2]', null, null, -2, 'do fim para o início, de dois em dois']
        ];
        var e = r.pick(F), ex = v + e[0], ok = h.slice(w, e[1], e[2], e[3]);
        var rule = 'Numa fatia [início:fim:passo] o fim nunca entra; com passo negativo anda-se da direita para a esquerda e um início omitido é o último carácter.';
        var why = rule + ' ' + ex + ' vai ' + e[4] + ': ' + q1(ok) + '.';
        if (fmt === 'reverse') {
          var code = [s0, 'print(' + ex + ')'], tgt = txt(code), alts = [], ix;
          for (ix = 0; ix < F.length; ix++) if (F[ix] !== e) alts.push({ t: [s0, 'print(' + v + F[ix][0] + ')'], tag: '' });
          if (e[2] !== null) alts.unshift({ t: [s0, 'print(' + v + '[' + (e[1] === null ? '' : e[1]) + ':' + (e[3] > 0 ? e[2] - 1 : e[2] + 1) + ':' + e[3] + '])'], tag: 'ST-3' });
          alts = keepDiff(alts, tgt);
          return { prompt: ph(r, 'reverse'), code: code, choices: [alts[0]].concat(r.shuffle(alts.slice(1)).slice(0, 4)), why: why };
        }
        var d = [], fb = [h.slice(w, e[1], e[2], e[3] > 0 ? 1 : -1), h.slice(w, e[1], e[2], -e[3])];
        if (e[3] > 0 && e[1] !== null && e[1] > 0) d.push({ t: h.slice(w, e[1] - 1, e[2] === null ? null : e[2] - 1, e[3]), tag: 'ST-1' });
        var cd, sk = r.int(0, 2);
        if (sk === 0) cd = [s0, 'print(' + ex + ')'];
        else if (sk === 1) { var p = r.name('str'); cd = [s0, p + ' = ' + ex, 'print(' + p + ', len(' + p + '))']; d = []; fb = []; }
        else { cd = [s0, 'print(' + ex + ' == ' + v + ', ' + ex + ')']; d = []; fb = []; }
        return { prompt: ph(r, fmt), code: cd, mis: ['ST-3'], distractors: d, fallback: fb, why: why };
      }
    },
    {
      id: 'str.slice.oob', cat: 'str', concept: 'slice', level: 2,
      formats: ['mc', 'traceback', 'concept'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(4, 8), n = w.length, q = r.quote(), s0 = v + ' = ' + h.lit(w, q);
        var a = r.int(1, n - 2), m = n + r.int(2, 20);
        var rule = 'Numa fatia os limites fora da string ajustam-se sozinhos e nunca dão erro; só um índice isolado fora dos limites dá IndexError.';
        if (fmt === 'concept') {
          return {
            prompt: 'Com ' + v + ' = ' + h.lit(w, q) + ' (' + n + ' caracteres), qual destas instruções dá IndexError?',
            choices: [{ t: 'print(' + v + '[' + (r.chance(0.5) ? n : m) + '])', ok: true }, { t: 'print(' + v + '[' + a + ':' + m + '])', tag: 'ST-4' },
              { t: 'print(' + v + '[' + m + ':])', tag: 'ST-4' }, { t: 'print(' + v + '[-' + m + ':' + a + '])', tag: 'ST-4' }, { t: 'print(' + v + '[-' + n + '])', tag: '' }],
            why: rule + ' O maior índice válido é ' + (n - 1) + ' e o menor é -' + n + '.'
          };
        }
        if (fmt === 'traceback') {
          var p = r.name('str'), bad = r.chance(0.5) ? n : m, sl = r.chance(0.5) ? v + '[' + a + ':' + m + ']' : v + '[-' + m + ':' + a + ']';
          var code = [s0, p + ' = ' + sl, 'print(' + p + ')'];
          if (r.chance(0.5)) code.push('print(len(' + p + '))');
          code.push('print(' + v + '[' + bad + '])');
          return {
            prompt: ph(r, 'traceback'), code: code, mis: ['ST-1'],
            distractors: [{ t: h.errLabel('IndexError', 2), tag: 'ST-4' }],
            why: rule + ' A fatia ' + sl + ' dá ' + q1(txt([s0, 'print(' + sl + ')'])) + ' sem erro; ' + v + '[' + bad + '] passa o último índice (' + (n - 1) + ').'
          };
        }
        var sk = r.int(0, 3), cd, d = [];
        if (sk === 0) cd = [s0, 'print(' + v + '[' + a + ':' + m + '])'];
        else if (sk === 1) cd = [s0, 'print(len(' + v + '[' + m + ':]))'];
        else if (sk === 2) cd = [s0, 'print(' + v + '[-' + m + ':' + a + '])'];
        else cd = [s0, 'print(' + v + '[' + a + ':' + m + '])', 'print(' + v + '[' + m + '])'];
        d.push({ t: h.errText('IndexError'), tag: 'ST-4' });
        if (sk === 3) d.push({ t: h.slice(w, a, m) + '\n' + w.charAt(n - 1), tag: 'ST-4' });
        return { prompt: ph(r, fmt), code: cd, distractors: d, fallback: [h.EMPTY], why: rule };
      }
    },
    {
      id: 'str.immut.assign', cat: 'str', concept: 'immut', level: 1,
      formats: ['traceback', 'mc', 'bug', 'concept'],
      gen: function (r, fmt) {
        var v = r.name('str'), w = r.word(4, 9), n = w.length, q = r.quote(), s0 = v + ' = ' + h.lit(w, q);
        var X = r.pick(['X', 'Z', 'k', 'y', 'J']), pos = r.pick([0, 0, -1, r.int(1, n - 2)]), ip = pos < 0 ? n + pos : pos;
        var neww = w.slice(0, ip) + X + w.slice(ip + 1), fix;
        if (pos === 0) fix = v + ' = ' + h.lit(X, q) + ' + ' + v + '[1:]';
        else if (pos === -1) fix = v + ' = ' + v + '[:-1] + ' + h.lit(X, q);
        else fix = v + ' = ' + v + '[:' + pos + '] + ' + h.lit(X, q) + ' + ' + v + '[' + (pos + 1) + ':]';
        var rule = 'As strings são imutáveis: ' + v + '[' + pos + '] = ... dá TypeError. Para mudar um carácter constrói-se uma string nova, por exemplo ' + fix + '.';
        if (fmt === 'concept') {
          return {
            prompt: 'Qual destas instruções faz ' + v + ' = ' + h.lit(w, q) + ' passar a ser ' + h.lit(neww, q) + '?',
            choices: [{ t: fix, ok: true }, { t: v + '[' + pos + '] = ' + h.lit(X, q), tag: 'ST-6' },
              { t: v + '.replace(' + h.lit(w.charAt(ip), q) + ', ' + h.lit(X, q) + ')', tag: 'ST-5' },
              { t: v + '[' + (ip + 1) + '] = ' + h.lit(X, q), tag: 'ST-1' }],
            why: rule
          };
        }
        var pre = r.int(0, 2), code = [s0], before = [];
        if (pre === 1) { code.push('print(' + v + '.upper())'); before.push(w.toUpperCase()); }
        if (pre === 2) { code.push('print(len(' + v + '))'); before.push(String(n)); }
        var bl = code.length;
        code.push(v + '[' + pos + '] = ' + h.lit(X, q));
        code.push('print(' + v + ')');
        if (fmt === 'bug') {
          return {
            prompt: 'Este programa devia mostrar ' + h.lit(neww, q) + ', mas para com um erro. Em que linha está o problema?',
            code: code, bug: { line: bl, fix: fix },
            why: rule
          };
        }
        var pf = before.length ? before.join('\n') + '\n' : '';
        var d = [{ t: pf + neww, tag: 'ST-6' }, { t: pf + w, tag: '' }, { t: pf + h.errText('IndexError'), tag: '' }];
        if (fmt === 'traceback') d = [{ t: h.noErrText(pf + neww), tag: 'ST-6' }];
        return { prompt: ph(r, fmt), code: code, distractors: d, why: rule };
      }
    },
    {
      id: 'str.metodos.naoaltera', cat: 'str', concept: 'str-metodos', level: 2,
      formats: ['mc', 'output', 'trace', 'fill', 'bug'],
      gen: function (r, fmt) {
        var v = r.name('str'), u = r.name('str'), q = r.quote(), w = r.word(4, 8);
        // [method call, start word, result, description]
        var c = w.charAt(r.int(0, w.length - 1)), d2 = r.pick(['*', '_', '-', 'o', 'e']);
        if (d2 === c) d2 = '#';
        var M = [
          ['upper()', w, w.toUpperCase(), 'em maiúsculas'],
          ['lower()', cap(w), w, 'em minúsculas'],
          ['lower()', w.toUpperCase(), w, 'em minúsculas'],
          ['replace(' + h.lit(c, q) + ', ' + h.lit(d2, q) + ')', w, w.split(c).join(d2), 'com cada ' + q1(c) + ' trocado por ' + q1(d2)]
        ];
        var m = r.pick(M), w0 = m[1], res = m[2];
        var rule = 'As strings são imutáveis: ' + v + '.' + m[0] + ' devolve uma string nova e não altera ' + v + '. Sem atribuição (' + v + ' = ' + v + '.' + m[0] + '), o resultado perde-se.';
        if (fmt === 'fill') {
          var ins = [w0], tests = [[cap(r.word(4, 8))], [r.word(4, 8)]];
          if (m[0] === 'upper()') tests = [[r.word(4, 8)], [r.word(3, 6)]];
          var code = [v + ' = input()', '____', 'print(' + v + ', len(' + v + '))'];
          code[1] = v + ' = ' + v + '.' + m[0];
          return {
            prompt: 'Quando o programa pede, escreves ' + w0 + ' e carregas Enter. Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado, com qualquer palavra.',
            code: code, inputs: ins, tests: tests, blank: { line: 1 },
            distractors: [{ t: v + '.' + m[0], tag: 'ST-5' }],
            why: 'É preciso guardar o resultado do método: ' + v + ' = ' + v + '.' + m[0] + '. ' + rule
          };
        }
        var s0 = v + ' = ' + h.lit(w0, q);
        if (fmt === 'bug') {
          var extra = r.chance(0.5);
          var cb = [s0, v + '.' + m[0]];
          if (extra) cb.push(u + ' = len(' + v + ')');
          cb.push(extra ? 'print(' + v + ', ' + u + ')' : 'print(' + v + ')');
          return {
            prompt: 'Este programa devia mostrar a palavra ' + m[3] + ', mas mostra-a como estava. Em que linha está o erro?',
            code: cb, bug: { line: 1, fix: v + ' = ' + v + '.' + m[0] }, why: rule
          };
        }
        var sk = r.int(0, 2), cd;
        if (sk === 0 && fmt !== 'trace') cd = [s0, v + '.' + m[0], 'print(' + v + ')'];
        else if (sk === 1 || fmt === 'trace') cd = [s0, v + '.' + m[0], u + ' = ' + v + '.' + m[0], 'print(' + v + ', ' + u + ')'];
        else cd = [s0, u + ' = ' + v + '.' + m[0], v + '.' + m[0], 'print(' + u + ' == ' + v + ', ' + v + ')'];
        return { prompt: ph(r, fmt), code: cd, mis: ['ST-5'], trace: fmt === 'trace' ? [v, u] : undefined, why: rule + ' Aqui ' + v + ' fica ' + q1(w0) + ' e o resultado novo é ' + q1(res) + '.' };
      }
    },
    {
      id: 'str.metodos.find', cat: 'str', concept: 'str-metodos', level: 2,
      formats: ['mc', 'output', 'concept'],
      gen: function (r, fmt) {
        var v = r.name('str'), q = r.quote(), w, s0, i, k;
        var kind = r.int(0, 3);
        if (fmt === 'concept') {
          if (kind === 0 || kind === 1) {
            w = r.word(4, 8);
            return {
              prompt: 'Sendo ' + v + ' = ' + h.lit(w, q) + ', o que devolve ' + v + '.find(' + h.lit('z', q) + ')?',
              choices: [{ t: '-1', ok: true }, { t: 'False', tag: 'ST-7' }, { t: 'Dá erro (ValueError)', tag: 'ST-7' }, { t: '0', tag: 'ST-7' }, { t: 'None', tag: '' }],
              why: 'find devolve o índice da primeira ocorrência ou -1 quando não encontra; não dá erro nem devolve False.'
            };
          }
          if (kind === 2) {
            var ch0 = r.pick(['a', 'o', 'e']), m0 = r.int(4, 7), s = new Array(m0 + 1).join(ch0);
            return {
              prompt: 'Quanto vale ' + h.lit(s, q) + '.count(' + h.lit(ch0 + ch0, q) + ')?',
              choices: [{ t: String(cnt(s, ch0 + ch0)), ok: true }, { t: String(cntOver(s, ch0 + ch0)), tag: 'ST-10' }, { t: String(m0), tag: '' }, { t: '1', tag: '' }],
              why: 'count não conta sobreposições: depois de encontrar ' + q1(ch0 + ch0) + ' continua a procurar a seguir a essa ocorrência. Em ' + m0 + ' letras cabem ' + cnt(s, ch0 + ch0) + ' pares sem repetir letras.'
            };
          }
          return {
            prompt: 'O que faz ' + v + '.replace(a, b), sendo ' + v + ' uma string?',
            choices: [{ t: 'Devolve uma string nova com todas as ocorrências de a trocadas por b', ok: true },
              { t: 'Devolve uma string nova em que só a primeira ocorrência de a é trocada', tag: 'ST-8' },
              { t: 'Altera a própria ' + v + ', trocando a por b', tag: 'ST-5' },
              { t: 'Devolve quantas trocas fez', tag: '' }],
            why: 'replace troca todas as ocorrências (a não ser que lhe dês um terceiro argumento) e devolve uma string nova; ' + v + ' não muda.'
          };
        }
        var code, d = [], why;
        if (kind === 0) {
          // find of a present letter, plus count of the same letter
          w = r.word(5, 10); s0 = v + ' = ' + h.lit(w, q);
          var c = w.charAt(r.int(1, w.length - 1)), f = w.indexOf(c), nc = cnt(w, c);
          code = [s0, 'print(' + v + '.find(' + h.lit(c, q) + '), ' + v + '.count(' + h.lit(c, q) + '))'];
          d.push({ t: P(f + 1, nc), tag: 'ST-1' });
          if (nc !== f) d.push({ t: P(nc, nc), tag: 'ST-7' });
          if (w.lastIndexOf(c) !== f) d.push({ t: P(w.lastIndexOf(c), nc), tag: '' });
          why = 'find devolve o índice (a contar de 0) da primeira ocorrência de ' + q1(c) + ': ' + f + '. count diz quantas vezes aparece: ' + nc + '.';
        } else if (kind === 1) {
          w = r.word(4, 9); s0 = v + ' = ' + h.lit(w, q);
          var z = r.pick(['z', 'x', 'k', 'w', 'y']), pos = r.name('idx');
          code = [s0, pos + ' = ' + v + '.find(' + h.lit(z, q) + ')', 'print(' + pos + ', ' + v + '.find(' + h.lit(w.charAt(0), q) + '))'];
          d.push({ t: P(false, 0), tag: 'ST-7' }, { t: h.errText('ValueError'), tag: 'ST-7' }, { t: P(0, 0), tag: 'ST-7' });
          why = q1(z) + ' não aparece em ' + q1(w) + ', por isso find devolve -1 (sem erro). O primeiro carácter está no índice 0.';
        } else if (kind === 2) {
          // count does not overlap
          var x = r.pick(['a', 'o', 'e', 'i']), y = r.pick(['n', 'b', 'r', 'l', 's']), mm = r.int(2, 4), pat = x + y + x;
          w = x + new Array(mm + 1).join(y + x); s0 = v + ' = ' + h.lit(w, q);
          code = [s0, 'print(' + v + '.count(' + h.lit(pat, q) + '), ' + v + '.count(' + h.lit(x, q) + '))'];
          d.push({ t: P(cntOver(w, pat), cnt(w, x)), tag: 'ST-10' });
          why = 'count não conta ocorrências sobrepostas: depois de encontrar ' + q1(pat) + ' continua a seguir a ela. Em ' + q1(w) + ' há ' + cnt(w, pat) + ' sem sobreposição.';
        } else {
          // replace changes every occurrence
          w = r.word(5, 10);
          var rep = null, ci;
          for (ci = 0; ci < w.length; ci++) if (cnt(w, w.charAt(ci)) >= 2) { rep = w.charAt(ci); break; }
          if (!rep) return null;
          s0 = v + ' = ' + h.lit(w, q);
          var to = r.pick(['*', '_', '#', '!']), nv = r.name('str');
          code = [s0, nv + ' = ' + v + '.replace(' + h.lit(rep, q) + ', ' + h.lit(to, q) + ')', 'print(' + nv + ', ' + v + ')'];
          var i1 = w.indexOf(rep);
          d.push({ t: P(w.slice(0, i1) + to + w.slice(i1 + 1), w), tag: 'ST-8' }, { t: P(w.split(rep).join(to), w.split(rep).join(to)), tag: 'ST-5' });
          why = 'replace troca todas as ocorrências de ' + q1(rep) + ' e devolve uma string nova; ' + v + ' continua ' + q1(w) + '.';
        }
        i = 0; k = 0;
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why + (i + k ? '' : '') };
      }
    },
    {
      id: 'str.cmp.lex', cat: 'str', concept: 'strcmp', level: 3,
      formats: ['mc', 'output', 'concept'],
      gen: function (r, fmt) {
        var q = r.quote();
        // Pair generators: [a, b, kind] where a belief (ST-9) predicts the opposite of a < b.
        function pCase() {
          var w1 = r.word(4, 8), w2 = r.word(4, 8);
          if (w1.charAt(0) === w2.charAt(0)) return null;
          if (w1 < w2) { var t = w1; w1 = w2; w2 = t; }
          return [cap(w1), w2, 'case'];
        }
        function pLen() {
          for (var g = 0; g < 30; g++) {
            var w1 = r.word(3, 6), w2 = r.word(6, 10);
            if (w1.length < w2.length && w1 > w2) return [w1, w2, 'len'];
          }
          return null;
        }
        function pNum() { var x = r.int(3, 9), y = r.int(10, 10 * x - 1); if (String(y) > String(x)) return null; return [String(x), String(y), 'num']; }
        function pPre() { var w = r.word(5, 9), k = r.int(2, w.length - 2); return [w.slice(0, k), w, 'pre']; }
        var G = [pCase, pLen, pNum, pPre], beliefs = [cmpLen, cmpCi, cmpNum];
        function gen1(fn) { var p = null, g = 0; while (!p && g++ < 10) p = fn(); return p; }
        if (fmt === 'concept') {
          var tr = gen1(r.pick([pCase, pPre])), f1 = gen1(pCase), f2 = gen1(pLen), f3 = gen1(pNum);
          if (!tr || !f1 || !f2 || !f3) return null;
          return {
            prompt: 'Qual destas comparações dá True em Python?',
            choices: [{ t: h.lit(tr[0], q) + ' < ' + h.lit(tr[1], q), ok: true },
              { t: h.lit(f1[1], q) + ' < ' + h.lit(f1[0], q), tag: 'ST-9' },
              { t: h.lit(f2[1], q) + ' < ' + h.lit(f2[0], q), tag: 'ST-9' },
              { t: h.lit(f3[1], q) + ' < ' + h.lit(f3[0], q), tag: 'ST-9' }],
            why: 'As strings comparam-se carácter a carácter pelo código de cada um: as maiúsculas vêm antes das minúsculas, os algarismos antes das letras e o comprimento só conta quando uma é o início da outra.'
          };
        }
        var p1 = gen1(r.pick(G)), p2 = gen1(r.pick(G));
        if (!p1 || !p2 || p1[0] === p2[0]) return null;
        var op1 = r.pick(['<', '>']), op2 = r.pick(['<', '>', '==']);
        var L1 = h.lit(p1[0], q), R1 = h.lit(p1[1], q), L2 = h.lit(p2[0], q), R2 = h.lit(p2[1], q);
        var sk = r.int(0, 3), code, d = [], bi;
        if (sk === 0) {
          code = ['print(' + L1 + ' ' + op1 + ' ' + R1 + ')'];
          for (bi = 0; bi < beliefs.length; bi++) d.push({ t: B(opRes(beliefs[bi](p1[0], p1[1]), op1)), tag: 'ST-9' });
        } else if (sk === 1) {
          code = ['print(' + L1 + ' ' + op1 + ' ' + R1 + ', ' + L2 + ' ' + op2 + ' ' + R2 + ')'];
          for (bi = 0; bi < beliefs.length; bi++) {
            d.push({ t: P(opRes(beliefs[bi](p1[0], p1[1]), op1), opRes(cmpLex(p2[0], p2[1]), op2)), tag: 'ST-9' });
            d.push({ t: P(opRes(cmpLex(p1[0], p1[1]), op1), opRes(beliefs[bi](p2[0], p2[1]), op2)), tag: 'ST-9' });
          }
        } else if (sk === 2) {
          var x = r.name('str'), y = r.name('str');
          code = [x + ' = ' + L1, y + ' = ' + R1, 'if ' + x + ' < ' + y + ':', '    print(' + x + ')', 'else:', '    print(' + y + ')'];
          for (bi = 0; bi < beliefs.length; bi++) d.push({ t: beliefs[bi](p1[0], p1[1]) < 0 ? p1[0] : p1[1], tag: 'ST-9' });
        } else {
          var fn = r.pick(['max', 'min']);
          code = ['print(' + fn + '(' + L1 + ', ' + R1 + '))'];
          for (bi = 0; bi < beliefs.length; bi++) {
            var c = beliefs[bi](p1[0], p1[1]);
            d.push({ t: (fn === 'max') === (c > 0) ? p1[0] : p1[1], tag: 'ST-9' });
          }
        }
        var why = 'As strings comparam-se carácter a carácter, pelo código de cada um: as maiúsculas vêm antes das minúsculas e os algarismos antes das letras; não conta o comprimento nem o valor numérico.';
        if (p1[2] === 'num') why += ' ' + q1(p1[0]) + ' e ' + q1(p1[1]) + ' comparam-se pelo primeiro algarismo: ' + q1(p1[0].charAt(0)) + ' com ' + q1(p1[1].charAt(0)) + '.';
        if (p1[2] === 'case') why += ' ' + q1(p1[0].charAt(0)) + ' (maiúscula) vem antes de ' + q1(p1[1].charAt(0)) + '.';
        if (p1[2] === 'pre') why += ' ' + q1(p1[0]) + ' é o início de ' + q1(p1[1]) + ', por isso é menor.';
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'str.iter.ciclo', cat: 'str', concept: 'index', level: 2,
      formats: ['count', 'output', 'trace', 'fill', 'mc'],
      gen: function (r, fmt) {
        var v = r.name('str'), q = r.quote(), c = r.pick(['c', 'ch', 'letra', 'car']);
        r.reserve(c);
        var w = fmt === 'trace' ? r.word(3, 5) : r.word(5, 9), n = w.length, s0 = v + ' = ' + h.lit(w, q);
        var sk = fmt === 'trace' ? r.pick([0, 2]) : fmt === 'fill' ? r.pick([0, 2]) : fmt === 'count' ? r.pick([0, 1, 3]) : r.int(0, 4);
        var code, sp = {}, acc = r.name('acc'), i = r.name('idx'), nv, why;
        if (sk === 0) {
          nv = r.name('num');
          var L = w.charAt(r.int(0, n - 1)), useIn = r.chance(0.4), cond = useIn ? c + ' in ' + h.lit(VOW, q) : c + ' == ' + h.lit(L, q);
          var hits = 0; for (var k = 0; k < n; k++) if (useIn ? VOW.indexOf(w.charAt(k)) >= 0 : w.charAt(k) === L) hits++;
          if (fmt === 'trace' && n + hits + 1 > 8) return null;
          code = [s0, nv + ' = 0', 'for ' + c + ' in ' + v + ':', '    if ' + cond + ':', '        ' + (r.chance(0.5) ? nv + ' += 1' : nv + ' = ' + nv + ' + 1'), 'print(' + nv + ')'];
          sp.trace = [c, nv]; sp.blank = { line: 4 };
          sp.distractors = fmt === 'fill' ? [{ t: nv + ' += ' + c, tag: 'TY-4' }] : [];
          if (fmt === 'count') {
            sp.prompt = 'Quantas vezes corre a linha ' + h.trim(code[4]) + '?';
            sp.count = function (res) { return parseInt(res.out, 10); };
          }
          why = 'O for percorre ' + q1(w) + ' carácter a carácter e o contador sobe 1 em cada ' + (useIn ? 'vogal' : q1(L)) + ': ' + hits + '.';
        } else if (sk === 1) {
          code = [s0, 'for ' + c + ' in ' + v + ':', '    if ' + c + ' in ' + h.lit(VOW, q) + ':', '        print(' + c + ')'];
          var vs = []; for (var k1 = 0; k1 < n; k1++) if (VOW.indexOf(w.charAt(k1)) >= 0) vs.push(w.charAt(k1));
          if (!vs.length) return null;
          if (fmt === 'count') sp.prompt = r.pick(['Quantas linhas aparecem no ecrã?', 'Quantas vezes corre o print?']);
          why = 'O for dá cada carácter de ' + q1(w) + ' por ordem; só as vogais passam no if: ' + vs.join(', ') + '.';
        } else if (sk === 2) {
          var front = r.chance(0.6);
          code = [s0, acc + ' = ' + h.lit('', q), 'for ' + c + ' in ' + v + ':', '    ' + acc + ' = ' + (front ? c + ' + ' + acc : acc + ' + ' + c + ' * 2'), 'print(' + acc + ')'];
          sp.trace = [acc]; sp.blank = { line: 3 };
          sp.distractors = fmt === 'fill' ? [{ t: acc + ' = ' + c, tag: 'VA-4' }, { t: acc + ' = ' + acc + ' + 1', tag: 'TY-4' }] : [];
          if (fmt === 'mc') sp.fallback = [front ? w : w.split('').reverse().join(''), w];
          why = 'O acumulador começa na string vazia e em cada volta ' + (front ? 'o carácter vai para a frente, por isso a palavra sai invertida' : 'junta-se o carácter repetido duas vezes no fim') + ': ' + q1(front ? w.split('').reverse().join('') : w.replace(/(.)/g, '$1$1')) + '.';
        } else if (sk === 3) {
          var st = r.pick([2, 3]), useEnd = fmt !== 'count' && r.chance(0.5);
          code = [s0, 'for ' + i + ' in range(len(' + v + ')):', '    if ' + i + ' % ' + st + ' == 0:', useEnd ? '        print(' + v + '[' + i + '], end=' + h.lit('', q) + ')' : '        print(' + i + ', ' + v + '[' + i + '])'];
          if (useEnd) code.push('print()');
          sp.mis = ['RG-1', 'ST-1'];
          why = 'range(len(' + v + ')) dá os índices 0 a ' + (n - 1) + '; só os múltiplos de ' + st + ' passam no if, e ' + v + '[' + i + '] é o carácter nesse índice (o primeiro é 0).';
        } else {
          var stp = r.pick([1, 2]);
          code = [s0, i + ' = len(' + v + ') - 1', 'while ' + i + ' >= 0:', '    print(' + v + '[' + i + '], end=' + h.lit('', q) + ')', '    ' + i + ' -= ' + stp, 'print()'];
          sp.mis = ['WH-2', 'ST-1'];
          why = i + ' começa no último índice (' + (n - 1) + ') e desce ' + stp + ' de cada vez enquanto for >= 0, por isso os caracteres saem do fim para o início.';
        }
        sp.code = code; sp.why = why;
        if (!sp.prompt) sp.prompt = ph(r, fmt);
        return sp;
      }
    },
    {
      id: 'str.prog.ciclos', cat: 'str', concept: 'slice', level: 3,
      formats: ['output', 'mc', 'trace', 'count', 'fill'],
      gen: function (r, fmt) {
        var v = r.name('str'), q = r.quote(), f = r.name('func'), i = r.name('idx'), sp = {}, code, why;
        var sk = fmt === 'trace' ? r.pick([1, 2]) : fmt === 'count' ? 1 : fmt === 'fill' ? r.pick([2, 4]) : r.int(0, 4);
        if (sk === 0) {
          var w1 = r.pick(PALIN), w2 = r.word(4, 8), p = r.pick(['p', 'pal', 'x']);
          r.reserve(p);
          var ord = r.chance(0.5) ? [w1, w2] : [w2, w1];
          code = ['def ' + f + '(' + v + '):', '    return ' + v + ' == ' + v + '[::-1]', '', 'for ' + p + ' in (' + h.lit(ord[0], q) + ', ' + h.lit(ord[1], q) + '):', '    print(' + p + ', ' + f + '(' + p + '))'];
          sp.fallback = [P(ord[0], true) + '\n' + P(ord[1], true), P(ord[0], false) + '\n' + P(ord[1], false), P(ord[0], ord[0] !== w1) + '\n' + P(ord[1], ord[1] !== w1)];
          why = v + '[::-1] é a string invertida; a função devolve True só quando a palavra se lê igual nos dois sentidos, como ' + q1(w1) + '.';
        } else if (sk === 1) {
          var w = fmt === 'trace' ? r.word(5, 8) : r.word(6, 10), k = r.int(1, 3), cut = r.pick(['[1:]', '[:-1]', '[1:-1]', '[2:]']);
          var drop = cut === '[1:-1]' || cut === '[2:]' ? 2 : 1, it = 0, s = w.length;
          while (s > k) { s -= drop; it++; }
          if (fmt === 'trace' && it + 1 > 8) return null;
          code = [v + ' = ' + h.lit(w, q), 'while len(' + v + ') > ' + k + ':', '    print(' + v + ')', '    ' + v + ' = ' + v + cut, 'print(' + h.lit('fim', q) + ', ' + v + ')'];
          if (fmt === 'trace') code.splice(2, 1);
          if (fmt === 'count') { sp.prompt = 'Quantas vezes corre o corpo do ciclo while?'; sp.count = function (res) { return res.out.split('\n').length - 1; }; }
          sp.trace = [v]; sp.mis = ['WH-2', 'ST-3'];
          why = 'Em cada volta ' + v + ' = ' + v + cut + ' tira ' + drop + ' carácter(es); o ciclo para quando len(' + v + ') já não é maior do que ' + k + ' (' + it + ' voltas).';
        } else if (sk === 2) {
          var w3 = fmt === 'trace' ? r.word(4, 6) : r.word(5, 9), acc = r.name('acc'), st = 2;
          code = [v + ' = ' + h.lit(w3, q), acc + ' = ' + h.lit('', q), i + ' = 0', 'while ' + i + ' < len(' + v + '):', '    ' + acc + ' = ' + acc + ' + ' + v + '[' + i + ']', '    ' + i + ' += ' + st, 'print(' + acc + ', ' + acc + ' == ' + v + '[::' + st + '])'];
          sp.trace = [i, acc]; sp.mis = ['WH-2', 'ST-1']; sp.blank = { line: 5 };
          sp.distractors = fmt === 'fill' ? [{ t: i + ' += 1', tag: '' }] : [];
          why = i + ' vai de 2 em 2 (0, 2, 4, …) enquanto for menor do que len(' + v + '); ' + acc + ' junta esses caracteres, que são exatamente ' + v + '[::2].';
        } else if (sk === 3) {
          var w4 = r.word(5, 9), cc = r.chance(0.6) ? w4.charAt(r.int(1, w4.length - 1)) : 'z';
          code = [v + ' = ' + h.lit(w4, q), i + ' = 0', 'while ' + i + ' < len(' + v + ') and ' + v + '[' + i + '] != ' + h.lit(cc, q) + ':', '    ' + i + ' += 1', 'print(' + i + ', ' + v + '.find(' + h.lit(cc, q) + '))'];
          sp.mis = ['WH-2'];
          var fi = w4.indexOf(cc);
          sp.distractors = fi < 0 ? [{ t: P(w4.length, false), tag: 'ST-7' }, { t: P(w4.length, w4.length), tag: 'ST-7' }] : [{ t: P(fi, fi + 1), tag: 'ST-1' }];
          why = 'O ciclo avança ' + i + ' até encontrar ' + q1(cc) + (fi < 0 ? ' ou chegar ao fim (' + w4.length + '); como não existe, find devolve -1.' : ': para no índice ' + fi + ', o mesmo que find devolve.');
        } else {
          var w5 = r.word(5, 9), kk = r.int(1, 3), sign = r.chance(0.5);
          code = ['def ' + f + '(' + v + ', n):', '    return ' + v + '[n:] + ' + v + '[:n]', '', 'print(' + f + '(' + h.lit(w5, q) + ', ' + (sign ? kk : -kk) + '))'];
          sp.mis = ['ST-3']; sp.blank = { line: 1 };
          sp.distractors = fmt === 'fill' ? [{ t: 'return ' + v + '[n:] + ' + v + '[:n - 1]', tag: 'ST-3' }, { t: 'return ' + v + '[n + 1:] + ' + v + '[:n + 1]', tag: 'ST-1' }] : [];
          why = v + '[n:] vai do índice n ao fim e ' + v + '[:n] do início até antes de n; juntos rodam a palavra ' + (sign ? kk : -kk) + ' posições' + (sign ? '' : ' (com n negativo, os últimos ' + kk + ' caracteres passam para a frente)') + '.';
        }
        sp.code = code; sp.why = why;
        if (!sp.prompt) sp.prompt = ph(r, fmt);
        return sp;
      }
    },
    {
      id: 'str.order.funcoes', cat: 'str', concept: 'str-metodos', level: 2,
      formats: ['parsons', 'self'],
      gen: function (r, fmt) {
        var v = r.pick(['s', 'texto', 'palavra']), acc = r.pick(['res', 'nova', 'resultado']), c = r.pick(['c', 'ch', 'letra']), q = r.quote();
        var w = r.word(4, 8), sp, k = r.int(0, 3);
        if (k === 0) {
          sp = {
            prompt: 'Organiza a função inverte(' + v + '), que devolve a string ' + v + ' de trás para a frente, sem usar fatias.',
            code: ['def inverte(' + v + '):', '    ' + acc + ' = ' + h.lit('', q), '    for ' + c + ' in ' + v + ':', '        ' + acc + ' = ' + c + ' + ' + acc, '    return ' + acc],
            parsons: { distractors: [{ of: 1, text: acc + ' = 0', tag: 'AC-2' }], indentTag: 'AC-3', test: ['print(inverte(' + h.lit(w, q) + '))'] },
            checklist: ['Acumulador começa na string vazia', 'Cada carácter vai para a frente: ' + c + ' + ' + acc, 'return fora do ciclo'],
            why: 'O acumulador de strings começa em ' + q1('') + ' (o 0 dava TypeError ao juntar texto) e o return fica depois do ciclo.'
          };
        } else if (k === 1) {
          sp = {
            prompt: 'Organiza a função grita(' + v + '), que tira os espaços das pontas, passa a maiúsculas e devolve o resultado com ' + q1('!') + ' no fim.',
            code: ['def grita(' + v + '):', '    ' + v + ' = ' + v + '.strip()', '    ' + v + ' = ' + v + '.upper()', '    return ' + v + ' + ' + h.lit('!', q)],
            parsons: { distractors: [{ of: 2, text: v + '.upper()', tag: 'ST-5' }], indentTag: 'IF-5', test: ['print(grita(' + h.lit('  ' + w + ' ', q) + '))'] },
            checklist: ['Cada método guardado com atribuição (' + v + ' = ' + v + '.upper())', 'strip antes de juntar o !', 'return no fim'],
            why: 'Os métodos de string devolvem strings novas: só com ' + v + ' = ' + v + '.upper() é que ' + v + ' passa a maiúsculas.'
          };
        } else if (k === 2) {
          sp = {
            prompt: 'Organiza a função capitaliza(' + v + '), que devolve ' + v + ' com o primeiro carácter em maiúscula.',
            code: ['def capitaliza(' + v + '):', '    primeira = ' + v + '[0].upper()', '    resto = ' + v + '[1:]', '    return primeira + resto'],
            parsons: { distractors: [{ of: 1, text: v + '[0] = ' + v + '[0].upper()', tag: 'ST-6' }, { of: 2, text: 'resto = ' + v + '[2:]', tag: 'ST-1' }], indentTag: 'IF-5', test: ['print(capitaliza(' + h.lit(w, q) + '))'] },
            checklist: ['Não atribuir a ' + v + '[0] (strings são imutáveis)', 'O resto começa no índice 1', 'Juntar as partes com +'],
            why: 'Não se pode alterar ' + v + '[0]; constrói-se uma string nova com ' + v + '[0].upper() + ' + v + '[1:].'
          };
        } else {
          sp = {
            prompt: 'Organiza a função sem_vogais(' + v + '), que devolve ' + v + ' sem as vogais minúsculas.',
            code: ['def sem_vogais(' + v + '):', '    ' + acc + ' = ' + h.lit('', q), '    for ' + c + ' in ' + v + ':', '        if ' + c + ' not in ' + h.lit(VOW, q) + ':', '            ' + acc + ' += ' + c, '    return ' + acc],
            parsons: { distractors: [{ of: 3, text: 'if ' + c + ' != ' + h.lit(VOW, q) + ':', tag: 'ST-9' }, { of: 1, text: acc + ' = 0', tag: 'AC-2' }], indentTag: 'AC-3', test: ['print(sem_vogais(' + h.lit(w, q) + '))'] },
            checklist: ['Acumulador começa em ' + q1(''), 'not in para testar se o carácter é vogal', 'return fora do ciclo'],
            why: 'Percorre-se a string carácter a carácter e só se juntam os que não estão em ' + q1(VOW) + '; o acumulador de texto começa vazio.'
          };
        }
        if (fmt === 'self') { sp.prompt = sp.prompt.replace('Organiza', 'Escreve à mão'); sp.sol = sp.code; delete sp.code; delete sp.parsons; }
        return sp;
      }
    },
    {
      id: 'str.teoria.imutavel', cat: 'str', concept: 'immut', level: 1,
      formats: ['concept'], variants: 5,
      gen: function (r) {
        var v = r.name('str'), Q = [
          { q: 'Uma string (str) em Python é…', a: 'Uma sequência homogénea e imutável', d: [['Uma sequência heterogénea e mutável', 'ST-6'], ['Um tipo numérico', ''], ['Uma sequência heterogénea e imutável', '']], w: 'Uma string só contém caracteres (é homogénea) e não pode ser alterada no lugar (é imutável).' },
          { q: 'Depois de ' + v + ' = ' + v + '.upper(), o que aconteceu?', a: v + ' passou a referir uma string nova, em maiúsculas', d: [['A string original foi alterada no lugar', 'ST-5'], [v + ' ficou igual, porque upper() não devolve nada', ''], ['Dá TypeError, porque as strings são imutáveis', 'ST-6']], w: 'upper() devolve uma string nova; a atribuição faz ' + v + ' passar a referir essa nova string. A antiga não muda.' },
          { q: 'Sendo ' + v + ' uma string, qual destas instruções é válida?', a: v + ' = ' + v + " + '!'", d: [[v + "[0] = 'A'", 'ST-6'], [v + "[-1] = '!'", 'ST-6'], [v + '.append(' + "'!'" + ')', '']], w: 'Não se altera uma string no lugar; cria-se uma nova (por exemplo com +) e volta-se a atribuir.' },
          { q: 'Que erro dá ' + v + "[0] = 'x', sendo " + v + ' uma string?', a: 'TypeError', d: [['Nenhum: a primeira letra passa a x', 'ST-6'], ['ValueError', 'ER-5'], ['IndexError', '']], w: "A string não suporta atribuição a um item: 'str' object does not support item assignment (TypeError)." },
          { q: 'Depois de ' + v + '.replace(' + "'a', 'o'" + ') numa linha sozinha, o que tem ' + v + '?', a: 'O mesmo texto de antes', d: [['O texto com todos os a trocados por o', 'ST-5'], ['O texto com só o primeiro a trocado', 'ST-8'], ['None', '']], w: 'replace devolve uma string nova; numa linha sozinha esse resultado perde-se e ' + v + ' fica igual.' }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },

    // =====================================================================
    // TUPLOS
    // =====================================================================
    {
      id: 'tup.teoria.imutavel', cat: 'tup', concept: 'immut', level: 1,
      formats: ['concept'], variants: 4,
      desc: 'Imutabilidade de tuplos e strings vs instrução destrutiva de atribuição (Questão 3 do exame e variantes).',
      gen: function (r) {
        var Q = [
          // Variante 0: Questão 3 original do exame
          {
            q: 'Considere as propriedades dos tipos str e tuple e o conceito de instrução destrutiva em Python. Qual das seguintes opções está correta?',
            a: 'A instrução de atribuição é destrutiva porque substitui (destrói) a associação anterior do nome da variável no espaço de nomes por uma referência para um novo objeto, embora os objetos str e tuple em si sejam imutáveis e não permitam a modificação direta dos seus elementos por índice.',
            d: [
              ['Como str e tuple são tipos imutáveis, uma variável associada a um tuplo não pode sofrer uma instrução destrutiva de reatribuição (como t = t + (1,)).', 'TU-5'],
              ['Os objetos do tipo tuple são imutáveis, mas os objetos do tipo str permitem a substituição direta de caracteres individuais através de indexação (por exemplo, s[0] = \'a\').', 'ST-6'],
              ['Para definir um objeto do tipo tuple com apenas um elemento (por exemplo, o inteiro 5), basta envolver o valor entre parênteses (5).', 'TU-1']
            ],
            w: 'A atribuição (=) é uma instrução destrutiva para o espaço de nomes: destrói a ligação anterior do nome da variável e aponta-a para um novo objeto. No entanto, os objetos str e tuple são imutáveis: não podem ser modificados no lugar (s[0]=\'a\' e t[0]=1 dão TypeError). Para criar um tuplo de um só elemento é mandatória a vírgula: (5,).'
          },
          // Variante 1: Reatribuição vs mutação no local
          {
            q: 'Qual é a diferença entre reatribuição de variável e mutação de objeto em Python, no contexto de tuplos e strings?',
            a: 'A reatribuição (como t = t + (1,)) associa a variável a um objeto novo acabado de criar; a mutação tentaria alterar o objeto existente no lugar, o que é proibido em tipos imutáveis como str e tuple (TypeError).',
            d: [
              ['A reatribuição altera diretamente a memória interna do tuplo original sem criar um novo objeto.', 'TU-5'],
              ['Variáveis associadas a tuplos ficam imutáveis e não podem ser reatribuídas a novos valores.', 'TU-5'],
              ['Em Python, as strings admitem mutação direta por índice mas os tuplos não.', 'ST-6']
            ],
            w: 'Em Python, variáveis são rótulos para objetos. `t = t + (1,)` constrói um novo tuplo na memória e cola a etiqueta `t` a ele. O tuplo anterior não é mutado, pois tuplos são imutáveis.'
          },
          // Variante 2: Criação de tuplo de um só elemento
          {
            q: 'Qual das seguintes instruções define com sucesso um objeto do tipo tuple contendo unicamente o número 5?',
            a: 't = (5,) ou t = 5,',
            d: [
              ['t = (5)', 'TU-1'],
              ['t = tuple(5)', 'TU-1'],
              ['t = [5,]', 'TU-1']
            ],
            w: 'Em Python, o que cria o tuplo é a vírgula, e não os parênteses. `(5)` é apenas o inteiro 5 entre parênteses de agrupamento aritmético. Para ser tuplo com um único elemento é obrigatório usar vírgula: `(5,)` ou `5,`.'
          },
          // Variante 3: Tuplos com objetos mutáveis no interior
          {
            q: 'Considere o tuplo t = (1, 2, [3, 4]). O que acontece ao executar t[0] = 9 e t[2].append(5)?',
            a: 't[0] = 9 lança TypeError porque o tuplo não permite alterar os seus elementos; mas t[2].append(5) é executado com sucesso porque a lista interna é um objeto mutável.',
            d: [
              ['Ambas as operações lançam TypeError porque todos os objetos dentro de um tuplo tornam-se automaticamente imutáveis.', 'TU-3'],
              ['Ambas as operações funcionam porque a presença da lista torna o tuplo inteiro mutável.', 'TU-3'],
              ['t[2].append(5) lança AttributeError porque tuplos não têm o método append.', '']
            ],
            w: 'A imutabilidade do tuplo impede trocar os elementos que ele referencia (t[0]=9 dá TypeError). Mas se um dos elementos referenciados for mutável (como uma lista em t[2]), o conteúdo interno dessa lista pode ser alterado normalmente.'
          }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },
    {
      id: 'tup.slice.concat', cat: 'tup', concept: 'tup1', level: 2,
      formats: ['mc', 'output'],
      desc: 'Slicing de strings, reversão e concatenação com tuplos de um elemento (Questão 5 do exame e variantes).',
      gen: function (r, fmt) {
        var s = r.name('str'), t = r.name('tup');
        var w = r.pick(['python', 'escola', 'castelo', 'planeta', 'estrela', 'janela']);
        var q = r.quote();
        var a = 1, b = 4;
        var s_mid = w.slice(a, b);
        var s_last = w.charAt(w.length - 1);
        var s_rev = w.slice(0, 2).split('').reverse().join('');
        var s_unrev = w.slice(0, 2);
        var s_mid_off = w.slice(0, b - 1);
        var s_mid_ext = w.slice(a, b + 1);
        var code = [
          s + ' = ' + h.lit(w, q),
          t + ' = (' + s + '[' + a + ':' + b + '],) + (' + s + '[-1], ' + s + '[:2][::-1])',
          'print(' + t + ')'
        ];
        var distractors = [
          { t: "('" + s_mid_off + "', '" + s_last + "', '" + s_rev + "')", tag: 'ST-1' },
          { t: "('" + s_mid + "', '" + s_last + "', '" + s_unrev + "')", tag: 'ST-3' },
          { t: "('" + s_mid_ext + "', '" + s_last + "', '" + s_rev + "')", tag: 'ST-3' }
        ];
        var why = '1. ' + s + '[' + a + ':' + b + '] extrai os caracteres dos índices ' + a + ' a ' + (b - 1) + ': ' + q1(s_mid) + '.\n' +
          '2. Com a vírgula, (' + s + '[' + a + ':' + b + '],) é o tuplo de um só elemento (' + q1(s_mid) + ',).\n' +
          '3. ' + s + '[-1] é o último carácter ' + q1(s_last) + ' e ' + s + '[:2][::-1] inverte os dois primeiros caracteres para ' + q1(s_rev) + ', formando o tuplo (' + q1(s_last) + ', ' + q1(s_rev) + ').\n' +
          '4. A concatenação (+) de tuplos junta-os, resultando no tuplo de 3 elementos: (\'' + s_mid + '\', \'' + s_last + '\', \'' + s_rev + '\').';
        return {
          code: code,
          distractors: distractors,
          prompt: ph(r, fmt),
          why: why
        };
      }
    },
    {
      id: 'tup.um.virgula', cat: 'tup', concept: 'tup1', level: 1,
      formats: ['mc', 'output'],
      desc: 'Distinção entre parênteses de agrupamento (int) e vírgula de tuplo (TU-1).',
      gen: function (r, fmt) {
        var a = r.name('num'), b = r.name('tup'), k = r.int(2, 9);
        // len() of an int raises TypeError, which only mc can show.
        var op = fmt === 'output' || r.chance(0.5) ? 'print(' + a + ' * 2, ' + b + ' * 2)' : 'print(len((' + a + ')), len(' + b + '))';
        var code = [
          a + ' = (' + k + ')',
          b + ' = (' + k + ',)',
          op
        ];
        return {
          code: code,
          mis: ['TU-1'],
          why: '(' + k + ') é o número inteiro ' + k + ' (os parênteses apenas agrupam expressões). Para criar um tuplo de um elemento é obrigatório usar a vírgula: (' + k + ',).'
        };
      }
    },
    {
      id: 'tup.unpack.troca', cat: 'tup', concept: 'unpack', level: 2,
      formats: ['mc', 'output'],
      desc: 'Desempacotamento de tuplos e troca de variáveis a, b = b, a (TU-6, VA-7).',
      gen: function (r, fmt) {
        var a = r.name('num'), b = r.name('num');
        if (a === b) b = 'y';
        var va = r.int(2, 7), vb = r.int(8, 15);
        var code = [
          a + ' = ' + va,
          b + ' = ' + vb,
          a + ', ' + b + ' = ' + b + ' + 1, ' + a + ' * 2',
          'print(' + a + ', ' + b + ')'
        ];
        var distractors = [
          { t: (vb + 1) + ' ' + ((vb + 1) * 2), tag: 'VA-7' },
          { t: va + ' ' + vb, tag: '' },
          { t: vb + ' ' + va, tag: 'TU-6' }
        ];
        return {
          code: code,
          distractors: distractors,
          prompt: ph(r, fmt),
          why: 'Na atribuição múltipla `a, b = b + 1, a * 2`, o lado direito é avaliado primeiro na totalidade como um tuplo (' + (vb + 1) + ', ' + (va * 2) + '). Em seguida, esse tuplo é desempacotado simultaneamente para as variáveis à esquerda: ' + a + ' fica com ' + (vb + 1) + ' e ' + b + ' fica com ' + (va * 2) + '.'
        };
      }
    }
  ]);
})();
