// Pacote misto: encontra o erro (bug), escrever à mão (papel) e ordena o código (order).
(function () {
  'use strict';
  var h = GEN.h;
  var I1 = '    ', I2 = '        ', I3 = '            ';

  // ---------- small helpers ----------
  function q1(s) { return h.lit(s, "'"); }
  function tup(a) { return a.length === 1 ? '(' + a[0] + ',)' : '(' + a.join(', ') + ')'; }
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  var NOMES = ['Ana', 'Rui', 'Inês', 'Tiago', 'Marta', 'João', 'Beatriz', 'Diogo', 'Sofia', 'Pedro'];
  function nums(r, k, lo, hi) { return r.distinct(k, lo, hi); }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function isVowel(c) { return 'aeiou'.indexOf(c) >= 0; }
  function cnt(s, f) { var n = 0; for (var i = 0; i < s.length; i++) if (f(s.charAt(i))) n++; return n; }

  // =====================================================================
  // ENCONTRA O ERRO
  // =====================================================================
  var BUG_ASK = ['Em que linha está o erro?', 'Este programa tem um erro. Em que linha está?', 'Qual é a linha com o erro?'];
  var TB_ASK = ['Ao correr este código, que erro aparece e em que linha?', 'Este programa para com um erro. Qual é o erro e em que linha?'];
  var LOGIC_ASK = [
    function (w) { return 'Este programa devia ' + w + ', mas o resultado sai errado. Em que linha está o erro?'; },
    function (w) { return 'O objetivo é ' + w + '. O programa corre sem erros, mas não faz o pedido. Que linha tem de ser corrigida?'; },
    function (w) { return 'Pretende-se ' + w + '. Há uma linha errada: qual?'; }
  ];
  function errAsk(r, fmt) { return r.pick(fmt === 'traceback' ? TB_ASK : BUG_ASK); }
  function logicAsk(r, w) { return r.pick(LOGIC_ASK)(w); }
  // Spec for a bug found by a crash (bug and traceback formats).
  function crash(r, fmt, code, line, fix, why, o) {
    o = o || {};
    var sp = { code: code, bug: { line: line, fix: fix }, prompt: errAsk(r, fmt), why: why };
    if (o.tags) sp.bug.tags = o.tags;
    if (o.inputs) { sp.inputs = o.inputs; sp.prompt = (fmt === 'traceback' ? 'Quando o programa pede, escreves ' + o.inputs.join(' e depois ') + '. ' : '') + sp.prompt; }
    return sp;
  }
  // Spec for a logic bug: the program runs, but does not do what the prompt asks.
  function logic(r, code, line, fix, what, why, o) {
    o = o || {};
    var sp = { code: code, bug: { line: line, fix: fix }, prompt: logicAsk(r, what), why: why };
    if (o.tags) sp.bug.tags = o.tags;
    return sp;
  }

  // Syntax errors in conditions (if / elif / else).
  function sintaxeCond(r, fmt) {
    var x = r.name('num'), k = r.int(0, 6), v = r.int(1, 60), a = r.int(2, 9), b = a + r.int(5, 20), lim = r.int(10, 50);
    var Q = r.quote(), L = function (s) { return h.lit(s, Q); };
    if (k === 0) {
      var d = r.pick([2, 3, 5]), w = d === 2 ? ['par', 'ímpar'] : ['múltiplo de ' + d, 'não é múltiplo de ' + d];
      return crash(r, fmt, [x + ' = ' + v, 'if ' + x + ' % ' + d + ' = 0:', I1 + 'print(' + L(w[0]) + ')', 'else:', I1 + 'print(' + L(w[1]) + ')'], 1,
        'if ' + x + ' % ' + d + ' == 0:', 'Para comparar usa-se ==. Um só = é uma atribuição e, dentro de uma condição, dá SyntaxError na linha 2.');
    }
    if (k === 1 || k === 2) {
      var lm = r.name('num'), w2 = r.pick([['acima', 'abaixo'], ['grande', 'pequeno'], ['passa', 'não passa']]);
      var code = [x + ' = ' + v, lm + ' = ' + lim, 'if ' + x + ' > ' + lm + ':', I1 + 'print(' + L(w2[0]) + ')', 'else:', I1 + 'print(' + L(w2[1]) + ')'];
      var bl = k === 1 ? 2 : 4, fix = code[bl];
      code[bl] = fix.slice(0, -1);
      return crash(r, fmt, code, bl, fix, 'As linhas que abrem um bloco (if, elif, else, for, while, def) terminam sempre com dois pontos. Falta o : na linha ' + (bl + 1) + ', o que dá SyntaxError.');
    }
    if (k === 3) {
      var n = r.name('num');
      return crash(r, fmt, [n + ' = ' + r.int(0, 20), 'if ' + n + ' >= 18:', I1 + 'print(' + L('Muito bom') + ')', 'else if ' + n + ' >= 10:', I1 + 'print(' + L('Aprovado') + ')', 'else:', I1 + 'print(' + L('Reprovado') + ')'], 3,
        'elif ' + n + ' >= 10:', 'Em Python não existe «else if»: escreve-se elif. A linha 4 dá SyntaxError.');
    }
    if (k === 4) {
      return crash(r, fmt, [x + ' = ' + v, 'if ' + x + ' > ' + a + ' and < ' + b + ':', I1 + 'print(' + L('dentro') + ')', 'else:', I1 + 'print(' + L('fora') + ')'], 1,
        'if ' + x + ' > ' + a + ' and ' + x + ' < ' + b + ':', 'Cada lado do and tem de ser uma condição completa: ' + x + ' > ' + a + ' and ' + x + ' < ' + b + '. «and < ' + b + '» não tem nada à esquerda do < e dá SyntaxError na linha 2.');
    }
    if (k === 5) {
      var y = r.name('num');
      return crash(r, fmt, [x + ' = ' + v, y + ' = ' + r.int(1, 60), 'if ' + x + ' > 0 && ' + y + ' > 0:', I1 + 'print(' + L('ambos positivos') + ')', 'print(' + L('fim') + ')'], 2,
        'if ' + x + ' > 0 and ' + y + ' > 0:', 'O «e» lógico em Python escreve-se and. && vem de outras linguagens e dá SyntaxError na linha 3.');
    }
    return crash(r, fmt, [x + ' = ' + v, 'if ' + x + ' =< ' + lim + ':', I1 + 'print(' + L('dentro do limite') + ')', 'else:', I1 + 'print(' + L('acima do limite') + ')'], 1,
      'if ' + x + ' <= ' + lim + ':', 'O operador «menor ou igual» escreve-se <= (primeiro o <, depois o =). =< não existe e dá SyntaxError na linha 2.');
  }

  // Syntax and indentation errors in blocks (for, while, def, strings).
  function sintaxeBloco(r, fmt) {
    var k = r.int(0, 6), acc = r.name('acc'), i = r.name('idx'), n = r.int(3, 8), f = r.name('func'), x = r.name('num');
    var Q = r.quote(), L = function (s) { return h.lit(s, Q); };
    if (k === 0) {
      return crash(r, fmt, [acc + ' = 0', 'for ' + i + ' in range(1, ' + n + ')', I1 + acc + ' += ' + i, 'print(' + acc + ')'], 1,
        'for ' + i + ' in range(1, ' + n + '):', 'O cabeçalho do for termina com dois pontos. Sem o : a linha 2 dá SyntaxError.');
    }
    if (k === 1) {
      var m = r.int(2, 5), arg = r.int(2, 9);
      return crash(r, fmt, ['def ' + f + '(' + x + ')', I1 + 'return ' + x + ' * ' + m, '', 'print(' + f + '(' + arg + '))'], 0,
        'def ' + f + '(' + x + '):', 'A linha do def termina com dois pontos, depois dos parênteses. Sem o : a linha 1 dá SyntaxError.');
    }
    if (k === 2) {
      return crash(r, fmt, [i + ' = 0', 'while ' + i + ' < ' + n, I1 + 'print(' + i + ')', I1 + i + ' += 1'], 1,
        'while ' + i + ' < ' + n + ':', 'O cabeçalho do while termina com dois pontos. Sem o : a linha 2 dá SyntaxError.');
    }
    if (k === 3) {
      return crash(r, fmt, [x + ' = ' + n, 'for ' + i + ' in range(' + x + '):', 'print(' + i + ')', 'print(' + L('fim') + ')'], 2,
        I1 + 'print(' + i + ')', 'Depois de uma linha que acaba em : tem de vir um bloco indentado. A linha 3 está encostada à esquerda e dá IndentationError.');
    }
    if (k === 4) {
      var w = r.pick(['Bom dia', 'Olá', 'Até amanhã', 'Bem-vinda']), nm = r.name('str');
      return crash(r, fmt, [nm + ' = ' + L(r.pick(NOMES)), 'print(' + q1(w + ', ').slice(0, -1) + ' + ' + nm + ')', 'print(' + L('fim') + ')'], 1,
        'print(' + q1(w + ', ') + ' + ' + nm + ')', 'Na linha 2 a string abre com aspas mas não fecha antes do +. Uma string sem aspas a fechar dá SyntaxError.');
    }
    if (k === 5) {
      var m2 = r.int(2, 5), arg2 = r.int(2, 9);
      return crash(r, fmt, ['def ' + f + ' ' + x + ':', I1 + 'return ' + x + ' * ' + m2, '', 'print(' + f + '(' + arg2 + '))'], 0,
        'def ' + f + '(' + x + '):', 'Os parâmetros de uma função vão sempre entre parênteses: def ' + f + '(' + x + '):. Sem eles a linha 1 dá SyntaxError.');
    }
    var a = r.name('num'), b = r.name('num'), s = r.name('acc');
    return crash(r, fmt, ['def ' + f + '(' + a + ', ' + b + '):', I1 + s + ' = ' + a + ' + ' + b, 'return ' + s, '', 'print(' + f + '(' + r.int(1, 9) + ', ' + r.int(1, 9) + '))'], 2,
      I1 + 'return ' + s, 'O return faz parte do corpo da função e tem de estar indentado como a linha de cima. Encostado à esquerda, fica fora da função e dá SyntaxError na linha 3.');
  }

  // Run-time errors with types and names (TypeError, ValueError, NameError).
  function execTipos(r, fmt) {
    var k = r.int(0, 6), Q = r.quote(), L = function (s) { return h.lit(s, Q); };
    if (k === 0) {
      var nm = r.name('str'), id = r.name('num'), v = r.int(17, 40);
      return crash(r, fmt, [nm + ' = ' + L(r.pick(NOMES)), id + ' = ' + v, id + ' = ' + id + ' + 1', 'print(' + L('Para o ano, ') + ' + ' + nm + ' + ' + L(' tem ') + ' + ' + id + ' + ' + L(' anos') + ')'], 3,
        'print(' + L('Para o ano, ') + ' + ' + nm + ' + ' + L(' tem ') + ' + str(' + id + ') + ' + L(' anos') + ')',
        'Com + só se juntam strings a strings. ' + id + ' é um int, por isso a linha 4 dá TypeError; é preciso str(' + id + ').');
    }
    if (k === 1) {
      var a = r.name('num'), b = r.name('num'), v1 = r.int(12, 60);
      return crash(r, fmt, [a + ' = input(' + L('Idade? ') + ')', b + ' = ' + a + ' + 1', 'print(' + L('Para o ano tens') + ', ' + b + ')'], 0,
        a + ' = int(input(' + L('Idade? ') + '))', 'input() devolve sempre uma string. O TypeError só aparece na linha 2 (str + int), mas o erro está na linha 1: falta converter com int(input()).',
        { inputs: [String(v1)], tags: { 1: 'ER-1' } });
    }
    if (k === 2) {
      var al = r.name('num'), d2 = r.name('num'), val = r.pick(['1.75', '2.5', '0.8', '3.25']);
      return crash(r, fmt, [al + ' = int(input(' + L('Valor? ') + '))', d2 + ' = ' + al + ' * 2', 'print(' + d2 + ')'], 0,
        al + ' = float(input(' + L('Valor? ') + '))', 'int() só aceita texto de um número inteiro: int(' + q1(val) + ') dá ValueError na linha 1. Para aceitar casas decimais usa-se float(input()).',
        { inputs: [val] });
    }
    if (k === 3) {
      var p = r.name('str'), w = r.pick(['banana', 'casa', 'mar', 'janela', 'abacaxi']), fl = r.name('bool');
      return crash(r, fmt, [p + ' = ' + L(w), fl + ' = false', 'if ' + L('a') + ' in ' + p + ':', I1 + fl + ' = True', 'print(' + fl + ')'], 1,
        fl + ' = False', 'Os valores lógicos escrevem-se com maiúscula: True e False. false (minúsculo) é um nome que não existe e dá NameError na linha 2.');
    }
    if (k === 4) {
      var ar = r.name('num'), ld = r.name('num'), sq = r.pick([16, 25, 36, 49, 64, 81]);
      return crash(r, fmt, ['import math', ar + ' = ' + sq, ld + ' = sqrt(' + ar + ')', 'print(' + ld + ')'], 2,
        ld + ' = math.sqrt(' + ar + ')', 'Com import math, as funções do módulo usam-se com o prefixo: math.sqrt. sqrt sozinho não está definido e dá NameError na linha 3.');
    }
    if (k === 5) {
      var t = r.name('acc'), xx = r.name('idx'), vals = nums(r, 3, 2, 9), typo = t.slice(0, -1);
      return crash(r, fmt, [t + ' = 0', 'for ' + xx + ' in ' + tup(vals) + ':', I1 + t + ' += ' + xx, 'print(' + typo + ')'], 3,
        'print(' + t + ')', 'A variável chama-se ' + t + '; ' + typo + ' nunca foi criada. Usar um nome que não existe dá NameError na linha 4.');
    }
    var nn = r.name('num'), tt = r.name('tup'), kk = r.int(2, 9);
    return crash(r, fmt, [nn + ' = ' + kk, tt + ' = (' + nn + ')', 'print(' + L('Tamanho:') + ', len(' + tt + '))'], 1,
      tt + ' = (' + nn + ',)', '(' + nn + ') é só o número ' + kk + ' entre parênteses, não um tuplo. len() de um int dá TypeError na linha 3; o tuplo de um elemento precisa da vírgula: (' + nn + ',).',
      { tags: { 2: 'ER-1' } });
  }

  // Run-time errors with strings, tuples and functions.
  function execSeq(r, fmt) {
    var k = r.int(0, 5), Q = r.quote(), L = function (s) { return h.lit(s, Q); };
    if (k === 0) {
      var nm = r.name('str'), w = r.word(4, 8);
      return crash(r, fmt, [nm + ' = ' + L(w), nm + '[0] = ' + L(w.charAt(0).toUpperCase()), 'print(' + nm + ')'], 1,
        nm + ' = ' + L(w.charAt(0).toUpperCase()) + ' + ' + nm + '[1:]', 'As strings são imutáveis: não se pode mudar uma letra por índice. A linha 2 dá TypeError; cria-se uma string nova com ' + L(w.charAt(0).toUpperCase()) + ' + ' + nm + '[1:].');
    }
    if (k === 1) {
      var t = r.name('tup'), v = nums(r, 3, 8, 20), nv = r.int(1, 7);
      return crash(r, fmt, [t + ' = ' + tup(v), t + '[2] = ' + nv, 'print(' + t + ')'], 1,
        t + ' = ' + t + '[:2] + (' + nv + ',)', 'Os tuplos são imutáveis: ' + t + '[2] = ' + nv + ' dá TypeError na linha 2. Para «mudar» um elemento cria-se um tuplo novo: ' + t + '[:2] + (' + nv + ',).');
    }
    if (k === 2) {
      var p = r.name('str'), u = r.name('str'), w2 = r.word(4, 8);
      return crash(r, fmt, [p + ' = ' + L(w2), u + ' = ' + p + '[len(' + p + ')]', 'print(' + L('Última letra:') + ', ' + u + ')'], 1,
        u + ' = ' + p + '[len(' + p + ') - 1]', 'Os índices vão de 0 a len - 1. ' + p + '[len(' + p + ')] está uma posição depois do fim e dá IndexError na linha 2; a última letra é ' + p + '[len(' + p + ') - 1] (ou ' + p + '[-1]).');
    }
    if (k === 3) {
      var s = r.name('str'), i = r.name('idx'), w3 = r.word(3, 6);
      return crash(r, fmt, [s + ' = ' + L(w3), 'for ' + i + ' in range(len(' + s + ') + 1):', I1 + 'print(' + i + ', ' + s + '[' + i + '])'], 1,
        'for ' + i + ' in range(len(' + s + ')):', 'O IndexError aparece na linha 3, mas a causa está na linha 2: range(len(' + s + ') + 1) chega a ' + w3.length + ', um índice que não existe. Basta range(len(' + s + ')).',
        { tags: { 2: 'ER-1' } });
    }
    if (k === 4) {
      var f = r.name('func'), x = r.name('num'), y = r.name('num'), m = r.int(2, 5), a = r.int(2, 9);
      return crash(r, fmt, ['def ' + f + '(' + x + '):', I1 + 'print(' + x + ' * ' + m + ')', '', y + ' = ' + f + '(' + a + ') + 1', 'print(' + y + ')'], 1,
        I1 + 'return ' + x + ' * ' + m, 'A função mostra o valor com print mas não o devolve: ' + f + '(' + a + ') vale None, e None + 1 dá TypeError na linha 4. O erro está na linha 2, que devia ser return.',
        { tags: { 3: 'ER-1' } });
    }
    var g = r.pick(['area', 'perimetro', 'volume']), b = r.name('num'), c = r.name('num'), a1 = r.int(2, 9), a2 = r.int(2, 9);
    return crash(r, fmt, ['def ' + g + '(' + b + ', ' + c + '):', I1 + 'return ' + b + ' * ' + c, '', 'print(' + g + '(' + a1 + '))'], 3,
      'print(' + g + '(' + a1 + ', ' + a2 + '))', 'A função tem dois parâmetros (' + b + ' e ' + c + '), mas a chamada da linha 4 só passa um argumento: dá TypeError. Cada parâmetro sem valor por omissão precisa de um argumento.');
  }

  // Logic errors in loops: the program runs, but the result is wrong.
  function logicaCiclos(r) {
    var k = r.int(0, 7), N = r.int(4, 9), acc = r.name('acc'), i = r.name('idx'), Q = r.quote(), L = function (s) { return h.lit(s, Q); };
    if (k === 0) {
      return logic(r, [acc + ' = 0', 'for ' + i + ' in range(1, ' + N + '):', I1 + acc + ' += ' + i, 'print(' + acc + ')'], 1,
        'for ' + i + ' in range(1, ' + (N + 1) + '):', 'mostrar a soma dos inteiros de 1 a ' + N,
        'range(1, ' + N + ') para antes do ' + N + ', por isso o ' + N + ' nunca é somado. Para incluir o fim usa-se range(1, ' + (N + 1) + ').');
    }
    if (k === 1) {
      var p = r.pick(['prod', 'produto', 'res']);
      return logic(r, [p + ' = 0', 'for ' + i + ' in range(1, ' + (N + 1) + '):', I1 + p + ' *= ' + i, 'print(' + p + ')'], 0,
        p + ' = 1', 'mostrar o fatorial de ' + N + ' (1 × 2 × … × ' + N + ')',
        'Um produto que começa em 0 fica sempre 0. O valor inicial de um produto é 1, o elemento neutro da multiplicação.');
    }
    if (k === 2) {
      var f = r.pick(['soma', 'total', 'soma_tuplo']), t = r.name('tup'), x = r.name('num'), v = nums(r, 4, 1, 20);
      return logic(r, ['def ' + f + '(' + t + '):', I1 + acc + ' = 0', I1 + 'for ' + x + ' in ' + t + ':', I2 + acc + ' += ' + x, I2 + 'return ' + acc, '', 'print(' + f + '(' + tup(v) + '))'], 4,
        I1 + 'return ' + acc, 'mostrar a soma de todos os elementos do tuplo',
        'O return está dentro do for, por isso a função termina logo na primeira volta e devolve ' + v[0] + '. O return tem de ficar ao nível do for, depois do ciclo.');
    }
    if (k === 3) {
      return logic(r, [i + ' = 1', 'while ' + i + ' < ' + N + ':', I1 + 'print(' + i + ')', I1 + i + ' += 1'], 1,
        'while ' + i + ' <= ' + N + ':', 'mostrar os números de 1 a ' + N + ', um por linha',
        'Com < o ciclo para quando ' + i + ' chega a ' + N + ', sem o mostrar. Para incluir o ' + N + ' a condição tem de ser ' + i + ' <= ' + N + '.');
    }
    if (k === 4) {
      return logic(r, ['for ' + i + ' in range(' + N + ', 0):', I1 + 'print(' + i + ')', 'print(' + L('Partida!') + ')'], 0,
        'for ' + i + ' in range(' + N + ', 0, -1):', 'fazer uma contagem decrescente de ' + N + ' até 1 e depois mostrar Partida!',
        'range(' + N + ', 0) tem passo 1 e começa acima do fim, por isso fica vazio e só aparece Partida!. Para contar para trás é preciso o passo -1: range(' + N + ', 0, -1).');
    }
    if (k === 5) {
      var g = r.pick(['existe', 'contem', 'pertence']), t2 = r.name('tup'), v2 = r.name('num'), x2 = r.name('idx'), vals = nums(r, 3, 1, 30);
      return logic(r, ['def ' + g + '(' + t2 + ', ' + v2 + '):', I1 + 'for ' + x2 + ' in ' + t2 + ':', I2 + 'if ' + x2 + ' == ' + v2 + ':', I3 + 'return True', I2 + 'return False', '', 'print(' + g + '(' + tup(vals) + ', ' + vals[2] + '))'], 4,
        I1 + 'return False', 'dizer se o valor ' + vals[2] + ' existe no tuplo',
        'O return False está dentro do for: se o primeiro elemento não for o procurado, a função desiste logo. Só se pode concluir que não existe depois de ver todos, por isso o return False fica fora do ciclo.');
    }
    if (k === 6) {
      var t3 = r.name('tup'), mx = r.pick(['maior', 'maximo', 'top']), x3 = r.name('num'), neg = nums(r, 4, 2, 30);
      for (var j = 0; j < neg.length; j++) neg[j] = -neg[j];
      return logic(r, [t3 + ' = ' + tup(neg), mx + ' = 0', 'for ' + x3 + ' in ' + t3 + ':', I1 + 'if ' + x3 + ' > ' + mx + ':', I2 + mx + ' = ' + x3, 'print(' + mx + ')'], 1,
        mx + ' = ' + t3 + '[0]', 'mostrar o maior valor do tuplo',
        'Como todos os valores são negativos, nenhum é maior do que 0 e o programa mostra 0, que nem está no tuplo. O maior começa no primeiro elemento: ' + mx + ' = ' + t3 + '[0].');
    }
    var t4 = r.name('tup'), c = r.pick(['conta', 'quantos', 'n_maiores']), x4 = r.name('num'), lim = r.int(8, 14), vs = r.shuffle([r.int(1, lim - 1), r.int(1, lim - 1), r.int(lim + 1, 30), r.int(lim + 1, 30), r.int(1, 30)]);
    return logic(r, [t4 + ' = ' + tup(vs), c + ' = 0', 'for ' + x4 + ' in ' + t4 + ':', I1 + 'if ' + x4 + ' > ' + lim + ':', I2 + 'print(' + x4 + ', ' + L('passa') + ')', I1 + c + ' += 1', 'print(' + c + ')'], 5,
      I2 + c + ' += 1', 'mostrar os valores maiores do que ' + lim + ' e, no fim, quantos são',
      'O ' + c + ' += 1 está ao nível do if, não dentro dele, por isso conta todos os elementos. Para contar só os que passam tem de estar indentado dentro do if.');
  }

  // Logic errors in expressions: operators, indices and string methods.
  function logicaExpr(r) {
    var k = r.int(0, 7), Q = r.quote(), L = function (s) { return h.lit(s, Q); };
    if (k === 0) {
      var t = r.name('tup'), c = r.name('acc'), x = r.name('num'), v = r.shuffle([r.int(1, 9) * 2, r.int(1, 9) * 2, r.int(1, 9) * 2, r.int(0, 9) * 2 + 1]);
      return logic(r, [t + ' = ' + tup(v), c + ' = 0', 'for ' + x + ' in ' + t + ':', I1 + 'if ' + x + ' % 2 == 1:', I2 + c + ' += 1', 'print(' + c + ')'], 3,
        I1 + 'if ' + x + ' % 2 == 0:', 'contar os números pares do tuplo',
        'Um número é par quando o resto da divisão por 2 é 0. ' + x + ' % 2 == 1 apanha os ímpares; a condição certa é ' + x + ' % 2 == 0.');
    }
    if (k === 1) {
      var nm = r.name('str'), w = r.word(3, 7), m = r.pick([['upper', 'maiúsculas', w], ['lower', 'minúsculas', w.toUpperCase()]]);
      return logic(r, [nm + ' = ' + L(m[2]), nm + '.' + m[0] + '()', 'print(' + nm + ')'], 1,
        nm + ' = ' + nm + '.' + m[0] + '()', 'mostrar ' + q1(m[2]) + ' em ' + m[1],
        'Os métodos de string não alteram a string original: devolvem uma nova. Sem guardar o resultado (' + nm + ' = ' + nm + '.' + m[0] + '()), o print mostra ' + m[2] + ' sem mudanças.', { tags: { 2: 'ST-5' } });
    }
    if (k === 2) {
      var s = r.name('str'), c2 = r.name('acc'), ch = r.name('idx'), pair = r.pick([['a', 'o'], ['a', 'e'], ['e', 'o']]), w2;
      do { w2 = r.word(5, 9); } while (cnt(w2, function (z) { return z === pair[0] || z === pair[1]; }) === w2.length);
      return logic(r, [s + ' = ' + L(w2), c2 + ' = 0', 'for ' + ch + ' in ' + s + ':', I1 + 'if ' + ch + ' == ' + L(pair[0]) + ' or ' + L(pair[1]) + ':', I2 + c2 + ' += 1', 'print(' + c2 + ')'], 3,
        I1 + 'if ' + ch + ' == ' + L(pair[0]) + ' or ' + ch + ' == ' + L(pair[1]) + ':', 'contar quantas letras ' + pair[0] + ' ou ' + pair[1] + ' tem a palavra',
        ch + ' == ' + q1(pair[0]) + ' or ' + q1(pair[1]) + ' lê-se (' + ch + ' == ' + q1(pair[0]) + ') or ' + q1(pair[1]) + ', e uma string não vazia conta como verdadeira: a condição é sempre True e conta todas as letras. Cada comparação tem de ser completa.');
    }
    if (k === 3) {
      var s3 = r.name('str'), e = r.name('str'), w3 = r.word(6, 10), kk = r.int(2, 4);
      return logic(r, [s3 + ' = ' + L(w3), e + ' = ' + s3 + '[-' + kk + ':-1]', 'print(' + e + ')'], 1,
        e + ' = ' + s3 + '[-' + kk + ':]', 'mostrar as ' + kk + ' últimas letras da palavra',
        'O fim de uma fatia nunca é incluído: ' + s3 + '[-' + kk + ':-1] deixa de fora a última letra. Para ir até ao fim omite-se o segundo índice: ' + s3 + '[-' + kk + ':].');
    }
    if (k === 4) {
      var a = r.name('num'), b = r.name('num'), md = r.pick(['media', 'm', 'meio']), va = r.int(5, 19), vb = r.int(2, 19);
      if ((va + vb) % 2 === 0) vb++;
      return logic(r, [a + ' = ' + va, b + ' = ' + vb, md + ' = (' + a + ' + ' + b + ') // 2', 'print(' + md + ')'], 2,
        md + ' = (' + a + ' + ' + b + ') / 2', 'mostrar a média de ' + a + ' e ' + b + ' com casas decimais',
        '// é a divisão inteira e deita fora as casas decimais: (' + va + ' + ' + vb + ') // 2 dá ' + Math.floor((va + vb) / 2) + '. Para a média exata usa-se /, que dá ' + h.fmtF((va + vb) / 2) + '.');
    }
    if (k === 5) {
      var n5 = r.name('str'), ini = r.name('str'), w5;
      do { w5 = r.word(4, 8); } while (w5.charAt(0) === w5.charAt(1));
      return logic(r, [n5 + ' = ' + L(cap(w5)), ini + ' = ' + n5 + '[1]', 'print(' + L('Inicial:') + ', ' + ini + ')'], 1,
        ini + ' = ' + n5 + '[0]', 'mostrar a primeira letra do nome',
        'Os índices começam em 0: ' + n5 + '[1] é a segunda letra. A primeira é ' + n5 + '[0].');
    }
    if (k === 6) {
      var a6 = r.name('num'), b6 = r.name('num'), m6 = r.pick(['media', 'm', 'meio']), x6 = r.int(4, 20), y6 = r.int(4, 20);
      return logic(r, [a6 + ' = ' + x6, b6 + ' = ' + y6, m6 + ' = ' + a6 + ' + ' + b6 + ' / 2', 'print(' + m6 + ')'], 2,
        m6 + ' = (' + a6 + ' + ' + b6 + ') / 2', 'mostrar a média de ' + a6 + ' e ' + b6,
        'A divisão tem prioridade sobre a soma: ' + a6 + ' + ' + b6 + ' / 2 divide só o ' + b6 + '. Para dividir a soma é preciso parênteses: (' + a6 + ' + ' + b6 + ') / 2.');
    }
    var l7 = r.pick(['lado', 'l', 'medida']), ar = r.pick(['area', 'a', 'quadrado']), v7 = r.int(3, 12);
    return logic(r, [l7 + ' = ' + v7, ar + ' = ' + l7 + ' ^ 2', 'print(' + ar + ')'], 1,
      ar + ' = ' + l7 + ' ** 2', 'mostrar a área de um quadrado de lado ' + v7,
      'Em Python a potência é **. O ^ é outra operação (ou exclusivo bit a bit), por isso ' + v7 + ' ^ 2 não dá ' + (v7 * v7) + '.');
  }

  // =====================================================================
  // BANCO DE EXERCÍCIOS: escrever à mão (papel) e ordenar (order)
  // =====================================================================
  // Each exercise returns { what, ex, sol, check, why, test, dis }:
  //   what  - noun phrase describing the program ("a função f(n), que devolve …")
  //   ex    - optional example ("f(5) devolve 120")
  //   test  - lines appended to the solution when ordering (shows the expected output)
  //   dis   - distractor lines for ordering: { of: index in sol, text, tag }
  var RET = 'return no fim, fora do ciclo';
  var BANK = {};
  function E(key, o) { BANK[key] = o; }

  E('conta_maiores', { lv: 2, oc: 'bloco', gen: function (r) {
    var f = r.pick(['conta_maiores', 'quantos_acima']), k = r.pick(['k', 'limite']), t = nums(r, 5, 1, 20), lim = r.int(5, 14);
    var res = 0; for (var i = 0; i < t.length; i++) if (t[i] > lim) res++;
    return {
      what: 'a função ' + f + '(t, ' + k + '), que devolve quantos números do tuplo t são maiores do que ' + k,
      ex: f + '(' + tup(t) + ', ' + lim + ') devolve ' + res,
      sol: ['def ' + f + '(t, ' + k + '):', I1 + 'conta = 0', I1 + 'for x in t:', I2 + 'if x > ' + k + ':', I3 + 'conta += 1', I1 + 'return conta'],
      check: ['Dois pontos (:) no def, no for e no if', 'conta = 0 antes do ciclo', 'conta += 1 dentro do if', RET],
      why: 'Padrão contador: inicializar antes do ciclo, incrementar dentro do if e devolver depois do ciclo.',
      test: ['print(' + f + '(' + tup(t) + ', ' + lim + '))'],
      dis: [{ of: 5, text: 'print(conta)', tag: 'FN-2' }, { of: 3, text: 'if t > ' + k + ':', tag: 'RG-5' }]
    };
  } });

  E('soma_algarismos', { lv: 2, oc: 'bloco', gen: function (r) {
    var f = r.pick(['soma_algarismos', 'soma_digitos']), n = r.pick(['n', 'num']), v = r.int(102, 98765), s = 0, w = v;
    while (w > 0) { s += w % 10; w = Math.floor(w / 10); }
    return {
      what: 'a função ' + f + '(' + n + '), que devolve a soma dos algarismos do inteiro positivo ' + n + ', sem converter para string',
      ex: f + '(' + v + ') devolve ' + s,
      sol: ['def ' + f + '(' + n + '):', I1 + 'soma = 0', I1 + 'while ' + n + ' > 0:', I2 + 'soma += ' + n + ' % 10', I2 + n + ' = ' + n + ' // 10', I1 + 'return soma'],
      check: ['% 10 dá o último algarismo', '// 10 retira o último algarismo', 'O ciclo para quando ' + n + ' chega a 0', RET],
      why: n + ' % 10 é o algarismo das unidades e ' + n + ' // 10 tira-o ao número. Repetindo até ' + n + ' ser 0 percorrem-se todos os algarismos.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 3, text: 'soma += ' + n + ' // 10', tag: 'AR-3' }, { of: 4, text: n + ' = ' + n + ' / 10', tag: 'AR-1' }]
    };
  } });

  E('conta_vogais', { lv: 1, oc: 'bloco', gen: function (r) {
    var cons = r.chance(0.4), f = cons ? r.pick(['conta_consoantes', 'consoantes']) : r.pick(['conta_vogais', 'vogais']), s = r.pick(['s', 'texto', 'palavra']), w = r.word(5, 10);
    var res = cnt(w, function (c) { return cons ? !isVowel(c) : isVowel(c); }), cond = cons ? 'not in' : 'in';
    return {
      what: 'a função ' + f + '(' + s + '), que devolve quantas ' + (cons ? 'consoantes' : 'vogais') + ' tem a string ' + s + ' (só letras minúsculas, sem acentos)',
      ex: f + '(' + q1(w) + ') devolve ' + res,
      sol: ['def ' + f + '(' + s + '):', I1 + 'conta = 0', I1 + 'for c in ' + s + ':', I2 + 'if c ' + cond + " 'aeiou':", I3 + 'conta += 1', I1 + 'return conta'],
      check: ['Percorrer a string com for c in ' + s, "Testar com " + cond + " 'aeiou'", 'conta += 1 dentro do if', RET],
      why: "O operador in diz se um carácter aparece numa string, por isso c " + cond + " 'aeiou' testa se c " + (cons ? 'não ' : '') + 'é vogal sem precisar de cinco comparações.',
      test: ['print(' + f + '(' + q1(w) + '))'],
      dis: [{ of: 3, text: "if c == 'aeiou':", tag: 'BO-1' }, { of: 5, text: 'print(conta)', tag: 'FN-2' }]
    };
  } });

  E('inverte', { lv: 2, oc: 'bloco', gen: function (r) {
    var f = r.pick(['inverte', 'ao_contrario', 'reverte']), s = r.pick(['s', 'texto', 'palavra']), w = r.word(4, 8);
    return {
      what: 'a função ' + f + '(' + s + '), que devolve a string ' + s + ' escrita ao contrário, usando um ciclo (sem fatias)',
      ex: f + '(' + q1(w) + ') devolve ' + q1(w.split('').reverse().join('')),
      sol: ['def ' + f + '(' + s + '):', I1 + "res = ''", I1 + 'for c in ' + s + ':', I2 + 'res = c + res', I1 + 'return res'],
      check: ["res = '' (string vazia) antes do ciclo", 'Juntar c à esquerda: res = c + res', RET],
      why: 'Cada letra nova é colocada à esquerda do que já foi construído, por isso a última letra lida fica em primeiro lugar.',
      test: ['print(' + f + '(' + q1(w) + '))'],
      dis: [{ of: 3, text: 'res = res + c', tag: 'VA-2' }, { of: 1, text: 'res = 0', tag: 'TY-4' }]
    };
  } });

  E('maximo', { lv: 2, oc: 'bloco', gen: function (r) {
    var mn = r.chance(0.4), f = mn ? r.pick(['minimo', 'menor']) : r.pick(['maximo', 'maior']), v = mn ? 'menor' : 'maior', op = mn ? '<' : '>';
    var t = nums(r, 5, -15, 30), res = mn ? Math.min.apply(null, t) : Math.max.apply(null, t);
    return {
      what: 'a função ' + f + '(t), que devolve o ' + v + ' número do tuplo t, sem usar ' + (mn ? 'min' : 'max') + '()',
      ex: f + '(' + tup(t) + ') devolve ' + res,
      sol: ['def ' + f + '(t):', I1 + v + ' = t[0]', I1 + 'for x in t:', I2 + 'if x ' + op + ' ' + v + ':', I3 + v + ' = x', I1 + 'return ' + v],
      check: ['Começar no primeiro elemento: ' + v + ' = t[0]', 'Comparar cada x com o ' + v + ' até agora', RET],
      why: 'Começar em t[0] garante que o resultado é um elemento do tuplo, mesmo com números negativos (começar em 0 falharia).',
      test: ['print(' + f + '(' + tup(t) + '))'],
      dis: [{ of: 1, text: v + ' = t[1]', tag: 'ST-1' }, { of: 5, text: 'print(' + v + ')', tag: 'FN-2' }]
    };
  } });

  E('e_primo', { lv: 3, oc: 'bloco', gen: function (r) {
    var f = r.pick(['e_primo', 'primo']), n = r.pick(['n', 'num']), v = r.pick([7, 11, 13, 17, 19, 23, 29, 9, 15, 21, 25]);
    var p = v > 1; for (var d = 2; d < v; d++) if (v % d === 0) p = false;
    return {
      what: 'a função ' + f + '(' + n + '), que devolve True se ' + n + ' for primo e False caso contrário',
      ex: f + '(' + v + ') devolve ' + (p ? 'True' : 'False'),
      sol: ['def ' + f + '(' + n + '):', I1 + 'if ' + n + ' < 2:', I2 + 'return False', I1 + 'for d in range(2, ' + n + '):', I2 + 'if ' + n + ' % d == 0:', I3 + 'return False', I1 + 'return True'],
      check: ['Tratar os casos menores do que 2', 'Testar divisores de 2 a ' + n + ' - 1', 'return False logo que haja um divisor', 'return True só depois do ciclo'],
      why: 'Basta um divisor para o número não ser primo (return False dentro do if). Só depois de testar todos se pode devolver True, fora do ciclo.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 3, text: 'for d in range(1, ' + n + '):', tag: 'RG-2' }, { of: 6, text: 'print(True)', tag: 'FN-2' }]
    };
  } });

  E('fatorial', { lv: 1, oc: 'bloco', gen: function (r) {
    var f = r.pick(['fatorial', 'produto_ate']), p = r.pick(['produto', 'res', 'acc']), i = r.pick(['i', 'k']), v = r.int(3, 7), res = 1;
    for (var j = 2; j <= v; j++) res *= j;
    return {
      what: 'a função ' + f + '(n), que devolve o produto 1 × 2 × … × n',
      ex: f + '(' + v + ') devolve ' + res,
      sol: ['def ' + f + '(n):', I1 + p + ' = 1', I1 + 'for ' + i + ' in range(1, n + 1):', I2 + p + ' *= ' + i, I1 + 'return ' + p],
      check: [p + ' começa em 1, não em 0', 'range(1, n + 1) para incluir o n', RET],
      why: 'O produto começa em 1 (começar em 0 dava sempre 0) e o range vai até n + 1 porque o fim não é incluído.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 1, text: p + ' = 0', tag: 'AC-2' }, { of: 2, text: 'for ' + i + ' in range(1, n):', tag: 'RG-1' }]
    };
  } });

  E('media', { lv: 1, oc: 'bloco', gen: function (r) {
    var f = r.pick(['media', 'calcula_media']), t = nums(r, 4, 5, 20);
    return {
      what: 'a função ' + f + '(t), que devolve a média dos números do tuplo t',
      ex: f + '(' + tup(t) + ') devolve ' + h.fmtF(sum(t) / t.length),
      sol: ['def ' + f + '(t):', I1 + 'soma = 0', I1 + 'for x in t:', I2 + 'soma += x', I1 + 'return soma / len(t)'],
      check: ['Somar todos os elementos num acumulador', 'Dividir por len(t) só no fim', 'Usar / (divisão real) e não //'],
      why: 'Primeiro soma-se tudo; a divisão pelo número de elementos (len(t)) faz-se uma única vez, depois do ciclo, com / para manter as casas decimais.',
      test: ['print(' + f + '(' + tup(t) + '))'],
      dis: [{ of: 4, text: 'return soma // len(t)', tag: 'AR-1' }, { of: 3, text: 'soma = x', tag: 'VA-4' }]
    };
  } });

  E('soma_ate_zero', { lv: 2, pc: 'papel-sintaxe', order: false, gen: function (r) {
    var s = r.pick(['soma', 'total']), n = r.pick(['n', 'num', 'valor']), msg = q1('Número (0 para terminar)? ');
    return {
      what: 'um programa que pede números inteiros ao utilizador até ser escrito 0 e, no fim, mostra a soma dos números lidos',
      sol: [s + ' = 0', n + ' = int(input(' + msg + '))', 'while ' + n + ' != 0:', I1 + s + ' += ' + n, I1 + n + ' = int(input(' + msg + '))', 'print(' + q1('Soma:') + ', ' + s + ')'],
      check: ['int(input()) para converter o texto lido', 'Ler o primeiro número antes do while', 'Ler o número seguinte no fim do corpo do ciclo', 'print do resultado fora do ciclo'],
      why: 'Como não se sabe quantos números vêm, usa-se um while. O primeiro valor lê-se antes do ciclo e o seguinte no fim de cada volta, para a condição testar sempre o último lido.'
    };
  } });

  E('conta_letra', { lv: 1, oc: 'bloco', gen: function (r) {
    var f = r.pick(['conta_letra', 'ocorrencias']), s = r.pick(['s', 'texto']), w = r.word(6, 10), l = w.charAt(r.int(0, w.length - 1));
    return {
      what: 'a função ' + f + '(' + s + ', letra), que devolve quantas vezes a letra aparece na string ' + s + ', sem usar o método count',
      ex: f + '(' + q1(w) + ', ' + q1(l) + ') devolve ' + cnt(w, function (c) { return c === l; }),
      sol: ['def ' + f + '(' + s + ', letra):', I1 + 'conta = 0', I1 + 'for c in ' + s + ':', I2 + 'if c == letra:', I3 + 'conta += 1', I1 + 'return conta'],
      check: ['Comparar com ==, não com =', 'conta += 1 dentro do if', RET],
      why: 'Percorre-se a string carácter a carácter e só se conta quando o carácter é igual à letra pedida.',
      test: ['print(' + f + '(' + q1(w) + ', ' + q1(l) + '))'],
      dis: [{ of: 3, text: 'if c = letra:', tag: 'VA-1' }, { of: 5, text: 'print(conta)', tag: 'FN-2' }]
    };
  } });

  E('min_max', { lv: 3, oc: 'bloco', gen: function (r) {
    var f = r.pick(['min_max', 'extremos', 'limites']), t = nums(r, 5, 1, 40);
    return {
      what: 'a função ' + f + '(t), que devolve um tuplo com o menor e o maior número do tuplo t, percorrendo-o uma só vez',
      ex: f + '(' + tup(t) + ') devolve (' + Math.min.apply(null, t) + ', ' + Math.max.apply(null, t) + ')',
      sol: ['def ' + f + '(t):', I1 + 'menor = t[0]', I1 + 'maior = t[0]', I1 + 'for x in t:', I2 + 'if x < menor:', I3 + 'menor = x', I2 + 'if x > maior:', I3 + 'maior = x', I1 + 'return menor, maior'],
      check: ['Os dois começam em t[0]', 'Dois if independentes (não elif obrigatório)', 'return menor, maior devolve um tuplo'],
      why: 'Guardam-se os dois extremos ao mesmo tempo. return menor, maior empacota os dois valores num tuplo.',
      test: ['print(' + f + '(' + tup(t) + '))'],
      dis: [{ of: 8, text: 'return menor', tag: 'TU-7' }, { of: 1, text: 'menor = 0', tag: 'AC-2' }]
    };
  } });

  E('tabuada', { lv: 1, oc: 'sequencia', gen: function (r) {
    var f = r.pick(['tabuada', 'mostra_tabuada']), n = r.pick(['n', 'num']), v = r.int(2, 9);
    return {
      what: 'a função ' + f + '(' + n + '), que mostra a tabuada de ' + n + ' de 1 a 10, uma linha por produto (por exemplo, ' + v + ' x 3 = ' + (v * 3) + ')',
      sol: ['def ' + f + '(' + n + '):', I1 + 'for i in range(1, 11):', I2 + 'print(' + n + ", 'x', i, '=', " + n + ' * i)'],
      check: ['range(1, 11) para chegar ao 10', 'print dentro do ciclo', 'Vírgulas no print separam os valores com espaços'],
      why: 'range(1, 11) gera 1 a 10. Cada vírgula do print acrescenta um espaço, por isso não é preciso converter os números para string.',
      test: [f + '(' + v + ')'],
      dis: [{ of: 1, text: 'for i in range(1, 10):', tag: 'RG-1' }]
    };
  } });

  E('palindromo', { lv: 3, oc: 'bloco', gen: function (r) {
    var f = r.pick(['e_palindromo', 'palindromo', 'capicua']), s = r.pick(['s', 'texto']), w = r.pick(['radar', 'arara', 'ovo', 'reler', 'sopapos', 'banana', 'python', 'osso', 'janela']);
    var p = w === w.split('').reverse().join('');
    return {
      what: 'a função ' + f + '(' + s + '), que devolve True se a string ' + s + ' se lê igual nos dois sentidos, comparando as letras com um ciclo',
      ex: f + '(' + q1(w) + ') devolve ' + (p ? 'True' : 'False'),
      sol: ['def ' + f + '(' + s + '):', I1 + 'for i in range(len(' + s + ') // 2):', I2 + 'if ' + s + '[i] != ' + s + '[-1 - i]:', I3 + 'return False', I1 + 'return True'],
      check: ['Basta ir até metade: len(' + s + ') // 2', 'A letra simétrica de ' + s + '[i] é ' + s + '[-1 - i]', 'return False dentro do if', 'return True só depois do ciclo'],
      why: s + '[-1 - i] é a i-ésima letra a contar do fim (' + s + '[-1] é a última). Ao primeiro par diferente devolve-se False; se o ciclo acabar, todos os pares eram iguais.',
      test: ['print(' + f + '(' + q1(w) + '))'],
      dis: [{ of: 2, text: 'if ' + s + '[i] != ' + s + '[-i]:', tag: 'ST-2' }, { of: 4, text: 'print(True)', tag: 'FN-2' }]
    };
  } });

  E('poligono', { lv: 2, pc: 'papel-sintaxe', oc: 'sequencia', gen: function (r) {
    var shape = r.pick([['um triângulo', 3], ['um quadrado', 4], ['um pentágono', 5], ['um hexágono', 6], ['um octógono', 8]]), n = shape[1], lado = r.pick([50, 60, 80, 100]), t = r.pick(['t', 'tart', 'caneta']);
    var ang = 360 / n, angS = ang % 1 === 0 ? String(ang) : '360 / ' + n;
    return {
      what: 'um programa que usa o módulo turtle para desenhar ' + shape[0] + ' regular de lado ' + lado,
      sol: ['import turtle', t + ' = turtle.Turtle()', 'for i in range(' + n + '):', I1 + t + '.forward(' + lado + ')', I1 + t + '.left(' + angS + ')', 'turtle.done()'],
      check: ['import turtle e criar a tartaruga com turtle.Turtle()', 'Um ciclo com ' + n + ' voltas', 'Rodar o ângulo externo: 360 / ' + n + ' = ' + h.fmtF(ang).replace('.0', ''), 'forward e left dentro do ciclo'],
      why: 'Num polígono regular a tartaruga roda o ângulo externo, 360 / ' + n + ', em cada vértice. Rodar o ângulo interno (' + h.fmtF(180 - ang).replace('.0', '') + ') não fecha a figura.',
      // In a square the inner and outer angles are both 90, so there is no wrong-angle line to offer.
      dis: n === 4 ? [] : [{ of: 4, text: t + '.left(' + h.fmtF(180 - ang).replace('.0', '') + ')', tag: 'MO-7' }]
    };
  } });

  E('converte_segundos', { lv: 2, oc: 'sequencia', gen: function (r) {
    var f = r.pick(['converte', 'horas_min_seg', 'decompoe']), tt = r.pick(['total', 'segundos', 't']), v = r.int(3700, 20000);
    return {
      what: 'a função ' + f + '(' + tt + '), que recebe um número de segundos e devolve um tuplo (horas, minutos, segundos)',
      ex: f + '(' + v + ') devolve (' + Math.floor(v / 3600) + ', ' + Math.floor((v % 3600) / 60) + ', ' + (v % 60) + ')',
      sol: ['def ' + f + '(' + tt + '):', I1 + 'h = ' + tt + ' // 3600', I1 + 'm = ' + tt + ' % 3600 // 60', I1 + 's = ' + tt + ' % 60', I1 + 'return h, m, s'],
      check: ['// para a parte inteira e % para o resto', 'Os minutos saem do resto das horas', 'return h, m, s devolve um tuplo'],
      why: tt + ' // 3600 são as horas completas; o resto (' + tt + ' % 3600) dividido por 60 dá os minutos; ' + tt + ' % 60 são os segundos que sobram.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 1, text: 'h = ' + tt + ' / 3600', tag: 'AR-1' }, { of: 3, text: 's = ' + tt + ' // 60', tag: 'AR-3' }]
    };
  } });

  E('conta_pares', { lv: 1, oc: 'bloco', gen: function (r) {
    var f = r.pick(['conta_pares', 'quantos_pares']), a = r.int(1, 10), b = a + r.int(5, 15), res = 0;
    for (var i = a; i <= b; i++) if (i % 2 === 0) res++;
    return {
      what: 'a função ' + f + '(a, b), que devolve quantos números pares há entre a e b, incluindo os dois',
      ex: f + '(' + a + ', ' + b + ') devolve ' + res,
      sol: ['def ' + f + '(a, b):', I1 + 'conta = 0', I1 + 'for i in range(a, b + 1):', I2 + 'if i % 2 == 0:', I3 + 'conta += 1', I1 + 'return conta'],
      check: ['range(a, b + 1) para incluir o b', 'i % 2 == 0 testa se é par', RET],
      why: 'O fim do range não é incluído, por isso usa-se b + 1. Um número é par quando o resto da divisão por 2 é 0.',
      test: ['print(' + f + '(' + a + ', ' + b + '))'],
      dis: [{ of: 2, text: 'for i in range(a, b):', tag: 'RG-1' }, { of: 3, text: 'if i % 2 == 1:', tag: 'AR-3' }]
    };
  } });

  E('mdc', { lv: 3, oc: 'sequencia', gen: function (r) {
    var f = r.pick(['mdc', 'maior_divisor_comum']), g = r.pick([2, 3, 4, 5, 6]), a = g * r.int(3, 12), b = g * r.int(2, 9), x = a, y = b, t;
    while (y !== 0) { t = x % y; x = y; y = t; }
    return {
      what: 'a função ' + f + '(a, b), que devolve o máximo divisor comum de a e b pelo algoritmo de Euclides (enquanto b não for 0, (a, b) passa a (b, a % b))',
      ex: f + '(' + a + ', ' + b + ') devolve ' + x,
      sol: ['def ' + f + '(a, b):', I1 + 'while b != 0:', I2 + 'a, b = b, a % b', I1 + 'return a'],
      check: ['while b != 0', 'Atribuição simultânea: a, b = b, a % b', 'return a depois do ciclo'],
      why: 'A atribuição simultânea calcula b e a % b com os valores antigos antes de os guardar; com duas linhas separadas o a % b já usaria o a novo.',
      test: ['print(' + f + '(' + a + ', ' + b + '))'],
      dis: [{ of: 2, text: 'a = b', tag: 'VA-7' }]
    };
  } });

  E('potencia', { lv: 1, oc: 'bloco', gen: function (r) {
    var f = r.pick(['potencia', 'eleva']), b = r.int(2, 5), e = r.int(2, 5);
    return {
      what: 'a função ' + f + '(base, exp), que devolve base elevado a exp (exp inteiro ≥ 0) usando um ciclo, sem **',
      ex: f + '(' + b + ', ' + e + ') devolve ' + Math.pow(b, e),
      sol: ['def ' + f + '(base, exp):', I1 + 'res = 1', I1 + 'for i in range(exp):', I2 + 'res *= base', I1 + 'return res'],
      check: ['res começa em 1', 'range(exp) dá exp voltas', RET],
      why: 'Multiplicar base por si própria exp vezes, a partir de 1 (que também é o resultado certo quando exp é 0).',
      test: ['print(' + f + '(' + b + ', ' + e + '))'],
      dis: [{ of: 1, text: 'res = 0', tag: 'AC-2' }, { of: 3, text: 'res *= exp', tag: 'VA-3' }]
    };
  } });

  E('adivinha', { lv: 3, pc: 'papel-sintaxe', order: false, gen: function (r) {
    var m = r.pick([10, 20, 50, 100]), s = r.pick(['segredo', 'alvo']), p = r.pick(['palpite', 'tentativa']);
    var ask = q1('Palpite? ');
    return {
      what: 'um programa que escolhe um número aleatório de 1 a ' + m + ' (com o módulo random) e pede palpites até a pessoa acertar, dizendo «Mais alto» ou «Mais baixo» a cada tentativa',
      sol: ['import random', s + ' = random.randint(1, ' + m + ')', p + ' = int(input(' + ask + '))', 'while ' + p + ' != ' + s + ':', I1 + 'if ' + p + ' < ' + s + ':', I2 + "print('Mais alto')", I1 + 'else:', I2 + "print('Mais baixo')", I1 + p + ' = int(input(' + ask + '))', "print('Acertaste!')"],
      check: ['random.randint(1, ' + m + ') inclui os dois extremos', 'int(input()) para comparar números', 'Novo palpite no fim de cada volta', 'Mensagem final depois do ciclo'],
      why: 'randint inclui os dois limites. O while repete enquanto o palpite for diferente do segredo; a pergunta repete-se no fim do corpo para a condição ver sempre o último palpite.'
    };
  } });

  E('classifica', { lv: 2, oc: 'order', gen: function (r) {
    var f = r.pick(['classifica', 'menciona', 'avalia']), n = r.pick(['nota', 'n']), v = r.int(0, 20);
    var res = v >= 18 ? 'Muito bom' : v >= 14 ? 'Bom' : v >= 10 ? 'Suficiente' : 'Insuficiente';
    return {
      what: 'a função ' + f + '(' + n + '), que devolve ' + q1('Muito bom') + ' para notas a partir de 18, ' + q1('Bom') + ' a partir de 14, ' + q1('Suficiente') + ' a partir de 10 e ' + q1('Insuficiente') + ' abaixo de 10',
      ex: f + '(' + v + ') devolve ' + q1(res),
      sol: ['def ' + f + '(' + n + '):', I1 + 'if ' + n + ' >= 18:', I2 + "return 'Muito bom'", I1 + 'elif ' + n + ' >= 14:', I2 + "return 'Bom'", I1 + 'elif ' + n + ' >= 10:', I2 + "return 'Suficiente'", I1 + 'else:', I2 + "return 'Insuficiente'"],
      check: ['Testar do limite mais alto para o mais baixo', 'elif para os casos intermédios', 'else sem condição'],
      why: 'Só corre o primeiro ramo verdadeiro, por isso a ordem importa: começar por >= 10 classificaria um 19 como Suficiente.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 3, text: 'if ' + n + ' >= 14:', tag: 'IF-1' }, { of: 7, text: 'else ' + n + ' < 10:', tag: 'IF-4' }]
    };
  } });

  E('conta_digitos', { lv: 2, oc: 'bloco', gen: function (r) {
    var f = r.pick(['conta_digitos', 'num_algarismos']), n = r.pick(['n', 'num']), v = r.int(10, 9999999);
    return {
      what: 'a função ' + f + '(' + n + '), que devolve quantos algarismos tem o inteiro positivo ' + n + ', sem converter para string',
      ex: f + '(' + v + ') devolve ' + String(v).length,
      sol: ['def ' + f + '(' + n + '):', I1 + 'conta = 0', I1 + 'while ' + n + ' > 0:', I2 + 'conta += 1', I2 + n + ' = ' + n + ' // 10', I1 + 'return conta'],
      check: ['// 10 retira um algarismo de cada vez', 'O ciclo para quando ' + n + ' chega a 0', RET],
      why: 'Cada divisão inteira por 10 tira o último algarismo; o número de voltas até chegar a 0 é o número de algarismos.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 4, text: n + ' = ' + n + ' / 10', tag: 'AR-1' }, { of: 2, text: 'while ' + n + ' > 10:', tag: 'WH-6' }]
    };
  } });

  E('iniciais', { lv: 2, oc: 'bloco', gen: function (r) {
    var f = r.pick(['iniciais', 'siglas']), fr = r.pick(['frase', 'nome', 'texto']), w = [r.word(3, 7), r.word(3, 7), r.word(3, 7)];
    var ini = w[0].charAt(0).toUpperCase() + w[1].charAt(0).toUpperCase() + w[2].charAt(0).toUpperCase();
    return {
      what: 'a função ' + f + '(' + fr + '), que devolve as iniciais das palavras de ' + fr + ' em maiúsculas (as palavras estão separadas por espaços)',
      ex: f + '(' + q1(w.join(' ')) + ') devolve ' + q1(ini),
      sol: ['def ' + f + '(' + fr + '):', I1 + "res = ''", I1 + 'for p in ' + fr + '.split():', I2 + 'res += p[0].upper()', I1 + 'return res'],
      check: ['split() separa as palavras', 'p[0] é a primeira letra', 'upper() devolve uma string nova (é preciso juntá-la a res)'],
      why: fr + '.split() devolve as palavras; de cada uma junta-se p[0].upper() ao resultado.',
      test: ['print(' + f + '(' + q1(w.join(' ')) + '))'],
      dis: [{ of: 3, text: 'res += p[1].upper()', tag: 'ST-1' }, { of: 3, text: 'p[0].upper()', tag: 'ST-5' }]
    };
  } });

  E('soma_impares', { lv: 1, oc: 'bloco', gen: function (r) {
    var odd = r.chance(0.5), f = odd ? r.pick(['soma_impares', 'total_impares']) : r.pick(['soma_pares', 'total_pares']), t = nums(r, 6, 1, 25), s = 0;
    for (var i = 0; i < t.length; i++) if ((t[i] % 2 === 1) === odd) s += t[i];
    return {
      what: 'a função ' + f + '(t), que devolve a soma dos números ' + (odd ? 'ímpares' : 'pares') + ' do tuplo t',
      ex: f + '(' + tup(t) + ') devolve ' + s,
      sol: ['def ' + f + '(t):', I1 + 'soma = 0', I1 + 'for x in t:', I2 + 'if x % 2 ' + (odd ? '!=' : '==') + ' 0:', I3 + 'soma += x', I1 + 'return soma'],
      check: ['soma = 0 antes do ciclo', 'x % 2 para testar a paridade', 'soma += x dentro do if', RET],
      why: 'Acumulador com filtro: só se soma x quando passa no teste de paridade.',
      test: ['print(' + f + '(' + tup(t) + '))'],
      dis: [{ of: 4, text: 'soma += 1', tag: 'AC-1' }, { of: 5, text: 'print(soma)', tag: 'FN-2' }]
    };
  } });

  E('remove_espacos', { lv: 1, oc: 'bloco', gen: function (r) {
    var f = r.pick(['remove_espacos', 'sem_espacos', 'cola']), s = r.pick(['s', 'frase', 'texto']), w = [r.word(3, 6), r.word(3, 6), r.word(3, 6)];
    return {
      what: 'a função ' + f + '(' + s + '), que devolve a string ' + s + ' sem espaços, construída com um ciclo (sem replace)',
      ex: f + '(' + q1(w.join(' ')) + ') devolve ' + q1(w.join('')),
      sol: ['def ' + f + '(' + s + '):', I1 + "res = ''", I1 + 'for c in ' + s + ':', I2 + "if c != ' ':", I3 + 'res += c', I1 + 'return res'],
      check: ["res = '' antes do ciclo", "c != ' ' para saltar os espaços", 'res += c dentro do if'],
      why: 'Como as strings são imutáveis, constrói-se uma nova juntando só os caracteres que não são espaço.',
      test: ['print(' + f + '(' + q1(w.join(' ')) + '))'],
      dis: [{ of: 4, text: "c = ''", tag: 'ST-6' }, { of: 5, text: 'return ' + s, tag: 'ST-5' }]
    };
  } });

  E('conta_divisores', { lv: 2, oc: 'bloco', gen: function (r) {
    var f = r.pick(['conta_divisores', 'num_divisores']), n = r.pick(['n', 'num']), v = r.pick([12, 18, 20, 24, 28, 30, 36, 13, 17]), res = 0;
    for (var d = 1; d <= v; d++) if (v % d === 0) res++;
    return {
      what: 'a função ' + f + '(' + n + '), que devolve quantos divisores tem o inteiro positivo ' + n + ' (incluindo 1 e ' + n + ')',
      ex: f + '(' + v + ') devolve ' + res,
      sol: ['def ' + f + '(' + n + '):', I1 + 'conta = 0', I1 + 'for d in range(1, ' + n + ' + 1):', I2 + 'if ' + n + ' % d == 0:', I3 + 'conta += 1', I1 + 'return conta'],
      check: ['range(1, ' + n + ' + 1) inclui o próprio ' + n, n + ' % d == 0 testa se d divide ' + n, RET],
      why: 'd divide ' + n + ' quando o resto é 0. Testam-se todos os candidatos de 1 a ' + n + ', por isso o range vai até ' + n + ' + 1.',
      test: ['print(' + f + '(' + v + '))'],
      dis: [{ of: 2, text: 'for d in range(0, ' + n + '):', tag: 'RG-2' }, { of: 3, text: 'if d % ' + n + ' == 0:', tag: 'AR-3' }]
    };
  } });

  E('ano_nascimento', { lv: 1, pc: 'papel-sintaxe', order: false, gen: function (r) {
    var nm = r.pick(['nome', 'pessoa']), id = r.pick(['idade', 'anos']), ano = r.pick([2025, 2026]);
    return {
      what: 'um programa que pede o nome e a idade de uma pessoa e mostra, por exemplo, «Ana nasceu em ' + (ano - 19) + '» (considera que estamos em ' + ano + ')',
      sol: [nm + ' = input(' + q1('Nome? ') + ')', id + ' = int(input(' + q1('Idade? ') + '))', 'print(' + nm + ", 'nasceu em', " + ano + ' - ' + id + ')'],
      check: ['O nome fica como string (sem int)', 'A idade precisa de int(input())', 'As vírgulas no print põem os espaços'],
      why: 'input() devolve sempre texto: o nome pode ficar assim, mas a idade tem de ser convertida com int() antes da subtração.'
    };
  } });

  // Prompts per format.
  var SELF_ASK = ['Escreve à mão ', 'No papel, escreve ', 'Sem usar o computador, escreve '];
  function papel(key, o) {
    return {
      id: 'papel.' + key, cat: 'papel', concept: o.pc || 'papel-func', level: o.lv, formats: ['self'],
      gen: function (r) {
        var x = o.gen(r);
        return { prompt: r.pick(SELF_ASK) + x.what + '.' + (x.ex ? ' Por exemplo, ' + x.ex + '.' : ''), sol: x.sol, checklist: x.check, why: x.why };
      }
    };
  }
  function ordem(key, o) {
    return {
      id: 'order.' + key, cat: 'order', concept: o.oc, level: o.lv, formats: ['parsons'],
      gen: function (r) {
        var x = o.gen(r), sp = { prompt: 'Ordena as linhas para obter ' + x.what + '.' + (x.ex ? ' Por exemplo, ' + x.ex + '.' : ''), code: x.sol, why: x.why, parsons: { indentTag: 'AC-3' } };
        if (x.dis) sp.parsons.distractors = x.dis.slice(0, r.int(1, Math.min(2, x.dis.length)));
        if (x.test) sp.parsons.test = x.test;
        return sp;
      }
    };
  }

  var TPL = [
    { id: 'bug.sintaxe.cond', cat: 'bug', concept: 'sintaxe', level: 1, formats: ['bug', 'traceback'], variants: 7, gen: sintaxeCond,
      desc: 'Erros de sintaxe em condições: = em vez de ==, dois pontos em falta, else if, and incompleto, && e =<.' },
    { id: 'bug.sintaxe.bloco', cat: 'bug', concept: 'sintaxe', level: 1, formats: ['bug', 'traceback'], variants: 7, gen: sintaxeBloco,
      desc: 'Erros de sintaxe e indentação em blocos: for, while e def sem :, corpo sem indentação, string por fechar, return fora da função.' },
    { id: 'bug.exec.tipos', cat: 'bug', concept: 'erro-exec', level: 2, formats: ['bug', 'traceback'], variants: 7, gen: execTipos,
      desc: 'Erros de execução com tipos e nomes: str + int, input sem int, int de um decimal, false, sqrt sem math., nome mal escrito, (x) sem vírgula.' },
    { id: 'bug.exec.seq', cat: 'bug', concept: 'erro-exec', level: 2, formats: ['bug', 'traceback'], variants: 6, gen: execSeq,
      desc: 'Erros de execução com sequências e funções: strings e tuplos imutáveis, índices fora do limite, função sem return, argumento em falta.' },
    { id: 'bug.logica.ciclos', cat: 'bug', concept: 'erro-exec', level: 3, formats: ['bug'], variants: 8, gen: logicaCiclos,
      desc: 'Erros lógicos em ciclos: fim do range, produto a começar em 0, return dentro do ciclo, < e <=, range decrescente, máximo a começar em 0, contador fora do if.' },
    { id: 'bug.logica.expr', cat: 'bug', concept: 'erro-exec', level: 2, formats: ['bug'], variants: 8, gen: logicaExpr,
      desc: 'Erros lógicos em expressões: paridade, métodos que não alteram a string, or incompleto, fim da fatia, // e /, índice 0, precedência e ^.' }
  ];
  for (var key in BANK) {
    TPL.push(papel(key, BANK[key]));
    if (BANK[key].order !== false && BANK[key].oc) TPL.push(ordem(key, BANK[key]));
  }
  GEN.register(TPL);
})();
