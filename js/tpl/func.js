// Pacote de templates: funções (definição, parâmetros, escopo, retorno e valores por omissão).
(function () {
  'use strict';
  var h = GEN.h;

  var PH = {
    mc: ['O que aparece no ecrã?', 'Qual é o valor final impresso no ecrã?', 'Ao correr este código, o que fica escrito no ecrã?'],
    output: ['Escreve exatamente o número ou texto que aparece no ecrã.', 'Escreve o resultado deste programa, tal e qual.']
  };
  function ph(r, fmt) { var a = PH[fmt]; return a ? r.pick(a) : undefined; }

  GEN.register([
    // =====================================================================
    // FUNÇÕES: Escopo, valores por omissão e chamadas aninhadas (Questão 6 e variantes)
    // =====================================================================
    {
      id: 'func.scope.defaults', cat: 'func', concept: 'scope', level: 3,
      formats: ['mc', 'output'],
      desc: 'Funções aninhadas, parâmetros por omissão e variáveis locais vs globais (Questão 6 do exame e variantes).',
      gen: function (r, fmt) {
        var x = r.name('num');
        var f = 'f', g = 'g';
        // Initial value: 10 (the exact question) or variants
        var initX = r.pick([10, 8, 12, 6, 14]);
        var d = 2; // default parameter
        var arg = r.pick([3, 4, 2]);

        var code = [
          x + ' = ' + initX,
          'def ' + f + '(' + x + ', y=' + d + '):',
          '    ' + x + ' = ' + x + ' * y',
          '    return ' + x + ' - y',
          '',
          'def ' + g + '(y):',
          '    return ' + f + '(y, ' + x + ')',
          '',
          'res = ' + g + '(' + arg + ') + ' + x,
          'print(res)'
        ];

        // Trace evaluation:
        // Inside g(arg): returns f(arg, initX)
        // Inside f(x=arg, y=initX):
        // local_x = arg * initX
        // return local_x - initX = arg * initX - initX
        // res = (arg * initX - initX) + initX = arg * initX
        var rightRes = (arg * initX - initX) + initX;
        // Distractor 1: used default y=d instead of passing global x
        var defRes = (arg * d - d) + initX;
        // Distractor 2: forgetting + x at the end
        var noAdd = arg * initX - initX;
        // Distractor 3: thinking local x mutates global x
        var mutRes = (arg * initX - initX) + (arg * initX);

        var distractors = [
          { t: String(defRes), tag: 'FN-14' },
          { t: String(noAdd), tag: 'FN-13' },
          { t: String(mutRes), tag: 'FN-9' }
        ];

        var why = 'Simulação passo a passo da execução:\n' +
          '1. ' + x + ' = ' + initX + ' é uma variável global.\n' +
          '2. ' + g + '(' + arg + ') chama ' + f + '(y, ' + x + '), ou seja, ' + f + '(' + arg + ', ' + initX + '). O valor por omissão y=' + d + ' é substituído pelo argumento ' + initX + '.\n' +
          '3. Dentro de ' + f + '(' + arg + ', ' + initX + '), o parâmetro local ' + x + ' passa a valer ' + arg + ' * ' + initX + ' = ' + (arg * initX) + '. O return devolve ' + (arg * initX) + ' - ' + initX + ' = ' + (arg * initX - initX) + '. A variável global ' + x + ' mantém-se inalterada (' + initX + ').\n' +
          '4. Assim, ' + g + '(' + arg + ') devolve ' + (arg * initX - initX) + '.\n' +
          '5. Finalmente, res = ' + (arg * initX - initX) + ' + ' + initX + ' = ' + rightRes + '.';

        return {
          code: code,
          distractors: distractors,
          prompt: ph(r, fmt),
          why: why
        };
      }
    },

    // =====================================================================
    // FUNÇÕES: Parâmetros posicionais vs nomes dos argumentos (FN-8)
    // =====================================================================
    {
      id: 'func.args.pos', cat: 'func', concept: 'func-args', level: 2,
      formats: ['mc', 'output'],
      desc: 'Associação de argumentos a parâmetros por posição e não pelo nome (FN-8).',
      gen: function (r, fmt) {
        var f = r.name('func');
        var va = r.int(1, 4), vb = r.int(5, 9);
        var code = [
          'def ' + f + '(a, b):',
          '    return a - b',
          '',
          'b, a = ' + va + ', ' + vb,
          'print(' + f + '(b, a))'
        ];
        var right = va - vb; // b (first arg) goes to a; a (second arg) goes to b
        var wrongNamed = vb - va; // if thought passed by name
        var distractors = [
          { t: String(wrongNamed), tag: 'FN-8' },
          { t: String(va + vb), tag: '' },
          { t: String(vb), tag: '' }
        ];
        var why = 'Em Python, os argumentos são associados aos parâmetros pela posição (ordem): o primeiro argumento passado (b = ' + va + ') vai para o primeiro parâmetro (a), e o segundo (a = ' + vb + ') vai para o segundo parâmetro (b). Portanto, calcula-se ' + va + ' - ' + vb + ' = ' + right + '.';
        return {
          code: code,
          distractors: distractors,
          prompt: ph(r, fmt),
          why: why
        };
      }
    },

    // =====================================================================
    // FUNÇÕES: return vs print e None (FN-2, FN-11)
    // =====================================================================
    {
      id: 'func.retnone.print', cat: 'func', concept: 'retnone', level: 2,
      formats: ['mc', 'output'],
      desc: 'Diferença entre print e return; funções sem return devolvem None (FN-2, FN-11).',
      gen: function (r, fmt) {
        var f = r.name('func'), x = r.name('num'), y = r.name('num');
        var k = r.int(2, 5), n = r.int(2, 8);
        var code = [
          'def ' + f + '(' + x + '):',
          '    print(' + x + ' * ' + k + ')',
          '',
          y + ' = ' + f + '(' + n + ')',
          'print(' + y + ')'
        ];
        var printed = n * k;
        var right = printed + '\nNone';
        var distractors = [
          { t: printed + '\n' + printed, tag: 'FN-2' },
          { t: String(printed), tag: 'FN-12' },
          { t: printed + '\n0', tag: 'FN-11' }
        ];
        var why = 'A função mostra ' + printed + ' com print, mas como não contém nenhuma instrução return, devolve automaticamente None. Por isso, a variável ' + y + ' recebe None e a segunda linha de print mostra None.';
        return {
          code: code,
          distractors: distractors,
          prompt: ph(r, fmt),
          why: why
        };
      }
    },

    // =====================================================================
    // FUNÇÕES: Chamadas encadeadas e ordem de avaliação (FN-4, FN-5)
    // =====================================================================
    {
      id: 'func.call.nested', cat: 'func', concept: 'func-def', level: 2,
      formats: ['mc', 'output'],
      desc: 'Chamadas de funções aninhadas f(g(x)) e ordem de avaliação dos argumentos (FN-4, FN-5).',
      gen: function (r, fmt) {
        var g = 'g', f = 'f';
        var m = r.int(2, 4), add = r.int(1, 3), k = r.int(2, 5);
        var code = [
          'def ' + g + '(n):',
          '    return n * ' + m,
          '',
          'def ' + f + '(n):',
          '    return ' + g + '(n) + ' + add,
          '',
          'print(' + f + '(' + k + '), ' + g + '(' + k + '))'
        ];
        var g_val = k * m;
        var f_val = g_val + add;
        var right = f_val + ' ' + g_val;
        var distractors = [
          { t: f_val + ' ' + f_val, tag: 'FN-4' },
          { t: g_val + ' ' + f_val, tag: 'FN-5' },
          { t: String(f_val), tag: 'FN-12' }
        ];
        var why = 'f(' + k + ') calcula g(' + k + ') (' + (k * m) + ') + ' + add + ' = ' + f_val + '. Depois g(' + k + ') calcula ' + (k * m) + ' = ' + g_val + '. O print mostra ambos separados por espaço: ' + right + '.';
        return {
          code: code,
          distractors: distractors,
          prompt: ph(r, fmt),
          why: why
        };
      }
    }
  ]);
})();
