// Pacote de templates: conceitos teóricos, ciclos fixos vs variáveis, espaços de nomes e imports (teoria e turtle).
(function () {
  'use strict';
  var h = GEN.h;

  GEN.register([
    // =====================================================================
    // TEORIA: Tipos escalares (Questão 1 e variantes)
    // =====================================================================
    {
      id: 'teoria.tipos.escalares', cat: 'teoria', concept: 'objeto', level: 1,
      formats: ['concept'], variants: 5,
      desc: 'Características teóricas dos tipos de dados escalares: int, float, bool e complex (TE-3, TE-5, TY-6).',
      gen: function (r) {
        var Q = [
          // Variante 0: Questão 1 original do exame
          {
            q: 'Em Python, os tipos int, float, bool e complex representam objetos simples (escalares ou não decomponíveis). Qual das seguintes afirmações descreve corretamente uma característica teórica destes tipos de dados?',
            a: 'O tipo bool funciona como um subtipo de int nas operações aritméticas.',
            d: [
              ['O tipo float representa números reais com precisão decimal sempre exata.', 'TY-6'],
              ['O tipo complex armazena a parte real e a imaginária como valores inteiros.', 'TE-3'],
              ['O tipo int tem um limite reduzido de valores possíveis para armazenar.', 'TE-5']
            ],
            w: 'O tipo bool é implementado em Python como um subtipo de int: True comporta-se aritmeticamente como 1 e False como 0 (por exemplo, True + 1 dá 2). O tipo float usa precisão finita em vírgula flutuante (IEEE 754, não sendo sempre decimal exato); complex guarda a parte real e imaginária como float; e int em Python 3 tem precisão arbitrária (limitada apenas pela memória disponível).'
          },
          // Variante 1: Foco no tipo float e precisão finita IEEE 754
          {
            q: 'Relativamente ao tipo float (números de vírgula flutuante) em Python, qual das seguintes afirmações descreve corretamente uma propriedade teórica deste tipo de dados?',
            a: 'O tipo float representa aproximações binárias de números reais segundo a norma IEEE 754, podendo ocorrer pequenos erros de arredondamento como 0.1 + 0.2 != 0.3.',
            d: [
              ['O tipo float representa números reais com precisão decimal sempre exata e infinita.', 'TY-6'],
              ['A divisão real (/) entre dois inteiros devolve sempre int quando a divisão é exata.', 'AR-1'],
              ['O tipo float só permite armazenar números positivos.', '']
            ],
            w: 'Em computação e em Python, os valores float seguem a norma IEEE 754 de 64 bits em base 2. Como certas frações decimais finitas (como 0.1) não têm representação binária finita, ocorrem pequenas imprecisões decimais.'
          },
          // Variante 2: Foco no tipo int e precisão arbitrária
          {
            q: 'Em Python 3, relativamente à capacidade e ao armazenamento do tipo int, qual das seguintes afirmações está correta?',
            a: 'O tipo int tem precisão arbitrária, sendo a sua dimensão máxima limitada unicamente pela memória RAM disponível no computador.',
            d: [
              ['O tipo int está estritamente limitado a inteiros de 32 bits (máximo 2147483647).', 'TE-5'],
              ['Qualquer cálculo aritmético entre inteiros que ultrapasse 64 bits resulta em OverflowError.', 'TE-5'],
              ['O tipo int não permite representar valores negativos sem o módulo math.', '']
            ],
            w: 'Em Python 3, o tipo int suporta precisão arbitrária: não existe limite fixo de 32 ou 64 bits para inteiros, permitindo manipular números com centenas de algarismos sem ocorrer overflow de tamanho.'
          },
          // Variante 3: Foco no comportamento do tipo bool em operações aritméticas
          {
            q: 'Em Python, como se comporta o tipo bool quando utilizado em operações aritméticas (como soma ou multiplicação)?',
            a: 'Como bool herda de int, True equivale ao valor numérico 1 e False ao valor numérico 0 (por exemplo, True + True resulta em 2).',
            d: [
              ['A expressão True + 1 lança imediatamente TypeError por misturar tipos incompatíveis.', 'TY-4'],
              ['Qualquer operação aritmética entre booleanos produz obrigatoriamente um valor booleano.', ''],
              ['A expressão False * 10 resulta em False e não no número inteiro 0.', '']
            ],
            w: 'Em Python, `issubclass(bool, int)` é True. True e False comportam-se como os inteiros 1 e 0 nas expressões aritméticas.'
          },
          // Variante 4: Classificação de tipos escalares (simples) vs compostos
          {
            q: 'Em Python, os tipos de dados dividem-se em escalares (simples / indivisíveis) e estruturados (sequências / coleções). Qual das seguintes opções contém apenas tipos escalares?',
            a: 'int, float, bool e complex.',
            d: [
              ['int, float, str e tuple.', 'TE-5'],
              ['bool, float, list e dict.', 'TE-5'],
              ['int, bool, range e str.', 'TE-5']
            ],
            w: 'Tipos escalares representam um único valor atómico e não contêm outros elementos acessíveis por índice: int, float, bool e complex. Já str, tuple, list, range e dict são tipos compostos (estruturas de dados ou coleções).'
          }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },

    // =====================================================================
    // TEORIA: Ciclo fixo vs ciclo variável (Questão 2 e variantes)
    // =====================================================================
    {
      id: 'teoria.ciclos.fixo_var', cat: 'teoria', concept: 'interp', level: 1,
      formats: ['concept'], variants: 4,
      desc: 'Diferença teórica entre ciclos fixos (for) e variáveis (while), controlo de fluxo e terminação (WH-1, WH-4, WH-5).',
      gen: function (r) {
        var Q = [
          // Variante 0: Questão 2 original do exame
          {
            q: 'Qual é a principal diferença teórica entre um ciclo fixo e um ciclo variável em Python?',
            a: 'O ciclo fixo itera sobre uma sequência ou iterável cujo conjunto de elementos está determinado à entrada do ciclo, enquanto o ciclo variável repete a execução enquanto uma condição lógica for avaliada como verdadeira, não sendo o número de iterações conhecido à partida.',
            d: [
              ['O ciclo fixo permite a utilização das instruções de controlo break e continue, enquanto o ciclo variável apenas permite o uso de break.', 'WH-4'],
              ['O ciclo variável percorre obrigatoriamente os elementos de uma sequência predefinida, enquanto o ciclo fixo depende de uma condição booleana desconhecida à partida.', 'WH-1'],
              ['Um ciclo fixo nunca pode ser interrompido antes de percorrer todos os elementos do iterável, ao contrário do ciclo variável.', 'WH-5']
            ],
            w: 'O ciclo fixo (for) itera sobre uma sequência ou iterável determinado à entrada (como um range, string ou tuplo). O ciclo variável (while) depende de uma condição lógica cujo número de voltas não é predeterminado. Ambos aceitam as instruções break e continue.'
          },
          // Variante 1: Instruções break e continue em ambos os ciclos
          {
            q: 'Relativamente às instruções de controlo break e continue em ciclos for (fixos) e while (variáveis) em Python, qual das seguintes afirmações é verdadeira?',
            a: 'Tanto o ciclo for como o ciclo while suportam as instruções break (que interrompe o ciclo imediatamente) e continue (que avança para a iteração seguinte).',
            d: [
              ['A instrução break só pode ser utilizada em ciclos while, originando SyntaxError quando colocada dentro de um for.', 'WH-4'],
              ['A instrução continue só é permitida em ciclos for, não tendo efeito em ciclos while.', 'WH-5'],
              ['Nenhum ciclo fixo pode ser interrompido antes de percorrer todos os elementos do iterável.', 'WH-5']
            ],
            w: 'As instruções de controlo break e continue têm exatamente o mesmo comportamento em ciclos for e while: break sai imediatamente do ciclo mais interior, e continue interrompe a volta atual e avança para a próxima.'
          },
          // Variante 2: Quando preferir while a for
          {
            q: 'Em que situação de programação é mandatório escolher um ciclo variável (while) em vez de um ciclo fixo (for) em Python?',
            a: 'Quando a condição de paragem depende de acontecimentos dinâmicos cujo número de iterações não se conhece antecipadamente (por exemplo, ler valores do utilizador até ser introduzido um número negativo).',
            d: [
              ['Sempre que for necessário percorrer cada carácter de uma string.', ''],
              ['Apenas quando o número exato de repetições é conhecido antes de iniciar o ciclo.', ''],
              ['Porque o ciclo for foi descontinuado nas versões modernas de Python.', '']
            ],
            w: 'Quando se conhece antecipadamente o conjunto de elementos a percorrer (uma string, um tuplo ou um range(n)), usa-se for. Quando o número de iterações é indeterminado e depende de uma condição lógica avaliada a cada volta, usa-se while.'
          },
          // Variante 3: Terminação e ciclos infinitos
          {
            q: 'Do ponto de vista da terminação e correção de programas, qual das seguintes afirmações distingue um ciclo for sobre uma sequência finita de um ciclo while?',
            a: 'Um ciclo for sobre uma sequência finita tem garantia de terminação (desde que o corpo não bloqueie), ao passo que um ciclo while pode entrar em ciclo infinito se a sua condição lógica nunca se tornar falsa.',
            d: [
              ['Um ciclo while termina sempre automaticamente ao fim de 1000 passos para evitar bloqueios do computador.', 'WH-2'],
              ['Tanto o ciclo for como o ciclo while têm garantia absoluta de que nunca entram em ciclo infinito.', 'WH-1'],
              ['Um ciclo for nunca termina se não contiver uma instrução break explícita.', 'WH-4']
            ],
            w: 'Como uma sequência finita esgota os seus elementos, o for termina naturalmente após o último elemento. Num ciclo while, se as instruções do corpo não alterarem as variáveis da condição no sentido de a tornar falsa, o ciclo continuará a executar indefinidamente.'
          }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },

    // =====================================================================
    // TEORIA: Importação de módulos, namespaces e condicionais (Questão 4 e variantes)
    // =====================================================================
    {
      id: 'teoria.modulos.namespaces', cat: 'teoria', concept: 'imports', level: 1,
      formats: ['concept'], variants: 4,
      desc: 'Importação de módulos, preservação do espaço de nomes e avaliação booleana de objetos em condicionais (MO-1, MO-2, BO-7).',
      gen: function (r) {
        var Q = [
          // Variante 0: Questão 4 original do exame
          {
            q: 'Relativamente à importação de módulos e ao comportamento das instruções de controlo sobre diferentes tipos de objetos em Python, selecione a opção correta:',
            a: 'A instrução import math preserva o espaço de nomes atual exigindo o prefixo math. para aceder às respetivas funções e constantes.',
            d: [
              ['Ao executar apenas import math, todas as funções do módulo ficam diretamente acessíveis pelo seu nome simples.', 'MO-1'],
              ['Numa instrução de controlo condicional, apenas expressões que produzam explicitamente o tipo bool (True ou False) são aceites.', 'BO-7'],
              ['A instrução from math import * mantém os nomes isolados num espaço de nomes próprio, evitando que variáveis já existentes no programa sejam substituídas destrutivamente por funções do módulo com o mesmo nome.', 'MO-2']
            ],
            w: 'A instrução `import math` traz o identificador `math` para o espaço de nomes, exigindo `math.sqrt()` para evitar conflitos de nomes. A instrução `from math import *` polui o espaço de nomes local e pode sobrescrever variáveis já existentes. E as instruções condicionais (`if`, `while`) aceitam qualquer tipo de objeto (avaliando se é truthy ou falsy).'
          },
          // Variante 1: Avaliação de valores truthy e falsy em instruções condicionais
          {
            q: 'Em Python, relativamente ao uso de diferentes tipos de objetos numa instrução condicional (como if x:), qual das afirmações é verdadeira?',
            a: "Qualquer tipo de objeto pode ser usado numa condição: valores nulos ou vazios (como 0, 0.0, '', (), [] e None) são avaliados como False (falsy), e valores não vazios são avaliados como True (truthy).",
            d: [
              ['Apenas expressões que produzam estritamente o tipo bool (True ou False) são aceites; qualquer outro tipo lança TypeError.', 'BO-7'],
              ["A string 'False' é avaliada como False numa instrução condicional if texto:.", 'BO-7'],
              ['O número inteiro 0 é avaliado como True numa condição if n:.', '']
            ],
            w: "Em Python existe o conceito de truthy/falsy: qualquer objeto pode ser testado num `if`. Valores vazios ou zero avaliam para False. Valores com elementos (incluindo a string `'False'`, que não é vazia) avaliam para True."
          },
          // Variante 2: Porque from math import * é má prática
          {
            q: 'Porque é que o uso da instrução from math import * é desaconselhado nas boas práticas de programação em Python?',
            a: 'Porque importa dezenas de identificadores diretamente para o espaço de nomes atual, arriscando substituir destrutivamente variáveis locais com o mesmo nome e dificultando saber a origem de cada função.',
            d: [
              ['Porque a instrução com asterisco (*) foi removida de Python 3 e gera SyntaxError.', ''],
              ['Porque impede o uso de funções trigonométricas como sin e cos.', 'MO-5'],
              ['Porque torna o programa dez vezes mais lento ao compilar novamente o módulo math.', '']
            ],
            w: '`from modulo import *` descarrega todos os nomes públicos do módulo no espaço de nomes atual. Se o programa já tiver uma variável chamada `sin` ou `pi`, ela será substituída sem aviso, provocando erros difíceis de detetar.'
          },
          // Variante 3: Importação com alias (import math as m)
          {
            q: 'Considere a instrução de importação import math as m. De que modo ficam acessíveis as funções do módulo no programa?',
            a: 'Exclusivamente através do alias m. (como m.sqrt(16)), deixando o identificador original math indefinido no espaço de nomes atual.',
            d: [
              ['Tanto m.sqrt(16) como math.sqrt(16) ficam acessíveis em simultâneo.', 'MO-2'],
              ['Apenas diretamente pelo nome simples sqrt(16) sem qualquer prefixo.', 'MO-1'],
              ['A palavra-chave as só é válida com ficheiros abertos por with, gerando erro de sintaxe.', '']
            ],
            w: 'Ao usar `import math as m`, o módulo fica associado unicamente ao nome `m`. O identificador `math` não é criado no espaço de nomes atual, pelo que tentar aceder a `math.sqrt()` resultaria em NameError.'
          }
        ];
        var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
        for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
        return { prompt: x.q, code: null, choices: ch, why: x.w };
      }
    },

    // =====================================================================
    // TURTLE / MATH: Importação com alias e NameError (Questão 8 e variantes)
    // =====================================================================
    {
      id: 'turtle.import.alias', cat: 'turtle', concept: 'imports', level: 2,
      formats: ['concept'], variants: 6,
      desc: 'Instruções from ... import ... as ..., identificadores definidos no namespace e NameError (MO-1, MO-2).',
      gen: function (r) {
        var pairs = [
          // Variante 0: Questão 8 original do exame
          { mod: 'math', fn1: 'sqrt', as1: 'raiz', arg1: '10', fn2: 'floor', arg2: '10.5' },
          { mod: 'math', fn1: 'ceil', as1: 'teto', arg1: '4.2', fn2: 'sqrt', arg2: '16' },
          { mod: 'math', fn1: 'sin', as1: 'seno', arg1: '0', fn2: 'cos', arg2: '0' },
          { mod: 'math', fn1: 'floor', as1: 'piso', arg1: '3.9', fn2: 'ceil', arg2: '2.1' },
          { mod: 'math', fn1: 'fabs', as1: 'absoluto', arg1: '-5', fn2: 'sqrt', arg2: '25' },
          { mod: 'math', fn1: 'gcd', as1: 'mdc', arg1: '12, 18', fn2: 'sqrt', arg2: '9' }
        ];
        var p = r.pick(pairs);
        var prompt = 'Suponha que um programa em Python contém apenas a seguinte instrução de importação no início do ficheiro:\n\n' +
          'from ' + p.mod + ' import ' + p.fn1 + ' as ' + p.as1 + ', ' + p.fn2 + '\n\n' +
          'Qual das seguintes expressões é avaliada sem gerar um erro?';
        var ok = p.as1 + '(' + p.arg1 + ') + ' + p.fn2 + '(' + p.arg2 + ')';
        var d1 = p.as1 + '(' + p.arg1 + ') + ' + p.mod + '.' + p.fn2 + '(' + p.arg2 + ')';
        var d2 = p.fn1 + '(' + p.arg1 + ') + ' + p.fn2 + '(' + p.arg2 + ')';
        var d3 = p.fn1 + '(' + p.arg1 + ') + ' + p.mod + '.' + p.fn2 + '(' + p.arg2 + ')';
        var choices = [
          { t: ok, ok: true },
          { t: d1, tag: 'MO-2' },
          { t: d2, tag: 'MO-1' },
          { t: d3, tag: 'MO-2' }
        ];
        var why = 'A instrução `from ' + p.mod + ' import ' + p.fn1 + ' as ' + p.as1 + ', ' + p.fn2 + '` traz apenas dois nomes para o espaço de nomes atual: `' + p.as1 + '` (o alias dado a ' + p.fn1 + ') e `' + p.fn2 + '` (o nome original). O identificador `' + p.fn1 + '` não foi importado com o seu nome original (dá NameError), e o módulo `' + p.mod + '` em si não foi importado como objeto (tentar `' + p.mod + '.' + p.fn2 + '` dá NameError: name \'' + p.mod + '\' is not defined). Apenas a expressão `' + ok + '` corre sem qualquer erro.';
        return {
          prompt: prompt,
          code: null,
          choices: choices,
          why: why
        };
      }
    }
  ]);
})();
