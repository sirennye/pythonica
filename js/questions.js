// Gerador procedimental de perguntas por categoria da matéria (GEN).
var GEN = (function () {
  'use strict';
  function R(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function F(v) { return { f: v }; }
  function fmtF(x) { return Number.isInteger(x) ? x.toFixed(1) : String(x); }
  function repr(v) {
    if (v === null) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return String(v);
    if (typeof v === 'string') return "'" + v + "'";
    if (v && v.f !== undefined) return fmtF(v.f);
    if (Array.isArray(v)) return '(' + v.map(repr).join(', ') + (v.length === 1 ? ',' : '') + ')';
    return String(v);
  }
  function show(v) { return typeof v === 'string' ? v : repr(v); }
  function P() { return Array.prototype.map.call(arguments, show).join(' '); }
  function slice(seq, a, b, step) {
    step = step || 1; var n = seq.length; var out = [], i;
    if (step > 0) {
      var s = a == null ? 0 : (a < 0 ? Math.max(0, n + a) : Math.min(a, n));
      var e = b == null ? n : (b < 0 ? Math.max(0, n + b) : Math.min(b, n));
      for (i = s; i < e; i += step) out.push(seq[i]);
    } else {
      var s2 = a == null ? n - 1 : (a < 0 ? n + a : Math.min(a, n - 1));
      var e2 = b == null ? -1 : (b < 0 ? n + b : b);
      for (i = s2; i > e2; i += step) out.push(seq[i]);
    }
    return typeof seq === 'string' ? out.join('') : out;
  }
  function rangeArr(a, b, c) { var o = []; c = c || 1; if (c > 0) { for (var i = a; i < b; i += c) o.push(i); } else { for (var j = a; j > b; j += c) o.push(j); } return o; }
  function sumTo(n) { return n * (n + 1) / 2; }
  function q(cat, o) {
    var correct = String(o.ok);
    var opts = [correct];
    (o.ds || []).concat(o.fb || []).forEach(function (d) { d = String(d); if (opts.indexOf(d) < 0 && opts.length < (o.max || 4)) opts.push(d); });
    var sh = o.keepOrder ? opts : shuffle(opts);
    return { cat: cat, kind: 'mc', prompt: o.prompt || 'O que aparece no ecrã?', code: o.code || null, opts: sh, ans: sh.indexOf(correct), why: o.why || '', py: o.py === undefined ? (o.code ? o.code.join('\n') : null) : o.py, out: correct, chk: o.chk === undefined ? !!o.code : o.chk };
  }
  function numFb(v) { return [v + 1, v - 1, v + 2, v * 2]; }
  var ERR = { T: 'Dá erro (TypeError)', N: 'Dá erro (NameError)', I: 'Dá erro (IndexError)' };

  // T1: Conceitos e algoritmos
  var TEORIA = [
    { q: 'Partir um problema grande em partes mais pequenas chama-se…', a: 'Decomposição', ds: ['Abstração', 'Reconhecimento de padrões', 'Algoritmo'], w: 'Decompor é dividir o problema em subproblemas tratáveis.' },
    { q: 'Ficar só com a informação que interessa e ignorar o detalhe chama-se…', a: 'Abstração', ds: ['Decomposição', 'Reconhecimento de padrões', 'Interpretação'], w: 'Abstrair é filtrar detalhes desnecessários para focar no essencial.' },
    { q: 'Reparar que dois problemas têm a mesma estrutura com valores diferentes é…', a: 'Reconhecimento de padrões', ds: ['Abstração', 'Decomposição', 'Algoritmo'], w: 'Padrões: similaridades e tendências observáveis.' },
    { q: 'Uma lista finita de passos bem definidos para resolver um problema é…', a: 'Um algoritmo', ds: ['Um módulo', 'Um interpretador', 'Uma variável'], w: 'Algoritmo: sequência finita e não ambígua de instruções.' },
    { q: 'O Python é uma linguagem…', a: 'Interpretada: o interpretador executa instrução a instrução', ds: ['Compilada diretamente para código máquina', 'Que só corre dentro do navegador', 'De baixo nível'], w: 'Python traduz e executa o código linha a linha em tempo de execução.' },
    { q: 'Em pseudocódigo, a ação STORE corresponde em Python a…', a: 'Uma atribuição (nome = valor)', ds: ['Um print', 'Um input', 'Um ciclo while'], w: 'STORE guarda um valor na memória associando-o a uma variável.' },
    { q: 'Que três atributos essenciais tem qualquer objeto em Python?', a: 'Identidade, valor e tipo', ds: ['Nome, cor e tamanho', 'Valor, índice e tipo', 'Identidade, nome e módulo'], w: 'id(x), o valor contido e type(x).' },
    { q: 'O que distingue == de is em Python?', a: '== compara valores; is compara identidade (mesmo objeto)', ds: ['São estritamente iguais', 'is compara valores; == compara identidade', '== só serve para inteiros'], w: '== verifica se os conteúdos são equivalentes; is verifica se residem no mesmo endereço de memória.' },
    { q: 'Uma string (str) em Python é…', a: 'Uma sequência homogénea e imutável', ds: ['Uma sequência heterogénea e mutável', 'Um tipo numérico', 'Uma sequência heterogénea e imutável'], w: 'Strings só contêm carateres e não podem ser alteradas no local.' },
    { q: 'Um tuplo (tuple) em Python é…', a: 'Uma sequência heterogénea e imutável', ds: ['Uma sequência homogénea e mutável', 'Uma sequência só de inteiros', 'Uma sequência heterogénea e mutável'], w: 'Pode conter qualquer combinação de tipos e não se altera após a criação.' },
    { q: 'Os elementos gerados por um range são…', a: 'Só inteiros', ds: ['Qualquer tipo', 'Só carateres', 'Inteiros e floats'], w: 'range produz progressões aritméticas estritamente inteiras.' },
    { q: 'Qual é a diferença fundamental entre for e while?', a: 'for percorre uma sequência; while repete enquanto a condição for verdadeira', ds: ['São exatamente idênticos', 'while percorre uma sequência fixa; for só repete com booleanos', 'for só serve para matrizes'], w: 'for é para iteração definida; while é para repetição baseada em condição variável.' },
    { q: 'O que faz continue dentro de um ciclo?', a: 'Salta o resto da iteração atual e passa à seguinte', ds: ['Termina o ciclo imediatamente', 'Termina o programa', 'Reinicia o ciclo do início'], w: 'continue interrompe apenas a volta atual.' },
    { q: 'O que faz break dentro de um ciclo?', a: 'Sai do ciclo imediatamente', ds: ['Salta para a volta seguinte', 'Termina apenas o bloco if', 'Não produz efeito'], w: 'break interrompe e termina a execução do ciclo mais interno.' },
    { q: 'O que faz a instrução pass?', a: 'Nada: serve de placeholder sintático', ds: ['Sai da função', 'Gera um aviso', 'Devolve None'], w: 'pass é uma operação nula (no-op) necessária quando a sintaxe exige um bloco.' },
    { q: 'Numa definição def soma(a, b):, os elementos a e b são…', a: 'Parâmetros formais', ds: ['Parâmetros reais', 'Variáveis globais', 'Argumentos por defeito obrigatórios'], w: 'Formais no cabeçalho da função; reais (argumentos) passados na chamada.' },
    { q: 'Na chamada soma(4, 8), o 4 e o 8 são…', a: 'Parâmetros reais (argumentos)', ds: ['Parâmetros formais', 'Variáveis locais', 'Palavras reservadas'], w: 'Os valores concretos fornecidos numa invocação são os argumentos reais.' },
    { q: 'Qual destas é uma instrução de controlo de fluxo?', a: 'if … else', ds: ['a = 5', 'print(a)', "input('nome: ')"], w: 'Instruções condicionais e de repetição alteram o fluxo de execução.' },
    { q: 'Qual destas é uma instrução destrutiva?', a: 'x = x + 1', ds: ['while x < 10:', 'if x > 0:', 'for i in range(3):'], w: 'Instruções destrutivas modificam o estado (vinculam novo valor a uma variável).' },
    { q: 'Uma função sem a instrução return devolve implicitamente…', a: 'None', ds: ['0', 'Erro de compilação', "''"], w: 'Em Python, o valor de retorno padrão de qualquer função é None.' },
    { q: 'Variáveis criadas dentro de uma função têm escopo…', a: 'Local: só existem dentro dessa função', ds: ['Global: acessíveis em qualquer ponto', 'Permanente no módulo', 'Sobrescrevem permanentemente as globais'], w: 'Escopo local: nascem e morrem com a execução da função.' },
    { q: 'turtle.circle(-50) desenha a circunferência…', a: 'No sentido dos ponteiros do relógio', ds: ['No sentido contrário aos ponteiros do relógio', 'Com raio nulo', 'Gera um ValueError'], w: 'Raio positivo curva para a esquerda (anti-horário); negativo curva para a direita (horário).' }
  ];
  var NOMES_OK = ['nota_2', '_total', 'idadeMaxima', 'soma1', 'x_cor', 'valor_final'];
  var NOMES_MAU = ['2nota', 'nota-2', 'for', 'nota final', 'return', 'True', '1x', 'def'];
  function teoria() {
    if (Math.random() < 0.15) {
      var ok = pick(NOMES_OK); var maus = shuffle(NOMES_MAU).slice(0, 3);
      return q('teoria', { prompt: 'Qual destes identificadores (nomes de variável) é válido em Python?', ok: ok, ds: maus, why: 'Identificadores começam por letra ou _, seguidos de letras, números ou _, e não podem coincidir com palavras reservadas.', chk: false });
    }
    var t = pick(TEORIA);
    return q('teoria', { prompt: t.q, ok: t.a, ds: t.ds, why: t.w, chk: false });
  }

  // T2: Expressões e operadores
  function expr() {
    var a = R(2, 9), b = R(2, 9), c = R(2, 9), v, e, ds, w;
    switch (R(0, 8)) {
      case 0: e = a + ' + ' + b + ' * ' + c; v = a + b * c; ds = [(a + b) * c, a + b + c, a * b + c]; w = 'Multiplicação tem prioridade sobre a soma: ' + b + ' * ' + c + ' = ' + (b * c) + ', depois + ' + a + '.'; break;
      case 1: e = '(' + a + ' + ' + b + ') * ' + c; v = (a + b) * c; ds = [a + b * c, a + b + c, a * b * c]; w = 'Parênteses têm máxima precedência: (' + a + ' + ' + b + ') = ' + (a + b) + ', depois * ' + c + '.'; break;
      case 2: e = (a * 10) + ' - ' + b + ' - ' + c; v = a * 10 - b - c; ds = [a * 10 - (b - c), a * 10 - b + c, a * 10 - b * c]; w = 'Operadores de mesma prioridade associam-se da esquerda para a direita.'; break;
      case 3: e = a + ' + ' + b + ' ** 2'; v = a + b * b; ds = [(a + b) * (a + b), a + b * 2, (a + b) * 2]; w = 'Exponenciação (**) tem precedência sobre a soma.'; break;
      case 4: e = a + ' * ' + b + ' % ' + c; v = (a * b) % c; ds = [a * (b % c), a * b, Math.floor((a * b) / c)]; w = '* e % estão no mesmo nível: executam da esquerda para a direita.'; break;
      case 5: { var base = pick([2, 3]); e = base + ' ** 3 ** 2'; v = Math.pow(base, 9); ds = [Math.pow(Math.pow(base, 3), 2), base * 3 * 2, Math.pow(base, 5)]; w = 'A exponenciação associa da direita para a esquerda: 3 ** 2 = 9, depois ' + base + ' ** 9.'; break; }
      case 6: e = '-' + a + ' ** 2'; v = -(a * a); ds = [a * a, -2 * a, 2 * a]; w = 'A exponenciação tem maior precedência que o sinal unário menos: -(' + a + ' ** 2).'; break;
      case 7: { var x = R(2, 6), y = R(2, 5), z = R(2, 4), d = R(1, 9); var code = ['x = ' + x, 'x += ' + y, 'x *= ' + z, 'x -= ' + d, 'print(x)']; var r = (x + y) * z - d; return q('expr', { code: code, ok: r, ds: [x + y * z - d, (x + y) * (z - d), x + y + z - d], fb: numFb(r), why: 'Acompanha as atribuições aumentadas passo a passo: ' + x + ' → ' + (x + y) + ' → ' + ((x + y) * z) + ' → ' + r + '.' }); }
      default: { var aa = R(11, 49), bb = R(3, 9); if (aa % bb === 0) aa++; var qq = Math.floor(aa / bb), rr = aa % bb; return q('expr', { code: ['print(' + aa + ' // ' + bb + ', ' + aa + ' % ' + bb + ')'], ok: qq + ' ' + rr, ds: [rr + ' ' + qq, fmtF(aa / bb) + ' ' + rr, (qq + 1) + ' ' + rr], why: '// calcula a divisão inteira (' + qq + ') e % calcula o resto (' + rr + ').' }); }
    }
    return q('expr', { code: ['print(' + e + ')'], ok: v, ds: ds, fb: numFb(v), why: w });
  }
  function exprBool() {
    var a = R(1, 9), b = R(1, 9), c = R(1, 9), e, v;
    switch (R(0, 4)) {
      case 0: e = a + ' > ' + b + ' and ' + b + ' < ' + c; v = a > b && b < c; break;
      case 1: e = 'not ' + a + ' == ' + b; v = !(a === b); break;
      case 2: e = a + ' < ' + b + ' or ' + b + ' == ' + c; v = a < b || b === c; break;
      case 3: e = a + ' % 2 == 0 and not ' + b + ' > ' + c; v = a % 2 === 0 && !(b > c); break;
      default: e = a + ' < ' + b + ' < ' + c; v = a < b && b < c; break;
    }
    return q('expr', { code: ['print(' + e + ')'], ok: v ? 'True' : 'False', ds: [v ? 'False' : 'True', ERR.T], why: 'Ordem de avaliação booleana: primeiro comparações, depois not, depois and, por fim or.' });
  }

  // T2: Tipos e conversões
  function tipos() {
    var a = R(2, 9), b = R(2, 9), d = R(1, 9), r = R(0, 3);
    if (r <= 1) {
      var L = [
        [a + ' / ' + b, 'float'], [a + ' // ' + b, 'int'], ["'" + a + "' + '" + b + "'", 'str'], ["int('" + a + "') + " + b, 'int'],
        [a + ' * 1.0', 'float'], ['True + ' + a, 'int'], ['(' + a + ')', 'int'], ['(' + a + ',)', 'tuple'], ["'ab' * " + a, 'str'],
        [a + ' > ' + b, 'bool'], ["float('" + a + "')", 'float'], ['str(' + a + ") + 'x'", 'str'], [a + ' == ' + a + '.0', 'bool'], ['(' + a + ', ' + b + ')', 'tuple']
      ];
      var it = pick(L); var types = ['int', 'float', 'str', 'bool', 'tuple'];
      var ds = shuffle(types.filter(function (t) { return t !== it[1]; })).map(function (t) { return "<class '" + t + "'>"; });
      return q('tipos', { code: ['print(type(' + it[0] + '))'], ok: "<class '" + it[1] + "'>", ds: ds, why: 'O tipo da expressão avaliada ' + it[0] + ' é ' + it[1] + '.' });
    }
    if (r === 2) {
      switch (R(0, 4)) {
        case 0: return q('tipos', { code: ['print(int(' + a + '.' + d + '))'], ok: a, ds: [a + 1, a + '.' + d, ERR.T], why: 'int() trunca em direção a zero, descartando os decimais sem arredondamento.' });
        case 1: return q('tipos', { code: ['print(float(' + a + '))'], ok: fmtF(a), ds: [a, a + '.00', ERR.T], why: 'float() converte um valor inteiro para ponto flutuante adicionando .0.' });
        case 2: return q('tipos', { code: ['print(str(' + a + ') + str(' + b + '))'], ok: '' + a + b, ds: [a + b, a + ' ' + b, ERR.T], why: 'Com strings, o operador + realiza concatenação textual.' });
        case 3: return q('tipos', { code: ["print(int('" + a + "') + " + b + ')'], ok: a + b, ds: ['' + a + b, ERR.T, a], why: "int('" + a + "') converte a string em número para permitir a soma." });
        default: return q('tipos', { code: ["print('" + a + "' + " + b + ')'], ok: ERR.T, ds: ['' + a + b, a + b, a + ' ' + b], why: 'Python não faz coerção implícita: somar string com int gera TypeError.' });
      }
    }
    var v = R(2, 9);
    switch (R(0, 2)) {
      case 0: return q('tipos', { prompt: 'Digitas ' + v + ' e carregas Enter. O que é impresso?', code: ["n = input('Número: ')", 'print(n * 2)'], py: "n = '" + v + "'\nprint(n * 2)", ok: '' + v + v, ds: [v * 2, ERR.T, v], why: "input() devolve invariavelmente uma string: '" + v + "' * 2 = '" + v + v + "'." });
      case 1: return q('tipos', { prompt: 'Digitas ' + v + ' e carregas Enter. O que acontece?', code: ["n = input('Número: ')", 'print(n + 1)'], py: "n = '" + v + "'\nprint(n + 1)", ok: ERR.T, ds: [v + 1, '' + v + 1, v], why: 'Como n é do tipo str, somar com 1 (int) dispara TypeError.' });
      default: return q('tipos', { prompt: 'Digitas ' + v + ' e carregas Enter. O que é impresso?', code: ["n = int(input('Número: '))", 'print(n * 2)'], py: 'n = int(' + "'" + v + "'" + ')\nprint(n * 2)', ok: v * 2, ds: ['' + v + v, ERR.T, v], why: 'Com o wrapper int(), o valor passa a inteiro e a multiplicação é aritmética.' });
    }
  }

  // T2: Condicionais e ciclos
  function cond() {
    switch (R(0, 4)) {
      case 0: {
        var n = R(1, 40), K = R(5, 25);
        var out = (n % 2 === 0 && n > K) ? 'A' : (n % 3 === 0 ? 'B' : 'C');
        return q('cond', { code: ['n = ' + n, 'if n % 2 == 0 and n > ' + K + ':', "    print('A')", 'elif n % 3 == 0:', "    print('B')", 'else:', "    print('C')"], ok: out, ds: ['A', 'B', 'C', 'A\nB'], why: 'Apenas a primeira ramificação com condição verdadeira é executada.' });
      }
      case 1: {
        var i0 = R(0, 3), b = R(7, 15), k = R(2, 3);
        function sim(le) { var i = i0, s = 0; while (le ? i <= b : i < b) { s += i; i += k; } return [s, i]; }
        var r1 = sim(false), r2 = sim(true);
        return q('cond', { code: ['i = ' + i0, 'soma = 0', 'while i < ' + b + ':', '    soma += i', '    i += ' + k, 'print(soma, i)'], ok: r1[0] + ' ' + r1[1], ds: [r2[0] + ' ' + r2[1], r1[0] + ' ' + (r1[1] - k), (r1[0] + r1[1]) + ' ' + r1[1]], why: 'Rastreio da variável i: o ciclo cessa quando i deixa de ser estritamente menor que ' + b + '.' });
      }
      case 2: {
        var n2 = R(6, 10), o = [], ev = [];
        for (var x = n2 - 1; x >= 0; x--) { if (x % 2 === 0) { if (x > 0) ev.push(x); continue; } o.push(x); }
        var all = []; for (var y = n2 - 1; y >= 0; y--) all.push(y);
        return q('cond', { code: ['x = ' + n2, 'while x > 0:', '    x -= 1', '    if x % 2 == 0:', '        continue', "    print(x, end=' ')"], ok: o.join(' '), ds: [ev.join(' ') + ' 0', all.join(' '), o.slice().reverse().join(' ')], why: 'continue salta o print quando x é par, imprimindo apenas os ímpares decrescentes.' });
      }
      case 3: {
        var L = R(10, 60), out3 = [];
        for (var i = 1; i < 10; i++) { if (i * i > L) break; out3.push(i); }
        var more = out3.concat([out3.length + 1]);
        return q('cond', { code: ['for i in range(1, 10):', '    if i * i > ' + L + ':', '        break', "    print(i, end=' ')"], ok: out3.join(' '), ds: [more.join(' '), '1 2 3 4 5 6 7 8 9', String(out3[out3.length - 1])], why: 'O comando break aborta imediatamente o ciclo quando i * i ultrapassa ' + L + '.' });
      }
      default: {
        var a4 = R(0, 3), b4 = R(6, 12), k4 = R(1, 3), cnt = Math.floor((b4 - a4) / k4) + 1;
        return q('cond', { prompt: "Quantas vezes a mensagem 'oi' será impressa?", code: ['i = ' + a4, 'while i <= ' + b4 + ':', "    print('oi')", '    i += ' + k4], ok: cnt, ds: [cnt - 1, cnt + 1, cnt + 2], why: 'Valores assumidos por i: ' + rangeArr(a4, b4 + 1, k4).join(', ') + ' (' + cnt + ' iterações).', chk: 'lines' });
      }
    }
  }

  // T3: range e ciclos for
  function rng() {
    switch (R(0, 4)) {
      case 0: {
        var a = R(0, 5), b = a + R(6, 14), c = R(2, 4), v = rangeArr(a, b, c), last = v[v.length - 1];
        return q('range', { code: ['for i in range(' + a + ', ' + b + ', ' + c + '):', "    print(i, end=' ')"], ok: v.join(' '), ds: [v.concat([last + c]).join(' '), v.slice(1).join(' '), rangeArr(a, b + 1, 1).slice(0, v.length).join(' ')], why: 'Inicia em ' + a + ', incrementa de ' + c + ' em ' + c + ' e o limite ' + b + ' é exclusivo.' });
      }
      case 1: {
        var n = R(3, 7);
        return q('range', { code: ['for i in range(' + n + '):', "    print(i, end=' ')"], ok: rangeArr(0, n).join(' '), ds: [rangeArr(1, n + 1).join(' '), rangeArr(0, n + 1).join(' '), rangeArr(1, n).join(' ')], why: 'range(' + n + ') produz uma sequência de 0 até ' + (n - 1) + '.' });
      }
      case 2: {
        var b2 = R(8, 15), a2 = R(0, 3), c2 = R(2, 3), v2 = rangeArr(b2, a2, -c2);
        return q('range', { code: ['for i in range(' + b2 + ', ' + a2 + ', -' + c2 + '):', "    print(i, end=' ')"], ok: v2.join(' '), ds: [v2.concat([v2[v2.length - 1] - c2]).join(' '), v2.slice().reverse().join(' '), v2.slice(1).join(' ')], why: 'Com passo negativo, decrementa e pára estritamente antes do limite inferior ' + a2 + '.' });
      }
      case 3: {
        var N = R(4, 8);
        return q('range', { code: ['soma = 0', 'for i in range(1, ' + N + '):', '    soma += i', 'print(soma)'], ok: sumTo(N - 1), ds: [sumTo(N), N, sumTo(N - 2)], why: 'range(1, ' + N + ') itera até ' + (N - 1) + '. O valor ' + N + ' não entra na soma.' });
      }
      default: {
        var a4 = R(0, 4), b4 = a4 + R(7, 15), c4 = R(2, 4), len = rangeArr(a4, b4, c4).length;
        return q('range', { code: ['print(len(range(' + a4 + ', ' + b4 + ', ' + c4 + ')))'], ok: len, ds: [len + 1, len - 1, b4 - a4], why: 'A contagem de elementos gerados é ' + len + ' (' + rangeArr(a4, b4, c4).join(', ') + ').' });
      }
    }
  }

  // T3: Strings
  var WORDS = ['programa', 'tartaruga', 'Coimbra', 'python', 'algoritmo', 'teclado', 'janela', 'caneta', 'banana', 'computador', 'castelo', 'girafa', 'abacaxi', 'livro', 'ciclo'];
  function strs() {
    var s = pick(WORDS), n = s.length;
    switch (R(0, 6)) {
      case 0: {
        var i = R(1, n - 2), j = R(2, n - 1);
        return q('str', { code: ["s = '" + s + "'", 'print(s[' + i + '], s[-' + j + '])'], ok: P(s[i], s[n - j]), ds: [P(s[i + 1], s[n - j]), P(s[i - 1], s[n - j]), P(s[i], s[n - j - 1] || s[0])], why: 'Indexação: 0 é o primeiro índice; índices negativos contam da direita (-1 é o último).' });
      }
      case 1: {
        var a = R(1, n - 4), b = R(a + 2, n - 1);
        return q('str', { code: ["s = '" + s + "'", 'print(s[' + a + ':' + b + '])'], ok: s.slice(a, b), ds: [s.slice(a, b + 1), s.slice(a + 1, b + 1), s.slice(a - 1, b)], why: 'Fatiamento s[a:b]: inclui o índice a e exclui o índice b.' });
      }
      case 2: {
        var f = R(0, 4), k = R(2, Math.min(4, n - 2)), ex, ok, ds, w;
        if (f === 0) { ex = 's[:' + k + ']'; ok = s.slice(0, k); ds = [s.slice(0, k + 1), s.slice(k), s.slice(1, k + 1)]; w = 'Fatia do início até ao índice ' + (k - 1) + '.'; }
        else if (f === 1) { ex = 's[' + k + ':]'; ok = s.slice(k); ds = [s.slice(k + 1), s.slice(0, k), s.slice(k - 1)]; w = 'Fatia do índice ' + k + ' até ao final.'; }
        else if (f === 2) { ex = 's[::2]'; ok = slice(s, null, null, 2); ds = [slice(s, 1, null, 2), slice(s, null, null, 3), s.slice(0, Math.ceil(n / 2))]; w = 'Passo 2: seleciona carateres de duas em duas posições.'; }
        else if (f === 3) { ex = 's[::-1]'; ok = slice(s, null, null, -1); ds = [s, s.slice(1), slice(s, null, null, -2)]; w = 'Passo -1 inverte integralmente a string.'; }
        else { ex = 's[-' + k + ':]'; ok = s.slice(n - k); ds = [s.slice(n - k - 1), s.slice(0, n - k), s.slice(n - k + 1)]; w = 'Extrai os últimos ' + k + ' carateres.'; }
        return q('str', { code: ["s = '" + s + "'", 'print(' + ex + ')'], ok: ok, ds: ds, why: w });
      }
      case 3: {
        var c5 = s[R(0, n - 1)], rep = s.split(c5).join('*');
        return q('str', { code: ["s = '" + s + "'", "s.replace('" + c5 + "', '*')", 'print(s)'], ok: s, ds: [rep, s.replace(c5, '*'), ERR.T], why: 'replace() devolve uma nova string e não altera s diretamente (strings são imutáveis).' });
      }
      case 4: {
        return q('str', { code: ["s = '" + s + "'", "s[0] = 'X'", 'print(s)'], ok: ERR.T, ds: ['X' + s.slice(1), s, 'X'], why: 'Atribuição a item de string gera TypeError por imutabilidade.' });
      }
      case 5: {
        return q('str', { code: ["s = '" + s + "'", 'print(s[' + n + '])'], ok: ERR.I, ds: [s[n - 1], "''", s[0]], why: 'IndexError: o comprimento é ' + n + ', logo o índice máximo é ' + (n - 1) + '.' });
      }
      default: {
        return q('str', { code: ["print('abc' < 'abd', 'Z' < 'a')"], ok: 'True True', ds: ['True False', 'False True', 'False False'], why: 'Comparação lexicográfica: carateres maiúsculos (tabela ASCII) vêm antes de minúsculos.' });
      }
    }
  }

  // T3: Tuplos
  function distinct(k, lo, hi) { var s = []; while (s.length < k) { var v = R(lo, hi); if (s.indexOf(v) < 0) s.push(v); } return s; }
  function tups() {
    var t = distinct(R(4, 5), 1, 30), n = t.length;
    switch (R(0, 5)) {
      case 0: { var i = R(1, n - 2); return q('tup', { code: ['t = ' + repr(t), 'print(t[' + i + '], t[-1], len(t))'], ok: P(t[i], t[n - 1], n), ds: [P(t[i + 1], t[n - 1], n), P(t[i - 1], t[n - 1], n), P(t[i], t[n - 2], n)], why: 'Acessos por índice em tuplos seguem as mesmas regras de indexação e len() das strings.' }); }
      case 1: { var a = R(0, n - 2), b = R(a + 1, n - 1); return q('tup', { code: ['t = ' + repr(t), 'print(t[' + a + ':' + b + '])'], ok: repr(t.slice(a, b)), ds: [repr(t.slice(a, b + 1)), repr(t.slice(a + 1, b + 1)), t.slice(a, b).join(', ')], why: 'Uma fatia de tuplo preserva o tipo e resulta noutro tuplo.' }); }
      case 2: { var k = R(2, 9); return q('tup', { code: ['a = (' + k + ')', 'b = (' + k + ',)', 'print(type(a), type(b))'], ok: "<class 'int'> <class 'tuple'>", ds: ["<class 'tuple'> <class 'tuple'>", "<class 'tuple'> <class 'int'>", "<class 'int'> <class 'int'>"], why: 'Em Python, o elemento definidor de um tuplo unitário é a vírgula, não os parênteses.' }); }
      case 3: { var u = t.slice(0, 3); return q('tup', { code: ['a, b, c = ' + repr(u), 'print(c, a)'], ok: P(u[2], u[0]), ds: [P(u[0], u[2]), repr([u[2], u[0]]), P(u[1], u[0])], why: 'Desempacotamento de tuplo: atribuição posicional direta a cada variável.' }); }
      case 4: { var u5 = t.slice(0, 3); return q('tup', { code: ['t1 = ' + repr(u5), 't2 = t1', 't2 = t2 + (9,)', 'print(t1)'], ok: repr(u5), ds: [repr(u5.concat([9])), ERR.T, '(9,)'], why: 'Como os tuplos são imutáveis, a concatenação cria um novo objeto para t2 sem alterar t1.' }); }
      default: { var x = R(31, 40); return q('tup', { code: ['t = ' + repr(t.slice(0, 2)), 'print(t + ' + x + ')'], ok: ERR.T, ds: [repr(t.slice(0, 2).concat([x])), repr([t[0] + x, t[1] + x])], why: 'Só é possível concatenar tuplo com outro tuplo: para somar precisaria ser (' + x + ',).' }); }
    }
  }

  // T3: Funções
  function funcs() {
    var k = R(2, 5), n = R(2, 9);
    switch (R(0, 6)) {
      case 0: return q('func', { code: ['def f(x):', '    print(x * ' + k + ')', '', 'r = f(' + n + ')', 'print(r)'], ok: (n * k) + '\nNone', ds: [(n * k) + '\n' + (n * k), 'None', String(n * k)], why: 'A função executa o print interno mas não tem return explícito, associando None à variável r.' });
      case 1: { var m = R(3, 6); return q('func', { code: ['def soma(n):', '    s = 0', '    for i in range(1, n + 1):', '        s += i', '        return s', '', 'print(soma(' + m + '))'], ok: 1, ds: [sumTo(m), m, 0], why: 'O return posicionado dentro do ciclo for encerra prematuramente a função logo na 1.ª iteração.' }); }
      case 2: { var x = R(2, 9), y = R(2, 9); return q('func', { code: ['def g(a, b=' + k + '):', '    return a * b', '', 'print(g(' + x + '), g(' + x + ', ' + y + '))'], ok: (x * k) + ' ' + (x * y), ds: [(x * y) + ' ' + (x * y), ERR.T, x + ' ' + (x * y)], why: 'Argumentos por omissão são usados quando a chamada omite esse parâmetro.' }); }
      case 3: return q('func', { code: ['def f():', '    y = ' + k, '    return y * 2', '', 'print(f())', 'print(y)'], ok: (2 * k) + '\n' + ERR.N, ds: [(2 * k) + '\n' + k, ERR.N, String(2 * k)], why: 'y possui escopo estritamente local; acessá-lo fora da função levanta NameError.' });
      case 4: return q('func', { code: ['def f(n):', '    return n, n * 2', '', 'print(f(' + n + '))'], ok: repr([n, 2 * n]), ds: [n + ' ' + (2 * n), String(n), ERR.T], why: 'Múltiplos valores separados por vírgula no return são agrupados num tuplo.' });
      case 5: { var a = R(1, 9), b = R(1, 9); return q('func', { code: ['x = ' + a, 'def f(x):', '    x = x + 10', '    return x', '', 'print(f(' + b + '), x)'], ok: (b + 10) + ' ' + a, ds: [(b + 10) + ' ' + (b + 10), (a + 10) + ' ' + a, (b + 10) + ' ' + b], why: 'O parâmetro x sombreia a variável global; a variável global mantém o valor ' + a + '.' }); }
      default: return q('func', { code: ['def f(x):', '    x * 2', '', 'print(f(' + n + '))'], ok: 'None', ds: [2 * n, ERR.T, n], why: 'Calcular a expressão sem a devolver com return resulta em None.' });
    }
  }

  // T4: Turtle e módulos
  var DIRS = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] };
  function norm(h) { return ((h % 360) + 360) % 360; }
  function turtleSim(cmds, mode) {
    var x = 0, y = 0, h = 0;
    cmds.forEach(function (c) {
      var t = c[0], v = c[1];
      if (mode === 'swap') { if (t === 'left') t = 'right'; else if (t === 'right') t = 'left'; }
      if (mode === 'fwdonly' && t === 'backward') t = 'forward';
      if (t === 'left') h = norm(h + v); else if (t === 'right') h = norm(h - v);
      else { var d = DIRS[h], s = t === 'forward' ? 1 : -1; x += d[0] * v * s; y += d[1] * v * s; }
    });
    return '(' + (x + 0) + ', ' + (y + 0) + ') · ' + h + '°';
  }
  function turtles() {
    switch (R(0, 5)) {
      case 0: {
        var cmds = [], nm = R(4, 5);
        for (var i = 0; i < nm; i++) {
          if (i % 2 === 0) cmds.push([pick(['forward', 'forward', 'backward']), pick([50, 100])]);
          else cmds.push([pick(['left', 'right']), pick([90, 90, 180])]);
        }
        var ok = turtleSim(cmds), code = ['import turtle'].concat(cmds.map(function (c) { return 'turtle.' + c[0] + '(' + c[1] + ')'; }));
        var py = code.join('\n') + "\nprint('(%d, %d) · %d°' % (round(turtle.xcor()), round(turtle.ycor()), round(turtle.heading())))";
        return q('turtle', { prompt: 'Iniciando em (0, 0) virada para este (0°), onde termina e com que orientação?', code: code, py: py, ok: ok, ds: [turtleSim(cmds, 'swap'), turtleSim(cmds, 'fwdonly'), turtleSim(cmds.slice(0, -1))], fb: ['(0, 0) · 0°'], why: 'left roda no sentido anti-horário (+); right no sentido horário (-); backward move na direção oposta sem girar.' });
      }
      case 1: { var n = pick([3, 4, 5, 6, 8, 10, 12]); return q('turtle', { prompt: 'Para desenhar um polígono regular de ' + n + ' lados, que ângulo roda em cada vértice?', ok: (360 / n) + '°', ds: [((n - 2) * 180 / n) + '°', (180 / n) + '°', '360°', '90°'], why: 'O ângulo exterior de viragem é sempre 360° dividido pelo número de vértices (' + (360 / n) + '°).', chk: false }); }
      case 2: {
        var sq = pick([4, 9, 16, 25, 36, 49]), r = Math.sqrt(sq), v = R(0, 3), code3, ok3;
        if (v === 0) { code3 = ['import math', 'print(math.sqrt(' + sq + '))']; ok3 = fmtF(r); }
        else if (v === 1) { code3 = ['import math', 'print(sqrt(' + sq + '))']; ok3 = ERR.N; }
        else if (v === 2) { code3 = ['from math import sqrt', 'print(sqrt(' + sq + '))']; ok3 = fmtF(r); }
        else { code3 = ['from math import sqrt', 'print(math.sqrt(' + sq + '))']; ok3 = ERR.N; }
        return q('turtle', { code: code3, ok: ok3, ds: [fmtF(r), String(r), ERR.N, String(sq)], why: v === 1 ? 'Com import math é obrigatório qualificar com o prefixo: math.sqrt.' : v === 3 ? 'from math import sqrt importa unicamente a função, não o identificador math.' : 'sqrt() devolve um valor do tipo float.' });
      }
      case 3: { var a = R(1, 3), b = a + R(3, 6); return q('turtle', { prompt: 'Qual é o intervalo de valores de random.randint(' + a + ', ' + b + ')?', ok: 'De ' + a + ' a ' + b + ', incluindo ambos os limites', ds: ['De ' + a + ' a ' + (b - 1) + ' (exclui o ' + b + ')', 'De ' + (a + 1) + ' a ' + b, 'De 0 a ' + b], why: 'Ao contrário de range(), random.randint(a, b) é inclusivo em ambos os extremos.', chk: false }); }
      case 4: { var A = pick([50, 100]), B = pick([30, 60]); return q('turtle', { prompt: 'Iniciando em (0, 0) para a direita, o que fica visível no ecrã?', code: ['import turtle', 'turtle.penup()', 'turtle.forward(' + A + ')', 'turtle.pendown()', 'turtle.forward(' + B + ')'], ok: 'Um segmento de reta de ' + B + ', de (' + A + ', 0) a (' + (A + B) + ', 0)', ds: ['Um segmento de reta de ' + (A + B) + ', de (0, 0) a (' + (A + B) + ', 0)', 'Um segmento de reta de ' + A, 'Nada'], why: 'penup() levanta o traço: o deslocamento inicial ocorre sem desenhar.', chk: false }); }
      default: { var h0 = pick([0, 45, 90, 180]), l = pick([30, 45, 90]), rr = pick([15, 60]); var res = norm(h0 + l - rr);
        return q('turtle', { code: ['import turtle', 'turtle.setheading(' + h0 + ')', 'turtle.left(' + l + ')', 'turtle.right(' + rr + ')', 'print(turtle.heading())'], ok: fmtF(res), ds: [fmtF(norm(h0 - l + rr)), fmtF(norm(h0 + l + rr)), String(res)], why: 'A orientação final resulta de ' + h0 + ' + ' + l + ' - ' + rr + ' = ' + res + '. heading() retorna float.' }); }
    }
  }

  // Mix: Encontra o erro
  function bug() {
    var v = pick(['n', 'x', 'num', 'valor']), k = R(2, 9), T = [
      function () { return { code: ["n = int(input('n: '))", 'if n % 2 = 0:', "    print('par')", 'else:', "    print('ímpar')"], bad: 1, w: 'Operador de comparação de igualdade é ==. Um só = é atribuição.' }; },
      function () { return { code: ['def dobro(' + v + ')', '    return ' + v + ' * 2', '', 'print(dobro(' + k + '))'], bad: 0, w: 'Omissão dos dois pontos (:) obrigatórios no cabeçalho do def.' }; },
      function () { return { code: ["idade = input('Idade: ')", 'print(idade + 1)'], bad: 0, w: "input() devolve string; é imperativo envolver com int(input(...)) para somar." }; },
      function () { return { code: ['def positivos(t):', '    res = ()', '    for x in t:', '        if x > 0:', '            res += x', '    return res'], bad: 4, w: 'Concatenação de tuplos exige que ambos sejam tuplos: res += (x,).' }; },
      function () { return { code: ["s = 'gato'", "s[0] = 'p'", 'print(s)'], bad: 1, w: "Strings são imutáveis; não é possível reatribuir por índice." }; },
      function () { return { code: ['def somatorio(n):', '    soma = 0', '    for i in range(1, n):', '        soma += i', '    return soma'], bad: 2, w: 'Para somar até n inclusive, o limite de range tem de ser range(1, n + 1).' }; },
      function () { return { code: ['def maior(t):', '    m = t[0]', '    for x in t:', '        if x > m:', '            m = x', '        return m'], bad: 5, w: 'Indentação errada: o return está dentro do loop e encerra na 1.ª volta.' }; },
      function () { return { code: ['import math', 'print(sqrt(' + (k * k) + '))'], bad: 1, w: 'Com import math, o acesso à função deve ser qualificado como math.sqrt.' }; },
      function () { return { code: ['i = 0', 'while i < ' + k + ':', '    print(i)', '    i -= 1', "print('fim')"], bad: 3, w: 'Loop infinito: i decrementa em vez de incrementar para alcançar a condição de terminação.' }; }
    ];
    var b = pick(T)();
    var lines = b.code.map(function (l, i) { return { i: i, l: l }; }).filter(function (o) { return o.l.trim() !== ''; });
    var opts = lines.map(function (o) { return 'Linha ' + (o.i + 1) + ':  ' + o.l.trim(); });
    var okText = 'Linha ' + (b.bad + 1) + ':  ' + b.code[b.bad].trim();
    return { cat: 'bug', kind: 'mc', prompt: 'Em que linha reside o erro sintático ou semântico?', code: b.code, opts: opts, ans: opts.indexOf(okText), why: b.w, chk: false, mono: true };
  }

  // Mix: Ordena o código (Parsons)
  var PARSONS = [
    { p: 'a função somatorio(n), que devolve a soma de 1 a n', s: ['def somatorio(n):', '    soma = 0', '    for i in range(1, n + 1):', '        soma += i', '    return soma'], d: '        return soma' },
    { p: 'a função fatorial(n)', s: ['def fatorial(n):', '    produto = 1', '    for i in range(1, n + 1):', '        produto *= i', '    return produto'], d: '    produto = 0' },
    { p: 'a função conta_letra(texto, letra), que conta quantas vezes a letra ocorre', s: ['def conta_letra(texto, letra):', '    conta = 0', '    for c in texto:', '        if c == letra:', '            conta += 1', '    return conta'], d: '        if c = letra:' },
    { p: 'a função inverte(s), que inverte uma string sem recorrer a fatiamento', s: ['def inverte(s):', "    resultado = ''", '    for letra in s:', '        resultado = letra + resultado', '    return resultado'], d: '        resultado = resultado + letra' },
    { p: 'a função maior(t), que identifica e devolve o maior número de um tuplo', s: ['def maior(t):', '    o_maior = t[0]', '    for x in t:', '        if x > o_maior:', '            o_maior = x', '    return o_maior'], d: '            return x' },
    { p: 'a função pares(t), que extrai e devolve um tuplo apenas com os valores pares', s: ['def pares(t):', '    resultado = ()', '    for x in t:', '        if x % 2 == 0:', '            resultado += (x,)', '    return resultado'], d: '            resultado += x' },
    { p: 'a função poligono(lado, n) com a tartaruga', s: ['import turtle', 'def poligono(lado, n):', '    for i in range(n):', '        turtle.forward(lado)', '        turtle.left(360 / n)'], d: '        turtle.left(360)' }
  ];
  function order() {
    var p = pick(PARSONS);
    var pieces = p.s.map(function (l, i) { return { id: 's' + i, text: l }; }).concat([{ id: 'd', text: p.d }]);
    return { cat: 'order', kind: 'order', prompt: 'Ordena as linhas para estruturar ' + p.p + '. Atenção: há uma linha que é um distrator (armadilha).', pieces: shuffle(pieces), solution: p.s.map(function (l, i) { return 's' + i; }), sol: p.s, decoy: p.d, why: 'A linha «' + p.d.trim() + '» é o distrator incorreto.' };
  }

  // Mix: Escrever à mão
  function papel() {
    var k = R(3, 9), c = pick(['a', 'e', 'o', 's', 'r']);
    var P = [
      { p: 'Escreve a função conta_maiores(t, k), que devolve quantos números do tuplo t são maiores que k.', s: ['def conta_maiores(t, k):', '    conta = 0', '    for x in t:', '        if x > k:', '            conta += 1', '    return conta'] },
      { p: "Escreve a função conta_letra(texto), que devolve quantas ocorrências da letra '" + c + "' existem no texto.", s: ['def conta_letra(texto):', '    conta = 0', '    for letra in texto:', "        if letra == '" + c + "':", '            conta += 1', '    return conta'] },
      { p: 'Escreve um programa que solicita um inteiro ao utilizador e exibe a respetiva tabuada de 1 a 10.', s: ["n = int(input('Número: '))", 'for i in range(1, 11):', "    print(n, 'x', i, '=', n * i)"] },
      { p: "Escreve a função sem_vogais(s), que retorna a string desprovida de vogais minúsculas.", s: ['def sem_vogais(s):', "    resultado = ''", '    for letra in s:', "        if letra not in 'aeiou':", '            resultado += letra', '    return resultado'] },
      { p: 'Escreve a função capicua(s), que devolve True se a string for um palíndromo.', s: ['def capicua(s):', '    return s == s[::-1]'] },
      { p: 'Escreve a função media(t), que calcula e retorna a média aritmética de um tuplo numérico.', s: ['def media(t):', '    soma = 0', '    for x in t:', '        soma += x', '    return soma / len(t)'] }
    ];
    var x = pick(P);
    return { cat: 'papel', kind: 'self', prompt: x.p, sol: x.s, why: 'Checklist de exame: dois pontos (:), indentação rigorosa, retorno fora do loop e conversão com int(input()).' };
  }

  var CATS = [
    { id: 'teoria', nome: 'Conceitos e algoritmos', tema: 'T1', gen: teoria },
    { id: 'expr', nome: 'Operadores, precedência e print', tema: 'T2', gen: function () { return Math.random() < 0.2 ? exprBool() : expr(); } },
    { id: 'tipos', nome: 'Tipos, conversões e input', tema: 'T2', gen: tipos },
    { id: 'cond', nome: 'if, while, break e continue', tema: 'T2', gen: cond },
    { id: 'range', nome: 'range e ciclos for', tema: 'T3', gen: rng },
    { id: 'str', nome: 'Strings: índices, fatias e métodos', tema: 'T3', gen: strs },
    { id: 'tup', nome: 'Tuplos e memória', tema: 'T3', gen: tups },
    { id: 'func', nome: 'Funções: return, print e parâmetros', tema: 'T3', gen: funcs },
    { id: 'turtle', nome: 'Turtle, math e random', tema: 'T4', gen: turtles },
    { id: 'bug', nome: 'Encontra o erro', tema: 'Mix', gen: bug },
    { id: 'order', nome: 'Ordena o código', tema: 'Mix', gen: order },
    { id: 'papel', nome: 'Escrever à mão', tema: 'Mix', gen: papel }
  ];
  function byId(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return null; }
  function make(id) { return byId(id).gen(); }
  return { CATS: CATS, make: make, byId: byId, shuffle: shuffle, pick: pick, R: R };
})();
