// Pacote de coleções: Listas (mutabilidade, métodos, cópias, compreensão), Dicionários (chaves, métodos, iteração, contagem)
// e a categoria dedicada à diferença entre Tuplos, Listas e Dicionários.
(function () {
  'use strict';
  var h = GEN.h;

  var PH = {
    mc: ['O que aparece no ecrã?', 'Qual é o output deste programa?', 'Ao correr este código, o que fica escrito no ecrã?'],
    output: ['Escreve exatamente o que aparece no ecrã.', 'Escreve o output deste programa, tal e qual.'],
    trace: ['Preenche a tabela: uma linha nova sempre que uma variável muda de valor. A primeira linha já está preenchida.'],
    fill: ['Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.'],
    reverse: ['Que código mostra exatamente este resultado no ecrã?', 'Qual destes programas produz exatamente este output?'],
    traceback: ['Ao correr este código, que erro aparece e em que linha?', 'Que exceção é lançada, e em que linha, quando o programa corre?'],
    bug: ['Em que linha está o erro?']
  };
  function ph(r, fmt) { var a = PH[fmt]; return a ? r.pick(a) : undefined; }
  function q1(s) { return h.lit(s, "'"); }
  function txt(lines) { return h.run(lines).text; }
  function keepDiff(ch, target) {
    var o = [];
    for (var k = 0; k < ch.length; k++) {
      var x = h.run(ch[k].t);
      if (!x.fatal && x.text !== target) o.push(ch[k]);
    }
    return o;
  }

  GEN.register([
    // =====================================================================
    // 1. LISTAS: Mutabilidade, métodos, partilha de memória, cópias e compreensão
    // =====================================================================
    {
      id: 'listas.mut.indice_fatia', cat: 'listas', concept: 'list-mut', level: 1,
      formats: ['mc', 'output', 'trace'],
      desc: 'Mutabilidade de listas por índice e por fatiamento L[a:b] = seq e L[1::2] = seq (Slides 15-16).',
      gen: function (r, fmt) {
        var L = r.name('list');
        var sk = fmt === 'trace' ? 0 : r.int(0, 3);
        var code, d = [], why;
        if (sk === 0) {
          var a = r.int(1, 4), b = r.int(5, 8), c = r.int(10, 15), nv = r.int(20, 30);
          code = [
            L + ' = [' + a + ', ' + b + ', ' + c + ']',
            L + '[1] = ' + nv,
            L + '[-1] = ' + L + '[0] + ' + L + '[1]',
            'print(' + L + ')'
          ];
          d.push({ t: h.errText('TypeError'), tag: 'TU-3' });
          d.push({ t: '[' + nv + ', ' + b + ', ' + (nv + b) + ']', tag: 'ST-1' });
          why = 'As listas são mutáveis: ' + L + '[1] = ' + nv + ' altera o segundo elemento no lugar para ' + nv + ', e ' + L + '[-1] altera o último elemento para ' + a + ' + ' + nv + ' = ' + (a + nv) + '.';
        } else if (sk === 1) {
          // Slide 16: id(L) keeps the same after item assignment
          var x = r.int(10, 50);
          code = [
            L + ' = [0, 1, 2, 3, 4]',
            'id_antes = id(' + L + ')',
            L + '[2] = ' + q1('f'),
            'print(' + L + ', id(' + L + ') == id_antes)'
          ];
          d.push({ t: '[0, 1, \'f\', 3, 4] False', tag: 'TU-5' });
          d.push({ t: h.errText('TypeError'), tag: 'ST-6' });
          if (x < 0) d.push({ t: '', tag: '' });
          why = 'Ao alterar um elemento de uma lista por índice (' + L + '[2] = \'f\'), o conteúdo muda no próprio objeto sem criar uma lista nova: a identidade id(' + L + ') mantém-se exatamente a mesma (True).';
        } else if (sk === 2) {
          // Slide 16: L[2:5] = 'abc' (slice assignment)
          var w = r.pick(['abc', 'xy', 'ola', 'sol']);
          code = [
            L + ' = [0, 1, 2, 3, 4, 5]',
            L + '[2:5] = ' + q1(w),
            'print(' + L + ')'
          ];
          d.push({ t: '[0, 1, ' + q1(w) + ', 5]', tag: 'LI-2' });
          d.push({ t: h.errText('TypeError'), tag: 'ST-6' });
          why = 'A atribuição a uma fatia ' + L + '[2:5] = ' + q1(w) + ' substitui os elementos dos índices 2, 3 e 4 pelos elementos do iterável à direita (cada carácter de ' + q1(w) + ').';
        } else {
          // Slide 16: extended slice assignment L[1::2] = 'abc'
          var w2 = r.pick(['abc', 'xyz']);
          code = [
            L + ' = [0, 1, 2, 3, 4, 5]',
            L + '[1::2] = ' + q1(w2),
            'print(' + L + ')'
          ];
          d.push({ t: h.errText('TypeError'), tag: 'ST-6' });
          why = 'A fatia ' + L + '[1::2] seleciona as posições ímpares (índices 1, 3 e 5), que são substituídas uma a uma pelos caracteres de ' + q1(w2) + '.';
        }
        return {
          prompt: ph(r, fmt), code: code, trace: fmt === 'trace' ? [L] : undefined,
          distractors: d, why: why
        };
      }
    },
    {
      id: 'listas.construtor.basicas', cat: 'listas', concept: 'list-mut', level: 1,
      formats: ['mc', 'output', 'traceback', 'concept'],
      desc: 'Construtor list(obj), listas aninhadas e operações básicas (Slides 10-17, 22).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          var Q = [
            {
              q: 'Qual é o resultado de avaliar list(\'123\') e list(123) em Python?',
              a: 'list(\'123\') devolve [\'1\', \'2\', \'3\'], enquanto list(123) lança TypeError (\'int\' object is not iterable).',
              d: [
                ['list(\'123\') devolve [1, 2, 3] e list(123) devolve [123].', 'TY-4'],
                ['Ambas devolvem [\'1\', \'2\', \'3\'].', ''],
                ['list(\'123\') devolve [\'123\'] e list(123) devolve [123].', '']
              ],
              w: 'O construtor list(obj) percorre um objeto iterável e coloca cada elemento numa nova lista. Uma string \'123\' é iterável (os seus elementos são os caracteres \'1\', \'2\', \'3\'), mas um inteiro 123 não é iterável e lança TypeError.'
            },
            {
              q: 'Quais são as três características fundamentais que definem o tipo list em Python?',
              a: 'É uma sequência (coleção ordenada por posição de 0 a len - 1), heterogénea (armazena qualquer tipo de objeto) e mutável (o conteúdo pode ser alterado sem mudar a identidade).',
              d: [
                ['É uma sequência homogénea e imutável.', 'TE-5'],
                ['É uma sequência heterogénea e imutável.', 'TU-3'],
                ['É um mapeamento não ordenado de chaves para valores.', 'CO-2']
              ],
              w: 'As listas são sequências ordenadas por posição, heterogéneas (podem misturar int, str, outras listas, etc.) e mutáveis (podem ser alteradas in-place mantendo o mesmo id).'
            }
          ];
          var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
          for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
          return { prompt: x.q, code: null, choices: ch, why: x.w };
        }
        if (fmt === 'traceback') {
          var n = r.int(100, 999);
          var codeTb = [
            'a = list(' + q1(String(n)) + ')',
            'print(len(a))',
            'b = list(' + n + ')',
            'print(b)'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [{ t: h.noErrText('3\n[' + n + ']'), tag: 'TY-4' }],
            why: 'list(' + q1(String(n)) + ') converte a string iterável numa lista de 3 caracteres, mas na linha 3 list(' + n + ') falha com TypeError porque um número inteiro (int) não é iterável.'
          };
        }
        var L = r.name('list'), sk = r.int(0, 1), cd, d = [], why;
        if (sk === 0) {
          // Slide 22: nested list indexing nova_lista = [1, [2, 3, 4], [5, 6]]
          var a1 = r.int(2, 5), a2 = a1 + 1, a3 = a1 + 2, b1 = r.int(7, 9);
          cd = [
            L + ' = [1, [' + a1 + ', ' + a2 + ', ' + a3 + '], [' + b1 + ', 10]]',
            'print(len(' + L + '), ' + L + '[1][2], ' + L + '[2][0])'
          ];
          d.push({ t: '6 ' + a3 + ' ' + b1, tag: '' });
          d.push({ t: '3 ' + a2 + ' ' + b1, tag: 'ST-1' });
          why = L + ' tem 3 elementos no nível de topo (o inteiro 1 e duas sublistas). ' + L + '[1] é [' + a1 + ', ' + a2 + ', ' + a3 + '], cujo índice 2 é ' + a3 + ', e ' + L + '[2][0] é ' + b1 + '.';
        } else {
          var w = r.pick(['abc', 'sol', 'mar', 'luz']);
          cd = [
            L + ' = list(' + q1(w) + ') + [' + q1('!') + ']',
            'print(len(' + L + '), ' + L + '[0], ' + L + '[-1])'
          ];
          d.push({ t: '2 ' + w + ' !', tag: '' });
          why = 'list(' + q1(w) + ') separa os ' + w.length + ' caracteres numa lista e + [' + q1('!') + '] acrescenta mais um elemento, ficando com comprimento ' + (w.length + 1) + '.';
        }
        return { prompt: ph(r, fmt), code: cd, distractors: d, why: why };
      }
    },
    {
      id: 'listas.metodos.retorno_none', cat: 'listas', concept: 'list-metodos', level: 2,
      formats: ['mc', 'output', 'bug'],
      desc: 'Métodos de lista que modificam in-place e devolvem None (append, sort, reverse) vs sorted() (Slides 18, 19, 27).',
      gen: function (r, fmt) {
        var L = r.name('list'), a = r.int(4, 9), b = r.int(1, 3), c = r.int(5, 8);
        if (fmt === 'bug') {
          var codeBug = [
            L + ' = [' + a + ', ' + b + ', ' + c + ']',
            L + ' = ' + L + '.sort()',
            'print(' + L + '[0])'
          ];
          return {
            prompt: 'Este programa devia ordenar a lista e mostrar o menor elemento (' + b + '), mas falha com TypeError. Em que linha está o erro?',
            code: codeBug,
            bug: { line: 1, fix: L + '.sort()' },
            why: 'O método ' + L + '.sort() ordena a lista no lugar (in-place) e devolve None. Ao fazer ' + L + ' = ' + L + '.sort(), a variável ' + L + ' passa a guardar None! Basta escrever ' + L + '.sort() numa linha sozinha (ou usar ' + L + ' = sorted(' + L + ')).'
          };
        }
        var sk = r.int(0, 2), code, why;
        if (sk === 0) {
          // Slide 19: x = L.append(['ou', 'ele'])
          var w1 = r.pick(['eu', 'sol', 'mar']), w2 = r.pick(['tu', 'lua', 'rio']), w3 = r.pick(['ele', 'ceu', 'paz']);
          code = [
            L + ' = [' + q1(w1) + ', ' + q1(w2) + ']',
            'x = ' + L + '.append([' + q1('ou') + ', ' + q1(w3) + '])',
            'print(len(' + L + '), x)'
          ];
          why = 'L.append([...]) acrescenta a lista como um único elemento no fim de ' + L + ' (ficando com 3 elementos) e, como modifica a lista in-place, devolve None (que fica em x).';
        } else if (sk === 1) {
          // Slide 27: lista_1.sort() vs sorted(lista_2)
          code = [
            'L1 = [' + a + ', ' + b + ', ' + c + ']',
            'L2 = [' + a + ', ' + b + ', ' + c + ']',
            'r1 = L1.sort()',
            'r2 = sorted(L2)',
            'print(r1, L1 == r2, L2[0])'
          ];
          why = 'L1.sort() ordena L1 no lugar e devolve None (r1 é None). Já a função sorted(L2) devolve uma nova lista ordenada em r2 (igual a L1 ordenada, True) e deixa L2 intacta (L2[0] continua a ser ' + a + ').';
        } else {
          code = [
            L + ' = [' + b + ', ' + a + ']',
            'x = ' + L + '.reverse()',
            'print(' + L + ', x)'
          ];
          why = L + '.reverse() inverte a lista no próprio objeto (' + L + ' passa a [' + a + ', ' + b + ']) e devolve None.';
        }
        return { prompt: ph(r, fmt), code: code, mis: ['LI-1'], why: why };
      }
    },
    {
      id: 'listas.metodos.append_extend_pop', cat: 'listas', concept: 'list-metodos', level: 2,
      formats: ['mc', 'output', 'trace'],
      desc: 'Diferença entre append e extend, insert, remove e pop (Slides 18, 19, 26).',
      gen: function (r, fmt) {
        var L = r.name('list'), sk = fmt === 'trace' ? 0 : r.int(0, 2), code, d = [], why;
        var a = r.int(1, 3), b = r.int(4, 6), c = r.int(7, 9);
        if (sk === 0) {
          // Slide 26: insert, remove, pop
          code = [
            L + ' = [' + a + ', ' + b + ', ' + c + ']',
            L + '.insert(1, ' + q1('a') + ')',
            L + '.remove(' + q1('a') + ')',
            'x = ' + L + '.pop(1)',
            'print(' + L + ', x)'
          ];
          d.push({ t: '[' + a + ', ' + c + '] 1', tag: 'LI-7' });
          d.push({ t: '[' + a + ', ' + b + ', ' + c + '] None', tag: 'LI-1' });
          why = 'insert(1, \'a\') coloca \'a\' no índice 1; remove(\'a\') retira o valor \'a\'; e pop(1) retira e devolve o elemento no índice 1 (' + b + '), deixando ' + L + ' com [' + a + ', ' + c + '].';
        } else if (sk === 1) {
          // append vs extend
          code = [
            'L1 = [' + a + ', ' + b + ']',
            'L2 = [' + a + ', ' + b + ']',
            'L1.append([' + c + ', 10])',
            'L2.extend([' + c + ', 10])',
            'print(len(L1), len(L2), L1[-1])'
          ];
          d.push({ t: '4 4 10', tag: 'LI-2' });
          d.push({ t: '3 3 [' + c + ', 10]', tag: 'LI-2' });
          why = 'append([c, 10]) adiciona a sublista como um único elemento no fim de L1 (len(L1) é 3 e L1[-1] é [' + c + ', 10]); já extend([c, 10]) acrescenta cada elemento individualmente a L2 (len(L2) é 4).';
        } else {
          // Slide 19: count and index(x, start)
          var w1 = r.pick(['eu', 'tu', 'sol']), w2 = r.pick(['sou', 'es', 'mar']);
          code = [
            L + ' = [' + q1(w1) + ', ' + q1(w2) + ', ' + q1(w1) + ', ' + q1('fim') + ', ' + q1(w1) + ']',
            'print(' + L + '.count(' + q1(w1) + '), ' + L + '.index(' + q1(w1) + '), ' + L + '.index(' + q1(w1) + ', 1))'
          ];
          d.push({ t: '3 1 3', tag: 'ST-1' });
          d.push({ t: '3 0 0', tag: '' });
          why = 'count(' + q1(w1) + ') conta as 3 ocorrências; index(' + q1(w1) + ') devolve o primeiro índice (0); e index(' + q1(w1) + ', 1) procura a partir do índice 1, encontrando no índice 2.';
        }
        return {
          prompt: ph(r, fmt), code: code, trace: fmt === 'trace' ? [L, 'x'] : undefined,
          distractors: d, why: why
        };
      }
    },
    {
      id: 'listas.split.join', cat: 'listas', concept: 'list-comp', level: 2,
      formats: ['mc', 'output', 'concept'],
      desc: 'Conversão entre strings e listas com split, join, list() e str() (Slide 20).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          var Q = [
            {
              q: 'Considere Z = list(\'abc\'), que vale [\'a\', \'b\', \'c\']. Qual é a diferença entre \'\'.join(Z) e str(Z)?',
              a: '\'\'.join(Z) junta os elementos na string \'abc\', enquanto str(Z) produz a representação textual da lista "[\'a\', \'b\', \'c\']" (com parênteses retos, aspas e vírgulas).',
              d: [
                ['Ambas devolvem a string \'abc\'.', 'LI-8'],
                ['str(Z) devolve \'abc\' e \'\'.join(Z) devolve [\'abc\'].', 'LI-8'],
                ['\'\'.join(Z) altera a lista Z no lugar e devolve None.', 'LI-1']
              ],
              w: 'Como mostrado nos slides de Split e Join, str([\'a\', \'b\', \'c\']) converte a estrutura inteira na string "[\'a\', \'b\', \'c\']". Para colar as strings da lista numa só string usa-se sep.join(Z).'
            }
          ];
          var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
          for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
          return { prompt: x.q, code: null, choices: ch, why: x.w };
        }
        var w1 = r.word(3, 5), w2 = r.word(3, 5), w3 = r.word(3, 5);
        var sep = r.pick(['-', ':', '/']);
        var code = [
          'frase = ' + q1(w1 + ' ' + w2 + ' ' + w3),
          'palavras = frase.split(' + q1(' ') + ')',
          'novo = ' + q1(sep) + '.join(palavras[:2])',
          'print(len(palavras), novo)'
        ];
        var d = [
          { t: '3 ' + w1 + sep + w2 + sep + w3, tag: 'ST-3' },
          { t: '1 ' + w1 + ' ' + w2, tag: '' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: d,
          why: 'split(\' \') parte a frase nos espaços e devolve a lista [\'' + w1 + '\', \'' + w2 + '\', \'' + w3 + '\'] (comprimento 3). A fatia palavras[:2] tem os 2 primeiros elementos, que ' + q1(sep) + '.join(...) junta em ' + q1(w1 + sep + w2) + '.'
        };
      }
    },
    {
      id: 'listas.memoria.aliasing_params', cat: 'listas', concept: 'list-copia', level: 2,
      formats: ['mc', 'output', 'concept'],
      desc: 'Partilha de memória (aliasing) e passagem de listas como parâmetros de funções (Slides 23-25).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          return {
            prompt: 'Considere:\nlista_1 = [4, 8, 1]\nlista_2 = [4, 8, 1]\nlista_3 = lista_1\nQual das seguintes afirmações sobre valor (==) e identidade (id / is) é verdadeira?',
            choices: [
              { t: 'id(lista_1) == id(lista_3) é True (partilham o mesmo objeto), mas id(lista_1) == id(lista_2) é False (são duas listas distintas com o mesmo valor).', ok: true },
              { t: 'As três variáveis têm exatamente o mesmo id() porque guardam os mesmos números.', tag: 'TE-3' },
              { t: 'Alterar lista_3[0] = 9 altera também lista_2[0], porque todas têm o mesmo valor inicial.', tag: 'LI-3' },
              { t: 'id(lista_1) == id(lista_3) é False porque a atribuição lista_3 = lista_1 cria uma cópia automática.', tag: 'LI-3' }
            ],
            why: 'Cada literal [4, 8, 1] cria uma lista nova na memória (id(lista_1) != id(lista_2), embora lista_1 == lista_2 seja True). Já lista_3 = lista_1 faz lista_3 apontar para a mesma lista de lista_1 (aliasing: id(lista_1) == id(lista_3)).'
          };
        }
        // Slide 25: def estraga(lst): lst[2] = 'Ai!'
        var a = r.int(1, 5), b = r.int(6, 9), c = r.int(10, 15), msg = r.pick(['Ai!', 'Ops!', 'Mudou']);
        var code = [
          'def altera(lst):',
          '    lst[1] = ' + q1(msg),
          '    return lst',
          '',
          'lista = [' + a + ', ' + b + ', ' + c + ']',
          'res = altera(lista)',
          'print(lista, id(lista) == id(res))'
        ];
        var d = [
          { t: '[' + a + ', ' + b + ', ' + c + '] False', tag: 'FN-9' },
          { t: '[' + a + ', ' + q1(msg) + ', ' + c + '] False', tag: 'LI-3' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: d,
          why: ' na chamada altera(lista), o parâmetro local lst recebe uma referência para a mesma lista global. Por isso, lst[1] = ' + q1(msg) + ' modifica o próprio objeto partilhado na memória, e id(lista) == id(res) é True.'
        };
      }
    },
    {
      id: 'listas.subtileza.mais_vs_append', cat: 'listas', concept: 'list-copia', level: 3,
      formats: ['mc', 'output', 'concept'],
      desc: 'Subtileza entre concatenação (nomes = nomes + [...]) e mutação in-place (nomes.append(...)) com aliasing (Slide 37).',
      gen: function (r, fmt) {
        var w1 = r.pick(['ernesto', 'ana', 'rui']), w2 = r.pick(['jorge', 'bia', 'leo']), w3 = r.pick(['costa', 'silva', 'dias']);
        if (fmt === 'concept') {
          return {
            prompt: 'Se tivermos nomes = [\'' + w1 + '\', \'' + w2 + '\'] e fizermos nomes_aux = nomes, que diferença há entre executar nomes = nomes + [\'' + w3 + '\'] versus nomes.append(\'' + w3 + '\')?',
            choices: [
              { t: 'nomes = nomes + [\'' + w3 + '\'] cria uma lista nova (muda o id de nomes e nomes_aux mantém só 2 elementos); nomes.append(\'' + w3 + '\') altera a lista no lugar (mantém o id e nomes_aux passa também a ter 3 elementos).', ok: true },
              { t: 'Não há diferença nenhuma: em ambos os casos nomes_aux fica com 3 elementos e o id(nomes) mantém-se igual.', tag: 'LI-4' },
              { t: 'Em ambos os casos nomes_aux fica apenas com 2 elementos, porque nomes_aux é uma cópia independente.', tag: 'LI-3' },
              { t: 'nomes.append(\'' + w3 + '\') muda o id(nomes), enquanto nomes + [\'' + w3 + '\'] mantém o id(nomes).', tag: 'LI-4' }
            ],
            why: 'O operador + constrói uma lista nova na memória (com outro id), deixando a lista antiga em nomes_aux inalterada. Já append() muta o objeto existente in-place (mantendo o id), pelo que nomes_aux vê a alteração.'
          };
        }
        var usePlus = r.chance(0.5);
        var code = [
          'nomes = [' + q1(w1) + ', ' + q1(w2) + ']',
          'nomes_aux = nomes',
          usePlus ? 'nomes = nomes + [' + q1(w3) + ']' : 'nomes.append(' + q1(w3) + ')',
          'print(len(nomes), len(nomes_aux), id(nomes) == id(nomes_aux))'
        ];
        var d = [
          { t: usePlus ? '3 3 True' : '3 2 False', tag: 'LI-4' },
          { t: '3 2 True', tag: 'LI-3' }
        ];
        var why = usePlus
          ? 'nomes + [' + q1(w3) + '] cria um novo objeto lista (com 3 elementos) e reatribui-o a nomes. A variável nomes_aux continua ligada à lista original de 2 elementos, logo id(nomes) == id(nomes_aux) é False.'
          : 'nomes.append(' + q1(w3) + ') altera a própria lista no lugar sem criar outro objeto. Como nomes e nomes_aux apontam para a mesma lista, ambas têm comprimento 3 e o mesmo id (True).';
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'listas.copia.superficial_profunda', cat: 'listas', concept: 'list-copia', level: 3,
      formats: ['mc', 'output', 'concept'],
      desc: 'Cópia superficial (vogais[:]) vs cópia em profundidade (copy.deepcopy) em listas aninhadas (Slides 31-36).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          return {
            prompt: 'Considere vogais = [\'A\', \'E\', [\'I\', \'O\'], \'U\'] e a cópia superficial copia = vogais[:]. O que acontece se executarmos copia[0] = \'X\' e copia[2][1] = \'AI!\'?',
            choices: [
              { t: 'vogais[0] continua \'A\' (a lista exterior foi copiada), mas vogais[2][1] passa a \'AI!\' porque a sublista interna [\'I\', \'O\'] é partilhada entre vogais e copia.', ok: true },
              { t: 'vogais não sofre qualquer alteração, porque o fatiamento [:] faz sempre uma cópia total em profundidade.', tag: 'LI-5' },
              { t: 'Tanto vogais[0] como vogais[2][1] são alterados, porque vogais[:] é exatamente o mesmo que copia = vogais.', tag: 'LI-3' },
              { t: 'Para evitar que vogais[2][1] mude bastaria usar copia = list(vogais) ou copia = vogais.copy().', tag: 'LI-5' }
            ],
            why: 'O fatiamento vogais[:] (tal como list(vogais) e vogais.copy()) faz apenas uma cópia superficial (1.º nível): a lista de topo é nova, mas os elementos internos referenciam os mesmos objetos. Para duplicar também as sublistas internas é obrigatório usar copy.deepcopy(vogais).'
          };
        }
        var deep = r.chance(0.5), msg = r.pick(['AI!', 'Z', 'OPS']);
        var code = deep ? [
          'import copy',
          'vogais = [' + q1('A') + ', [' + q1('I') + ', ' + q1('O') + '], ' + q1('U') + ']',
          'copia = copy.deepcopy(vogais)',
          'copia[0] = ' + q1('X'),
          'copia[1][1] = ' + q1(msg),
          'print(vogais[0], vogais[1][1], id(vogais[1]) == id(copia[1]))'
        ] : [
          'vogais = [' + q1('A') + ', [' + q1('I') + ', ' + q1('O') + '], ' + q1('U') + ']',
          'copia = vogais[:]',
          'copia[0] = ' + q1('X'),
          'copia[1][1] = ' + q1(msg),
          'print(vogais[0], vogais[1][1], id(vogais[1]) == id(copia[1]))'
        ];
        var d = [
          { t: deep ? 'A ' + msg + ' True' : 'A O False', tag: 'LI-5' },
          { t: 'X ' + msg + ' True', tag: 'LI-3' }
        ];
        var why = deep
          ? 'copy.deepcopy(vogais) cria uma cópia em profundidade: tanto a lista exterior como a sublista interna vogais[1] são duplicadas (id(vogais[1]) == id(copia[1]) é False), por isso vogais fica intacta (A e O).'
          : 'vogais[:] faz apenas uma cópia superficial: mudar copia[0] não afeta vogais[0] (que continua \'A\'), mas a sublista vogais[1] é partilhada (id igual, True), pelo que copia[1][1] = ' + q1(msg) + ' altera também vogais[1][1].';
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'listas.subtileza.mult_referencias', cat: 'listas', concept: 'list-copia', level: 3,
      formats: ['mc', 'output', 'bug'],
      desc: 'Subtileza de [[]] * n (partilha da mesma sublista) vs ciclo/compreensão com listas independentes (Slides 38-39).',
      gen: function (r, fmt) {
        var n = 3, v = r.int(2, 9);
        if (fmt === 'bug') {
          var codeBug = [
            'mat = [[]] * ' + n,
            'mat[1].append(' + v + ')',
            'print(mat)'
          ];
          return {
            prompt: 'Este programa pretendia criar uma lista com ' + n + ' sublistas vazias independentes e juntar ' + v + ' apenas à do meio (mostrando [[], [' + v + '], []]), mas mostra [[' + v + '], [' + v + '], [' + v + ']]. Em que linha está o erro?',
            code: codeBug,
            bug: { line: 0, fix: 'mat = [[] for i in range(' + n + ')]' },
            why: '[[]] * ' + n + ' não cria ' + n + ' listas diferentes: cria uma lista com ' + n + ' referências para a mesma sublista vazia (o mesmo id). Ao fazer mat[1].append(' + v + '), a alteração aparece em todas as posições!'
          };
        }
        var shared = r.chance(0.6);
        var code = shared ? [
          'lista_1 = [[]] * ' + n,
          'lista_1[1].append(' + v + ')',
          'print(lista_1, id(lista_1[0]) == id(lista_1[1]))'
        ] : [
          'lista_2 = []',
          'for i in range(' + n + '):',
          '    lista_2.append([])',
          'lista_2[1].append(' + v + ')',
          'print(lista_2, id(lista_2[0]) == id(lista_2[1]))'
        ];
        var d = [
          { t: shared ? '[[], [' + v + '], []] False' : '[[' + v + '], [' + v + '], [' + v + ']] True', tag: 'LI-6' },
          { t: shared ? '[[], [' + v + '], []] True' : '[[' + v + '], [' + v + '], [' + v + ']] False', tag: 'LI-6' }
        ];
        var why = shared
          ? 'Em lista_1 = [[]] * ' + n + ', as ' + n + ' posições apontam para a mesma sublista na memória (id(lista_1[0]) == id(lista_1[1]) é True). Assim, lista_1[1].append(' + v + ') altera a sublista partilhada, mostrando [[' + v + '], [' + v + '], [' + v + ']].'
          : 'No ciclo for, cada chamada a lista_2.append([]) cria uma nova lista vazia independente (id diferentes, False). Por isso, lista_2[1].append(' + v + ') altera apenas a sublista do índice 1: [[], [' + v + '], []].';
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'listas.compreensao.ordenacao', cat: 'listas', concept: 'list-comp', level: 3,
      formats: ['mc', 'output', 'reverse'],
      desc: 'Listas por compreensão (com filtro e aninhadas) e ordenação com key=len / itemgetter (Slides 26, 29, 30, 40-42).',
      gen: function (r, fmt) {
        if (fmt === 'reverse') {
          var codeRev = [
            'mat = [[1, 2], [3, 4]]',
            'print([[i * 2 for i in elem] for elem in mat])'
          ];
          var tgt = txt(codeRev);
          return {
            prompt: ph(r, 'reverse'), code: codeRev,
            choices: keepDiff([
              { t: ['mat = [[1, 2], [3, 4]]', 'print([i * 2 for elem in mat for i in elem])'], tag: 'LI-2' },
              { t: ['mat = [[1, 2], [3, 4]]', 'print([elem * 2 for elem in mat])'], tag: 'TY-9' },
              { t: ['mat = [[1, 2], [3, 4]]', 'print([[i + 2 for i in elem] for elem in mat])'], tag: '' }
            ], tgt),
            why: '[[i * 2 for i in elem] for elem in mat] constrói uma nova sublista para cada elem de mat (mantendo a estrutura 2D [[2, 4], [6, 8]]), enquanto [i * 2 for elem in mat for i in elem] achata tudo numa única lista [2, 4, 6, 8].'
          };
        }
        var sk = r.int(0, 2), code, d = [], why;
        if (sk === 0) {
          // Slide 42: nested vs flattened list comprehension
          var k = r.int(2, 3);
          code = [
            'm = [[1, 2], [3, 4]]',
            'a = [[i * ' + k + ' for i in elem] for elem in m]',
            'b = [i * ' + k + ' for elem in m for i in elem]',
            'print(len(a), len(b), b)'
          ];
          d.push({ t: '4 4 [' + k + ', ' + (2 * k) + ', ' + (3 * k) + ', ' + (4 * k) + ']', tag: '' });
          why = 'Em a, a compreensão exterior cria uma sublista por cada elemento de m (len(a) é 2). Em b, os dois ciclos for seguidos na mesma compreensão percorrem todos os elementos e colocam-nos numa só lista plana de 4 números.';
        } else if (sk === 1) {
          // Slide 26: A.sort(key=len)
          var w1 = r.pick(['aaaa', 'python', 'coimbra']), w2 = r.pick(['abc', 'sol', 'mar']), w3 = r.pick(['z', 'a', 'x']);
          code = [
            'A = [' + q1(w2) + ', ' + q1(w1) + ', ' + q1(w3) + ']',
            'A.sort(key=len)',
            'print(A)'
          ];
          var lex = [w1, w2, w3].sort();
          d.push({ t: '[' + lex.map(q1).join(', ') + ']', tag: 'ST-9' });
          why = 'A.sort(key=len) ordena a lista A pelo comprimento (len) de cada string, da mais curta (' + q1(w3) + ') para a mais comprida (' + q1(w1) + '), e não por ordem alfabética.';
        } else {
          // Slide 30: from operator import itemgetter
          code = [
            'from operator import itemgetter',
            'lista = [(1, ' + q1('c') + ', 30), (5, ' + q1('a') + ', 10), (2, ' + q1('b') + ', 20)]',
            'lista.sort(key=itemgetter(1))',
            'print([t[0] for t in lista])'
          ];
          d.push({ t: '[1, 2, 5]', tag: 'ST-1' });
          why = 'itemgetter(1) seleciona o elemento de índice 1 de cada tuplo (\'c\', \'a\', \'b\'). Ordenando por essa letra (\'a\' < \'b\' < \'c\'), os primeiros elementos t[0] ficam pela ordem [5, 2, 1].';
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },

    // =====================================================================
    // 2. DICIONÁRIOS: Chaves, construtores, ordem, métodos, compreensão e contagem
    // =====================================================================
    {
      id: 'dict.conceito.chaves_construtor', cat: 'dict', concept: 'dict-chaves', level: 1,
      formats: ['concept', 'mc', 'output'],
      desc: 'Propriedades teóricas dos dicionários, tipos de chaves e construtor dict / dict.fromkeys (Slides 3-6, 9, 12, 13).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          var Q = [
            {
              q: 'Em Python, quais são as regras sobre as chaves e os valores de um dicionário (dict)?',
              a: 'As chaves têm de ser todas distintas e de um tipo imutável (como números, strings ou tuplos de imutáveis), enquanto os valores podem repetir-se e ser de qualquer tipo (incluindo listas ou outros dicionários).',
              d: [
                ['Tanto as chaves como os valores podem ser de qualquer tipo, incluindo listas.', 'DI-4'],
                ['As chaves têm de ser obrigatoriamente strings, e os valores têm de ser números.', ''],
                ['Os dicionários são imutáveis: depois de criados não é possível alterar o valor associado a uma chave.', '']
              ],
              w: 'Num dicionário, cada chave é única e tem de ser de um tipo imutável (hashable: int, float, str, tuple). Os valores associados é que podem ser mutáveis (como listas ou outros dicionários) e podem ser alterados mantendo o mesmo id(d).'
            },
            {
              q: 'Qual das seguintes expressões constrói o dicionário {1: 0, 2: 0, 3: 0}?',
              a: 'dict.fromkeys([1, 2, 3], 0)',
              d: [
                ['dict([1, 2, 3], 0)', ''],
                ['{1, 2, 3: 0}', ''],
                ['dict(1=0, 2=0, 3=0)', '']
              ],
              w: 'dict.fromkeys(seq, valor) cria um dicionário novo em que todas as chaves de seq ficam associadas ao mesmo valor inicial (por omissão None, ou 0 neste caso).'
            }
          ];
          var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
          for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
          return { prompt: x.q, code: null, choices: ch, why: x.w };
        }
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          // Slide 9: dict.fromkeys and dict(zip(...))
          var v0 = r.int(0, 5);
          code = [
            'd1 = dict.fromkeys([1, 2, 3], ' + v0 + ')',
            'd2 = dict(zip([' + q1('a') + ', ' + q1('b') + '], [10, 20]))',
            'print(d1[2], d2[' + q1('b') + '], len(d1))'
          ];
          d.push({ t: '2 20 3', tag: '' });
          why = 'dict.fromkeys([1, 2, 3], ' + v0 + ') associa cada uma das 3 chaves ao valor ' + v0 + ' (d1[2] é ' + v0 + '). dict(zip(...)) emparelha cada chave com o respetivo valor (d2[\'b\'] é 20).';
        } else {
          // Duplicate keys in literal & mutability in values (Slide 13)
          var v1 = r.int(1, 4), v2 = r.int(6, 9);
          code = [
            'd = {' + q1('A') + ': ' + v1 + ', ' + q1('T') + ': 5, ' + q1('A') + ': ' + v2 + '}',
            'id_0 = id(d)',
            'd[' + q1('T') + '] = 9',
            'print(len(d), d[' + q1('A') + '], id(d) == id_0)'
          ];
          d.push({ t: '3 ' + v1 + ' True', tag: 'DI-8' });
          d.push({ t: '2 ' + v2 + ' False', tag: '' });
          why = 'As chaves de um dicionário são distintas: repetir \'A\' no literal substitui o valor ' + v1 + ' por ' + v2 + ' (ficam 2 chaves). Alterar d[\'T\'] = 9 modifica o dicionário no lugar, mantendo o mesmo id(d) (True).';
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'dict.acesso.operacoes_basicas', cat: 'dict', concept: 'dict-chaves', level: 1,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Operações básicas em dicionários: indexação por chave, KeyError, in (nas chaves), len e del (Slides 14-15).',
      gen: function (r, fmt) {
        if (fmt === 'traceback') {
          var codeTb = [
            'd = {' + q1('A') + ': ' + q1('Adenina') + ', ' + q1('T') + ': ' + q1('Timina') + '}',
            'print(d[' + q1('A') + '])',
            'print(d[' + q1('C') + '])'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [
              { t: h.errLabel('IndexError', 3), tag: 'CO-2' },
              { t: h.noErrText('Adenina\nNone'), tag: 'DI-3' }
            ],
            why: 'Como \'C\' não é uma chave do dicionário d, a indexação d[\'C\'] na linha 3 lança KeyError (e não IndexError nem devolve None).'
          };
        }
        // Slide 14: d[k], in, len, del d[k]
        var kNum = r.int(2, 5), vStr = r.pick(['dois', 'tres', 'cinco']);
        var code = [
          'd = {' + q1('A') + ': ' + q1('Adenina') + ', ' + kNum + ': ' + q1(vStr) + ', 4.6: ' + q1('real') + '}',
          'p1 = ' + kNum + ' in d',
          'p2 = ' + q1(vStr) + ' in d',
          'del d[' + kNum + ']',
          'print(p1, p2, len(d))'
        ];
        return {
          prompt: ph(r, fmt), code: code, mis: ['DI-1'],
          why: 'O operador in num dicionário procura exclusivamente nas chaves: ' + kNum + ' é chave (True), mas ' + q1(vStr) + ' é valor (False). Depois de del d[' + kNum + '], o dicionário passa de 3 para 2 pares.'
        };
      }
    },
    {
      id: 'dict.ordem.insercao_sorted', cat: 'dict', concept: 'dict-iter', level: 2,
      formats: ['mc', 'output'],
      desc: 'Ordem de inserção em dicionários (del + reinserção vai para o fim), list(d) e sorted(d) (Slide 11).',
      gen: function (r, fmt) {
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          // Slide 11 exact logic: del dicio['b'] and reinsert puts 'b' at the end!
          code = [
            'dicio = {' + q1('a') + ': 1, ' + q1('b') + ': 2, ' + q1('d') + ': 4}',
            'dicio[' + q1('c') + '] = 3',
            'del dicio[' + q1('b') + ']',
            'dicio[' + q1('b') + '] = 2',
            'print(list(dicio), sorted(dicio))'
          ];
          d.push({ t: "['a', 'b', 'd', 'c'] ['a', 'b', 'c', 'd']", tag: 'DI-6' });
          d.push({ t: '[1, 4, 3, 2] [1, 2, 3, 4]', tag: 'DI-5' });
          why = 'A ordem de inserção é mantida: ao retirar a chave \'b\' com del e voltar a inseri-la, \'b\' vai para o fim! Por isso list(dicio) dá as chaves por ordem de inserção [\'a\', \'d\', \'c\', \'b\'], enquanto sorted(dicio) devolve uma lista com as chaves ordenadas [\'a\', \'b\', \'c\', \'d\'].';
        } else {
          // Updating an existing key without del keeps its original position!
          code = [
            'dicio = {' + q1('x') + ': 10, ' + q1('a') + ': 20, ' + q1('m') + ': 30}',
            'dicio[' + q1('a') + '] = 99',
            'print(list(dicio), dicio[' + q1('a') + '])'
          ];
          d.push({ t: "['x', 'm', 'a'] 99", tag: 'DI-6' });
          d.push({ t: "['a', 'm', 'x'] 99", tag: '' });
          why = 'Atualizar o valor de uma chave que já existe (dicio[\'a\'] = 99) altera apenas o valor associado e mantém a posição original da chave na ordem de inserção: [\'x\', \'a\', \'m\'].';
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'dict.metodos.get_vs_setdefault', cat: 'dict', concept: 'dict-metodos', level: 2,
      formats: ['mc', 'output', 'concept'],
      desc: 'Comparação entre get(k, default) e setdefault(k, default) (Slides 16, 17, 20).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          return {
            prompt: 'Qual é a diferença entre d.get(chave, padrao) e d.setdefault(chave, padrao) quando a chave NÃO existe no dicionário d?',
            choices: [
              { t: 'Ambos devolvem padrao, mas d.get não altera o dicionário enquanto d.setdefault acrescenta o novo par chave: padrao ao dicionário d.', ok: true },
              { t: 'd.get lança KeyError quando a chave não existe, enquanto d.setdefault devolve padrao sem alterar d.', tag: 'DI-2' },
              { t: 'Ambos acrescentam o par chave: padrao ao dicionário, mas d.setdefault devolve None.', tag: 'DI-2' },
              { t: 'Quando a chave já existe, d.setdefault substitui o valor antigo por padrao.', tag: 'DI-2' }
            ],
            why: 'Como destacado no slide «Comparar get e setdefault»: se a chave existir, ambos devolvem o valor atual sem alterar d. Se a chave não existir, get(k, default) devolve default e deixa d intacto, enquanto setdefault(k, default) devolve default e insere k: default em d.'
          };
        }
        // Slide 20: setdefault on missing key vs existing key, compared with get
        var code = [
          'd = {' + q1('A') + ': ' + q1('Adenina') + ', 2: ' + q1('TWO') + '}',
          'r1 = d.get(' + q1('Z') + ', ' + q1('OOPS!') + ')',
          'r2 = d.setdefault(' + q1('T') + ', ' + q1('Timina') + ')',
          'r3 = d.setdefault(2, ' + q1('dois') + ')',
          'print(r1, r2, r3, len(d))'
        ];
        var d = [
          { t: 'OOPS! Timina dois 4', tag: 'DI-2' },
          { t: 'OOPS! Timina TWO 2', tag: 'DI-2' }
        ];
        return {
          prompt: ph(r, fmt), code: code, mis: ['DI-2'], distractors: d,
          why: '1. d.get(\'Z\', \'OOPS!\') devolve \'OOPS!\' sem inserir \'Z\' em d (len continua 2).\n' +
            '2. d.setdefault(\'T\', \'Timina\') vê que \'T\' não existe, insere \'T\': \'Timina\' (len sobe para 3) e devolve \'Timina\'.\n' +
            '3. d.setdefault(2, \'dois\') vê que a chave 2 já existe com valor \'TWO\', por isso mantém \'TWO\' e devolve \'TWO\'.'
        };
      }
    },
    {
      id: 'dict.metodos.pop_update_clear', cat: 'dict', concept: 'dict-metodos', level: 2,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Métodos que modificam o dicionário: update, pop(k, default), popitem() (LIFO), clear() e del (Slides 16, 18, 19).',
      gen: function (r, fmt) {
        if (fmt === 'traceback') {
          // Slide 18: del dicio_2 removes the variable name -> NameError
          var codeTb = [
            'd1 = {' + q1('A') + ': ' + q1('Adenina') + '}',
            'd2 = {' + q1('C') + ': ' + q1('Citosina') + '}',
            'd1.update(d2)',
            'del d2',
            'print(d2)'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [{ t: h.noErrText('{}'), tag: '' }],
            why: 'd1.clear() esvazia o dicionário deixando {}, mas del d2 (sem [chave]) apaga a própria variável d2 do espaço de nomes! Ao tentar aceder a d2 na linha 5, ocorre NameError.'
          };
        }
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          // Slide 19: pop('T'), pop('A', 'Oops!'), popitem()
          code = [
            'd = {' + q1('C') + ': ' + q1('Citosina') + ', ' + q1('G') + ': ' + q1('Guanina') + ', ' + q1('T') + ': ' + q1('Timina') + '}',
            'v1 = d.pop(' + q1('T') + ')',
            'v2 = d.pop(' + q1('A') + ', ' + q1('Oops!') + ')',
            'par = d.popitem()',
            'print(v1, v2, par, len(d))'
          ];
          d.push({ t: "('T', 'Timina') Oops! ('G', 'Guanina') 1", tag: 'DI-7' });
          d.push({ t: h.errText('KeyError'), tag: 'DI-3' });
          why = 'd.pop(\'T\') retira \'T\' e devolve o seu valor (\'Timina\'); d.pop(\'A\', \'Oops!\') não encontra \'A\' mas como tem valor por omissão devolve \'Oops!\' sem erro; e d.popitem() retira e devolve o último par pela ordem LIFO: (\'G\', \'Guanina\'), restando 1 elemento em d.';
        } else {
          // Slide 18: update and clear
          code = [
            'd1 = {' + q1('a') + ': 1, ' + q1('b') + ': 2}',
            'd2 = {' + q1('b') + ': 20, ' + q1('c') + ': 30}',
            'u = d1.update(d2)',
            'd2.clear()',
            'print(d1[' + q1('b') + '], len(d1), len(d2), u)'
          ];
          d.push({ t: '2 3 0 None', tag: 'DI-8' });
          why = 'd1.update(d2) atualiza a chave existente \'b\' para 20, acrescenta \'c\': 30 (len(d1) passa a 3) e devolve None. d2.clear() retira todos os elementos de d2 (len(d2) passa a 0).'
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'dict.percorrer.keys_values_items', cat: 'dict', concept: 'dict-iter', level: 2,
      formats: ['mc', 'output', 'count'],
      desc: 'Percorrer dicionários com keys(), values() e items() (Slides 17, 21).',
      gen: function (r, fmt) {
        var d = r.name('dict'), a = r.int(2, 5), b = r.int(6, 9), c = r.int(10, 14);
        if (fmt === 'count') {
          var codeCnt = [
            d + ' = {' + q1('a') + ': ' + a + ', ' + q1('b') + ': ' + b + ', ' + q1('c') + ': ' + c + '}',
            'for ch, val in ' + d + '.items():',
            '    if val > ' + a + ':',
            '        print(ch, val)'
          ];
          return {
            prompt: 'Quantas linhas aparecem no ecrã?',
            code: codeCnt,
            why: d + '.items() devolve os 3 pares (chave, valor). Como ' + b + ' e ' + c + ' são maiores do que ' + a + ', o print corre 2 vezes.'
          };
        }
        var sk = r.int(0, 1), code, ds = [], why;
        if (sk === 0) {
          code = [
            d + ' = {' + q1('A') + ': ' + a + ', ' + q1('C') + ': ' + b + ', ' + q1('G') + ': ' + c + '}',
            'chaves = ' + q1('-') + '.join(' + d + '.keys())',
            'soma = sum(' + d + '.values())',
            'print(chaves, soma)'
          ];
          ds.push({ t: 'A-C-G ' + a, tag: '' });
          why = d + '.keys() percorre as chaves (\'A\', \'C\', \'G\'), que join junta em \'A-C-G\', e ' + d + '.values() percorre os valores (' + a + ', ' + b + ', ' + c + '), cuja soma é ' + (a + b + c) + '.';
        } else {
          // Slide 21: for c, v in d.items()
          code = [
            d + ' = {' + q1('x') + ': ' + a + ', ' + q1('y') + ': ' + b + '}',
            'res = []',
            'for c, v in ' + d + '.items():',
            '    res.append((v, c))',
            'print(res)'
          ];
          ds.push({ t: "[('x', " + a + "), ('y', " + b + ')]', tag: '' });
          why = 'Em cada volta do ciclo, ' + d + '.items() entrega o par (chave, valor), que é desempacotado em c e v; res.append((v, c)) guarda o tuplo com o valor e a chave trocados.';
        }
        return { prompt: ph(r, fmt), code: code, distractors: ds, why: why };
      }
    },
    {
      id: 'dict.compreensao', cat: 'dict', concept: 'dict-iter', level: 2,
      formats: ['mc', 'output', 'reverse'],
      desc: 'Dicionários por compreensão {chave: valor for ...} (Slide 22).',
      gen: function (r, fmt) {
        if (fmt === 'reverse') {
          var codeRev = ['print({x: x ** 2 for x in range(1, 4)})'];
          var tgt = txt(codeRev);
          return {
            prompt: ph(r, 'reverse'), code: codeRev,
            choices: keepDiff([
              { t: ['print({x: x ** 2 for x in range(1, 3)})'], tag: 'RG-1' },
              { t: ['print([x ** 2 for x in range(1, 4)])'], tag: 'CO-4' },
              { t: ['print({x ** 2: x for x in range(1, 4)})'], tag: '' }
            ], tgt),
            why: '{x: x ** 2 for x in range(1, 4)} cria um dicionário em que cada inteiro x de 1 a 3 (o 4 é excluído pelo range) é associado ao seu quadrado.'
          };
        }
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          // Slide 22: {x: x**3 for x in range(1, 5)}
          var p = r.pick([2, 3]);
          code = [
            'dicio = {x: x ** ' + p + ' for x in range(1, 4)}',
            'print(dicio[2], len(dicio))'
          ];
          d.push({ t: Math.pow(2, p) + ' 4', tag: 'RG-1' });
          why = 'range(1, 4) gera as chaves 1, 2 e 3 (3 elementos). Para a chave 2, o valor é 2 ** ' + p + ' = ' + Math.pow(2, p) + '.';
        } else {
          // Slide 22: {car: car*2 for car in 'aeiou'}
          var w = r.pick(['aeiou', 'sol', 'mar']);
          var k = r.int(2, 3);
          code = [
            'dicio = {car: car * ' + k + ' for car in ' + q1(w) + '}',
            'print(dicio[' + q1(w.charAt(1)) + '], len(dicio))'
          ];
          why = 'A compreensão percorre cada carácter de ' + q1(w) + ' e associa-o à string repetida ' + k + ' vezes: para ' + q1(w.charAt(1)) + ', o valor é ' + q1(h.rep(w.charAt(1), k)) + '.';
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'dict.app.complemento_adn', cat: 'dict', concept: 'dict-iter', level: 2,
      formats: ['mc', 'output', 'fill'],
      desc: 'Exemplo de aplicação dos slides: Cadeia complementar de ADN com dicionário (Slide 8).',
      gen: function (r, fmt) {
        var seqs = ['ATCG', 'AATTCC', 'GCTA', 'TAGC', 'CATG'];
        var adn = r.pick(seqs);
        var code = [
          'adn = ' + q1(adn),
          'mapa = {' + q1('A') + ': ' + q1('T') + ', ' + q1('T') + ': ' + q1('A') + ', ' + q1('C') + ': ' + q1('G') + ', ' + q1('G') + ': ' + q1('C') + '}',
          'res = ' + q1(''),
          'for car in adn:',
          '    res += mapa[car]',
          'print(res)'
        ];
        if (fmt === 'fill') {
          return {
            prompt: ph(r, 'fill'), code: code, blank: { line: 4 },
            distractors: [
              { t: 'res += car', tag: '' },
              { t: 'res = mapa[car]', tag: 'VA-4' }
            ],
            why: 'Em cada volta do ciclo, mapa[car] obtém a base complementar no dicionário e res += mapa[car] acumula-a no fim da string resultado.'
          };
        }
        return {
          prompt: ph(r, fmt), code: code,
          distractors: [{ t: adn, tag: '' }],
          why: 'O dicionário mapa estabelece a correspondência A→T, T→A, C→G e G→C. O ciclo substitui cada base de ' + q1(adn) + ' pela sua complementar.'
        };
      }
    },
    {
      id: 'dict.app.contagem_adn', cat: 'dict', concept: 'dict-metodos', level: 3,
      formats: ['mc', 'output', 'fill', 'parsons', 'self'],
      desc: 'Exemplo de aplicação dos slides: Contagem de ocorrências de bases ADN com counts.get(base, 0) + 1 (Slides 25-30).',
      gen: function (r, fmt) {
        var seq = r.pick(['AATCGA', 'TTAGCA', 'GGAATC', 'CCAATG']);
        if (fmt === 'parsons' || fmt === 'self') {
          var sol = [
            'def conta_bases(seq):',
            '    counts = {}',
            '    for base in seq:',
            '        counts[base] = counts.get(base, 0) + 1',
            '    return counts'
          ];
          var sp = {
            prompt: 'Organiza a função conta_bases(seq), que devolve um dicionário com o número de ocorrências de cada base na sequência seq (usando o padrão get dos slides).',
            code: sol,
            parsons: {
              distractors: [
                { of: 3, text: 'counts[base] = counts.get(base, 1) + 1', tag: 'DI-2' },
                { of: 1, text: 'counts = []', tag: 'CO-4' }
              ],
              indentTag: 'AC-3',
              test: ['print(conta_bases(' + q1(seq) + '))']
            },
            checklist: [
              'Inicializar o acumulador como dicionário vazio counts = {} antes do ciclo',
              'Percorrer cada base com for base in seq:',
              'Atualizar com counts[base] = counts.get(base, 0) + 1 (ou if base not in counts)',
              'Devolver counts com return fora do ciclo'
            ],
            why: 'Como mostrado na «Solução 5 - Perfeito» dos slides de Dicionários, counts.get(base, 0) devolve 0 na primeira vez que a base aparece e o valor atual nas seguintes, somando 1 em cada ocorrência.'
          };
          if (fmt === 'self') {
            sp.prompt = sp.prompt.replace('Organiza', 'Escreve à mão');
            sp.sol = sp.code; delete sp.code; delete sp.parsons;
          }
          return sp;
        }
        var code = [
          'seq = ' + q1(seq),
          'counts = {}',
          'for base in seq:',
          '    counts[base] = counts.get(base, 0) + 1',
          'print(counts[' + q1('A') + '], len(counts))'
        ];
        if (fmt === 'fill') {
          return {
            prompt: ph(r, 'fill'), code: code, blank: { line: 3 },
            distractors: [
              { t: 'counts[base] = counts.get(base, 1) + 1', tag: 'DI-2' },
              { t: 'counts.get(base, 0) + 1', tag: 'DI-2' }
            ],
            why: 'counts.get(base, 0) devolve a contagem atual da base (ou 0 se ainda não existir no dicionário); soma-se 1 e guarda-se em counts[base].'
          };
        }
        return {
          prompt: ph(r, fmt), code: code, mis: ['DI-2'],
          why: 'O padrão counts[base] = counts.get(base, 0) + 1 conta quantas vezes cada carácter distinto ocorre em ' + q1(seq) + ': \'A\' aparece ' + (seq.split('A').length - 1) + ' vezes e existem ' + txt([code[0], code[1], code[2], code[3], 'print(len(counts))']) + ' bases distintas.'
        };
      }
    },
    {
      id: 'dict.aninhado.mutabilidade', cat: 'dict', concept: 'dict-chaves', level: 3,
      formats: ['mc', 'output'],
      desc: 'Heterogeneidade em dicionários: tuplos como chave e listas ou outros dicionários como valores (Slides 5, 12).',
      gen: function (r, fmt) {
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          // Slide 5: {'bolo_rei': {'farinha': 2, 'ovos': 6, 'passas': 0.5}}
          var ov = r.int(4, 8), fa = r.int(2, 5);
          code = [
            'receita = {' + q1('bolo') + ': {' + q1('farinha') + ': ' + fa + ', ' + q1('ovos') + ': ' + ov + '}}',
            'receita[' + q1('bolo') + '][' + q1('ovos') + '] += 2',
            'print(len(receita), receita[' + q1('bolo') + '][' + q1('ovos') + '])'
          ];
          d.push({ t: '2 ' + (ov + 2), tag: '' });
          why = 'receita é um dicionário com 1 única chave de topo (\'bolo\'), cujo valor é outro dicionário. receita[\'bolo\'][\'ovos\'] += 2 acede ao dicionário interno e soma 2 ao número de ovos (' + (ov + 2) + ').';
        } else {
          // Slide 12: dicio_2 = {'bases': ['A', 'T', 'C', 'G'], (1, 2, 3): 'tuple'}
          code = [
            'd = {' + q1('bases') + ': [' + q1('A') + ', ' + q1('T') + '], (1, 2): ' + q1('par') + '}',
            'd[' + q1('bases') + '].append(' + q1('G') + ')',
            'print(len(d[' + q1('bases') + ']), d[(1, 2)])'
          ];
          d.push({ t: h.errText('TypeError'), tag: 'DI-4' });
          why = 'O tuplo (1, 2) é imutável, pelo que é uma chave válida (d[(1, 2)] é \'par\'). O valor associado a \'bases\' é uma lista mutável, logo d[\'bases\'].append(\'G\') acrescenta \'G\' a essa lista (ficando com 3 elementos).'
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },

    // =====================================================================
    // 3. COLEÇÕES: Categoria dedicada à diferença entre Tuplos, Listas e Dicionários
    // =====================================================================
    {
      id: 'col.teoria.tabela_comparativa', cat: 'colecoes', concept: 'col-mut-chaves', level: 1,
      formats: ['concept'], variants: 8,
      desc: 'Comparação sistemática entre tuplos (tuple), listas (list) e dicionários (dict): mutabilidade, acesso, fatias, chaves e complexidade.',
      gen: function (r) {
        var Q = [
          // Variante 0: Classificação global das três estruturas
          {
            q: 'Qual das seguintes opções distingue corretamente tuplos (tuple), listas (list) e dicionários (dict) em Python?',
            a: 'Tuplos e listas são sequências ordenadas por posição (0 a len - 1), sendo os tuplos imutáveis e as listas mutáveis; os dicionários são mapeamentos mutáveis de pares chave: valor acedidos por chave (onde as chaves são únicas e imutáveis).',
            d: [
              ['Tuplos são homogéneos e imutáveis, listas são heterogéneas e mutáveis, e dicionários são sequências indexadas por posição.', 'CO-2'],
              ['Listas e dicionários são imutáveis, enquanto os tuplos permitem alterar elementos por índice.', 'CO-1'],
              ['As três estruturas suportam fatiamento [a:b] e permitem qualquer tipo de objeto como chave.', 'CO-2']
            ],
            w: 'Tuplos e listas são ambos sequências heterogéneas indexadas por posição (0 a len - 1) e suportam fatiamento [a:b], diferindo na mutabilidade (tuple é imutável, list é mutável). Já dict é uma coleção associativa (mapeamento chave: valor), mutável nos valores, sem fatiamento e com chaves obrigatoriamente imutáveis.'
          },
          // Variante 1: Porque é que um tuplo pode ser chave de dict e uma lista não
          {
            q: 'Porque é que um tuplo como (1, 2) pode ser usado como chave de um dicionário, mas uma lista [1, 2] não pode?',
            a: 'Porque as chaves de um dicionário têm de ser imutáveis (hashable): como a lista é mutável, tentar usá-la como chave lança TypeError (unhashable type: \'list\').',
            d: [
              ['Porque as listas ocupam mais memória do que os tuplos e os dicionários só aceitam chaves com 2 elementos.', ''],
              ['Tanto (1, 2) como [1, 2] podem ser chaves de um dicionário em Python 3.', 'DI-4'],
              ['Um tuplo nunca pode ser chave de um dicionário; apenas int e str são aceites como chaves.', 'DI-4']
            ],
            w: 'Um dicionário encontra as chaves através de uma tabela de dispersão (hash). Só objetos imutáveis têm um valor de hash fixo: int, float, str e tuple (desde que o tuplo também só contenha objetos imutáveis). Listas e dicionários são mutáveis e dão TypeError: unhashable type.'
          },
          // Variante 2: Porque não existe fatiamento em dicionários (Pergunta do Slide 14!)
          {
            q: 'Tuplos e listas suportam a operação de fatiamento (como t[1:3] e L[1:3]). Porque é que NÃO existe fatiamento em dicionários (d[1:3] dá TypeError)?',
            a: 'Porque o fatiamento extrai um intervalo de posições consecutivas numa sequência, e num dicionário o acesso faz-se por chave e não por índice posicional.',
            d: [
              ['Porque os dicionários são imutáveis e o fatiamento alteraria o dicionário.', 'CO-1'],
              ['Porque em dicionários o fatiamento escreve-se com chavetas d{1:3} em vez de parênteses retos.', 'CO-2'],
              ['O fatiamento d[1:3] funciona em dicionários sempre que as chaves sejam números inteiros.', 'CO-2']
            ],
            w: 'Mesmo que um dicionário mantenha a ordem de inserção ou tenha chaves inteiras, d[...] procura sempre uma chave exata e não uma posição. Passar uma fatia 1:3 a d[1:3] tenta usar o objeto slice como chave, lançando TypeError: unhashable type: \'slice\'.'
          },
          // Variante 3: Erros de acesso fora dos limites / chave inexistente
          {
            q: 'Considere t = (10, 20), L = [10, 20] e d = {1: 10, 2: 20}. Que exceções são lançadas ao avaliar t[5], L[5] e d[0], respetivamente?',
            a: 't[5] lança IndexError, L[5] lança IndexError e d[0] lança KeyError.',
            d: [
              ['Todas as três expressões lançam IndexError.', 'CO-2'],
              ['t[5] e L[5] lançam IndexError, mas d[0] devolve 10 (o primeiro valor do dicionário).', 'DI-3'],
              ['t[5] lança TypeError (por ser imutável), L[5] lança IndexError e d[0] devolve None.', 'DI-3']
            ],
            w: 'Em sequências (tuple e list), aceder a uma posição que não existe entre -len e len - 1 lança IndexError. Num dicionário, d[0] não pede «o primeiro elemento»: procura a chave 0 e, como ela não existe em {1: 10, 2: 20}, lança KeyError.'
          },
          // Variante 4: O que faz o operador `in` em cada estrutura
          {
            q: 'Como funciona o operador de pertença (x in col) quando col é um tuplo, uma lista ou um dicionário?',
            a: 'Num tuplo ou numa lista, x in col verifica se x é um dos elementos; num dicionário, x in d verifica apenas se x é uma das chaves (e não um dos valores).',
            d: [
              ['Nas três estruturas, x in col verifica se x está presente nos valores guardados.', 'CO-3'],
              ['Num dicionário, x in d verifica apenas os valores, sendo obrigatório usar d.keys() para testar chaves.', 'CO-3'],
              ['O operador in só funciona em listas e strings, dando TypeError em tuplos e dicionários.', '']
            ],
            w: 'Nas sequências (str, tuple, list), in procura nos elementos. Nos dicionários, in (tal como for x in d:, list(d) e sorted(d)) atua exclusivamente sobre as chaves. Para procurar nos valores de um dicionário usa-se x in d.values().'
          },
          // Variante 5: Literais vazios e de 1 elemento
          {
            q: 'Qual das seguintes opções indica corretamente como criar um tuplo, uma lista e um dicionário com apenas 1 elemento, e as respetivas versões vazias?',
            a: 'Tuplo: (5,) e (); Lista: [5] e []; Dicionário: {\'a\': 5} e {}.',
            d: [
              ['Tuplo: (5) e (); Lista: [5] e []; Dicionário: {\'a\': 5} e {}.', 'CO-4'],
              ['Tuplo: (5,) e {}; Lista: [5] e []; Dicionário: [\'a\': 5] e dict().', 'CO-4'],
              ['Tuplo: (5) e tuple(); Lista: [5,] e (); Dicionário: {\'a\', 5} e {}.', 'CO-4']
            ],
            w: 'Num tuplo de um só elemento a vírgula é obrigatória: (5,) — sem vírgula, (5) é apenas o inteiro 5. Na lista basta [5], e no dicionário um par chave: valor {\'a\': 5}. Os literais vazios são () para tuple, [] para list e {} para dict.'
          },
          // Variante 6: Métodos que existem em cada um
          {
            q: 'Relativamente aos métodos disponíveis em tuplos, listas e dicionários, qual das afirmações está correta?',
            a: 'Os tuplos só têm os métodos count() e index() (que não alteram o objeto); as listas têm métodos de mutação por posição/valor como append(), insert(), extend(), remove(), pop() e sort(); e os dicionários têm métodos de mapeamento como keys(), values(), items(), get(), setdefault(), update() e pop().',
            d: [
              ['Tanto os tuplos como as listas possuem os métodos append(), sort() e reverse().', 'TU-3'],
              ['Os dicionários possuem o método append(chave, valor) para acrescentar pares novos.', 'CO-5'],
              ['O método sort() existe em tuplos, listas e dicionários, ordenando qualquer um deles in-place.', 'CO-5']
            ],
            w: 'Como os tuplos são imutáveis, não têm qualquer método que adicione, remova ou ordene elementos (para ordenar os elementos de um tuplo ou as chaves de um dicionário usa-se a função sorted(), que devolve sempre uma lista nova).'
          },
          // Variante 7: Tuplo com lista lá dentro vs chave de dicionário
          {
            q: 'Considere o objeto t = (1, [2, 3]). Qual das seguintes afirmações sobre t é verdadeira?',
            a: 'É possível alterar a lista interna fazendo t[1].append(4), mas t NÃO pode ser usado como chave de um dicionário porque contém uma lista mutável no seu interior.',
            d: [
              ['Como t é um objeto do tipo tuple, pode sempre ser usado como chave de um dicionário.', 'CO-1'],
              ['A lista [2, 3] passa a ser imutável por estar dentro de um tuplo, logo t[1].append(4) dá TypeError.', 'TU-3'],
              ['É possível fazer t[1] = [2, 3, 4] porque o segundo elemento de t é uma lista.', 'TU-3']
            ],
            w: 'Um tuplo não permite substituir as referências dos seus elementos (t[1] = ... dá TypeError), mas se um elemento for uma lista mutável, essa lista pode ser alterada com t[1].append(4). E precisamente por conter um elemento mutável, t deixa de ser hashable e d[t] = ... lança TypeError: unhashable type: \'list\'.'
          }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },
    {
      id: 'col.literais.tipos_len', cat: 'colecoes', concept: 'col-metodos-mem', level: 1,
      formats: ['mc', 'output'],
      desc: 'Diferença entre literais (x), (x,), [x], {}, (), [] e os seus tipos e comprimentos.',
      gen: function (r, fmt) {
        var k = r.int(2, 9), sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          code = [
            'a = (' + k + ')',
            'b = (' + k + ',)',
            'c = [' + k + ']',
            'd = {}',
            'print(type(a) == int, len(b), len(c), len(d))'
          ];
          d.push({ t: 'False 1 1 0', tag: 'TU-1' });
          d.push({ t: 'True 2 1 0', tag: '' });
          why = '(' + k + ') sem vírgula é o inteiro ' + k + ' (type(a) == int é True); (' + k + ',) é um tuplo de 1 elemento; [' + k + '] é uma lista de 1 elemento; e {} é o dicionário vazio (comprimento 0).';
        } else {
          code = [
            't = ([],)',
            'L = [(), ()]',
            'd = {(1, 2): [3, 4, 5]}',
            'print(len(t), len(L), len(d), len(d[(1, 2)]))'
          ];
          d.push({ t: '0 0 2 3', tag: 'CO-4' });
          d.push({ t: '1 2 5 3', tag: '' });
          why = 't = ([],) é um tuplo com 1 elemento (a lista vazia); L = [(), ()] é uma lista com 2 tuplos vazios; d tem 1 único par chave: valor, e o valor d[(1, 2)] é uma lista de 3 elementos.';
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'col.chaves.hashable_vs_mutavel', cat: 'colecoes', concept: 'col-mut-chaves', level: 2,
      formats: ['mc', 'traceback', 'concept'],
      desc: 'Quais coleções podem ser chaves de dicionário: tuplo (sim) vs lista/dicionário/tuplo com lista (TypeError).',
      gen: function (r, fmt) {
        var a = r.int(1, 5), b = r.int(6, 9);
        if (fmt === 'concept') {
          return {
            prompt: 'Qual das seguintes instruções cria um dicionário válido em Python SEM lançar TypeError?',
            choices: [
              { t: 'd = {(' + a + ', ' + b + '): [' + a + ', ' + b + ']}', ok: true },
              { t: 'd = {[' + a + ', ' + b + ']: (' + a + ', ' + b + ')}', tag: 'DI-4' },
              { t: 'd = {(' + a + ', [' + b + ']): ' + a + '}', tag: 'CO-1' },
              { t: 'd = {{' + a + ': ' + b + '}: ' + a + '}', tag: 'DI-4' }
            ],
            why: 'A chave de um dicionário tem de ser totalmente imutável (hashable): o tuplo (' + a + ', ' + b + ') só contém inteiros imutáveis, por isso pode ser chave (e o valor associado pode ser a lista mutável [' + a + ', ' + b + ']). Já listas, dicionários ou tuplos que contenham listas dão TypeError: unhashable type.'
          };
        }
        var badTupleWithList = r.chance(0.5);
        var code = badTupleWithList ? [
          'd = {}',
          'd[(' + a + ', ' + b + ')] = [' + a + ', ' + b + ']',
          'print(len(d))',
          'd[(' + a + ', [' + b + '])] = 0'
        ] : [
          't = (' + a + ', ' + b + ')',
          'L = [' + a + ', ' + b + ']',
          'd = {t: L}',
          'd[L] = t'
        ];
        var d = [
          { t: fmt === 'traceback' ? h.noErrText('1') : '1\n2', tag: 'DI-4' }
        ];
        var why = badTupleWithList
          ? 'Na linha 2, o tuplo (' + a + ', ' + b + ') é imutável e serve de chave sem problema. Mas na linha 4, o tuplo (' + a + ', [' + b + ']) contém uma lista mutável no seu interior, pelo que lança TypeError: unhashable type: \'list\'.'
          : 'Na linha 3, {t: L} é válido porque a chave t é um tuplo imutável e o valor L é uma lista. Mas na linha 4, tentar usar a lista L como chave (d[L] = t) lança TypeError: unhashable type: \'list\'.';
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'col.acesso.indice_vs_chave', cat: 'colecoes', concept: 'col-acesso-fatias', level: 2,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Acesso por posição em tuplos/listas vs acesso por chave em dicionários (IndexError vs KeyError).',
      gen: function (r, fmt) {
        var v1 = r.int(10, 20), v2 = r.int(30, 40), v3 = r.int(50, 60);
        if (fmt === 'traceback') {
          var askDict = r.chance(0.6);
          var codeTb = askDict ? [
            't = (' + v1 + ', ' + v2 + ')',
            'L = [' + v1 + ', ' + v2 + ']',
            'd = {1: ' + v1 + ', 2: ' + v2 + '}',
            'print(t[0], L[0])',
            'print(d[0])'
          ] : [
            'd = {0: ' + v1 + ', 5: ' + v2 + '}',
            'L = [' + v1 + ', ' + v2 + ']',
            'print(d[5])',
            'print(L[5])'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [
              { t: askDict ? h.errLabel('IndexError', 5) : h.errLabel('KeyError', 4), tag: 'CO-2' },
              { t: askDict ? h.noErrText(v1 + ' ' + v1 + '\n' + v1) : h.noErrText(v2 + '\n' + v2), tag: 'DI-3' }
            ],
            why: askDict
              ? 'Em t[0] e L[0], 0 é a primeira posição da sequência (' + v1 + '). Mas em d[0], o dicionário procura a chave 0; como as chaves de d são 1 e 2, a linha 5 lança KeyError: 0.'
              : 'Na linha 3, d[5] procura a chave 5 no dicionário e devolve ' + v2 + '. Mas na linha 4, L[5] tenta aceder ao índice 5 de uma lista de comprimento 2, lançando IndexError.'
          };
        }
        var code = [
          't = (' + v1 + ', ' + v2 + ', ' + v3 + ')',
          'L = [' + v1 + ', ' + v2 + ', ' + v3 + ']',
          'd = {0: ' + v3 + ', 1: ' + v1 + ', -1: ' + v2 + '}',
          'print(t[-1], L[0], d[-1], d[0])'
        ];
        var ds = [
          { t: v3 + ' ' + v1 + ' ' + v1 + ' ' + v3, tag: 'CO-2' },
          { t: v3 + ' ' + v1 + ' ' + v3 + ' ' + v1, tag: 'CO-2' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: ds,
          why: 'No tuplo t e na lista L, os índices são posições: t[-1] é o último elemento (' + v3 + ') e L[0] é o primeiro (' + v1 + '). Já no dicionário d, -1 e 0 não são posições, são chaves explícitas: d[-1] é o valor associado à chave -1 (' + v2 + ') e d[0] é o valor associado à chave 0 (' + v3 + ').'
        };
      }
    },
    {
      id: 'col.fatias.seq_vs_dict', cat: 'colecoes', concept: 'col-acesso-fatias', level: 2,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Fatiamento em tuplos (devolve tuple) e listas (devolve list) vs erro de fatiamento em dicionários.',
      gen: function (r, fmt) {
        var a = r.int(1, 3), b = r.int(4, 6), c = r.int(7, 9);
        if (fmt === 'traceback') {
          var codeTb = [
            't = (' + a + ', ' + b + ', ' + c + ')',
            'L = [' + a + ', ' + b + ', ' + c + ']',
            'd = {0: ' + a + ', 1: ' + b + ', 2: ' + c + '}',
            'print(t[:2], L[:2])',
            'print(d[:2])'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [
              { t: h.errLabel('KeyError', 5), tag: 'CO-2' },
              { t: h.noErrText('(' + a + ', ' + b + ') [' + a + ', ' + b + ']\n{0: ' + a + ', 1: ' + b + '}'), tag: 'CO-2' }
            ],
            why: 'Tuplos e listas são sequências e suportam fatiamento (t[:2] e L[:2]). Já os dicionários não são sequências e não suportam fatiamento: d[:2] na linha 5 tenta usar uma fatia (slice) como chave e lança TypeError.'
          };
        }
        var code = [
          't = (' + a + ', ' + b + ', ' + c + ')',
          'L = [' + a + ', ' + b + ', ' + c + ']',
          'print(t[1:], L[:-1], type(t[1:]) == type(L[1:]))'
        ];
        var d = [
          { t: '[' + b + ', ' + c + '] [' + a + ', ' + b + '] True', tag: 'CO-2' },
          { t: '(' + b + ', ' + c + ') [' + a + ', ' + b + ', ' + c + '] False', tag: 'ST-3' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: d,
          why: 'Fatiar um tuplo devolve sempre outro tuplo ((' + b + ', ' + c + ')) e fatiar uma lista devolve sempre outra lista ([' + a + ', ' + b + ']); por isso os seus tipos são diferentes (tuple vs list → False).'
        };
      }
    },
    {
      id: 'col.in_iter.elementos_vs_chaves', cat: 'colecoes', concept: 'col-acesso-fatias', level: 2,
      formats: ['mc', 'output'],
      desc: 'Comportamento de in e da iteração for x in col em tuplos, listas e dicionários.',
      gen: function (r, fmt) {
        var k1 = r.int(1, 3), k2 = r.int(4, 6), v1 = r.int(10, 20), v2 = r.int(30, 40);
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          code = [
            't = (' + k1 + ', ' + v1 + ')',
            'L = [' + k1 + ', ' + v1 + ']',
            'd = {' + k1 + ': ' + v1 + ', ' + k2 + ': ' + v2 + '}',
            'print(' + v1 + ' in t, ' + v1 + ' in L, ' + v1 + ' in d, ' + v1 + ' in d.values())'
          ];
          d.push({ t: 'True True True True', tag: 'CO-3' });
          d.push({ t: 'True True False False', tag: 'DI-1' });
          why = 'Em tuplos e listas, ' + v1 + ' in t e ' + v1 + ' in L procuram nos elementos (ambos True). Num dicionário, ' + v1 + ' in d procura apenas nas chaves (' + k1 + ' e ' + k2 + ', logo False); para procurar nos valores usa-se ' + v1 + ' in d.values() (True).';
        } else {
          code = [
            't = (' + v1 + ', ' + v2 + ')',
            'L = [' + v1 + ', ' + v2 + ']',
            'd = {' + k1 + ': ' + v1 + ', ' + k2 + ': ' + v2 + '}',
            's_t = sum(t)',
            's_d = sum(d)',
            'print(s_t == sum(L), s_t, s_d)'
          ];
          d.push({ t: 'True ' + (v1 + v2) + ' ' + (v1 + v2), tag: 'CO-3' });
          why = 'Percorrer t ou L (por exemplo com sum(t) e sum(L)) soma os seus elementos (' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + '). Já percorrer diretamente o dicionário d (sum(d)) percorre apenas as suas chaves (' + k1 + ' + ' + k2 + ' = ' + (k1 + k2) + ').';
        }
        return { prompt: ph(r, fmt), code: code, mis: ['DI-1'], distractors: d, why: why };
      }
    },
    {
      id: 'col.mutacao.inplace_vs_novo', cat: 'colecoes', concept: 'col-metodos-mem', level: 2,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Mutação no lugar vs criação de objeto novo em tuplos, listas e dicionários (id, +=, append, atribuição por índice/chave).',
      gen: function (r, fmt) {
        var a = r.int(1, 4), b = r.int(5, 8);
        if (fmt === 'traceback') {
          var codeTb = [
            'L = [' + a + ', ' + b + ']',
            'd = {0: ' + a + ', 1: ' + b + '}',
            't = (' + a + ', ' + b + ')',
            'L[0] = 99',
            'd[0] = 99',
            't[0] = 99'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [
              { t: h.errLabel('TypeError', 4), tag: 'CO-1' },
              { t: h.errLabel('KeyError', 5), tag: 'DI-3' },
              { t: h.noErrText(''), tag: 'TU-3' }
            ],
            why: 'L[0] = 99 altera o primeiro elemento da lista (mutável) e d[0] = 99 altera o valor da chave 0 no dicionário (mutável). Já t[0] = 99 na linha 6 lança TypeError porque os tuplos são imutáveis.'
          };
        }
        var code = [
          't1 = (' + a + ', ' + b + ')',
          't2 = t1',
          't1 = t1 + (9,)',
          'L1 = [' + a + ', ' + b + ']',
          'L2 = L1',
          'L1.append(9)',
          'print(len(t2), len(L2), id(t1) == id(t2), id(L1) == id(L2))'
        ];
        var d = [
          { t: '3 3 True True', tag: 'CO-5' },
          { t: '2 2 False False', tag: 'LI-3' },
          { t: '2 3 True True', tag: 'TU-5' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: d,
          why: 'Como o tuplo é imutável, t1 = t1 + (9,) cria um tuplo novo (id(t1) == id(t2) é False e t2 mantém 2 elementos). Como a lista é mutável, L1.append(9) altera a própria lista no lugar (id(L1) == id(L2) é True e L2 passa a ter 3 elementos).'
        };
      }
    },
    {
      id: 'col.aninhados.tuplo_lista_dict', cat: 'colecoes', concept: 'col-mut-chaves', level: 3,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Estruturas mistas aninhadas: tuplo com lista interna, lista de tuplos e dicionário com tuplos e listas.',
      gen: function (r, fmt) {
        var a = r.int(1, 4), b = r.int(5, 8), c = r.int(10, 15);
        if (fmt === 'traceback') {
          var codeTb = [
            't = (' + a + ', [' + b + ', ' + c + '])',
            't[1].append(99)',
            'print(len(t[1]))',
            't[1] = [' + b + ', ' + c + ', 99]'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [
              { t: h.errLabel('TypeError', 2), tag: 'TU-3' },
              { t: h.noErrText('3'), tag: 'TU-3' }
            ],
            why: 'Na linha 2, t[1].append(99) funciona porque altera o interior da lista mutável referenciada por t[1] (sem mudar qual é o objeto na posição 1 do tuplo). Mas na linha 4, t[1] = ... tenta substituir a referência na posição 1 do tuplo, lançando TypeError.'
          };
        }
        var code = [
          't = (' + a + ', [' + b + ', ' + c + '])',
          'd = {(' + a + ', 0): t[1]}',
          't[1].append(99)',
          'print(t, len(d[(' + a + ', 0)]))'
        ];
        var ds = [
          { t: '(' + a + ', [' + b + ', ' + c + ', 99]) 2', tag: 'LI-3' },
          { t: h.errText('TypeError'), tag: 'TU-3' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: ds,
          why: 't[1] é uma lista mutável, que também ficou associada à chave (' + a + ', 0) do dicionário d. Quando t[1].append(99) altera essa lista no lugar, t passa a mostrar (' + a + ', [' + b + ', ' + c + ', 99]) e d[(' + a + ', 0)] (que referencia a mesma lista) passa a ter comprimento 3.'
        };
      }
    },
    {
      id: 'col.conversoes.list_tuple_dict_zip', cat: 'colecoes', concept: 'col-metodos-mem', level: 2,
      formats: ['mc', 'output'],
      desc: 'Conversões entre tuplos, listas e dicionários com list(), tuple(), dict(), zip() e sorted().',
      gen: function (r, fmt) {
        var sk = r.int(0, 1), code, d = [], why;
        if (sk === 0) {
          code = [
            'd = {' + q1('b') + ': 20, ' + q1('a') + ': 10}',
            't_chaves = tuple(d)',
            'l_vals = list(d.values())',
            'l_ord = sorted(d)',
            'print(t_chaves, l_vals, l_ord)'
          ];
          d.push({ t: "(('b', 20), ('a', 10)) [20, 10] ['a', 'b']", tag: 'CO-6' });
          d.push({ t: "('b', 'a') [20, 10] ('a', 'b')", tag: 'CO-6' });
          why = 'tuple(d) extrai as chaves pela ordem de inserção num tuplo ((\'b\', \'a\')); list(d.values()) cria uma lista com os valores ([20, 10]); e sorted(d) devolve sempre uma lista com as chaves ordenadas ([\'a\', \'b\']).';
        } else {
          var v1 = r.int(10, 30), v2 = r.int(40, 60);
          code = [
            'chaves = (' + q1('x') + ', ' + q1('y') + ')',
            'valores = [' + v1 + ', ' + v2 + ']',
            'd = dict(zip(chaves, valores))',
            'pares = list(d.items())',
            'print(d[' + q1('y') + '], pares[0])'
          ];
          d.push({ t: v2 + " ['x', " + v1 + ']', tag: 'CO-6' });
          why = 'zip(chaves, valores) emparelha (\'x\', ' + v1 + ') e (\'y\', ' + v2 + '), que dict(...) transforma no dicionário {\'x\': ' + v1 + ', \'y\': ' + v2 + '}. d.items() devolve os pares como tuplos (chave, valor), logo pares[0] é (\'x\', ' + v1 + ').';
        }
        return { prompt: ph(r, fmt), code: code, distractors: d, why: why };
      }
    },
    {
      id: 'col.metodos.comparacao', cat: 'colecoes', concept: 'col-metodos-mem', level: 2,
      formats: ['mc', 'output', 'traceback'],
      desc: 'Comparação prática de métodos e instruções (pop, del, append, get) entre tuple, list e dict.',
      gen: function (r, fmt) {
        var a = r.int(10, 20), b = r.int(30, 40), c = r.int(50, 60);
        if (fmt === 'traceback') {
          var codeTb = [
            'L = [' + a + ', ' + b + ']',
            't = (' + a + ', ' + b + ')',
            'L.append(' + c + ')',
            't.append(' + c + ')'
          ];
          return {
            prompt: ph(r, 'traceback'), code: codeTb,
            distractors: [
              { t: h.errLabel('TypeError', 4), tag: 'TU-3' },
              { t: h.noErrText(''), tag: 'TU-3' }
            ],
            why: 'As listas têm o método append, mas os tuplos são imutáveis e não possuem o método append: tentar chamar t.append(' + c + ') na linha 4 lança AttributeError (\'tuple\' object has no attribute \'append\').'
          };
        }
        var code = [
          'L = [' + a + ', ' + b + ', ' + c + ']',
          'd = {0: ' + a + ', 1: ' + b + ', 2: ' + c + '}',
          'x = L.pop(0)',
          'y = d.pop(0)',
          'print(x == y, L[0], 0 in d)'
        ];
        var ds = [
          { t: 'True ' + b + ' True', tag: 'CO-2' },
          { t: 'True ' + a + ' False', tag: 'CO-2' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: ds,
          why: 'Na lista L, L.pop(0) remove o elemento da posição 0 (' + a + ') e os restantes elementos recuam uma posição, pelo que o novo L[0] passa a ser ' + b + '. No dicionário d, d.pop(0) remove a chave 0 (devolvendo também ' + a + '), pelo que a chave 0 deixa de existir em d (0 in d é False).'
        };
      }
    },
    {
      id: 'col.compreensao.lista_vs_dict', cat: 'colecoes', concept: 'col-metodos-mem', level: 3,
      formats: ['mc', 'output', 'reverse'],
      desc: 'Comparação entre listas por compreensão [...], dicionários por compreensão {k: v ...} e tuple(...).',
      gen: function (r, fmt) {
        if (fmt === 'reverse') {
          var codeRev = [
            'palavras = (' + q1('sol') + ', ' + q1('mar') + ')',
            'print({p: len(p) for p in palavras})'
          ];
          var tgt = txt(codeRev);
          return {
            prompt: ph(r, 'reverse'), code: codeRev,
            choices: keepDiff([
              { t: ['palavras = (' + q1('sol') + ', ' + q1('mar') + ')', 'print([(p, len(p)) for p in palavras])'], tag: 'CO-4' },
              { t: ['palavras = (' + q1('sol') + ', ' + q1('mar') + ')', 'print({len(p): p for p in palavras})'], tag: 'DI-8' },
              { t: ['palavras = (' + q1('sol') + ', ' + q1('mar') + ')', 'print([len(p) for p in palavras])'], tag: 'CO-4' }
            ], tgt),
            why: 'Com chavetas e dois pontos {p: len(p) for p in palavras} constrói-se um dicionário que mapeia cada palavra ao seu comprimento. Nota que {len(p): p ...} ficaria só com 1 chave (3), porque ambas têm comprimento 3!'
          };
        }
        var w1 = r.pick(['sol', 'lua', 'mar']), w2 = r.pick(['casa', 'gato', 'bola']), w3 = r.pick(['rio', 'ceu', 'paz']);
        var code = [
          't = (' + q1(w1) + ', ' + q1(w2) + ', ' + q1(w3) + ')',
          'L = [len(p) for p in t]',
          'd = {len(p): p for p in t}',
          'print(len(L), len(d), d[3])'
        ];
        var ds = [
          { t: '3 3 ' + w1, tag: 'DI-8' },
          { t: '3 2 ' + w1, tag: 'DI-8' }
        ];
        return {
          prompt: ph(r, fmt), code: code, distractors: ds,
          why: 'A lista por compreensão L guarda os 3 comprimentos [3, 4, 3] (permitindo valores repetidos, len(L) é 3). Já no dicionário por compreensão d = {len(p): p for p in t}, as chaves são únicas: a chave 3 recebe primeiro ' + q1(w1) + ' e depois é sobrescrita por ' + q1(w3) + ', ficando len(d) igual a 2 e d[3] igual a ' + q1(w3) + '.'
        };
      }
    },
    {
      id: 'col.pratica.parsons_papel', cat: 'colecoes', concept: 'col-metodos-mem', level: 3,
      formats: ['parsons', 'self'],
      desc: 'Construção de funções que combinam tuplos, listas e dicionários.',
      gen: function (r, fmt) {
        var sk = r.int(0, 1), sp;
        if (sk === 0) {
          var sol = [
            'def agrupa_comprimentos(palavras):',
            '    d = {}',
            '    for p in palavras:',
            '        n = len(p)',
            '        d.setdefault(n, []).append(p)',
            '    return d'
          ];
          sp = {
            prompt: 'Organiza a função agrupa_comprimentos(palavras), que recebe um tuplo ou lista de strings e devolve um dicionário onde cada chave é o comprimento n e cada valor é a lista das palavras com esse comprimento.',
            code: sol,
            parsons: {
              distractors: [
                { of: 4, text: 'd.get(n, []).append(p)', tag: 'DI-2' },
                { of: 1, text: 'd = []', tag: 'CO-4' }
              ],
              indentTag: 'AC-3',
              test: ['print(agrupa_comprimentos((' + q1('sol') + ', ' + q1('casa') + ', ' + q1('mar') + ')))']
            },
            checklist: [
              'Criar um dicionário vazio d = {} antes do ciclo',
              'Para cada palavra p, calcular n = len(p)',
              'Usar d.setdefault(n, []).append(p) (ou if n not in d: d[n] = []) para juntar à lista desse comprimento',
              'Devolver o dicionário d no final'
            ],
            why: 'd.setdefault(n, []) garante que a chave n fica associada a uma lista no dicionário d e devolve essa lista; de seguida .append(p) acrescenta a palavra p no lugar (d.get(n, []) não guardaria a lista nova no dicionário!).'
          };
        } else {
          var sol2 = [
            'def pares_ordenados(d):',
            '    lista = list(d.items())',
            '    lista.sort()',
            '    return tuple(lista)'
          ];
          sp = {
            prompt: 'Organiza a função pares_ordenados(d), que recebe um dicionário d e devolve um tuplo com os pares (chave, valor) ordenados por chave.',
            code: sol2,
            parsons: {
              distractors: [
                { of: 1, text: 'lista = list(d)', tag: 'CO-6' },
                { of: 2, text: 'lista = lista.sort()', tag: 'LI-1' }
              ],
              indentTag: 'IF-5',
              test: ['print(pares_ordenados({' + q1('b') + ': 2, ' + q1('a') + ': 1}))']
            },
            checklist: [
              'Extrair os pares (chave, valor) com d.items()',
              'Ordenar os pares (com list.sort() ou sorted(d.items()))',
              'Converter para tuplo com tuple(...) e devolver com return'
            ],
            why: 'd.items() obtém os tuplos (chave, valor) (list(d) daria só as chaves); lista.sort() ordena a lista in-place (sem atribuir o seu retorno None!) e tuple(lista) converte o resultado final para tuplo.'
          };
        }
        if (fmt === 'self') {
          sp.prompt = sp.prompt.replace('Organiza', 'Escreve à mão');
          sp.sol = sp.code; delete sp.code; delete sp.parsons;
        }
        return sp;
      }
    },

    // =====================================================================
    // 4. INTEGRAÇÃO COM BUG, ORDER E PAPEL (Listas, Dicionários e Coleções)
    // =====================================================================
    {
      id: 'bug.colecoes.erros_comuns', cat: 'bug', concept: 'erro-exec', level: 2,
      formats: ['bug', 'traceback'],
      desc: 'Erros frequentes em listas, tuplos e dicionários (L = L.append, chave mutável, d[k] vs d.get).',
      gen: function (r, fmt) {
        var sk = r.int(0, 2);
        if (sk === 0) {
          var code0 = [
            'valores = [10, 20]',
            'valores = valores.append(30)',
            'print(len(valores))'
          ];
          if (fmt === 'bug') {
            return {
              prompt: 'Este programa devia juntar 30 à lista e mostrar o novo comprimento (3), mas falha com TypeError na linha 3. Em que linha está a causa do erro?',
              code: code0,
              bug: { line: 1, fix: 'valores.append(30)' },
              why: 'valores.append(30) altera a lista in-place e devolve None. Ao fazer valores = valores.append(30) na linha 2, valores passa a ser None, causando TypeError em len(valores).'
            };
          }
          return {
            prompt: ph(r, 'traceback'), code: code0,
            distractors: [{ t: h.noErrText('3'), tag: 'LI-1' }],
            why: 'Na linha 2, valores.append(30) devolve None e guarda-o em valores; na linha 3, len(None) lança TypeError.'
          };
        } else if (sk === 1) {
          var code1 = [
            'd = {' + q1('a') + ': 1, ' + q1('b') + ': 2}',
            'for k in [' + q1('a') + ', ' + q1('c') + ']:',
            '    d[k] = d[k] + 1',
            'print(d)'
          ];
          if (fmt === 'bug') {
            return {
              prompt: 'Este programa devia somar 1 à contagem de cada letra (criando a chave com 1 se ainda não existir), mas para com KeyError. Em que linha está o erro?',
              code: code1,
              bug: { line: 2, fix: '    d[k] = d.get(k, 0) + 1' },
              why: 'Quando k é \'c\', a chave \'c\' ainda não existe em d, pelo que d[k] à direita do = lança KeyError. Para inicializar a 0 quando a chave não existe, usa-se d.get(k, 0) + 1.'
            };
          }
          return {
            prompt: ph(r, 'traceback'), code: code1,
            distractors: [{ t: h.noErrText("{'a': 2, 'b': 2, 'c': 1}"), tag: 'DI-3' }],
            why: 'Na segunda volta do ciclo (k = \'c\'), d[\'c\'] na linha 3 tenta ler uma chave inexistente e lança KeyError.'
          };
        } else {
          var code2 = [
            'ponto = [0, 0]',
            'mapa = {ponto: ' + q1('origem') + '}',
            'print(mapa[ponto])'
          ];
          if (fmt === 'bug') {
            return {
              prompt: 'Este programa devia associar as coordenadas (0, 0) a \'origem\' num dicionário, mas falha com TypeError. Em que linha está a causa do erro?',
              code: code2,
              bug: { line: 0, fix: 'ponto = (0, 0)' },
              why: 'Uma lista [0, 0] é mutável e não pode servir de chave num dicionário (TypeError: unhashable type: \'list\'). Para usar coordenadas como chave, ponto tem de ser um tuplo imutável: ponto = (0, 0).'
            };
          }
          return {
            prompt: ph(r, 'traceback'), code: code2,
            distractors: [{ t: h.noErrText('origem'), tag: 'DI-4' }],
            why: 'Na linha 2, tentar criar um dicionário com a lista ponto como chave lança TypeError: unhashable type: \'list\'.'
          };
        }
      }
    },
    {
      id: 'order.colecoes.frequencias', cat: 'order', concept: 'bloco', level: 2,
      formats: ['parsons'],
      desc: 'Ordenar código de funções com listas e dicionários.',
      gen: function (r) {
        var sk = r.int(0, 1);
        if (sk === 0) {
          return {
            prompt: 'Ordena as linhas para definir a função filtra_pares(L), que recebe uma lista de inteiros e devolve uma nova lista apenas com os números pares, pela mesma ordem.',
            code: [
              'def filtra_pares(L):',
              '    res = []',
              '    for x in L:',
              '        if x % 2 == 0:',
              '            res.append(x)',
              '    return res'
            ],
            parsons: {
              distractors: [
                { of: 4, text: 'res = res.append(x)', tag: 'LI-1' }
              ],
              indentTag: 'AC-3',
              test: ['print(filtra_pares([1, 4, 5, 8]))']
            },
            why: 'O acumulador começa na lista vazia res = [], dentro do if usa-se res.append(x) (sem reatribuir a res!) e o return res fica fora do ciclo for.'
          };
        }
        return {
          prompt: 'Ordena as linhas para definir a função inverte_dicio(d), que recebe um dicionário d (com valores únicos e imutáveis) e devolve um novo dicionário com as chaves e os valores trocados.',
          code: [
            'def inverte_dicio(d):',
            '    novo = {}',
            '    for c, v in d.items():',
            '        novo[v] = c',
            '    return novo'
          ],
          parsons: {
            distractors: [
              { of: 2, text: 'for c, v in d:', tag: 'DI-5' }
            ],
            indentTag: 'AC-3',
            test: ['print(inverte_dicio({' + q1('a') + ': 1, ' + q1('b') + ': 2}))']
          },
          why: 'Para percorrer simultaneamente as chaves e os valores de d é obrigatório usar d.items() (for c, v in d: daria erro ao tentar desempacotar uma só chave em duas variáveis).'
        };
      }
    },
    {
      id: 'papel.colecoes.funcoes', cat: 'papel', concept: 'papel-func', level: 2,
      formats: ['self'], variants: 3,
      desc: 'Escrita à mão de funções envolvendo listas, tuplos e dicionários.',
      gen: function (r) {
        var Q = [
          {
            p: 'Escreve à mão a função complemento_adn(adn), que recebe uma string adn (composta por \'A\', \'T\', \'C\', \'G\') e devolve a cadeia complementar usando um dicionário de mapeamento (A↔T, C↔G), como nos slides de Dicionários.',
            sol: [
              'def complemento_adn(adn):',
              "    mapa = {'A': 'T', 'T': 'A', 'C': 'G', 'G': 'C'}",
              "    res = ''",
              '    for car in adn:',
              '        res += mapa[car]',
              '    return res'
            ],
            chk: [
              'Dicionário mapa com os 4 pares chave: valor entre chavetas {}',
              'Acumulador res inicializado como string vazia \'\' antes do ciclo',
              'Acesso ao dicionário por chave mapa[car] dentro do ciclo',
              'return res fora do ciclo'
            ],
            w: 'O dicionário mapa permite traduzir cada base em tempo constante com mapa[car], acumulando o carácter complementar em res.'
          },
          {
            p: 'Escreve à mão a função conta_ocorrencias(seq), que recebe uma sequência (string, tuplo ou lista de elementos imutáveis) e devolve um dicionário com a contagem de ocorrências de cada elemento.',
            sol: [
              'def conta_ocorrencias(seq):',
              '    counts = {}',
              '    for elem in seq:',
              '        counts[elem] = counts.get(elem, 0) + 1',
              '    return counts'
            ],
            chk: [
              'Inicializar counts = {} antes do ciclo',
              'Percorrer os elementos com for elem in seq:',
              'Atualizar counts[elem] usando counts.get(elem, 0) + 1 (ou if elem not in counts:)',
              'Devolver counts após o ciclo'
            ],
            w: 'Padrão acumulador em dicionário: counts.get(elem, 0) devolve 0 se elem ainda não for chave de counts, ou a contagem atual caso já exista.'
          },
          {
            p: 'Escreve à mão a função chaves_com_valor(d, alvo), que recebe um dicionário d e um valor alvo, e devolve uma lista ordenada com todas as chaves de d cujo valor associado é igual a alvo.',
            sol: [
              'def chaves_com_valor(d, alvo):',
              '    res = []',
              '    for c, v in d.items():',
              '        if v == alvo:',
              '            res.append(c)',
              '    res.sort()',
              '    return res'
            ],
            chk: [
              'Percorrer pares chave, valor com for c, v in d.items(): (ou for c in d: com d[c] == alvo)',
              'Juntar a chave c à lista com res.append(c)',
              'Ordenar a lista com res.sort() ou devolver sorted(res)',
              'Devolver a lista com return fora do ciclo'
            ],
            w: 'Percorre-se d.items() para testar o valor v == alvo, guarda-se a chave c numa lista e ordena-se antes de devolver.'
          }
        ];
        var x = r.pick(Q);
        return { prompt: x.p, sol: x.sol, checklist: x.chk, why: x.w };
      }
    }
  ]);
})();
