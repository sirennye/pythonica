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

  // ---------- helpers for the T1 and T4 sub-world packs ----------
  // One question from a bank of { q, a, d: [[text, tag]], w }.
  function fromBank(r, Q) {
    var x = r.pick(Q), ch = [{ t: x.a, ok: true }];
    for (var i = 0; i < x.d.length; i++) ch.push({ t: x.d[i][0], tag: x.d[i][1] });
    return { prompt: x.q, code: x.code || null, choices: ch, why: x.w };
  }
  function num(v) { return v % 1 === 0 ? String(v) : String(Math.round(v * 10) / 10); }
  var POLY = { 3: 'triângulo', 5: 'pentágono', 6: 'hexágono', 8: 'octógono', 9: 'eneágono', 10: 'decágono' };

  GEN.register([
    // =====================================================================
    // T1 · Pensamento computacional e algoritmos
    // =====================================================================
    {
      id: 'teoria.pensamento.cenarios', cat: 'teoria', concept: 'pensamento', level: 1,
      formats: ['concept'], variants: 10,
      desc: 'Decomposição, abstração, reconhecimento de padrões e algoritmos aplicados a situações concretas (TE-1, PA-3).',
      gen: function (r) {
        var nm = r.pick(['A Ana', 'O Rui', 'A Inês', 'O Tiago', 'A Marta']);
        var T = [['Decomposição', 'TE-1'], ['Abstração', 'TE-1'], ['Reconhecimento de padrões', 'TE-1'], ['Algoritmo', '']];
        function terms(ok) { var d = []; for (var i = 0; i < T.length; i++) if (T[i][0] !== ok) d.push(T[i]); return d; }
        return fromBank(r, [
          { q: nm + ' vai organizar uma festa e divide a tarefa em escolher a data, fazer a lista de convidados e tratar da comida. Que técnica está a usar?', a: 'Decomposição', d: terms('Decomposição'),
            w: 'Dividir um problema grande em subproblemas mais pequenos, que se resolvem um de cada vez, é decompor.' },
          { q: 'O mapa do metro mostra só as estações e as ligações entre elas, sem ruas nem distâncias reais. Isto é um exemplo de…', a: 'Abstração', d: terms('Abstração'),
            w: 'Abstrair é ficar só com a informação que interessa para o objetivo (aqui, como ir de uma estação a outra) e ignorar o resto.' },
          { q: nm + ' repara que calcular a média das notas de três turmas diferentes segue sempre os mesmos passos, só mudam os valores. Isto é…', a: 'Reconhecimento de padrões', d: terms('Reconhecimento de padrões'),
            w: 'Reconhecer padrões é ver que problemas diferentes têm a mesma estrutura, o que permite reutilizar a mesma solução (por exemplo, uma função).' },
          { q: 'Uma receita com passos numerados, que termina sempre e não deixa dúvidas sobre o que fazer em cada passo, é um exemplo de…', a: 'Algoritmo', d: terms('Algoritmo'),
            w: 'Um algoritmo é uma sequência finita de passos bem definidos que resolve um problema.' },
          { q: 'Num jogo de xadrez em computador, cada peça é guardada só pelo tipo e pela posição, sem o material ou o peso da peça real. Que técnica é esta?', a: 'Abstração', d: terms('Abstração'),
            w: 'Guardar apenas os dados relevantes para o jogo (tipo e posição) e descartar os pormenores físicos é abstração.' },
          { q: 'Qual destas características NÃO é obrigatória num algoritmo?', a: 'Estar escrito numa linguagem de programação',
            d: [['Ter um número finito de passos', ''], ['Cada passo estar bem definido, sem ambiguidade', ''], ['Terminar e produzir um resultado', '']],
            w: 'Um algoritmo pode ser descrito em português, em pseudocódigo ou num fluxograma. O que é obrigatório é ser finito, não ambíguo e terminar.' },
          { q: 'Antes de escrever código, descrever a solução em passos em português (pseudocódigo) serve sobretudo para…', a: 'Pensar no algoritmo sem se preocupar com a sintaxe da linguagem',
            d: [['Fazer o programa correr mais depressa', ''], ['Evitar ter de testar o programa', 'PA-3'], ['Substituir o interpretador de Python', 'TE-2']],
            w: 'O pseudocódigo separa o raciocínio (o algoritmo) dos pormenores da linguagem. Depois ainda é preciso escrever o código e testá-lo.' },
          { q: 'Qual é a ordem mais sensata para resolver um problema de programação?', a: 'Perceber o problema, desenhar o algoritmo, escrever o código e testar',
            d: [['Escrever o código, testar e só depois perceber o problema', ''], ['Desenhar o algoritmo, testar e depois perceber o problema', ''], ['Testar, escrever o código e desenhar o algoritmo no fim', '']],
            w: 'Só se consegue desenhar uma solução depois de perceber o problema; o código implementa o algoritmo e os testes confirmam que está certo.' },
          { q: 'Uma função dá o resultado certo para o exemplo do enunciado, mas falha noutros valores. Ela está correta?', a: 'Não: tem de funcionar para todas as entradas válidas',
            d: [['Sim, porque o exemplo do enunciado deu certo', 'PA-3'], ['Sim, desde que não dê erro de sintaxe', ''], ['Só se for curta', '']],
            w: 'Um exemplo não prova que o algoritmo está certo. Testa vários casos, incluindo os limites (0, valores negativos, strings vazias).' },
          { q: nm + ' quer calcular o troco numa máquina de venda e pensa primeiro em «quantas moedas de 2 €», depois «de 1 €», e assim por diante. Cada uma destas perguntas é…', a: 'Um subproblema obtido por decomposição',
            d: [['Uma abstração do problema', 'TE-1'], ['Um padrão sem relação com o problema', 'TE-1'], ['Um erro de sintaxe', '']],
            w: 'Dividir «calcular o troco» em perguntas mais pequenas, uma por moeda, é decomposição.' }
        ]);
      }
    },
    {
      id: 'teoria.ident.validos', cat: 'teoria', concept: 'ident', level: 1,
      formats: ['concept'],
      desc: 'Regras dos identificadores: começar por letra ou _, sem espaços, hífens ou símbolos, e sem palavras reservadas (VA-9).',
      gen: function (r) {
        var OK = ['nota_final', '_total', 'x2', 'idadeAluno', 'media3', 'contador', 'soma_total', 'valor_max', '_tmp', 'N', 'lado2', 'num_alunos'];
        var BAD = [
          ['2x', 'começa por um algarismo', ''], ['3lados', 'começa por um algarismo', ''], ['nota final', 'tem um espaço', ''], ['nota-final', 'tem um hífen, que Python lê como o operador menos', ''],
          ['for', 'é uma palavra reservada', 'VA-9'], ['while', 'é uma palavra reservada', 'VA-9'], ['if', 'é uma palavra reservada', 'VA-9'], ['def', 'é uma palavra reservada', 'VA-9'],
          ['True', 'é uma palavra reservada', 'VA-9'], ['valor$', 'tem o símbolo $', ''], ['total!', 'tem o símbolo !', ''], ['return', 'é uma palavra reservada', 'VA-9']
        ];
        var good = r.shuffle(OK), bad = r.shuffle(BAD), ch = [], why;
        var rules = 'Um identificador começa por uma letra ou _, continua com letras, algarismos ou _, e não pode ser uma palavra reservada.';
        if (r.chance(0.5)) {
          ch.push({ t: good[0], ok: true });
          for (var i = 0; i < 3; i++) ch.push({ t: bad[i][0], tag: bad[i][2] });
          why = rules + ' ' + good[0] + ' cumpre as regras; ' + bad[0][0] + ' ' + bad[0][1] + ', ' + bad[1][0] + ' ' + bad[1][1] + ' e ' + bad[2][0] + ' ' + bad[2][1] + '.';
          return { prompt: 'Qual destes nomes pode ser usado como nome de variável em Python?', code: null, choices: ch, why: why };
        }
        ch.push({ t: bad[0][0], ok: true });
        for (var j = 0; j < 3; j++) ch.push({ t: good[j], tag: '' });
        why = rules + ' ' + bad[0][0] + ' não pode ser usado porque ' + bad[0][1] + '. Os outros (' + good.slice(0, 3).join(', ') + ') são válidos.';
        return { prompt: 'Qual destes nomes NÃO pode ser usado como nome de variável em Python?', code: null, choices: ch, why: why };
      }
    },
    {
      id: 'teoria.interp.instrucoes', cat: 'teoria', concept: 'interp', level: 1,
      formats: ['concept'], variants: 7,
      desc: 'Interpretador, tipos de instrução (atribuição, controlo, entrada e saída), pass e quando os erros aparecem (TE-2, TE-6, TE-7, ER-3).',
      gen: function (r) {
        var x = r.name('num'), k = r.int(2, 9);
        return fromBank(r, [
          { q: 'Como é que o Python executa um programa?', a: 'O interpretador lê e executa as instruções uma de cada vez, pela ordem',
            d: [['É compilado para código máquina e só depois corre', 'TE-2'], ['Executa todas as linhas ao mesmo tempo', 'VA-5'], ['Executa primeiro as funções e depois o resto', '']],
            w: 'Python é interpretado: as instruções correm uma a uma, de cima para baixo (salvo quando o controlo de fluxo manda saltar ou repetir).' },
          { q: 'Qual destas instruções altera o valor de uma variável?', a: x + ' = ' + x + ' + ' + k,
            d: [['if ' + x + ' > ' + k + ':', 'TE-7'], ['print(' + x + ' + ' + k + ')', ''], [x + ' == ' + k, 'TE-7']],
            w: 'Só a atribuição (=) muda o valor guardado. Uma condição ou um == apenas calcula True ou False, e print só mostra.' },
          { q: 'O que faz a instrução pass?', a: 'Nada: ocupa o lugar de um bloco que ainda está vazio',
            d: [['Salta para a volta seguinte do ciclo', 'TE-6'], ['Termina o programa', 'TE-6'], ['Passa o valor para a função seguinte', '']],
            w: 'pass não faz nada. Serve para um bloco (de um if, def ou ciclo) que tem de existir mas ainda não tem instruções.' },
          { q: 'A linha 5 de um programa tem uma divisão por zero. O que acontece às linhas 1 a 4?', a: 'Correm normalmente; o erro só aparece quando a linha 5 é executada',
            d: [['Nenhuma corre: o erro é detetado antes de o programa começar', 'ER-3'], ['Correm, mas sem mostrar nada', ''], ['O Python ignora a linha 5 e continua', '']],
            w: 'Erros de execução (como ZeroDivisionError) só aparecem quando a linha corre, por isso o que está antes já foi executado.' },
          { q: 'A linha 5 de um programa tem um erro de sintaxe (falta um parêntesis). O que acontece às linhas 1 a 4?', a: 'Nenhuma corre: o programa inteiro é verificado antes de começar',
            d: [['Correm normalmente e só depois aparece o erro', 'ER-3'], ['Correm, e a linha 5 é ignorada', ''], ['Só corre a linha 1', '']],
            w: 'Antes de executar, o interpretador lê o ficheiro todo; um SyntaxError impede que qualquer linha corra.' },
          { q: 'Na instrução if ' + x + ' > ' + k + ':, o que acontece ao valor de ' + x + '?', a: 'Nada: a condição só é avaliada para True ou False',
            d: [['Passa a ser maior do que ' + k, 'TE-7'], ['Passa a valer ' + k, 'TE-7'], ['Passa a valer True', '']],
            w: 'Uma condição compara valores mas não os altera. Para mudar ' + x + ' é preciso uma atribuição.' },
          { q: 'while, if e for são instruções de que tipo?', a: 'De controlo de fluxo: decidem que instruções correm e quantas vezes',
            d: [['De atribuição', ''], ['De entrada de dados', ''], ['Funções do módulo math', '']],
            w: 'As instruções de controlo de fluxo escolhem (if) ou repetem (while, for) blocos de código; não guardam valores nem leem dados.' }
        ]);
      }
    },
    {
      id: 'teoria.objeto.identidade', cat: 'teoria', concept: 'objeto', level: 2,
      formats: ['concept'], variants: 5,
      desc: 'Objetos com identidade, tipo e valor; == e is; tipos imutáveis; métodos que devolvem objetos novos (TE-3, ST-5, TU-3).',
      gen: function (r) {
        var w = r.pick(['gato', 'mesa', 'barco', 'livro']), a = r.int(1, 9), b = r.int(10, 30);
        return fromBank(r, [
          { q: 'Todos os objetos em Python têm…', a: 'Identidade, tipo e valor',
            d: [['Só valor', ''], ['Tipo e valor, mas só as variáveis têm identidade', 'TE-3'], ['Nome, tipo e tamanho', '']],
            w: 'Cada objeto tem uma identidade (que id() mostra), um tipo (que type() mostra) e um valor.' },
          { q: 'Qual é a diferença entre == e is?', a: '== compara os valores; is verifica se são o mesmo objeto',
            d: [['São sinónimos', 'TE-3'], ['== compara a identidade e is compara os valores', 'TE-3'], ['is só funciona com números', '']],
            w: 'a == b pergunta se os valores são iguais; a is b pergunta se os dois nomes apontam para o mesmo objeto (mesma identidade).' },
          { q: 'Depois de a = (' + a + ', ' + b + ') e b = a, quanto vale a is b?', a: 'True: os dois nomes apontam para o mesmo tuplo',
            d: [['False: são duas variáveis diferentes', 'TE-3'], ['Dá erro, porque is só compara números', ''], ['(' + a + ', ' + b + ')', '']],
            w: 'b = a não copia o tuplo: faz o nome b apontar para o mesmo objeto, por isso a is b é True.' },
          { q: 'Quais destes tipos são imutáveis (o objeto não pode ser alterado depois de criado)?', a: 'int, float, str e tuple',
            d: [['Só int e float; as strings mudam letra a letra', 'ST-6'], ['Nenhum: qualquer objeto pode ser alterado', 'TU-3'], ['Só tuple', '']],
            w: 'Números, strings e tuplos são imutáveis: «alterar» uma variável destes tipos cria um objeto novo e muda o nome para ele.' },
          { q: 'Depois de s = ' + "'" + w + "'" + ' e s.upper(), quanto vale s?', a: "'" + w + "': o método devolveu uma string nova, que não foi guardada",
            d: [["'" + w.toUpperCase() + "'", 'ST-5'], ['None', ''], ['Dá erro, porque as strings são imutáveis', 'ST-6']],
            w: 'As strings são imutáveis, por isso upper() não muda s: devolve uma string nova. Para a guardar seria preciso s = s.upper().' }
        ]);
      }
    },

    // =====================================================================
    // T4 · math, random e turtle
    // =====================================================================
    {
      id: 'turtle.math.float', cat: 'turtle', concept: 'math-float', level: 2,
      formats: ['mc', 'output'], variants: 6,
      desc: 'Funções do módulo math: sqrt e pow devolvem float, floor e ceil com negativos, trigonometria em radianos, pi (MO-4, MO-5, AR-2).',
      gen: function (r) {
        var k = r.int(0, 5), imp = r.pick([['import math', 'math.'], ['import math as m', 'm.']]), p = imp[1], x = r.name('num');
        if (k === 0) {
          var sq = r.pick([4, 9, 16, 25, 36, 49, 64, 81, 100]);
          return { code: [imp[0], x + ' = ' + sq, 'print(' + p + 'sqrt(' + x + '))'], distractors: [{ t: String(Math.sqrt(sq)), tag: 'MO-4' }],
            why: 'sqrt devolve sempre um float, mesmo quando a raiz é exata: ' + p + 'sqrt(' + sq + ') mostra ' + Math.sqrt(sq) + '.0.' };
        }
        if (k === 1) {
          var v = r.int(1, 9) + 0.5;
          return { code: [imp[0], x + ' = -' + v, 'print(' + p + 'floor(' + x + '), ' + p + 'ceil(' + x + '))'],
            distractors: [{ t: '-' + Math.floor(v) + ' -' + Math.floor(v), tag: 'AR-2' }, { t: '-' + Math.ceil(v) + ' -' + Math.ceil(v), tag: '' }, { t: '-' + Math.floor(v) + ' -' + Math.ceil(v), tag: 'AR-2' }],
            why: 'floor arredonda para baixo (para menos infinito) e ceil para cima: com -' + v + ', floor dá -' + Math.ceil(v) + ' e ceil dá -' + Math.floor(v) + '.' };
        }
        if (k === 2) {
          var b = r.int(2, 5), e = r.int(2, 4);
          return { code: [imp[0], 'print(' + p + 'pow(' + b + ', ' + e + '))'], distractors: [{ t: String(Math.pow(b, e)), tag: 'MO-4' }, { t: String(b * e) + '.0', tag: '' }],
            why: p + 'pow devolve sempre float: ' + p + 'pow(' + b + ', ' + e + ') mostra ' + Math.pow(b, e) + '.0. (O operador ' + b + ' ** ' + e + ' é que daria o int ' + Math.pow(b, e) + '.)' };
        }
        if (k === 3) {
          return { code: [imp[0], 'print(' + p + 'sin(0), ' + p + 'cos(0))'], distractors: [{ t: '0 1', tag: 'MO-4' }, { t: '1.0 0.0', tag: '' }],
            why: 'As funções trigonométricas do math trabalham em radianos e devolvem float: sin(0) é 0.0 e cos(0) é 1.0.' };
        }
        if (k === 4) {
          var d = r.pick([1, 2, 3]);
          return { code: [imp[0], 'print(round(' + p + 'pi, ' + d + '))'], distractors: [{ t: '3', tag: '' }, { t: (3.14159).toFixed(d + 1), tag: '' }],
            why: p + 'pi vale 3.141592653589793; round(…, ' + d + ') deixa ' + d + ' casa' + (d > 1 ? 's' : '') + ' decimal' + (d > 1 ? 'is' : '') + ': ' + (Math.round(Math.PI * Math.pow(10, d)) / Math.pow(10, d)) + '.' };
        }
        var sq2 = r.pick([4, 9, 16, 25]), mul = r.int(2, 4);
        return { code: [imp[0], x + ' = ' + p + 'sqrt(' + sq2 + ') * ' + mul, 'print(' + x + ', type(' + x + ') == float)'], distractors: [{ t: (Math.sqrt(sq2) * mul) + ' False', tag: 'MO-4' }],
          why: p + 'sqrt devolve float, e um float vezes um int continua float: ' + x + ' vale ' + (Math.sqrt(sq2) * mul) + '.0.' };
      }
    },
    {
      id: 'turtle.random.limites', cat: 'turtle', concept: 'random', level: 2,
      formats: ['concept'], variants: 5,
      desc: 'random.randint inclui os dois extremos; random.random, random.choice e simulação de um dado (MO-3, RG-1).',
      gen: function (r) {
        var a = r.int(1, 5), b = a + r.int(3, 10), f = r.pick([6, 8, 10, 12, 20]), v = r.name('num');
        return fromBank(r, [
          { q: 'Que valores pode mostrar print(random.randint(' + a + ', ' + b + '))?', a: 'Qualquer inteiro de ' + a + ' a ' + b + ', incluindo o ' + a + ' e o ' + b,
            d: [['Qualquer inteiro de ' + a + ' a ' + (b - 1) + ': o ' + b + ' fica de fora, como no range', 'MO-3'], ['Qualquer número real entre ' + a + ' e ' + b, ''], ['Qualquer inteiro de ' + (a + 1) + ' a ' + (b - 1), '']],
            w: 'Ao contrário do range, randint(a, b) inclui os dois extremos: pode devolver ' + a + ', ' + b + ' ou qualquer inteiro entre eles.' },
          { q: 'Qual destas linhas simula um dado de ' + f + ' faces (valores de 1 a ' + f + ')?', a: v + ' = random.randint(1, ' + f + ')',
            d: [[v + ' = random.randint(1, ' + (f + 1) + ')', 'MO-3'], [v + ' = random.randint(0, ' + f + ')', 'RG-2'], [v + ' = random.randint(1, ' + (f - 1) + ')', 'RG-1']],
            w: 'randint inclui os extremos, por isso randint(1, ' + f + ') dá exatamente os valores de 1 a ' + f + '.' },
          { q: 'O que devolve random.random()?', a: 'Um float maior ou igual a 0 e menor do que 1',
            d: [['Um inteiro, 0 ou 1', ''], ['Um float entre 0 e 1, incluindo o 1', 'MO-3'], ['Um inteiro aleatório sem limites', '']],
            w: 'random.random() devolve um float no intervalo [0, 1): pode dar 0.0, mas nunca 1.0.' },
          { q: 'Com t = (' + a + ', ' + b + ', ' + (a + b) + '), o que faz random.choice(t)?', a: 'Devolve um dos elementos de t, escolhido ao acaso',
            d: [['Baralha os elementos de t', 'TU-3'], ['Devolve um índice ao acaso entre 0 e 2', ''], ['Devolve um inteiro ao acaso entre ' + a + ' e ' + (a + b), '']],
            w: 'choice escolhe um elemento da sequência. Não altera t (os tuplos são imutáveis) nem devolve índices.' },
          { q: 'Depois de ' + v + ' = random.randint(' + a + ', ' + b + '), qual destas condições é sempre verdadeira?', a: v + ' >= ' + a + ' and ' + v + ' <= ' + b,
            d: [[v + ' >= ' + a + ' and ' + v + ' < ' + b, 'MO-3'], [v + ' > ' + a + ' and ' + v + ' < ' + b, ''], [v + ' == ' + a + ' or ' + v + ' == ' + b, '']],
            w: 'randint(' + a + ', ' + b + ') pode devolver os dois extremos, por isso só ' + a + ' <= ' + v + ' <= ' + b + ' é garantido.' }
        ]);
      }
    },
    {
      id: 'turtle.cmds.estado', cat: 'turtle', concept: 'turtle', level: 2,
      formats: ['concept'],
      desc: 'Simular comandos turtle (forward, left, right) e indicar a posição e a direção finais (MO-6).',
      gen: function (r) {
        var t = r.pick(['t', 'tart', 'caneta']), n = r.int(3, 5), cmds = [], code = ['import turtle', t + ' = turtle.Turtle()'], i;
        for (i = 0; i < n; i++) {
          if (i % 2 === 0) cmds.push(['forward', r.pick([50, 100, 150])]);
          else cmds.push([r.pick(['left', 'right']), r.pick([90, 90, 180, 45])]);
        }
        if (cmds[cmds.length - 1][0] === 'forward' && r.chance(0.5)) cmds.push([r.pick(['left', 'right']), 90]);
        for (i = 0; i < cmds.length; i++) code.push(t + '.' + cmds[i][0] + '(' + cmds[i][1] + ')');
        var ok = h.turtleText(h.turtle(cmds)), seen = {}, ch = [{ t: ok, ok: true }];
        seen[ok] = 1;
        function add(st, tag) { var s = h.turtleText(st); if (!seen[s]) { seen[s] = 1; ch.push({ t: s, tag: tag }); } }
        add(h.turtle(cmds, { swapTurns: true }), 'MO-6');
        var end = h.turtle(cmds);
        add({ x: end.x, y: end.y, h: (end.h + 90) % 360 }, '');
        add({ x: end.y, y: end.x, h: end.h }, '');
        add({ x: -end.x, y: end.y, h: (end.h + 180) % 360 }, '');
        add({ x: end.x, y: -end.y, h: (360 - end.h) % 360 }, '');
        return {
          prompt: 'A tartaruga começa em (0, 0), virada para a direita (0°). Os ângulos contam no sentido contrário ao dos ponteiros do relógio (90° é para cima). Depois deste código, onde fica e para onde aponta?',
          code: code, choices: ch.slice(0, 4),
          why: 'left roda no sentido contrário ao dos ponteiros (soma ao ângulo) e right no sentido dos ponteiros (subtrai). forward anda na direção atual. Seguindo os comandos um a um, a tartaruga acaba em ' + ok + '.'
        };
      }
    },
    {
      id: 'turtle.poligono.angulo', cat: 'turtle', concept: 'turtle', level: 2,
      formats: ['concept'],
      desc: 'Ângulo externo de um polígono regular (360 / n) e figura desenhada por um ciclo turtle (MO-7).',
      gen: function (r) {
        var n = r.pick([3, 5, 6, 8, 9, 10]), t = r.pick(['t', 'tart']), lado = r.pick([50, 80, 100]), ext = 360 / n, inn = 180 - ext;
        if (r.chance(0.5)) {
          return {
            prompt: 'Para desenhar um ' + POLY[n] + ' regular, que valor deve ficar no lugar de ___?',
            code: ['import turtle', t + ' = turtle.Turtle()', 'for i in range(' + n + '):', '    ' + t + '.forward(' + lado + ')', '    ' + t + '.left(___)'],
            choices: [{ t: (ext % 1 === 0 ? String(ext) : '360 / ' + n), ok: true }, { t: num(inn), tag: 'MO-7' }, { t: '360', tag: '' }, { t: String(n * 10), tag: '' }],
            why: 'Em cada vértice a tartaruga roda o ângulo externo, 360 / ' + n + ' = ' + num(ext) + '°, para dar uma volta completa ao fim de ' + n + ' lados. O ângulo interno (' + num(inn) + '°) não fecha a figura.'
          };
        }
        var other = r.shuffle([3, 5, 6, 8, 9, 10].filter(function (m) { return m !== n; }));
        return {
          prompt: 'Que figura desenha este código?',
          code: ['import turtle', t + ' = turtle.Turtle()', 'for i in range(' + n + '):', '    ' + t + '.forward(' + lado + ')', '    ' + t + '.left(' + (ext % 1 === 0 ? String(ext) : '360 / ' + n) + ')'],
          choices: [{ t: 'Um ' + POLY[n] + ' regular', ok: true }, { t: 'Um ' + POLY[other[0]] + ' regular', tag: 'MO-7' }, { t: 'Um ' + POLY[other[1]] + ' regular', tag: '' }, { t: 'Uma linha reta', tag: '' }],
          why: 'O ciclo repete ' + n + ' vezes «avança e roda ' + num(ext) + '°». Como ' + n + ' × ' + num(ext) + ' = 360, a tartaruga fecha um ' + POLY[n] + ' regular.'
        };
      }
    },
    {
      id: 'turtle.imports.formas', cat: 'turtle', concept: 'imports', level: 1,
      formats: ['mc', 'traceback'], variants: 8,
      desc: 'import math, import math as m, from math import f e from math import *: que nomes ficam definidos (MO-1, MO-2).',
      gen: function (r, fmt) {
        var fn = r.pick([['sqrt', r.pick([16, 25, 36, 49])], ['floor', r.pick(['2.7', '5.5', '8.9'])], ['ceil', r.pick(['2.1', '4.3', '7.6'])]]);
        var S = [
          { imp: 'import math', ok: 'math.' + fn[0], bad: fn[0], tag: 'MO-1', why: 'import math só cria o nome math; as funções usam-se com o prefixo: math.' + fn[0] + '.' },
          { imp: 'import math as m', ok: 'm.' + fn[0], bad: 'math.' + fn[0], tag: 'MO-2', why: 'import math as m cria só o nome m; o nome math não fica definido.' },
          { imp: 'from math import ' + fn[0], ok: fn[0], bad: 'math.' + fn[0], tag: 'MO-2', why: 'from math import ' + fn[0] + ' traz só a função ' + fn[0] + '; o nome math não fica definido.' },
          { imp: 'from math import *', ok: fn[0], bad: 'math.' + fn[0], tag: 'MO-2', why: 'from math import * traz todas as funções sem prefixo, mas não cria o nome math.' }
        ];
        var s = r.pick(S), err = fmt === 'traceback' || r.chance(0.4), x = r.name('num');
        var call = (err ? s.bad : s.ok) + '(' + x + ')', good = s.ok + '(' + x + ')';
        var res = h.run([s.imp, x + ' = ' + fn[1], 'print(' + good + ')']);
        return {
          code: [s.imp, x + ' = ' + fn[1], 'print(' + call + ')'],
          distractors: err ? [{ t: h.noErrText(res.text), tag: s.tag }] : [{ t: h.errText('NameError'), tag: s.tag === 'MO-1' ? 'MO-2' : 'MO-1' }],
          why: s.why + (err ? ' Por isso ' + call + ' dá NameError na linha 3.' : ' Por isso ' + call + ' funciona e mostra ' + res.text + '.')
        };
      }
    }
  ]);
})();
