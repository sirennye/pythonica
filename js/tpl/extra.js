// Pacote de reforço: funções (return, ciclos, omissão, tuplos), turtle/math/random, tuplos, teoria, ler código e escrever à mão.
// Baseado nas fichas 2 a 8, na Frequência I e no quiz das aulas teóricas.
(function () {
  'use strict';
  var h = GEN.h;
  var I1 = '    ', I2 = '        ';

  var ASK = {
    mc: ['O que aparece no ecrã?', 'O que mostra este programa?', 'Ao correr este programa, o que fica escrito no ecrã?'],
    output: ['Escreve exatamente o que aparece no ecrã.', 'O que escreve este programa? Responde exatamente como aparece no ecrã.'],
    fill: ['Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.'],
    traceback: ['Ao correr este código, que erro aparece e em que linha?'],
    explain: ['O que faz esta função?', 'Qual é a melhor descrição do que este código faz?']
  };
  function ask(r, fmt) { var p = ASK[fmt]; return p ? r.pick(p) : undefined; }
  function alt(fmt, lines, tag) {
    var v = h.run(lines, {});
    if (v.fatal) return null;
    var e = v.res.error;
    if (fmt === 'traceback') return { t: e ? h.errLabel(e.type, e.line) : h.noErrText(v.res.out), tag: tag || '' };
    if (fmt === 'output') return e || v.res.out === '' ? null : { t: v.res.out, tag: tag || '' };
    return { t: v.text, tag: tag || '' };
  }
  function add(list, d) { if (d) list.push(d); return list; }
  function set(code, k, line) { var c = code.slice(); c[k] = line; return c; }
  function q(s) { return h.lit(s, "'"); }
  function tup(a) { return a.length === 1 ? '(' + a[0] + ',)' : '(' + a.join(', ') + ')'; }

  GEN.register([
    // =====================================================================
    // FUNÇÕES
    // =====================================================================
    {
      id: 'func.ret.termina', cat: 'func', concept: 'ret-fim', level: 2, formats: ['mc', 'output'],
      desc: 'O return termina logo a função: o código depois dele não corre (FN-3).',
      gen: function (r, fmt) {
        var f = r.name('func'), x = r.name('num'), a = r.int(2, 9), k = r.int(2, 5), w = r.word(3, 6);
        var code = ['def ' + f + '(' + x + '):', I1 + 'print(' + q('início') + ')', I1 + 'return ' + x + ' * ' + k, I1 + 'print(' + q(w) + ')', '', 'print(' + f + '(' + a + '))'];
        var ds = [{ t: 'início\n' + w + '\n' + (a * k), tag: 'FN-3' }, { t: 'início\n' + (a * k) + '\n' + w, tag: 'FN-3' }, { t: String(a * k), tag: 'FN-12' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'Quando a função chega ao return, termina logo e devolve ' + (a * k) + ': o print(' + q(w) + ') que vem depois nunca corre. Primeiro aparece «início» (dentro da função) e depois o valor devolvido, mostrado pelo print de fora.'
        };
      }
    },
    {
      id: 'func.ret.ciclo', cat: 'func', concept: 'retloop', level: 3, formats: ['mc', 'output', 'explain'],
      desc: 'return dentro do for termina na primeira volta; para acumular, o return vai depois do ciclo (FN-7).',
      gen: function (r, fmt) {
        var f = r.name('func'), L = r.name('list'), acc = r.name('acc'), n = r.int(3, 5), vals = [], i;
        for (i = 0; i < n; i++) vals.push(r.int(1, 9));
        var inside = fmt === 'explain' ? true : r.chance(0.6);
        var code = ['def ' + f + '(' + L + '):', I1 + acc + ' = 0', I1 + 'for x in ' + L + ':', I2 + acc + ' += x', (inside ? I2 : I1) + 'return ' + acc, '', 'print(' + f + '([' + vals.join(', ') + ']))'];
        var s = 0; for (i = 0; i < n; i++) s += vals[i];
        if (fmt === 'explain') {
          return {
            code: code.slice(0, 5), prompt: ask(r, fmt),
            choices: [{ t: 'Devolve só o primeiro elemento da lista, porque o return está dentro do ciclo.', ok: true },
              { t: 'Devolve a soma de todos os elementos da lista.', tag: 'FN-7' }, { t: 'Devolve o último elemento da lista.' }, { t: 'Devolve 0 para qualquer lista.' }],
            why: 'O return está indentado dentro do for: na primeira volta, ' + acc + ' passa a ser o primeiro elemento e a função termina logo ali. Para somar todos, o return tem de ficar ao nível do for, depois do ciclo.'
          };
        }
        var ds = [{ t: String(inside ? s : vals[0]), tag: 'FN-7' }, { t: String(vals[n - 1]), tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: inside ? 'O return está dentro do for, por isso a função termina na primeira volta e devolve ' + vals[0] + '.' : 'O return está depois do ciclo: primeiro soma todos os valores e só no fim devolve ' + s + '.'
        };
      }
    },
    {
      id: 'func.omissao', cat: 'func', concept: 'defaults', level: 2, formats: ['mc', 'output', 'traceback'],
      desc: 'O valor por omissão só é usado quando o argumento não é passado; obrigatórios vêm primeiro (FN-10, FN-14).',
      gen: function (r, fmt) {
        var f = r.name('func'), d = r.int(2, 5), a = r.int(2, 9), b = r.int(2, 9), code;
        if (fmt === 'traceback') {
          code = ['def ' + f + '(x=' + d + ', y):', I1 + 'return x * y', '', 'print(' + f + '(' + a + ', ' + b + '))'];
          return { code: code, prompt: ask(r, fmt), why: 'Num def, os parâmetros com valor por omissão têm de vir depois dos obrigatórios: def ' + f + '(x=' + d + ', y) dá SyntaxError logo na linha 1, antes de correr qualquer coisa. O certo seria def ' + f + '(y, x=' + d + ').' };
        }
        code = ['def ' + f + '(x, y=' + d + '):', I1 + 'return x * 10 + y', '', 'print(' + f + '(' + a + '))', 'print(' + f + '(' + a + ', ' + b + '))'];
        var ds = [{ t: (a * 10 + d) + '\n' + (a * 10 + d), tag: 'FN-14' }, { t: (a * 10) + '\n' + (a * 10 + b), tag: '' }, { t: (a * 10 + d) + '\n' + (b * 10 + d), tag: 'FN-8' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'Na primeira chamada só se passa x, por isso y usa o valor por omissão ' + d + ': ' + a + ' * 10 + ' + d + ' = ' + (a * 10 + d) + '. Na segunda passa-se y = ' + b + ', que substitui o valor por omissão: ' + (a * 10 + b) + '.'
        };
      }
    },
    {
      id: 'func.ordem.chamadas', cat: 'func', concept: 'func-def', level: 2, formats: ['mc', 'output'],
      desc: 'def não corre a função; em f(g(x)) o argumento g(x) é calculado primeiro (FN-1, FN-5).',
      gen: function (r, fmt) {
        var a = r.int(2, 6), k = r.int(2, 4), m = r.int(1, 5);
        var code = ['def f(x):', I1 + "print('f')", I1 + 'return x + ' + m, '', 'def g(x):', I1 + "print('g')", I1 + 'return x * ' + k, '', "print('início')", 'print(f(g(' + a + ')))'];
        var ds = [{ t: 'f\ng\ninício\n' + (a * k + m), tag: 'FN-1' }, { t: 'início\nf\ng\n' + (a * k + m), tag: 'FN-5' }, { t: 'início\nf\ng\n' + ((a + m) * k), tag: 'FN-5' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'Os def só definem as funções: nada é mostrado até à linha 9 (início). Em f(g(' + a + ')), o Python calcula primeiro o argumento g(' + a + '), que mostra «g» e devolve ' + (a * k) + '; só depois chama f, que mostra «f» e devolve ' + (a * k + m) + '.'
        };
      }
    },
    {
      id: 'func.tuplo.retorno', cat: 'func', concept: 'pack', level: 3, formats: ['mc', 'output'],
      desc: 'return a, b devolve um tuplo, que se pode desempacotar (TU-7) (Frequência I, pergunta 4).',
      gen: function (r, fmt) {
        var n = r.int(4, 6), vals = [], i;
        for (i = 0; i < n; i++) vals.push(r.int(1, 15));
        var sk = r.int(0, 1);
        var code = ['def separa(numeros):', I1 + 'pares = ()', I1 + 'impares = ()', I1 + 'for n in numeros:', I2 + 'if n % 2 == 0:', I2 + I1 + 'pares += (n,)', I2 + 'else:', I2 + I1 + 'impares += (n,)', I1 + 'return pares, impares', ''];
        if (sk === 0) code.push('print(separa(' + tup(vals) + '))');
        else code.push('p, i = separa(' + tup(vals) + ')', 'print(len(p), i)');
        var P = vals.filter(function (x) { return x % 2 === 0; }), I = vals.filter(function (x) { return x % 2; });
        var ds = sk === 0 ? [{ t: tup(P) + ' ' + tup(I), tag: 'TU-7' }, { t: '[' + tup(P) + ', ' + tup(I) + ']', tag: '' }] : [{ t: P.length + ' ' + tup(P), tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'A função junta cada par a pares e cada ímpar a impares com += (n,), mantendo a ordem. return pares, impares devolve o tuplo (pares, impares)' + (sk === 1 ? ', que é desempacotado em p e i.' : ', que o print mostra com parênteses à volta.')
        };
      }
    },
    {
      id: 'func.global', cat: 'func', concept: 'scope', level: 3, formats: ['mc', 'output', 'traceback'],
      desc: 'Atribuir dentro da função cria uma variável local; a global não muda (FN-9, FN-13).',
      gen: function (r, fmt) {
        var v = r.name('num'), a = r.int(2, 9), k = r.int(2, 9), code;
        if (fmt === 'traceback') {
          code = ['def soma(x):', I1 + 'total = x + ' + k, I1 + 'return total', '', 'soma(' + a + ')', 'print(total)'];
          return { code: code, prompt: ask(r, fmt), why: 'total é uma variável local da função soma: só existe enquanto a função corre. Fora dela, print(total) dá NameError na linha 6. Para usar o resultado, guarda-o: t = soma(' + a + ').' };
        }
        code = [v + ' = ' + a, 'def muda():', I1 + v + ' = ' + k, I1 + 'print(' + v + ')', '', 'muda()', 'print(' + v + ')'];
        var ds = [{ t: k + '\n' + k, tag: 'FN-9' }, { t: a + '\n' + a, tag: '' }, { t: a + '\n' + k, tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'Dentro de muda, ' + v + ' = ' + k + ' cria uma variável local com o mesmo nome: a função mostra ' + k + '. A variável global não é tocada, por isso o último print mostra ' + a + '.'
        };
      }
    },

    // =====================================================================
    // TURTLE, MATH E RANDOM
    // =====================================================================
    {
      id: 'turtle.cmd.posicao', cat: 'turtle', concept: 'turtle', level: 1, formats: ['mc'],
      desc: 'Seguir forward/left/right e dizer onde fica a tartaruga (MO-6).',
      gen: function (r) {
        var cmds = [], code = ['import turtle', 't = turtle.Turtle()'], i, n = r.int(3, 4);
        for (i = 0; i < n; i++) {
          if (i % 2 === 0) { var d = r.pick([50, 100, 30, 80]); cmds.push(['forward', d]); code.push('t.forward(' + d + ')'); }
          else { var tn = r.pick(['left', 'right']); cmds.push([tn, 90]); code.push('t.' + tn + '(90)'); }
        }
        var st = h.turtle(cmds), sw = h.turtle(cmds, { swapTurns: true });
        function pos(s) { return '(' + s.x + ', ' + s.y + ')'; }
        var ans = pos(st), ds = [];
        if (pos(sw) !== ans) ds.push({ t: pos(sw), tag: 'MO-6' });
        ds.push({ t: '(' + st.y + ', ' + st.x + ')', tag: '' });
        ds.push({ t: '(' + Math.abs(st.x) + ', ' + Math.abs(st.y) + ')', tag: '' });
        return {
          code: code, noRun: true, answer: ans, distractors: ds, fallback: ['(0, 0)', '(' + (st.x + 50) + ', ' + st.y + ')'],
          prompt: 'A tartaruga começa em (0, 0) virada para a direita (este). Em que posição fica no fim?',
          why: 'left roda no sentido contrário ao dos ponteiros do relógio e right no sentido dos ponteiros. Seguindo os comandos: ' + cmds.map(function (c) { return c[0] + '(' + c[1] + ')'; }).join(', ') + ', a tartaruga acaba em ' + ans + ', virada a ' + st.h + '°.'
        };
      }
    },
    {
      id: 'turtle.poligono', cat: 'turtle', concept: 'turtle', level: 2, formats: ['mc'],
      desc: 'Para um polígono regular de n lados, roda 360/n em cada vértice (ângulo externo) (MO-7).',
      gen: function (r, fmt) {
        var n = r.pick([3, 5, 6, 8]), L = r.pick([50, 80, 100]), ang = 360 / n, nm = { 3: 'triângulo', 5: 'pentágono', 6: 'hexágono', 8: 'octógono' }[n];
        var code = ['import turtle', 't = turtle.Turtle()', 'for i in range(' + n + '):', I1 + 't.forward(' + L + ')'];
        var interno = 180 - ang;
        return {
          code: code.concat([I1 + 't.left(____)']), noRun: true, answer: String(ang),
          distractors: [{ t: String(interno), tag: 'MO-7' }, { t: String(360), tag: '' }, { t: String(ang * 2), tag: '' }],
          prompt: 'Que ângulo falta em t.left(____) para a tartaruga desenhar um ' + nm + ' regular?',
          why: 'A tartaruga roda o ângulo externo em cada vértice: no fim deu uma volta completa, 360°, repartida por ' + n + ' vértices, ou seja 360 / ' + n + ' = ' + ang + '. O ângulo interno (' + interno + '°) é o que fica dentro da figura, não o que a tartaruga roda.'
        };
      }
    },
    {
      id: 'turtle.caneta', cat: 'turtle', concept: 'turtle', level: 2, formats: ['concept'],
      desc: 'penup, pendown, goto, fillcolor/begin_fill/end_fill e o que cada um faz (MO-10) (Frequência I, pergunta 5).',
      gen: function (r) {
        var sk = r.int(0, 2);
        if (sk === 0) return {
          prompt: 'Queres mudar a tartaruga para outro sítio do ecrã sem desenhar a linha pelo caminho. Que sequência usas?',
          choices: [{ t: 't.penup()\nt.goto(x, y)\nt.pendown()', ok: true }, { t: 't.penup()\nt.goto(x, y)', tag: 'MO-10' }, { t: 't.goto(x, y)\nt.penup()' }, { t: 't.pendown()\nt.goto(x, y)\nt.penup()' }],
          why: 'penup levanta a caneta (move sem desenhar) e pendown volta a baixá-la. Se não fizeres pendown no fim, os comandos seguintes também não desenham nada.'
        };
        if (sk === 1) return {
          prompt: 'Na função quad_cor(lado, cor_linha, cor_fundo), que instruções faltam antes do ciclo que desenha o quadrado, para ele ficar preenchido?',
          choices: [{ t: 't.pencolor(cor_linha)\nt.fillcolor(cor_fundo)\nt.begin_fill()', ok: true }, { t: 't.color(cor_fundo)\nt.end_fill()' }, { t: 't.fillcolor(cor_linha)\nt.pencolor(cor_fundo)\nt.begin_fill()' }, { t: 't.begin_fill(cor_fundo)' }],
          why: 'pencolor define a cor da linha e fillcolor a do preenchimento. begin_fill() marca o início da figura a preencher e end_fill(), depois do ciclo, pinta-a.'
        };
        return {
          prompt: 'Depois de import turtle e t = turtle.Turtle(), qual destas instruções desenha um círculo de raio 50?',
          choices: [{ t: 't.circle(50)', ok: true }, { t: 'turtle.circle(t, 50)' }, { t: 't.circle(100)' }, { t: 'circle(50)', tag: 'MO-1' }],
          why: 'circle(r) é um método da tartaruga e o argumento é o raio. Sem o prefixo t. (ou turtle.), o nome circle não existe e dá NameError.'
        };
      }
    },
    {
      id: 'turtle.math.float', cat: 'turtle', concept: 'math-float', level: 2, formats: ['mc', 'output'],
      desc: 'math.sqrt e companhia devolvem float; trigonometria em radianos (MO-4, MO-5).',
      gen: function (r, fmt) {
        var sk = r.int(0, 2), code, ds = [], why;
        if (sk === 0) {
          var a = r.pick([4, 9, 16, 25, 36, 49]);
          code = ['import math', 'x = math.sqrt(' + a + ')', 'print(x, type(x) == int)'];
          ds = [{ t: Math.sqrt(a) + ' True', tag: 'MO-4' }, { t: Math.sqrt(a) + ' False', tag: 'MO-4' }];
          why = 'math.sqrt devolve sempre um float, mesmo quando a raiz é exata: math.sqrt(' + a + ') é ' + Math.sqrt(a) + '.0, e type(x) == int é False.';
        } else if (sk === 1) {
          var v = r.pick(['2.3', '2.7', '-2.3', '7.5']);
          code = ['import math', 'print(math.floor(' + v + '), math.ceil(' + v + '), int(' + v + '))'];
          var f = Math.floor(+v), c = Math.ceil(+v), t = Math.trunc(+v);
          ds = [{ t: c + ' ' + f + ' ' + t, tag: '' }, { t: f + ' ' + c + ' ' + Math.round(+v), tag: '' }];
          why = 'floor arredonda para baixo (' + f + '), ceil para cima (' + c + ') e int() trunca, cortando a parte decimal (' + t + '): com negativos, floor e int dão resultados diferentes.';
        } else {
          code = ['import math', 'print(round(math.sin(math.pi / 2)), round(math.cos(0)))'];
          ds = [{ t: '0 1', tag: 'MO-5' }];
          why = 'As funções trigonométricas do math usam radianos: π/2 radianos são 90°, e sin(90°) = 1; cos(0) = 1.';
        }
        return { code: code, prompt: ask(r, fmt), distractors: ds, why: why };
      }
    },
    {
      id: 'turtle.random.limites', cat: 'turtle', concept: 'random', level: 2, formats: ['concept'],
      desc: 'randint(a, b) inclui os dois extremos; choice escolhe de uma sequência (MO-3).',
      gen: function (r) {
        var a = r.int(1, 3), b = a + r.int(4, 8), sk = r.int(0, 2);
        if (sk === 0) return {
          prompt: 'Que valores pode devolver random.randint(' + a + ', ' + b + ')?',
          choices: [{ t: 'Qualquer inteiro de ' + a + ' a ' + b + ', incluindo os dois.', ok: true }, { t: 'Qualquer inteiro de ' + a + ' a ' + (b - 1) + ' (o fim não entra, como no range).', tag: 'MO-3' },
            { t: 'Qualquer número real entre ' + a + ' e ' + b + '.' }, { t: 'Só ' + a + ' ou ' + b + '.' }],
          why: 'Ao contrário do range, randint(a, b) inclui o fim: pode sair qualquer inteiro de a a b. Para simular um dado usa-se randint(1, 6).'
        };
        if (sk === 1) return {
          prompt: 'Qual destas instruções simula o lançamento de um dado de 6 faces?',
          choices: [{ t: 'random.randint(1, 6)', ok: true }, { t: 'random.randint(1, 7)', tag: 'MO-3' }, { t: 'random.randint(0, 6)' }, { t: 'random.random(6)' }],
          why: 'randint(1, 6) devolve um inteiro de 1 a 6, ambos incluídos. randint(0, 6) podia dar 0 e randint(1, 7) podia dar 7.'
        };
        return {
          prompt: "Com cores = ['red', 'green', 'blue'], o que faz random.choice(cores)?",
          choices: [{ t: 'Devolve uma das três cores, escolhida ao acaso.', ok: true }, { t: 'Devolve um índice ao acaso entre 0 e 2.' }, { t: 'Baralha a lista cores.' }, { t: 'Devolve uma cor ao acaso e retira-a da lista.' }],
          why: 'choice(seq) devolve um elemento ao acaso da sequência e não a altera. Para baralhar a lista no lugar usa-se random.shuffle.'
        };
      }
    },

    // =====================================================================
    // TUPLOS
    // =====================================================================
    {
      id: 'tup.troca.unpack', cat: 'tup', concept: 'unpack', level: 2, formats: ['mc', 'output'],
      desc: 'a, b = b, a troca os valores; a = b; b = a não (VA-7, TU-6).',
      gen: function (r, fmt) {
        var a = r.int(1, 9), b = r.int(10, 30), sk = r.int(0, 1), code;
        if (sk === 0) code = ['a = ' + a, 'b = ' + b, 'a, b = b, a', 'print(a, b)'];
        else code = ['a = ' + a, 'b = ' + b, 'a = b', 'b = a', 'print(a, b)'];
        var ds = sk === 0 ? [{ t: a + ' ' + b, tag: '' }, { t: b + ' ' + b, tag: 'VA-7' }] : [{ t: b + ' ' + a, tag: 'VA-7' }, { t: a + ' ' + a, tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? 'Do lado direito forma-se primeiro o tuplo (' + b + ', ' + a + '), com os valores antigos; só depois é desempacotado em a e b. Por isso os valores trocam.'
            : 'As atribuições correm uma de cada vez: a = b faz a valer ' + b + ', e depois b = a copia esse mesmo ' + b + '. O valor ' + a + ' perdeu-se. Para trocar usa a, b = b, a.'
        };
      }
    },
    {
      id: 'tup.imut.concat', cat: 'tup', concept: 'immut', level: 2, formats: ['mc', 'traceback'],
      desc: 'Um tuplo não se altera por índice (TypeError), mas t = t + (x,) cria um tuplo novo (TU-3, TU-5).',
      gen: function (r, fmt) {
        var vals = [r.int(1, 9), r.int(1, 9), r.int(1, 9)], x = r.int(10, 20), t = r.name('tup'), u = r.name('tup');
        var sk = fmt === 'traceback' ? 0 : r.int(0, 1), code;
        if (sk === 0) code = [t + ' = ' + tup(vals), t + '[0] = ' + x, 'print(' + t + ')'];
        else code = [t + ' = ' + tup(vals), u + ' = ' + t, t + ' = ' + t + ' + (' + x + ',)', 'print(' + u + ', len(' + t + '))'];
        var ds = sk === 0 ? [{ t: tup([x, vals[1], vals[2]]), tag: 'TU-3' }] : [{ t: tup(vals.concat([x])) + ' 4', tag: 'TU-5' }, { t: tup(vals) + ' 3', tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? 'Os tuplos são imutáveis: ' + t + '[0] = ' + x + ' dá TypeError na linha 2 (o objeto não aceita atribuição a elementos).'
            : t + ' + (' + x + ',) cria um tuplo novo com 4 elementos e associa-o a ' + t + '; ' + u + ' continua a apontar para o tuplo original, que não mudou.'
        };
      }
    },

    // =====================================================================
    // TEORIA (quiz das aulas teóricas e Frequência I, pergunta 1)
    // =====================================================================
    {
      id: 'teoria.quiz', cat: 'teoria', concept: 'objeto', level: 1, formats: ['concept'], variants: 8,
      desc: 'Perguntas teóricas: tipos simples, ciclos fixos e variáveis, atribuição destrutiva, = e ==, return e print.',
      gen: function (r) {
        var V = [
          { p: 'Qual destas afirmações sobre os tipos simples do Python está certa?',
            c: ['O tipo bool comporta-se como um subtipo de int nas contas: True + True dá 2.', 'O tipo float guarda sempre os números reais com precisão decimal exata.', 'O tipo complex guarda a parte real e a imaginária como inteiros.', 'O tipo int tem um limite pequeno de valores.'],
            w: 'True vale 1 e False vale 0 nas contas. O float tem precisão limitada (0.1 + 0.2 não dá exatamente 0.3), o complex usa floats e os int do Python podem ser tão grandes quanto a memória deixar.' },
          { p: 'Qual é a diferença entre um ciclo fixo e um ciclo variável?',
            c: ['O for (ciclo fixo) percorre uma sequência conhecida à entrada; o while (ciclo variável) repete enquanto uma condição for verdadeira, sem saber quantas vezes.', 'O ciclo fixo permite break e continue; o variável só permite break.', 'O ciclo variável percorre sempre uma sequência; o fixo depende de uma condição.', 'Um ciclo fixo nunca pode terminar antes de percorrer toda a sequência.'],
            w: 'No for, os elementos a percorrer estão determinados quando o ciclo começa. No while, o número de voltas depende da condição. Os dois aceitam break e continue.' },
          { p: 'Porque se diz que a atribuição x = ... é uma instrução destrutiva?',
            c: ['Porque substitui a associação anterior do nome a um objeto por uma associação a um objeto novo.', 'Porque apaga o objeto anterior da memória imediatamente.', 'Porque altera o valor do objeto, mesmo que seja imutável.', 'Porque não pode ser usada com tuplos nem strings.'],
            w: 'O nome passa a referir outro objeto e perde a ligação ao anterior. O objeto antigo não é alterado (pode até continuar referido por outro nome), e com tuplos e strings a reatribuição funciona normalmente.' },
          { p: 'Qual é a diferença fundamental entre = e ==?',
            c: ['= associa um nome a um valor (atribuição); == compara dois valores e dá True ou False.', 'São iguais, mas == é mais rápido.', '= compara valores e == compara identidades.', '== atribui e devolve o valor atribuído.'],
            w: '= é uma instrução de atribuição. == é um operador de comparação que dá um bool. Para comparar identidades (o mesmo objeto) usa-se is.' },
          { p: 'Numa definição, qual é a diferença entre return e print?',
            c: ['return devolve um valor a quem chamou a função e termina-a; print só mostra texto no ecrã e a função continua.', 'São equivalentes: os dois devolvem o valor.', 'print devolve o valor e return mostra-o no ecrã.', 'return mostra o valor no ecrã e depois devolve None.'],
            w: 'O valor de um return pode ser guardado numa variável ou usado numa expressão. Uma função só com print devolve None.' },
          { p: 'Qual é a diferença entre import math e from math import *?',
            c: ['Com import math usas math.sqrt; com from math import * os nomes entram diretamente, e usas só sqrt.', 'São iguais em tudo.', 'from math import * importa só a função principal do módulo.', 'import math só funciona dentro de funções.'],
            w: 'import math cria o nome math no espaço de nomes, e as funções acedem-se com o prefixo. from math import * copia todos os nomes públicos do módulo, o que pode tapar nomes teus com o mesmo nome.' },
          { p: 'Um objeto em Python tem três características. Quais são?',
            c: ['Identidade, valor e tipo.', 'Nome, valor e tamanho.', 'Tipo, endereço e nome.', 'Valor, nome e módulo.'],
            w: 'A identidade (id()) não muda durante a vida do objeto, o tipo (type()) diz que operações aceita, e o valor é o que representa. O nome não é do objeto: é uma etiqueta no espaço de nomes.' },
          { p: 'O que é um algoritmo?',
            c: ['Uma sequência finita de passos bem definidos que resolve um problema.', 'Um programa escrito em Python.', 'Qualquer lista de instruções, mesmo que nunca termine.', 'O hardware que executa o programa.'],
            w: 'Um algoritmo é independente da linguagem: o programa é a sua tradução para uma linguagem que o computador executa. Tem de terminar e cada passo tem de ser preciso.' }
        ];
        var v = r.pick(V), ch = [{ t: v.c[0], ok: true }];
        for (var i = 1; i < v.c.length; i++) ch.push({ t: v.c[i] });
        return { prompt: v.p, choices: ch, why: v.w };
      }
    },

    // =====================================================================
    // LER CÓDIGO: «o que faz esta função?» (Frequência I, pergunta 2 e fichas 7 e 8)
    // =====================================================================
    {
      id: 'str.ler.palindromos', cat: 'str', concept: 'str-metodos', level: 3, formats: ['mc', 'output', 'explain'],
      desc: 'Função que inverte cada palavra e guarda as que são palíndromos (Frequência I, pergunta 2).',
      gen: function (r, fmt) {
        var pool = r.shuffle(['ana', 'casa', 'radar', 'ovo', 'Python', 'Ana', 'sol', 'reler', 'Osso', 'mar', 'asa', 'livro']).slice(0, 5);
        if (fmt !== 'explain' && r.chance(0.4)) pool[r.int(0, 4)] = '';
        var code = ['def func(a):', I1 + 'b = ()', I1 + 'for c in a:', I2 + 'd = ' + q(''), I2 + 'for e in c:', I2 + I1 + 'd = e + d', I2 + 'if c.lower() == d.lower():', I2 + I1 + 'b += (c,)', I1 + 'return b', '',
          't = (' + pool.map(function (w) { return '"' + w + '"'; }).join(', ') + ')', 'print(func(t))'];
        if (fmt === 'explain') {
          return {
            code: code.slice(0, 9), prompt: ask(r, fmt),
            choices: [{ t: 'Devolve um tuplo com as palavras de a que são palíndromos, sem distinguir maiúsculas de minúsculas.', ok: true },
              { t: 'Devolve um tuplo com todas as palavras de a invertidas.' }, { t: 'Devolve o número de palíndromos que há em a.' }, { t: 'Devolve um tuplo com as palavras que têm letras repetidas.' }],
            why: 'O ciclo interior constrói d com as letras de c pela ordem inversa (d = e + d põe cada letra à frente). Se c e d forem iguais em minúsculas, c é um palíndromo e é acrescentada ao tuplo b com (c,).'
          };
        }
        var ds = [{ t: tup(pool.filter(function (w) { return w && w === w.split('').reverse().join(''); }).map(function (w) { return "'" + w + "'"; })), tag: '' },
          { t: tup(pool.map(function (w) { return "'" + w.split('').reverse().join('') + "'"; })), tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'func guarda, pela ordem, as palavras iguais à sua inversa sem contar maiúsculas (lower()). A string vazia também conta: invertida continua vazia.'
        };
      }
    },
    {
      id: 'listas.ler.misterio', cat: 'listas', concept: 'list-metodos', level: 3, formats: ['mc', 'output', 'explain'],
      desc: '«Mistérios e Maravilhas» da ficha 7: funções sobre listas para ler e descrever.',
      gen: function (r, fmt) {
        var sk = r.int(0, 2), n = r.int(5, 6), vals = [], i, code, ch, why;
        for (i = 0; i < n; i++) vals.push(r.int(1, 9));
        if (sk === 0) {
          code = ['def misterio(lista):', I1 + 'res = []', I1 + 'for x in lista:', I2 + 'if x not in res:', I2 + I1 + 'res.append(x)', I1 + 'return res'];
          ch = [{ t: 'Devolve uma lista nova com os elementos de lista sem repetições, pela ordem da primeira ocorrência.', ok: true }, { t: 'Devolve lista ordenada.' }, { t: 'Remove os repetidos da própria lista e devolve None.', tag: 'LI-1' }, { t: 'Devolve só os elementos que aparecem mais de uma vez.' }];
          why = 'Cada elemento só é acrescentado a res se ainda não estiver lá: fica a primeira ocorrência de cada valor, pela ordem original. A lista original não muda.';
        } else if (sk === 1) {
          code = ['def misterio(lista):', I1 + 'res = []', I1 + 'for i in range(len(lista) - 1, -1, -1):', I2 + 'res.append(lista[i])', I1 + 'return res'];
          ch = [{ t: 'Devolve uma lista nova com os elementos pela ordem inversa.', ok: true }, { t: 'Inverte a própria lista e devolve None.', tag: 'LI-1' }, { t: 'Devolve a lista sem o último elemento.', tag: 'RG-1' }, { t: 'Devolve a lista ordenada por ordem decrescente.' }];
          why = 'O range vai do último índice (len - 1) até 0 (o fim -1 não entra), por isso percorre a lista de trás para a frente e copia cada elemento para res.';
        } else {
          code = ['def misterio(lista, k):', I1 + 'res = []', I1 + 'for x in lista:', I2 + 'if x > k:', I2 + I1 + 'res.append(x)', I1 + 'return len(res)'];
          ch = [{ t: 'Conta quantos elementos de lista são maiores do que k.', ok: true }, { t: 'Devolve a lista dos elementos maiores do que k.' }, { t: 'Conta quantos elementos são maiores ou iguais a k.' }, { t: 'Remove da lista os elementos menores do que k.' }];
          why = 'res guarda os elementos maiores do que k (estritamente) e a função devolve o tamanho dessa lista, ou seja, quantos são.';
        }
        if (fmt === 'explain') return { code: code, prompt: ask(r, fmt), choices: ch, why: why };
        var k = r.int(3, 6);
        code = code.concat(['', 'print(misterio(' + '[' + vals.join(', ') + ']' + (sk === 2 ? ', ' + k : '') + '))']);
        return { code: code, prompt: ask(r, fmt), why: why };
      }
    },
    {
      id: 'dict.ler.inverte', cat: 'dict', concept: 'dict-iter', level: 3, formats: ['mc', 'output', 'explain'],
      desc: 'Ficha 8: inverter um dicionário (valores passam a chaves, com listas de chaves).',
      gen: function (r, fmt) {
        var ns = r.shuffle(['ana', 'rui', 'ines', 'joao', 'rita', 'luis']).slice(0, 4), cur = r.shuffle(['IA', 'EI', 'MAT']), d = [], i;
        for (i = 0; i < 4; i++) d.push("'" + ns[i] + "': '" + cur[r.int(0, 1)] + "'");
        var code = ['def inverte(d):', I1 + 'novo = {}', I1 + 'for k, v in d.items():', I2 + 'if v not in novo:', I2 + I1 + 'novo[v] = []', I2 + 'novo[v].append(k)', I1 + 'return novo'];
        if (fmt === 'explain') return {
          code: code, prompt: ask(r, fmt),
          choices: [{ t: 'Devolve um dicionário em que cada valor de d passa a chave, associada à lista das chaves de d que tinham esse valor.', ok: true },
            { t: 'Troca chaves e valores, ficando só a última chave de cada valor.' }, { t: 'Altera d no lugar, trocando chaves e valores.' }, { t: 'Conta quantas vezes aparece cada valor de d.' }],
          why: 'Para cada par (k, v), garante que novo[v] existe (uma lista vazia na primeira vez) e acrescenta-lhe k. Assim nenhuma chave se perde quando há valores repetidos.'
        };
        code = code.concat(['', 'print(inverte({' + d.join(', ') + '}))']);
        return { code: code, prompt: ask(r, fmt), why: 'Percorre os pares pela ordem de inserção: o primeiro valor encontrado é a primeira chave do dicionário novo, e cada nome vai para a lista do seu curso.' };
      }
    },

    // =====================================================================
    // ESCREVER À MÃO (Frequência I e fichas)
    // =====================================================================
    {
      id: 'papel.freq.funcoes', cat: 'papel', concept: 'papel-func', level: 2, formats: ['self', 'parsons'], variants: 6,
      desc: 'Funções completas para escrever à mão, ao estilo da Frequência I (perguntas 3 e 4) e das fichas 6 a 8.',
      gen: function (r, fmt) {
        var V = [
          { p: 'Escreve a função classificar_palavra(palavra), que devolve "Curta" se a palavra tiver menos de 5 caracteres, "Media" se tiver entre 5 e 8 (inclusive) e "Longa" se tiver mais de 8.',
            s: ['def classificar_palavra(palavra):', I1 + 'n = len(palavra)', I1 + 'if n < 5:', I2 + 'return "Curta"', I1 + 'elif n <= 8:', I2 + 'return "Media"', I1 + 'else:', I2 + 'return "Longa"'],
            t: ['print(classificar_palavra("sol"), classificar_palavra("python"), classificar_palavra("algoritmo"))'],
            c: ['Usa len(palavra) e não input().', 'Os limites 5 e 8 estão bem tratados (8 ainda é "Media").', 'Usa return em todos os ramos (não print).'] },
          { p: 'Escreve a função separa_numeros(t), que recebe um tuplo de inteiros e devolve um tuplo com dois tuplos: os pares e os ímpares, pela ordem em que aparecem. Para (5, 2, 8, 3) devolve ((2, 8), (5, 3)).',
            s: ['def separa_numeros(t):', I1 + 'pares = ()', I1 + 'impares = ()', I1 + 'for n in t:', I2 + 'if n % 2 == 0:', I2 + I1 + 'pares += (n,)', I2 + 'else:', I2 + I1 + 'impares += (n,)', I1 + 'return (pares, impares)'],
            t: ['print(separa_numeros((5, 2, 8, 3, 4, 7)))', 'print(separa_numeros(()))'],
            c: ['Inicializa os dois tuplos vazios antes do ciclo.', 'Acrescenta com += (n,), com a vírgula.', 'Devolve um tuplo com os dois tuplos, depois do ciclo.', 'Com a entrada vazia devolve ((), ()).'] },
          { p: 'Escreve a função conta_vogais(frase), que devolve quantas vogais (a, e, i, o, u, maiúsculas ou minúsculas) tem a frase.',
            s: ['def conta_vogais(frase):', I1 + 'conta = 0', I1 + 'for ch in frase.lower():', I2 + "if ch in 'aeiou':", I2 + I1 + 'conta += 1', I1 + 'return conta'],
            t: ['print(conta_vogais("Ola Mundo"))'],
            c: ['Converte para minúsculas (ou testa as duas).', 'O acumulador começa a 0, antes do ciclo.', 'return depois do ciclo, não dentro.'] },
          { p: 'Escreve a função media_positivos(lista), que devolve a média dos números positivos da lista, ou 0 se não houver nenhum.',
            s: ['def media_positivos(lista):', I1 + 'soma = 0', I1 + 'conta = 0', I1 + 'for x in lista:', I2 + 'if x > 0:', I2 + I1 + 'soma += x', I2 + I1 + 'conta += 1', I1 + 'if conta == 0:', I2 + 'return 0', I1 + 'return soma / conta'],
            t: ['print(media_positivos([3, -1, 5, 0]))', 'print(media_positivos([-2]))'],
            c: ['Conta e soma só os positivos.', 'Evita a divisão por zero quando não há positivos.', 'Usa / (divisão real) para a média.'] },
          { p: 'Escreve a função frequencias(texto), que devolve um dicionário com quantas vezes aparece cada palavra do texto (separadas por espaços).',
            s: ['def frequencias(texto):', I1 + 'd = {}', I1 + 'for p in texto.split():', I2 + 'd[p] = d.get(p, 0) + 1', I1 + 'return d'],
            t: ['print(frequencias("o gato e o rato"))'],
            c: ['Usa split() para obter as palavras.', 'Conta com d.get(p, 0) + 1 ou com um if p in d.', 'Devolve o dicionário depois do ciclo.'] },
          { p: 'Escreve a função maior_e_posicao(lista), que devolve um tuplo com o maior valor da lista e o índice da sua primeira ocorrência, sem usar max().',
            s: ['def maior_e_posicao(lista):', I1 + 'pos = 0', I1 + 'for i in range(1, len(lista)):', I2 + 'if lista[i] > lista[pos]:', I2 + I1 + 'pos = i', I1 + 'return (lista[pos], pos)'],
            t: ['print(maior_e_posicao([4, 9, 2, 9]))'],
            c: ['Guarda a posição do maior visto até agora.', 'Compara com > (estrito) para ficar com a primeira ocorrência.', 'Devolve um tuplo (valor, índice).'] }
        ];
        var v = r.pick(V);
        if (fmt === 'parsons') return { prompt: 'Ordena as linhas e acerta a indentação para obter a função pedida. ' + v.p, sol: v.s, parsons: { lines: v.s, test: v.t }, why: 'Uma solução possível: ' + v.c.join(' ') };
        return { prompt: v.p + ' Indica os parâmetros, o resultado esperado e a estratégia.', sol: v.s, checklist: v.c, why: 'Confere a tua resposta com a solução: ' + v.c.join(' ') };
      }
    },
    {
      id: 'bug.func.erros', cat: 'bug', concept: 'sintaxe', level: 2, formats: ['bug'], variants: 4,
      desc: 'Encontrar a linha com erro de sintaxe numa função curta (dois pontos, = em vez de ==, aspas).',
      gen: function (r) {
        var V = [
          { c: ['def dobro(x)', I1 + 'return 2 * x', '', 'print(dobro(4))'], l: 0, fix: 'def dobro(x):' },
          { c: ['n = 7', 'if n = 7:', I1 + "print('sete')"], l: 1, fix: 'if n == 7:' },
          { c: ['for i in range(3):', I1 + "print('volta, i)", "print('fim')"], l: 1, fix: I1 + "print('volta', i)" },
          { c: ['def soma(a, b):', I1 + 'total = a + b', I1 + 'return total', 'print(soma(2 3))'], l: 3, fix: 'print(soma(2, 3))' },
          { c: ['x = 5', 'while x > 0', I1 + 'x -= 1', 'print(x)'], l: 1, fix: 'while x > 0:' },
          { c: ['lista = [1, 2, 3', 'lista.append(4)', 'print(lista)'], l: 0, fix: 'lista = [1, 2, 3]' }
        ];
        var v = r.pick(V);
        return { code: v.c, noRun: true, bug: { line: v.l, fix: v.fix }, prompt: 'Este programa não chega a correr. Em que linha está o erro?', why: 'A linha certa seria: ' + h.trim(v.fix) + '. Erros de sintaxe são detetados antes de correr qualquer linha.' };
      }
    }
  ]);
})();
