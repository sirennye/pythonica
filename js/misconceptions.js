// Catálogo de conceções erradas (etiquetas), conceitos com pré-requisitos e cartões de feedback em quatro tempos.
var MISC = (function () {
  'use strict';

  var CATS = ['teoria', 'expr', 'tipos', 'cond', 'range', 'str', 'tup', 'listas', 'dict', 'colecoes', 'func', 'turtle', 'fich', 'missao', 'bug', 'order', 'papel'];

  // ---------------------------------------------------------------------------------------------
  // Concepts: id -> { id, cat, label, tip, prereq, level }. Labels/tips of ids shared with
  // report.js are kept word for word so the cumulative report reads the same.
  var CONCEPTS = {};
  var CONCEPT_ORDER = [];
  function C(id, cat, level, prereq, label, tip) {
    CONCEPTS[id] = { id: id, cat: cat, label: label, tip: tip, prereq: prereq, level: level };
    CONCEPT_ORDER.push(id);
  }

  // teoria
  C('pensamento', 'teoria', 1, [], 'Pensamento computacional e algoritmos', 'Associa cada termo (decomposição, abstração, reconhecimento de padrões, algoritmo) a um exemplo concreto das aulas.');
  C('interp', 'teoria', 1, [], 'Interpretador e tipos de instrução', 'Lembra-te de que o interpretador executa uma instrução de cada vez e distingue o que muda o estado (atribuições) do que controla o fluxo (if, while, for).');
  C('ident', 'teoria', 1, [], 'Identificadores válidos', 'Revê as regras: começa por letra ou _, sem espaços nem palavras reservadas.');
  C('objeto', 'teoria', 2, ['type'], 'Objetos: identidade, valor e tipo', 'Para cada objeto, pergunta qual é o tipo, qual é o valor e se pode ser alterado; == compara valores e is compara identidade.');
  // expr
  C('atrib', 'expr', 1, [], 'Atribuição e valor das variáveis', 'Lê = como «passa a valer»: calcula o lado direito, guarda no nome à esquerda e atualiza a tabela de variáveis.');
  C('augassign', 'expr', 1, ['atrib'], 'Atribuição aumentada (+=, *=)', 'Traça uma tabela de variáveis e atualiza-a linha a linha.');
  C('divreal', 'expr', 1, [], 'Divisão real (/) devolve float', 'Sempre que vês /, o resultado é float, mesmo quando a divisão é exata.');
  C('divmod', 'expr', 2, ['divreal'], 'Divisão inteira e resto (// e %)', 'Faz exemplos com números negativos e positivos de // e % até o resultado ser automático.');
  C('prec', 'expr', 2, ['divreal'], 'Precedência de operadores', 'Avalia as expressões à mão, passo a passo, marcando a ordem: **, * / // %, + -, comparações, not, and, or.');
  C('bool', 'expr', 2, ['prec'], 'Expressões booleanas (and, or, not)', 'Pratica tabelas de verdade e lembra-te da ordem not, and, or.');
  C('print', 'expr', 1, [], 'print: separadores, end e aspas', 'Conta os espaços: cada vírgula no print dá um espaço, e as strings aparecem sem aspas.');
  // tipos
  C('type', 'tipos', 1, [], 'Tipos de dados e type()', 'Para cada expressão, escreve o tipo do resultado antes de calcular o valor.');
  C('conv', 'tipos', 2, ['type'], 'Conversões int(), float() e str()', 'Lembra-te: int() trunca para zero e int(input()) é obrigatório para fazer contas.');
  C('input', 'tipos', 1, ['type'], 'input() devolve sempre str', 'Sempre que vês input(), assume uma string até haver uma conversão explícita.');
  C('typeerr', 'tipos', 2, ['type', 'conv'], 'Mistura de tipos (TypeError)', 'Python não converte tipos sozinho: str + int dá erro. Identifica os tipos de cada operando.');
  C('concat', 'tipos', 2, ['type'], 'Concatenação com +', 'Com strings e tuplos, + junta; não soma.');
  // cond
  C('ifelif', 'cond', 1, ['atrib'], 'if / elif / else', 'Só o primeiro ramo verdadeiro é executado: percorre as condições pela ordem.');
  C('while', 'cond', 2, ['ifelif', 'augassign'], 'Ciclos while e condição de paragem', 'Traça o valor da variável de controlo em cada volta e verifica quando a condição falha.');
  C('breakcont', 'cond', 2, ['while'], 'break e continue', 'break sai do ciclo; continue salta só o resto da volta atual.');
  // range
  C('range-fim', 'range', 1, [], 'Limites do range (fim exclusivo)', 'Escreve a lista que o range gera antes de responder: o fim nunca entra.');
  C('rangeneg', 'range', 2, ['range-fim'], 'range com passo negativo', 'Com passo negativo, o início tem de ser maior que o fim e o fim continua exclusivo.');
  C('for-var', 'range', 2, ['range-fim'], 'Variável de controlo do for', 'Em cada volta, o for dá à variável o valor seguinte da sequência; no fim, ela fica com o último.');
  C('acum', 'range', 2, ['for-var', 'augassign'], 'Padrão acumulador', 'Inicializa antes do ciclo (0, 1, \'\' ou ()), atualiza dentro e usa depois.');
  // str
  C('index', 'str', 1, ['type'], 'Indexação e índices negativos', 'Desenha a string com os índices positivos e negativos por baixo de cada carácter.');
  C('slice', 'str', 2, ['index'], 'Fatias s[a:b]', 'Numa fatia, o início entra e o fim não. Pratica com passos e índices omitidos.');
  C('immut', 'str', 2, ['index'], 'Imutabilidade de strings e tuplos', 'Métodos como replace() devolvem um objeto novo; atribuir a s[i] dá erro.');
  C('str-metodos', 'str', 2, ['immut'], 'Métodos de string (devolvem valores novos)', 'Um método de string nunca altera a original: guarda o resultado numa variável.');
  C('strcmp', 'str', 3, ['index'], 'Comparação de strings', 'Compara carácter a carácter; maiúsculas vêm antes de minúsculas.');
  // tup
  C('tup1', 'tup', 1, ['type'], 'Tuplo de um só elemento (x,)', 'É a vírgula que cria o tuplo: (x,) é tuplo, (x) não.');
  C('unpack', 'tup', 2, ['tup1', 'atrib'], 'Desempacotamento de tuplos', 'Associa cada variável à posição correspondente do tuplo.');
  C('pack', 'tup', 3, ['unpack', 'ret-fim'], 'Vários valores no return (tuplo)', 'return a, b devolve o tuplo (a, b): conta os elementos e os parênteses do resultado.');
  // listas
  C('list-mut', 'listas', 1, ['index'], 'Mutabilidade de listas (índice e fatia)', 'Ao contrário de strings e tuplos, uma lista pode ser alterada no lugar com L[i] = x ou L[a:b] = seq sem mudar o id(L).');
  C('list-metodos', 'listas', 2, ['list-mut'], 'Métodos de listas e retorno None', 'append, extend, insert, remove, reverse e sort alteram a lista in-place e devolvem None; só pop devolve o elemento retirado, e sorted(L) devolve uma lista nova.');
  C('list-copia', 'listas', 3, ['list-mut', 'objeto'], 'Partilha de memória, cópia superficial e deepcopy', 'b = a partilha a mesma lista (aliasing); b = a[:] faz cópia superficial (listas internas continuam partilhadas); copy.deepcopy(a) copia tudo em profundidade.');
  C('list-comp', 'listas', 2, ['for-var', 'list-mut'], 'Listas por compreensão e split/join', 'Avalia [expr for x in seq if cond] passo a passo; lembra-te que s.split() devolve uma lista de strings e sep.join(L) junta-as numa string.');
  // dict
  C('dict-chaves', 'dict', 1, ['type', 'immut'], 'Dicionários: pares chave:valor e chaves imutáveis', 'O acesso faz-se por chave d[k] (nunca por posição/fatia); as chaves são únicas e de tipo imutável (int, str, tuple), enquanto os valores podem ser de qualquer tipo.');
  C('dict-metodos', 'dict', 2, ['dict-chaves'], 'Métodos de dicionários (get, setdefault, pop, update)', 'd[k] dá KeyError se k não existir, mas d.get(k, default) devolve default sem alterar d; já d.setdefault(k, default) insere k:default se k não existir.');
  C('dict-iter', 'dict', 2, ['dict-chaves', 'for-var'], 'Percorrer dicionários, contagem e compreensão', 'Iterar sobre d (ou list(d), sorted(d), k in d) atua sobre as chaves; d.values() dá os valores, d.items() dá pares (chave, valor) e d[k] = d.get(k, 0) + 1 conta ocorrências.');
  // colecoes
  C('col-mut-chaves', 'colecoes', 1, ['immut', 'list-mut', 'dict-chaves'], 'Mutabilidade e chaves válidas (tuple vs list vs dict)', 'Tuplos são imutáveis (podem ser chaves de dict); listas e dicionários são mutáveis (não podem ser chaves de dict: TypeError: unhashable type).');
  C('col-acesso-fatias', 'colecoes', 2, ['index', 'slice', 'dict-chaves'], 'Indexação, fatiamento, pertença (in) e erros', 'Tuplos e listas são sequências (acesso por posição 0..len-1, suportam fatias [a:b], dão IndexError); dicionários são mapeamentos (acesso por chave, sem fatias, in testa chaves, dão KeyError).');
  C('col-metodos-mem', 'colecoes', 3, ['list-metodos', 'list-copia', 'dict-metodos'], 'Métodos in-place vs retorno, cópias e conversões', 'Em tuplos/strings, operações criam objetos novos; em listas/dicionários, métodos como append/sort/update alteram in-place e devolvem None, enquanto + cria objeto novo.');
  // func
  C('func-def', 'func', 1, [], 'Definir e chamar funções', 'def só define; a função corre quando é chamada com parênteses, e os argumentos são calculados primeiro.');
  C('func-args', 'func', 2, ['func-def'], 'Parâmetros e argumentos (por posição)', 'Liga cada argumento ao parâmetro na mesma posição, sejam quais forem os nomes.');
  C('retnone', 'func', 2, ['func-def'], 'return vs print (None)', 'print mostra, return devolve. Uma função sem return devolve None.');
  C('ret-fim', 'func', 2, ['retnone'], 'return termina a função', 'Quando chegas a um return, a função acaba ali e o valor volta para quem a chamou.');
  C('retloop', 'func', 3, ['ret-fim', 'for-var'], 'return dentro de um ciclo', 'Um return dentro do for termina logo a função: acumula primeiro, devolve depois do ciclo.');
  C('scope', 'func', 3, ['func-args'], 'Âmbito de variáveis (local e global)', 'Variáveis criadas dentro da função só existem lá dentro.');
  C('defaults', 'func', 2, ['func-args'], 'Parâmetros por omissão', 'O valor por omissão só é usado quando a chamada não passa esse argumento.');
  // turtle
  C('imports', 'turtle', 1, [], 'Módulo math e formas de import', 'Com import math usa math.sqrt; com from math import sqrt usa só sqrt.');
  C('math-float', 'turtle', 2, ['imports', 'type'], 'Funções do math (float e radianos)', 'math.sqrt devolve float, e as funções trigonométricas do math usam radianos.');
  C('random', 'turtle', 2, ['imports', 'range-fim'], 'random.randint (limites inclusivos)', 'randint(a, b) inclui os dois extremos, ao contrário do range.');
  C('turtle', 'turtle', 1, [], 'Comandos turtle e ângulos', 'Simula os comandos com uma seta no papel e soma os ângulos com o sinal certo.');
  // bug
  // fich
  C('fich-abrir', 'fich', 1, ['type'], 'Abrir e fechar ficheiros (open, modos, close)', 'open(nome, modo) devolve um objeto ficheiro: \'r\' lê (o ficheiro tem de existir), \'w\' cria ou apaga tudo, \'a\' acrescenta no fim. Fecha sempre com close().');
  C('fich-ler', 'fich', 1, ['fich-abrir', 'str-metodos'], 'Ler: read, readline e readlines', 'read() devolve o texto todo numa string, readline() uma linha (com o \\n no fim) e readlines() uma lista de linhas. Cada leitura continua onde a anterior parou.');
  C('fich-iter', 'fich', 2, ['fich-ler', 'for-var'], 'Percorrer um ficheiro linha a linha', 'for linha in f dá uma linha de cada vez, sempre com o \\n no fim: usa strip() antes de comparar ou converter e split() para separar os campos.');
  C('fich-escrever', 'fich', 2, ['fich-abrir'], 'Escrever: write, modos w e a', 'write(s) só aceita strings, não muda de linha sozinho e devolve o número de caracteres escritos. \'w\' apaga o que lá estava; \'a\' acrescenta no fim.');
  C('fich-with', 'fich', 2, ['fich-abrir'], 'with: fechar automaticamente', 'with open(...) as f: fecha o ficheiro quando o bloco acaba, mesmo que haja um erro. Depois do bloco, f.closed é True.');
  C('fich-seek', 'fich', 3, ['fich-ler', 'fich-escrever'], 'Navegar: seek, tell, r+ e w+', 'tell() diz a posição atual e seek(n) muda-a. r+ lê e escreve a partir do início sem apagar; w+ apaga primeiro. Depois de escrever, faz seek(0) para voltar a ler.');
  C('fich-dados', 'fich', 3, ['fich-iter', 'dict-iter', 'conv'], 'Ficheiro para lista ou dicionário (e CSV)', 'Para cada linha: strip(), split(separador), converte os números com int() ou float() e guarda na estrutura. O csv.reader faz o split por vírgulas e trata as aspas.');
  C('fich-graf', 'fich', 2, ['fich-dados'], 'Visualizar dados com matplotlib', 'plt.plot(xs, ys) liga pontos com linhas, plt.bar desenha barras e plt.show() mostra a janela. xs e ys têm de ter o mesmo comprimento.');
  // missao
  C('logs', 'missao', 3, ['str-metodos', 'unpack', 'dict-iter', 'list-metodos'], 'Missão: analisador de registos', 'Parte o problema em passos pequenos: limpar cada linha (split e strip), guardar em tuplos, agrupar em dicionários e só no fim ordenar e formatar.');
  C('traceback', 'bug', 1, [], 'Ler um traceback', 'Lê de baixo para cima: o tipo de erro e a mensagem estão na última linha; só depois procura a linha indicada.');
  C('sintaxe', 'bug', 1, ['traceback'], 'Erros de sintaxe e indentação', 'Procura dois pontos, parênteses e aspas por fechar, = no lugar de == e recuos incoerentes, também na linha anterior.');
  C('erro-exec', 'bug', 2, ['traceback', 'type'], 'Erros de execução e erros lógicos', 'Associa cada erro à causa: NameError (nome), TypeError (tipo), ValueError (valor), IndexError (índice); um ciclo infinito não dá erro nenhum.');
  // order
  C('order', 'order', 1, [], 'Estrutura e indentação do código', 'Identifica primeiro o cabeçalho (def/for/if), depois o corpo indentado e por fim o return.');
  C('bloco', 'order', 2, ['order', 'for-var'], 'Blocos: dentro ou depois do ciclo', 'Decide, para cada print e return, se deve correr em cada volta ou só uma vez no fim.');
  C('sequencia', 'order', 1, ['atrib'], 'Ordem das instruções', 'Lê de cima para baixo: um nome só existe depois da linha que o cria.');
  // papel
  C('papel-sintaxe', 'papel', 1, ['sintaxe'], 'Sintaxe escrita à mão', 'Revê no fim: dois pontos, ==, True/False com maiúscula, and/or/not e recuos.');
  C('papel-func', 'papel', 2, ['func-args', 'acum', 'ret-fim'], 'Funções completas à mão', 'Usa os parâmetros, inicializa o acumulador, devolve com return e testa com um caso-limite.');

  // Old report.js ids that were renamed or merged
  var ALIAS = { range: 'range-fim', iter: 'while' };

  // ---------------------------------------------------------------------------------------------
  // Tags: id -> { id, cat, concept, titulo, crenca, regra, contraste, proximo, transfere, fonte, evid }
  //   crenca always starts with 'Achas que' (card() rewrites it as 'talvez aches que ...').
  //   Code goes between backticks; claims written as "`expr` dá `valor`" or "`código` imprime `saída`"
  //   are checked against CPython by the test suite.
  //   evid: 'lit' documented in CS-education literature, 'doc' Python docs + teaching practice,
  //         'inf' plausible but not documented in the sources gathered (teacher observation).
  var TAGS = {};
  var TAG_ORDER = [];
  function T(id, cat, concept, evid, titulo, crenca, regra, contraste, proximo, transfere, fonte) {
    TAGS[id] = {
      id: id, cat: cat, concept: concept, titulo: titulo, crenca: crenca, regra: regra,
      contraste: contraste, proximo: proximo, transfere: transfere, fonte: fonte, evid: evid
    };
    TAG_ORDER.push(id);
  }

  var DOC = 'Documentação Python';
  var PMC = 'progmiscon.org (inventário de conceções erradas em Python)';

  // ---- teoria ----
  T('VA-9', 'teoria', 'ident', 'lit', 'Palavras reservadas como nomes',
    'Achas que qualquer palavra serve de nome de variável, incluindo `for`, `def` ou `True`.',
    'Um identificador começa por letra ou `_`, continua com letras, algarismos ou `_`, e não pode ser uma palavra reservada.',
    '`for = 3` dá `SyntaxError` e `2nota = 1` dá `SyntaxError`, mas `nota_2 = 1` é uma atribuição válida.',
    'Quais destes nomes são válidos: `_total`, `nota-2`, `idadeMaxima`, `return`?',
    ['ER-4'], PMC + ' (NoReservedWords); ' + DOC + ' (palavras reservadas)');
  T('TE-1', 'teoria', 'pensamento', 'inf', 'Decomposição e abstração',
    'Achas que decompor e abstrair são a mesma coisa.',
    'Decompor é partir o problema em subproblemas; abstrair é ficar só com a informação relevante; reconhecer padrões é ver que problemas diferentes têm a mesma estrutura.',
    'Num programa de notas, separar «ler as notas», «calcular a média» e «mostrar o resultado» é decompor; ignorar o nome do aluno para calcular a média é abstrair.',
    'Uma função `area(comprimento, largura)` usa só as medidas do terreno e ignora a cor da vedação: isso é decompor ou abstrair? E separar o programa em `ler_medidas()` e `calcular_area()`?',
    [], 'Materiais teóricos da UC (pensamento computacional)');
  T('TE-2', 'teoria', 'interp', 'inf', 'Python compilado para código máquina',
    'Achas que o Python é traduzido para código máquina antes de correr, como o C.',
    'O Python é interpretado: o interpretador verifica a sintaxe e depois executa as instruções uma a uma, parando no primeiro erro de execução.',
    'Por isso, um programa com um `NameError` na linha 3 mostra o que as linhas 1 e 2 imprimiram antes de parar.',
    'Um ficheiro tem `print(1)` na linha 1 e `print(\'a\' + 1)` na linha 2: o `1` aparece antes do erro? E se a linha 2 fosse `print(1` sem fechar?',
    ['ER-3'], 'Materiais teóricos da UC; ' + DOC + ' (modelo de execução)');
  T('TE-3', 'teoria', 'objeto', 'inf', '== e is confundidos',
    'Achas que `==` e `is` fazem a mesma comparação.',
    '`==` compara valores; `is` verifica se os dois nomes apontam para o mesmo objeto (a mesma identidade, que `id()` mostra).',
    '`a = (1, 2); b = a; print(a is b, a == b)` imprime `True True`; dois tuplos criados em separado com os mesmos valores são sempre `==`, mas podem não ser o mesmo objeto.',
    'Com `x = \'ola\'`, o que mostra `print(type(x))`, e que função dá a identidade de `x`?',
    ['TE-5'], 'Materiais teóricos da UC; ' + DOC + ' (comparações de identidade)');
  T('TE-4', 'teoria', 'func-args', 'inf', 'Parâmetros formais e reais',
    'Achas que os nomes no cabeçalho do `def` e os valores passados na chamada são a mesma coisa.',
    'Os parâmetros formais são os nomes no cabeçalho, como em `def soma(a, b):`; os parâmetros reais (argumentos) são os valores passados na chamada, como em `soma(4, 8)`.',
    'Em `soma(4, 8)`, o 4 é o argumento que o parâmetro formal `a` recebe, e o 8 vai para `b`.',
    'Em `def area(l, c):` e na chamada `area(3, x)`, identifica os parâmetros formais e os reais.',
    ['FN-8'], 'Materiais teóricos da UC; ' + DOC + ' (definição de funções)');
  T('TE-5', 'teoria', 'objeto', 'inf', 'Classificação de str e tuplo',
    'Achas que uma string pode guardar valores de vários tipos, ou que um tuplo pode ser alterado depois de criado.',
    'Uma string é uma sequência homogénea (só caracteres) e imutável; um tuplo é uma sequência heterogénea (de qualquer tipo) e também imutável.',
    '`(1, \'a\', 2.5)` é um tuplo válido com três tipos, mas `t = (1, \'a\', 2.5); t[0] = 9` dá `TypeError`, tal como `s = \'ab\'; s[0] = \'c\'` dá `TypeError`.',
    'Classifica `range`, `str` e `tuple` quanto ao tipo dos elementos e à mutabilidade.',
    ['TU-3', 'ST-6'], 'Materiais teóricos da UC; ' + DOC + ' (tipos sequência)');
  T('TE-6', 'teoria', 'interp', 'inf', 'pass faz alguma coisa',
    'Achas que `pass` sai da função, salta a volta do ciclo ou devolve `None`.',
    '`pass` não faz nada: serve só para ocupar um bloco que a sintaxe exige, como um `if` ou uma função ainda por escrever.',
    '`for i in range(3): pass` dá as 3 voltas sem fazer nada, enquanto um `break` no mesmo sítio terminaria o ciclo logo na primeira volta.',
    'Que diferença há entre `pass`, `continue` e `break` dentro de um `for`?',
    ['WH-5', 'WH-4'], 'Materiais teóricos da UC; ' + DOC + ' (instrução pass)');
  T('TE-7', 'teoria', 'interp', 'inf', 'Condições que alteram variáveis',
    'Achas que testar uma condição, como `if x > 0:`, altera o valor de `x`.',
    'Só as atribuições (as instruções destrutivas) mudam o valor das variáveis; `if`, `while` e `for` apenas controlam que instruções correm.',
    '`x = 5; print(x > 0, x)` imprime `True 5`: a comparação produz um booleano novo e `x` continua a valer 5.',
    'Em `x = 5`, depois `if x > 3:` e, no bloco, `y = x * 2`, qual das três linhas não muda nenhuma variável? Quanto valem `x` e `y` no fim?',
    ['VA-1'], 'Materiais teóricos da UC (instruções destrutivas e de controlo)');

  // ---- expr ----
  T('AR-1', 'expr', 'divreal', 'lit', 'Divisão / a truncar',
    'Achas que `/` entre dois inteiros dá um inteiro, cortando as casas decimais.',
    'Em Python 3, `/` é sempre divisão real e devolve um float, mesmo quando a divisão é exata.',
    '`7 / 2` dá `3.5` e `6 / 3` dá `2.0`; para a parte inteira usa-se `//`, e `7 // 2` dá `3`.',
    'Antes de calcular, diz o tipo do resultado de `9 / 3`.',
    ['TY-6', 'AR-2'], DOC + ' (operações aritméticas); Qian & Lehman 2017 (transferência de outras linguagens)');
  T('AR-2', 'expr', 'divmod', 'doc', 'Divisão inteira a truncar para zero',
    'Achas que `//` corta as casas decimais, aproximando o resultado de zero.',
    '`//` arredonda sempre para baixo (para o inteiro menor ou igual), e `%` acompanha-o de forma que `a == (a // b) * b + a % b`.',
    '`7 // 2` dá `3`, mas `-7 // 2` dá `-4` e `-7 % 2` dá `1`.',
    'Calcula `-9 // 4` na reta numérica: qual é o inteiro imediatamente abaixo de -2,25?',
    ['AR-3', 'TY-2'], DOC + ' (divisão inteira e resto)');
  T('AR-3', 'expr', 'divmod', 'doc', '% como percentagem ou quociente',
    'Achas que `%` calcula uma percentagem ou o quociente da divisão.',
    '`%` dá o resto da divisão inteira; o quociente obtém-se com `//`.',
    '`17 % 5` dá `2` e `17 // 5` dá `3`, porque 17 = 3 × 5 + 2.',
    'Que resto dá `n % 2` quando `n` é par?',
    ['AR-2'], DOC + ' (divisão inteira e resto)');
  T('AR-4', 'expr', 'prec', 'doc', '** associado à esquerda',
    'Achas que `**` se avalia da esquerda para a direita, como `+` ou `*`.',
    '`**` é o único operador aritmético que associa da direita para a esquerda: `a ** b ** c` é `a ** (b ** c)`.',
    '`2 ** 3 ** 2` dá `512`, porque primeiro `3 ** 2` dá `9`; já `(2 ** 3) ** 2` dá `64`.',
    'Tenta agora `2 ** 2 ** 3`: que potência calculas primeiro?',
    ['AR-5', 'AR-7'], DOC + ' (precedência: ** agrupa da direita para a esquerda)');
  T('AR-5', 'expr', 'prec', 'doc', 'Menos unário antes de **',
    'Achas que, em `-2 ** 2`, o sinal menos se aplica primeiro ao 2.',
    '`**` tem mais prioridade do que o menos unário, por isso `-a ** b` é `-(a ** b)`.',
    '`-2 ** 2` dá `-4`, enquanto `(-2) ** 2` dá `4`.',
    'Quanto dá `-3 ** 2`? E com parênteses à volta de `-3`?',
    ['AR-4', 'AR-7'], DOC + ' (operador de potência e operadores unários)');
  T('AR-6', 'expr', 'prec', 'inf', 'Multiplicação antes da divisão',
    'Achas que a multiplicação vem sempre antes da divisão, como numa leitura literal de «PEMDAS».',
    '`*`, `/`, `//` e `%` têm a mesma prioridade e avaliam-se da esquerda para a direita.',
    '`8 / 2 * 4` dá `16.0`, porque primeiro `8 / 2` dá `4.0`; só `8 / (2 * 4)` dá `1.0`.',
    'Em `12 // 3 * 2`, que operação fazes primeiro?',
    ['AR-7'], DOC + ' (precedência); origem «PEMDAS» observada por docentes, não documentada');
  T('AR-7', 'expr', 'prec', 'lit', 'Precedência ignorada (esquerda para a direita)',
    'Achas que as operações se fazem pela ordem em que aparecem, da esquerda para a direita.',
    'Python segue a precedência: primeiro `**`, depois `*` `/` `//` `%`, depois `+` `-`; só operadores do mesmo nível vão da esquerda para a direita.',
    '`2 + 3 * 4` dá `14`, porque `3 * 4` se calcula primeiro; `(2 + 3) * 4` dá `20`.',
    'Em `10 - 2 ** 2 * 2`, que operação se faz primeiro, e quanto dá a expressão?',
    ['AR-6', 'BO-3', 'AR-4'], DOC + ' (precedência); Qian & Lehman 2017; Swidan, Hermans & Smit 2018 (efeito matemático dos números)');
  T('AR-8', 'expr', 'prec', 'doc', '^ como potência',
    'Achas que `^` é o operador de potência.',
    'Em Python, a potência escreve-se `**`; `^` é o «ou exclusivo» bit a bit.',
    '`2 ** 3` dá `8`, mas `2 ^ 3` dá `1`.',
    'Escreve em Python «5 ao quadrado» sem usar `^`.',
    ['AR-4'], DOC + ' (operações bit a bit)');
  T('VA-2', 'expr', 'atrib', 'lit', 'Atribuição da esquerda para a direita',
    'Achas que `a = b` copia o valor de `a` para `b`.',
    'Numa atribuição, calcula-se primeiro o lado direito e o resultado fica associado ao nome à esquerda.',
    '`a = 1; b = 2; a = b; print(a, b)` imprime `2 2`: só `a` mudou.',
    'Depois de `x = 4; y = x; x = 9`, quanto vale `y`?',
    ['VA-3', 'VA-7'], 'du Boulay 1986; Ma et al. 2011; ' + DOC + ' (atribuição)');
  T('VA-3', 'expr', 'atrib', 'lit', 'A variável guarda a fórmula',
    'Achas que uma variável guarda a fórmula e se atualiza quando as variáveis dela mudam.',
    'A atribuição calcula o valor nesse momento e guarda só o resultado; mudar depois as outras variáveis não o altera.',
    '`y = 2; x = y + 1; y = 10; print(x)` imprime `3`.',
    'Faz a tabela de variáveis linha a linha para `a = 5; b = a * 2; a = 0`: quanto vale `b` no fim?',
    ['VA-4', 'VA-2'], PMC + ' (VariablesHoldExpressions); Kohn 2017');
  T('VA-4', 'expr', 'atrib', 'lit', 'Variável com vários valores',
    'Achas que uma variável guarda os valores anteriores, ou junta o novo ao antigo.',
    'Uma variável tem um único valor de cada vez: cada atribuição substitui o anterior.',
    '`x = 3; x = 7; print(x)` imprime `7`.',
    'Depois de `n = 1; n = n + 1; n = 5`, quanto vale `n`?',
    ['VA-3', 'AC-1'], 'Swidan, Hermans & Smit 2018 (uma variável guarda um valor de cada vez)');
  T('VA-8', 'expr', 'augassign', 'doc', '=+ confundido com +=',
    'Achas que `x =+ 1` é o mesmo que `x += 1`.',
    '`x += 1` soma 1 ao valor atual de `x`; `x =+ 1` é a atribuição `x = +1`, que põe `x` a 1. E `x += 1` só funciona se `x` já existir.',
    '`x = 5; x += 1; print(x)` imprime `6`, mas `x = 5; x =+ 1; print(x)` imprime `1`.',
    'Reescreve `x -= 2` na forma longa, com `x = ...`.',
    ['VA-2'], DOC + ' (atribuição aumentada)');
  T('BO-2', 'expr', 'bool', 'lit', 'Sem curto-circuito',
    'Achas que `and` e `or` avaliam sempre os dois lados.',
    '`and` para no primeiro operando falso e `or` no primeiro verdadeiro; o resto nem chega a ser avaliado.',
    '`False and 1 / 0` dá `False` sem erro, mas `True and 1 / 0` dá `ZeroDivisionError`.',
    'Em `x != 0 and 10 / x > 1`, porque é que `x = 0` não provoca erro?',
    ['BO-3'], PMC + ' (NoShortCircuit); ' + DOC + ' (operações booleanas)');
  T('BO-3', 'expr', 'bool', 'doc', 'and e or ao mesmo nível',
    'Achas que `and` e `or` têm a mesma prioridade e se avaliam da esquerda para a direita.',
    'A ordem é `not`, depois `and`, depois `or`: `a or b and c` é `a or (b and c)`.',
    '`True or False and False` dá `True`, mas `(True or False) and False` dá `False`.',
    'Põe os parênteses implícitos em `not False or True and False` e avalia.',
    ['AR-7', 'BO-1'], DOC + ' (precedência dos operadores booleanos)');
  T('PR-1', 'expr', 'print', 'doc', 'print cola os valores',
    'Achas que `print` com vários valores os cola sem espaço, ou mostra as vírgulas.',
    '`print(a, b)` escreve os valores separados por um espaço (o `sep` por omissão) e termina com uma mudança de linha (o `end` por omissão).',
    '`print(1, 2, 3)` imprime `1 2 3`, `print(1, 2, sep=\'-\')` imprime `1-2` e `print(\'a\', end=\'\'); print(\'b\')` imprime `ab`.',
    'O que aparece no ecrã com `print(\'x =\', 3)`? Conta os espaços.',
    ['PR-2'], DOC + ' (função print)');
  T('PR-2', 'expr', 'print', 'doc', 'print mostra as aspas',
    'Achas que `print` mostra uma string com as aspas.',
    '`print` mostra o conteúdo da string sem aspas; as aspas só aparecem quando a string está dentro de um tuplo, porque aí se mostra a representação de cada elemento.',
    '`print(\'ola\')` imprime `ola`, mas `print((\'ola\', 1))` imprime `(\'ola\', 1)`.',
    'Prevê o ecrã para `t = (\'a\', 2); print(t[0], t)`.',
    ['PR-1', 'TY-8'], DOC + ' (str() e repr())');

  // ---- tipos ----
  T('TY-1', 'tipos', 'input', 'lit', 'input() devolve um número',
    'Achas que `input()` devolve um número quando o utilizador escreve algarismos.',
    '`input()` devolve sempre uma string; para fazer contas é preciso converter, por exemplo com `int(input())`.',
    'Se o utilizador escrever 18, `idade = input()` guarda a string `\'18\'`; `\'18\' + 1` dá `TypeError`, enquanto `int(\'18\') + 1` dá `19`.',
    'Em `n = input(); print(n * 2)`, o que aparece se o utilizador escrever 4?',
    ['TY-4', 'TY-5'], DOC + ' (input devolve str); Swidan, Hermans & Smit 2018 (interatividade com input)');
  T('TY-2', 'tipos', 'conv', 'doc', 'int() arredonda',
    'Achas que `int()` arredonda para o inteiro mais próximo.',
    '`int()` aplicado a um float corta a parte decimal, aproximando de zero; para arredondar existe `round()`.',
    '`int(3.9)` dá `3`, `int(-3.9)` dá `-3` e `round(3.9)` dá `4`.',
    'Compara `int(-2.5)` com `-5 // 2`: dão o mesmo valor?',
    ['AR-2', 'TY-3'], DOC + ' (int())');
  T('TY-3', 'tipos', 'conv', 'doc', 'int() aceita \'3.5\'',
    'Achas que `int()` aceita qualquer string com aspeto de número, incluindo `\'3.5\'`.',
    '`int()` só converte strings que representam um número inteiro; para `\'3.5\'` é preciso passar primeiro por `float()`.',
    '`int(\'3.5\')` dá `ValueError`, mas `int(float(\'3.5\'))` dá `3`.',
    'Quais destas conversões funcionam: `int(\'7\')`, `int(\'7.0\')` ou `int(\'sete\')`?',
    ['TY-2', 'ER-5'], DOC + ' (int())');
  T('TY-4', 'tipos', 'typeerr', 'doc', 'Conversão automática entre str e int',
    'Achas que o Python converte sozinho quando juntas uma string e um número com `+`.',
    'Python não mistura `str` com `int` em `+`: tens de converter um dos lados com `int()` ou `str()`.',
    '`\'5\' + 3` dá `TypeError`; `int(\'5\') + 3` dá `8` e `\'5\' + str(3)` dá `\'53\'`.',
    'Corrige `print(\'Total: \' + 10)` de duas maneiras diferentes.',
    ['TY-1', 'TU-4'], DOC + ' (tipos e operadores)');
  T('TY-5', 'tipos', 'conv', 'inf', 'A conversão altera a variável',
    'Achas que chamar `int(x)` transforma a própria variável `x`.',
    '`int()`, `float()` e `str()` devolvem um valor novo; a variável só muda se fizeres uma atribuição, como `x = int(x)`.',
    '`x = \'7\'; int(x); print(type(x))` imprime `<class \'str\'>`, mas `x = \'7\'; x = int(x); print(x + 1)` imprime `8`.',
    'Que linha falta para que, depois de `n = input()`, `n` passe a guardar um inteiro?',
    ['ST-5', 'TU-5'], 'Altadmri & Brown 2015 (valor devolvido ignorado); ' + DOC + ' (int())');
  T('TY-6', 'tipos', 'type', 'doc', 'Float sem decimais é int',
    'Achas que um resultado sem casas decimais, como `2.0`, é do tipo `int`.',
    'O tipo depende da operação e não do valor: `/` devolve sempre float, e uma operação entre int e float dá float.',
    '`type(6 / 3)` dá `<class \'float\'>` e `2 * 1.0` dá `2.0`.',
    'Diz o tipo de `7 // 2`, de `7.0 // 2` e de `7 / 7`.',
    ['AR-1', 'MO-4'], DOC + ' (conversões aritméticas)');
  T('TY-8', 'tipos', 'type', 'lit', 'Aspas indiferentes',
    'Achas que `nome` e `\'nome\'` são a mesma coisa para o Python.',
    'Com aspas é um texto literal; sem aspas é o nome de uma variável, que tem de existir.',
    '`nome = \'Ana\'; print(nome)` imprime `Ana`, `nome = \'Ana\'; print(\'nome\')` imprime `nome`, e `print(ola)` dá `NameError` quando não há nenhuma variável `ola`.',
    'Em `x = 3; print(\'x\', x)`, o que aparece no ecrã?',
    ['ER-4', 'PR-2'], 'du Boulay 1986; Pritchard 2015 (NameError é o 2.º erro mais frequente)');
  T('TY-9', 'tipos', 'concat', 'doc', '\'5\' * 3 multiplica',
    'Achas que `\'5\' * 3` faz a conta 5 × 3.',
    'Com strings, `*` repete e `+` junta; só com números é que fazem contas.',
    '`\'5\' * 3` dá `\'555\'`, `\'5\' + \'3\'` dá `\'53\'` e `5 * 3` dá `15`.',
    'Quanto dá `\'ab\' * 2 + \'c\'`?',
    ['TY-4', 'TU-4'], DOC + ' (operações comuns de sequências)');
  T('BO-7', 'tipos', 'conv', 'doc', 'bool(\'False\') é falso',
    'Achas que `bool(\'False\')` dá falso por causa do texto.',
    '`bool()` só verifica se o valor é «vazio»: `0`, `0.0`, `\'\'`, `()` e `None` são falsos, e qualquer string não vazia é verdadeira.',
    '`bool(\'False\')` dá `True`, `bool(\'\')` dá `False` e `bool(0)` dá `False`.',
    'Que resultado têm `bool(\' \')` e `bool(\'0\')`?',
    ['BO-1'], DOC + ' (valor lógico dos objetos)');

  // ---- cond ----
  T('IF-1', 'cond', 'ifelif', 'lit', 'Vários ramos do elif',
    'Achas que, numa cadeia `if`/`elif`, correm todos os ramos cuja condição é verdadeira.',
    'Numa cadeia `if`/`elif`/`else`, as condições testam-se de cima para baixo e corre só o primeiro ramo verdadeiro; os restantes são saltados.',
    'Com `n = 15`, `if n > 10: print(\'A\')` seguido de `elif n > 5: print(\'B\')` mostra só `A`; com dois `if` separados, mostraria `A` e `B`.',
    'Com `n = 7`, o que mostra a mesma cadeia? E se trocares a ordem das condições?',
    ['IF-6', 'IF-2'], PMC + ' (ConditionalIsSequence); ' + DOC + ' (instrução if)');
  T('IF-2', 'cond', 'ifelif', 'lit', 'if que se repete',
    'Achas que um `if` repete o bloco enquanto a condição for verdadeira.',
    'Um `if` testa a condição uma única vez e corre o bloco no máximo uma vez; para repetir é preciso um `while` ou um `for`.',
    'Com `n = 0`, `if n < 3: n += 1` deixa `n` em 1, enquanto `while n < 3: n += 1` leva `n` até 3.',
    'Quantas vezes aparece `oi` com `x = 5` e `if x > 0: print(\'oi\')`?',
    ['WH-3', 'IF-1'], PMC + ' (IfIsLoop)');
  T('IF-4', 'cond', 'ifelif', 'lit', 'else com condição',
    'Achas que o `else` pode levar uma condição, como em `else x > 5:`.',
    '`else` não tem condição: apanha todos os casos que os ramos anteriores não apanharam. Para testar outra condição usa-se `elif`.',
    '`else x > 5:` dá `SyntaxError`, e `elif x > 5:` é a forma correta.',
    'Reescreve `else n < 0:` com a palavra certa, a seguir a um `if n > 0:`.',
    ['PA-1', 'VA-1'], 'Altadmri & Brown 2015 (condição depois de else); ' + DOC + ' (instrução if)');
  T('IF-6', 'cond', 'ifelif', 'lit', 'Ordem das condições indiferente',
    'Achas que a ordem das condições num `if`/`elif` não altera o resultado.',
    'Como só corre o primeiro ramo verdadeiro, as condições mais específicas têm de vir antes das mais gerais.',
    'Com `nota = 19`, testar `nota >= 10` antes de `nota >= 18` mostra «Aprovado» e o ramo «Excelente» nunca é alcançado; com a ordem trocada, mostra «Excelente».',
    'Ordena as condições `n > 0`, `n > 100` e `n > 10` para classificar corretamente qualquer número.',
    ['IF-1'], 'Ettles, Luxton-Reilly & Denny 2018 (erros lógicos)');
  T('BO-1', 'cond', 'bool', 'lit', 'x == 1 or 2',
    'Achas que `x == 1 or 2` quer dizer «x é 1 ou 2», como em português.',
    '`or` liga duas expressões completas: `x == 1 or 2` é `(x == 1) or 2`, e o `2` sozinho conta como verdadeiro. Escreve-se `x == 1 or x == 2`.',
    '`x = 5; print(x == 1 or 2)` imprime `2`, por isso `if x == 1 or 2:` entra sempre; já `x = 5; print(x == 1 or x == 2)` imprime `False`.',
    'Escreve a condição «a letra `c` é `\'a\'` ou `\'e\'`» sem cair no mesmo problema.',
    ['BO-3', 'BO-7'], 'Qian & Lehman 2017 (transferência da linguagem natural); ' + DOC + ' (operações booleanas)');
  T('WH-1', 'cond', 'while', 'lit', 'O ciclo para a meio do corpo',
    'Achas que o `while` termina no instante em que a condição fica falsa, mesmo a meio do corpo.',
    'A condição só é testada no início de cada volta; o corpo, uma vez começado, corre até ao fim.',
    'Com `i = 0` e `while i < 3: i += 1; print(i)`, aparecem `1`, `2` e `3`: o 3 é impresso porque o teste só volta a acontecer na volta seguinte.',
    'Troca a ordem para `print(i)` antes de `i += 1`: que números aparecem agora?',
    ['WH-2', 'WH-6'], 'Pea 1986 (bug do paralelismo); du Boulay 1986');
  T('WH-2', 'cond', 'while', 'lit', 'Uma volta a mais',
    'Achas que o corpo do `while` ainda corre mais uma vez depois de a condição ficar falsa.',
    'Assim que o teste do início da volta falha, o ciclo acaba e o programa passa à linha a seguir ao bloco; não há volta extra.',
    'Com `n = 3` e `while n > 0: n -= 1`, o ciclo dá 3 voltas e `n` termina em 0, não em -1.',
    'Quantas voltas dá `while k < 10: k += 4` se `k` começar em 0, e com que valor termina `k`?',
    ['WH-1', 'RG-1'], 'Ettles, Luxton-Reilly & Denny 2018 (erros de fronteira); ' + DOC + ' (instrução while)');
  T('WH-3', 'cond', 'while', 'doc', 'O corpo corre pelo menos uma vez',
    'Achas que o corpo de um `while` corre sempre pelo menos uma vez.',
    'O teste vem antes da primeira volta: se a condição já for falsa, o corpo não corre nenhuma vez.',
    'Com `x = 10`, `while x < 5: print(x)` não mostra nada.',
    'Que valores iniciais de `i` fazem `while i < 4: i += 1` correr zero vezes?',
    ['RG-4', 'IF-2'], DOC + ' (instrução while; não existe do-while em Python)');
  T('WH-4', 'cond', 'breakcont', 'doc', 'break sai de tudo',
    'Achas que `break` sai de todos os ciclos, da função ou do `if` onde está.',
    '`break` termina apenas o ciclo mais interno que o contém; o programa continua na linha a seguir a esse ciclo.',
    'Com `for i in range(2):` e, lá dentro, `for j in range(3):` com `if j == 1: break` antes de `print(i, j)`, aparecem `0 0` e `1 0`: o ciclo de fora continua.',
    'Em `for i in range(3):` com `while True: break` lá dentro e `print(i)` depois do `while`, ainda dentro do `for`, que números aparecem?',
    ['WH-5', 'TE-6'], DOC + ' (break e continue)');
  T('WH-5', 'cond', 'breakcont', 'doc', 'continue termina o ciclo',
    'Achas que `continue` termina o ciclo, ou recomeça o corpo sem voltar a testar a condição.',
    '`continue` salta o resto da volta atual e passa à seguinte: no `while` volta ao teste da condição, no `for` passa ao valor seguinte.',
    'Com `for i in range(4):` e `if i == 2: continue` antes de `print(i)`, aparecem `0`, `1` e `3`.',
    'Troca `continue` por `break` no mesmo código: o que aparece?',
    ['WH-4'], DOC + ' (break e continue)');
  T('WH-6', 'cond', 'while', 'lit', 'Fronteira < ou <=',
    'Achas que `<` e `<=` dão o mesmo número de voltas.',
    'A fronteira conta: `i < n` para quando `i` chega a `n`, e `i <= n` ainda corre essa volta.',
    'Com `i` a começar em 0 e `i += 1` no corpo, `while i < 3` dá 3 voltas e `while i <= 3` dá 4.',
    'Que condição faz um ciclo com `i` a começar em 1 e `i += 1` dar exatamente 5 voltas?',
    ['RG-1', 'WH-1'], 'Ettles, Luxton-Reilly & Denny 2018 (erros de fronteira)');
  T('WH-7', 'cond', 'while', 'lit', 'O contador avança sozinho',
    'Achas que a variável do `while` avança sozinha, como no `for`.',
    'No `while` és tu que mudas a variável da condição dentro do corpo; se ela nunca muda, o ciclo nunca acaba.',
    'Com `i = 0`, `while i < 3: print(i)` mostra 0 para sempre; com `i += 1` também no corpo, mostra 0, 1 e 2.',
    'Com `i = 10` e `while i > 0: print(i)`, que linha falta para o ciclo terminar?',
    ['RG-5', 'ER-8'], 'Spohrer & Soloway 1986 (erros de composição de planos); inferência docente');

  // ---- range ----
  T('RG-1', 'range', 'range-fim', 'lit', 'Fim do range incluído',
    'Achas que o valor final do `range` também entra.',
    '`range(a, b)` começa em `a` e para antes de `b`: quando `a <= b`, tem `b - a` valores.',
    '`tuple(range(1, 5))` dá `(1, 2, 3, 4)`; para incluir o 5 escreve-se `range(1, 6)`. Atenção à fronteira da regra: `random.randint(1, 5)` inclui o 5.',
    'Quantos valores tem `range(3, 10)`? Escreve o primeiro e o último.',
    ['MO-3', 'ST-3', 'RG-2'], DOC + ' (range); Ettles, Luxton-Reilly & Denny 2018 (erros de fronteira)');
  T('RG-2', 'range', 'range-fim', 'doc', 'range(n) começa em 1',
    'Achas que `range(5)` conta de 1 a 5.',
    'Com um só argumento, `range(n)` começa em 0 e termina em `n - 1`: são `n` valores.',
    '`tuple(range(5))` dá `(0, 1, 2, 3, 4)`.',
    'Que `range` produz exatamente 1, 2, 3, 4 e 5?',
    ['RG-1', 'ST-1'], DOC + ' (range)');
  T('RG-3', 'range', 'rangeneg', 'doc', 'range decrescente sem passo',
    'Achas que `range(10, 0)` conta para trás sozinho, ou que `range(5, 0, -1)` chega ao 0.',
    'Para contar para trás é preciso um passo negativo, e o fim continua excluído.',
    '`tuple(range(10, 0))` dá `()`, e `tuple(range(5, 0, -1))` dá `(5, 4, 3, 2, 1)`.',
    'Escreve o `range` que dá 10, 8, 6, 4, 2 e 0.',
    ['RG-1', 'RG-4'], DOC + ' (range)');
  T('RG-4', 'range', 'rangeneg', 'doc', 'Passo no sentido contrário ao fim',
    'Achas que `range(0, 10, -1)` conta para baixo sem fim, ou dá erro.',
    'Se o passo aponta para longe do fim, o `range` fica vazio: o `for` corre zero vezes, sem erro.',
    '`tuple(range(0, 10, -1))` dá `()` e `len(range(0, 10, -1))` dá `0`.',
    'Quantos valores tem `range(3, 3)`? E `range(3, 4)`?',
    ['RG-3', 'WH-3'], DOC + ' (range)');
  T('RG-5', 'range', 'for-var', 'doc', 'Mudar i altera a volta seguinte',
    'Achas que mudar `i` dentro do corpo do `for` altera o valor da volta seguinte.',
    'No início de cada volta, o `for` dá a `i` o próximo valor da sequência, seja o que for que o corpo lhe tenha feito.',
    '`for i in range(3): print(i); i = 10` imprime `0`, `1` e `2`.',
    'Em `for k in range(1, 4): k = k * 2; print(k)`, que valores aparecem?',
    ['WH-7', 'RG-6'], DOC + ' (instrução for: a variável é reatribuída em cada volta)');
  T('RG-6', 'range', 'for-var', 'doc', 'i fica com o valor do fim',
    'Achas que, depois de `for i in range(5)`, a variável `i` fica com 5.',
    'No fim do `for`, a variável fica com o último valor que recebeu, que é o último da sequência.',
    'Depois de `for i in range(5): pass`, um `print(i)` mostra `4`.',
    'Depois de `for c in \'gato\': pass`, que valor tem `c`?',
    ['RG-1', 'WH-2'], DOC + ' (instrução for)');
  T('AC-1', 'range', 'acum', 'lit', 'Acumulador dentro do ciclo',
    'Achas que podes pôr `soma = 0` dentro do ciclo.',
    'O acumulador inicializa-se uma vez, antes do ciclo; dentro do ciclo só se atualiza, e usa-se depois do ciclo.',
    'Com `soma = 0` dentro de `for x in (2, 5, 3):`, a soma volta a zero em cada volta e termina em 3, o último valor; com `soma = 0` antes do ciclo, termina em 10.',
    'Num contador de vogais, onde fica `conta = 0`: antes, dentro ou depois do ciclo?',
    ['AC-2', 'AC-3', 'VA-4'], 'Soloway 1986 (planos de programação); Spohrer & Soloway 1986');
  T('AC-2', 'range', 'acum', 'inf', 'Produto a começar em 0',
    'Achas que qualquer acumulador começa em 0, mesmo o de um produto.',
    'O valor inicial é o elemento neutro da operação: 0 para somas, 1 para produtos, `\'\'` para strings e `()` para tuplos.',
    'Com `p = 0` antes de `for i in range(1, 5): p *= i`, `p` termina em 0; começando com `p = 1`, termina em 24.',
    'Com que valor deve começar `res` se, dentro do ciclo, fizeres `res = c + res` com caracteres?',
    ['AC-1', 'TU-4'], 'Inferência docente (erro de plano); Spohrer & Soloway 1986');

  // ---- str ----
  T('ST-1', 'str', 'index', 'doc', 'Índices a começar em 1',
    'Achas que o primeiro carácter tem índice 1 e o último tem índice `len(s)`.',
    'Os índices começam em 0, por isso o último é `len(s) - 1`, ou `-1`.',
    '`\'gato\'[0]` dá `\'g\'`, `\'gato\'[3]` dá `\'o\'` e `\'gato\'[4]` dá `IndexError`.',
    'Escreve os índices positivos e negativos por baixo de cada letra de `\'python\'`.',
    ['RG-2', 'ST-2', 'ST-3'], DOC + ' (operações comuns de sequências)');
  T('ST-2', 'str', 'index', 'doc', 's[-0] é o último',
    'Achas que `s[-0]` é o último carácter.',
    '`-0` é o mesmo que `0`; o último carácter é `s[-1]`.',
    '`\'gato\'[-0]` dá `\'g\'` e `\'gato\'[-1]` dá `\'o\'`.',
    'Que índice negativo dá o penúltimo carácter de `\'gato\'`?',
    ['ST-1'], DOC + ' (índices negativos)');
  T('ST-3', 'str', 'slice', 'doc', 'Fim da fatia incluído',
    'Achas que, em `s[a:b]`, o carácter da posição `b` entra na fatia.',
    'A fatia `s[a:b]` começa em `a` e para antes de `b`, tal como o `range`: dentro dos limites da string e quando `a <= b`, tem `b - a` caracteres.',
    '`\'Python\'[1:4]` dá `\'yth\'`; para chegar ao `o` é preciso escrever `\'Python\'[1:5]`.',
    'Que fatia de `\'programa\'` produz `\'gra\'`?',
    ['RG-1', 'ST-4', 'MO-3'], DOC + ' (fatias)');
  T('ST-4', 'str', 'slice', 'doc', 'Fatia fora dos limites dá erro',
    'Achas que uma fatia que passa o fim da string dá `IndexError`.',
    'Numa fatia, os limites fora da string ajustam-se sozinhos e não dão erro; só o acesso a um índice isolado fora dos limites dá `IndexError`. O passo é que não pode ser 0: `\'abc\'[::0]` dá `ValueError`.',
    '`\'abc\'[1:100]` dá `\'bc\'` e `\'abc\'[5:]` dá `\'\'`, mas `\'abc\'[5]` dá `IndexError`.',
    'Quanto dá `\'abc\'[-10:2]`?',
    ['ST-3', 'ST-1'], DOC + ' (fatias)');
  T('ST-5', 'str', 'str-metodos', 'lit', 'Métodos alteram a string',
    'Achas que `s.upper()` altera a própria string `s`.',
    'As strings são imutáveis: os métodos devolvem uma string nova, que só fica guardada se a atribuíres, como em `s = s.upper()`.',
    '`s = \'ola\'; s.upper(); print(s)` imprime `ola`, e `s = \'ola\'; s = s.upper(); print(s)` imprime `OLA`.',
    'Em `t = \'  sim \'; t.strip(); print(len(t))`, que número aparece?',
    ['TY-5', 'TU-5', 'ST-6'], 'Altadmri & Brown 2015 (valor devolvido ignorado); ' + DOC + ' (métodos de str)');
  T('ST-6', 'str', 'immut', 'doc', 'Mudar uma letra por índice',
    'Achas que podes trocar um carácter de uma string com `s[0] = ...`.',
    'Uma string não pode ser alterada no lugar; constrói-se uma nova, por exemplo com fatias e `+`.',
    '`s = \'gato\'; s[0] = \'p\'` dá `TypeError`, enquanto `s = \'gato\'; s = \'p\' + s[1:]; print(s)` imprime `pato`.',
    'Como obténs `\'mala\'` a partir de `s = \'mapa\'` sem atribuir a `s[2]`?',
    ['TU-3', 'ST-5'], DOC + ' (str é imutável)');
  T('ST-7', 'str', 'str-metodos', 'doc', 'find quando não encontra',
    'Achas que `find` dá erro, devolve `False` ou conta as ocorrências.',
    '`find` devolve o índice da primeira ocorrência, ou `-1` se não encontrar; para contar usa-se `count`.',
    '`\'banana\'.find(\'a\')` dá `1`, `\'banana\'.find(\'x\')` dá `-1` e `\'banana\'.count(\'a\')` dá `3`.',
    'Quanto dá `\'banana\'.find(\'an\')`?',
    ['ST-10'], DOC + ' (str.find)');
  T('ST-8', 'str', 'str-metodos', 'doc', 'replace troca só a primeira',
    'Achas que `replace` troca só a primeira ocorrência.',
    '`replace(velho, novo)` troca todas as ocorrências, a não ser que lhe dês um terceiro argumento com o máximo de trocas.',
    '`\'banana\'.replace(\'a\', \'o\')` dá `\'bonono\'` e `\'banana\'.replace(\'a\', \'o\', 1)` dá `\'bonana\'`.',
    'Quanto dá `\'aaa\'.replace(\'a\', \'ab\')`?',
    ['ST-5'], DOC + ' (str.replace)');
  T('ST-9', 'str', 'strcmp', 'doc', 'Strings comparadas pelo comprimento',
    'Achas que as strings se comparam pelo comprimento, pelo alfabeto sem distinguir maiúsculas, ou pelo valor numérico.',
    'As strings comparam-se carácter a carácter, pelo código de cada um: as maiúsculas vêm antes das minúsculas e os algarismos antes das letras.',
    '`\'banana\' > \'abacaxi\'` dá `True`, `\'Zebra\' < \'apple\'` dá `True` e `\'10\' < \'9\'` dá `True`.',
    'Decide sem correr: `\'gato\' < \'Gato\'` e `\'abc\' < \'abcd\'`.',
    ['TY-8'], DOC + ' (comparação de valores)');
  T('ST-10', 'str', 'str-metodos', 'doc', 'count com sobreposições',
    'Achas que `count` conta ocorrências que se sobrepõem.',
    '`count` procura da esquerda para a direita e, depois de encontrar, continua a seguir a essa ocorrência; não reutiliza caracteres.',
    '`\'aaaa\'.count(\'aa\')` dá `2` e `\'ababa\'.count(\'aba\')` dá `1`.',
    'Quanto dá `\'aaaaa\'.count(\'aa\')`?',
    ['ST-7'], DOC + ' (str.count: ocorrências não sobrepostas)');

  // ---- tup ----
  T('TU-1', 'tup', 'tup1', 'doc', '(x) é um tuplo',
    'Achas que `(5)` é um tuplo com um elemento.',
    'Os parênteses sozinhos só agrupam; é a vírgula que cria o tuplo, como em `(5,)` ou `5,`.',
    '`type((5))` dá `<class \'int\'>` e `type((5,))` dá `<class \'tuple\'>`.',
    'Quanto dá `len((\'ola\',))`? E `len((\'ola\'))`?',
    ['TU-2', 'TU-4'], DOC + ' (tutorial: tuplos e sequências)');
  T('TU-2', 'tup', 'tup1', 'doc', 'Sem parênteses não há tuplo',
    'Achas que sem parênteses não há tuplo.',
    'Valores separados por vírgulas formam um tuplo, com ou sem parênteses; os parênteses só são obrigatórios no tuplo vazio `()` e quando o tuplo está dentro de uma expressão maior, como o argumento de uma chamada.',
    '`t = 1, 2, 3; print(t)` imprime `(1, 2, 3)` e `x = 4,; print(type(x))` imprime `<class \'tuple\'>`.',
    'O que imprime `print(1, 2)` comparado com `print((1, 2))`?',
    ['TU-1', 'TU-7'], DOC + ' (tutorial: tuplos e sequências)');
  T('TU-3', 'tup', 'immut', 'doc', 'Tuplos alteráveis',
    'Achas que podes alterar um tuplo como se fosse uma lista, com `t[0] = ...` ou `t.append(...)`.',
    'Os tuplos são imutáveis: para «mudar» um tuplo cria-se outro e volta-se a atribuir à variável.',
    '`t = (1, 2); t[0] = 9` dá `TypeError` e `(1, 2).append(3)` dá `AttributeError`, mas `t = (1, 2); t = (9,) + t[1:]; print(t)` imprime `(9, 2)`.',
    'Como acrescentas o 3 ao fim de `t = (1, 2)`?',
    ['ST-6', 'TU-5'], DOC + ' (tuplos são imutáveis)');
  T('TU-4', 'tup', 'concat', 'doc', '+ acrescenta um elemento',
    'Achas que `t + 4` acrescenta o 4 ao tuplo.',
    '`+` só junta um tuplo a outro tuplo; o elemento tem de ir dentro de um tuplo de um elemento, como em `t + (4,)`.',
    '`(1, 2) + 4` dá `TypeError` e `(1, 2) + (4,)` dá `(1, 2, 4)`; `(1, 2) + (4)` dá `TypeError`, porque `(4)` é só o número 4.',
    'Num ciclo que constrói `res = ()`, como escreves a linha que junta `x` a `res`?',
    ['TU-1', 'TY-4', 'AC-2'], DOC + ' (concatenação de sequências)');
  T('TU-5', 'tup', 'immut', 'doc', 'Concatenar muda o original',
    'Achas que `t + (3,)` altera o tuplo `t`.',
    'A concatenação cria um tuplo novo; `t` só muda se escreveres `t = t + (3,)` ou `t += (3,)`.',
    '`t = (1, 2); t + (3,); print(t)` imprime `(1, 2)`, e `t = (1, 2); t += (3,); print(t)` imprime `(1, 2, 3)`.',
    'Depois de `a = (1,); b = a; b = b + (2,)`, quanto vale `a`?',
    ['ST-5', 'TY-5'], DOC + ' (tuplos são imutáveis)');
  T('TU-6', 'tup', 'unpack', 'doc', 'Desempacotar descarta extras',
    'Achas que, ao desempacotar, os valores a mais são ignorados ou os que faltam ficam vazios.',
    'Desempacotar exige o mesmo número de variáveis e de valores, associados por posição.',
    '`a, b = (1, 2, 3)` dá `ValueError`, e `a, b, c = (1, 2, 3); print(c, a)` imprime `3 1`.',
    'O que acontece com `x, y = (5,)`?',
    ['TU-7', 'VA-7'], DOC + ' (tutorial: desempacotamento)');
  T('TU-7', 'tup', 'pack', 'lit', 'return com valores soltos',
    'Achas que `return a, b` devolve dois valores soltos.',
    '`return a, b` devolve um único tuplo `(a, b)`, que se pode guardar inteiro ou desempacotar.',
    'Com `def f(n): return n, n * 2`, a linha `print(f(3))` mostra `(3, 6)`, e `x, y = f(3)` põe 3 em `x` e 6 em `y`.',
    'Quantos elementos tem o que `f` devolve se o `return` for `return n, n + 1, n + 2`?',
    ['TU-2', 'TU-6'], PMC + ' (MultipleValuesReturn)');
  T('VA-7', 'tup', 'unpack', 'lit', 'Troca com a = b; b = a',
    'Achas que `a = b` seguido de `b = a` troca os valores das duas variáveis.',
    'Depois de `a = b`, o valor antigo de `a` perdeu-se; troca-se com uma variável auxiliar ou com `a, b = b, a`.',
    '`a = 1; b = 2; a = b; b = a; print(a, b)` imprime `2 2`, e `a = 1; b = 2; a, b = b, a; print(a, b)` imprime `2 1`.',
    'Com `a = 3` e `b = 8`, quanto valem `a` e `b` depois de `aux = a; a = b; b = aux`?',
    ['VA-2', 'TU-6'], 'Estudo croata com alunos de Python (troca de valores); Sorva 2012');

  // ---- listas ----
  T('LI-1', 'listas', 'list-metodos', 'lit', 'append e sort devolvem a lista',
    'Achas que `L.append(x)` ou `L.sort()` devolvem a lista alterada, tal como os métodos das strings.',
    'Os métodos que alteram a lista no lugar (`append`, `extend`, `insert`, `remove`, `reverse`, `sort`) devolvem `None`; só `pop` devolve o elemento retirado, e `sorted(L)` devolve uma lista nova.',
    '`L = [3, 1]; x = L.sort(); print(L, x)` imprime `[1, 3] None`, enquanto `L = [3, 1]; x = sorted(L); print(L, x)` imprime `[3, 1] [1, 3]`.',
    'Se fizeres `L = [1, 2]; L = L.append(3); print(L)`, o que aparece no ecrã?',
    ['ST-5', 'FN-11'], DOC + ' (estruturas de dados: métodos de listas devolvem None)');
  T('LI-2', 'listas', 'list-metodos', 'doc', 'append confundido com extend',
    'Achas que `L.append([4, 5])` junta os elementos 4 e 5 ao fim da lista, ao mesmo nível.',
    '`append(x)` acrescenta `x` como um único elemento no fim (mesmo que `x` seja outra lista); para juntar os elementos de uma sequência usa-se `extend(seq)` ou `+=`.',
    '`L = [1, 2]; L.append([3, 4]); print(L)` imprime `[1, 2, [3, 4]]`, mas `L = [1, 2]; L.extend([3, 4]); print(L)` imprime `[1, 2, 3, 4]`.',
    'Quantos elementos (`len(L)`) tem `L` depois de `L = [1, 2]; L.append([3, 4, 5])`?',
    ['LI-1'], DOC + ' (list.append vs list.extend)');
  T('LI-3', 'listas', 'list-copia', 'lit', 'b = a cria uma cópia da lista',
    'Achas que `b = a` cria uma segunda lista independente com os mesmos elementos.',
    '`b = a` faz as duas variáveis referenciarem o mesmo objeto (aliasing, mesmo `id`); alterar a lista através de `b` altera-a também para `a`.',
    '`a = [1, 2]; b = a; b[0] = 9; print(a)` imprime `[9, 2]`, mas `a = [1, 2]; b = a[:]; b[0] = 9; print(a)` imprime `[1, 2]`.',
    'O que acontece à lista original se a passares a uma função que executa `lst.append(99)`?',
    ['LI-4', 'LI-5'], 'Sorva 2012 (aliasing de referências); Materiais teóricos da UC');
  T('LI-4', 'listas', 'list-copia', 'doc', '+ e append têm o mesmo efeito em aliases',
    'Achas que `nomes = nomes + [\'c\']` e `nomes.append(\'c\')` fazem exatamente o mesmo na memória.',
    '`nomes + [\'c\']` cria uma lista nova (muda o `id(nomes)` e não afeta outras variáveis que apontavam para a antiga); `nomes.append(\'c\')` altera a lista no lugar (mantém o `id` e afeta todos os aliases).',
    '`a = [1]; b = a; a = a + [2]; print(b)` imprime `[1]`, enquanto `a = [1]; b = a; a.append(2); print(b)` imprime `[1, 2]`.',
    'E se usares `a += [2]` em vez de `a = a + [2]`, `b` muda ou mantém-se?',
    ['LI-3', 'TU-5'], 'Materiais teóricos da UC (Subtilezas: + e append)');
  T('LI-5', 'listas', 'list-copia', 'doc', 'Fatia [:] copia sublistas internas',
    'Achas que `copia = L[:]` ou `L.copy()` duplica também as listas que estão dentro de `L`.',
    '`L[:]` faz uma cópia superficial (shallow copy): a lista exterior é nova, mas as sublistas internas continuam partilhadas. Para copiar em profundidade usa-se `copy.deepcopy(L)`.',
    '`a = [[1, 2], [3]]; b = a[:]; b[0][0] = 9; print(a)` imprime `[[9, 2], [3]]`, mas com `import copy; a = [[1, 2], [3]]; b = copy.deepcopy(a); b[0][0] = 9; print(a)` imprime `[[1, 2], [3]]`.',
    'Com `a = [1, [2, 3]]; b = a[:]`, qual das duas altera `a`: `b[0] = 9` ou `b[1][0] = 9`?',
    ['LI-3', 'LI-6'], 'Materiais teóricos da UC (Cópia Superficial vs Cópia em Profundidade)');
  T('LI-6', 'listas', 'list-copia', 'doc', '[[]] * n cria listas independentes',
    'Achas que `[[]] * 3` cria três listas vazias independentes.',
    'O operador `*` repete referências para a mesma sublista interna (`id(L[0]) == id(L[1])`); para criar sublistas independentes usa-se `[[] for i in range(n)]` ou um ciclo com `append([])`.',
    '`L = [[]] * 3; L[1].append(2); print(L)` imprime `[[2], [2], [2]]`, enquanto `L = [[] for i in range(3)]; L[1].append(2); print(L)` imprime `[[], [2], []]`.',
    'No código `L = [[0]] * 2; L[0][0] = 7`, o que mostra `print(L)`?',
    ['LI-5', 'LI-3'], 'Materiais teóricos da UC (Subtilezas: [[]] * n); ' + DOC + ' (FAQ: listas multidimensionais)');
  T('LI-7', 'listas', 'list-metodos', 'doc', 'pop(i) e remove(x) confundidos',
    'Achas que `L.remove(1)` apaga o elemento no índice 1, ou que `L.pop(1)` apaga o valor 1.',
    '`remove(x)` procura e retira a primeira ocorrência do valor `x` (e devolve `None`); `pop(i)` retira e devolve o elemento na posição `i` (ou o último, em `pop()`).',
    '`L = [10, 20, 10]; x = L.pop(1); print(L, x)` imprime `[10, 10] 20`, e `L = [10, 20, 10]; L.remove(10); print(L)` imprime `[20, 10]`.',
    'Com `L = [2, 0, 1]`, que diferença há entre `L.pop(2)` e `L.remove(2)`?',
    ['LI-1'], DOC + ' (list.pop vs list.remove)');
  T('LI-8', 'listas', 'list-comp', 'doc', 'str(lista) junta os caracteres como join',
    'Achas que `str([\'a\', \'b\', \'c\'])` devolve a string `\'abc\'`.',
    '`str(L)` devolve a representação textual da lista com parênteses retos, aspas e vírgulas; para colar uma lista de strings usa-se `\'\'.join(L)`.',
    '`\'\'.join([\'a\', \'b\'])` dá `\'ab\'`, enquanto `str([\'a\', \'b\'])` dá `"[\'a\', \'b\']"`; e `list(\'ab\')` dá `[\'a\', \'b\']`.',
    'Que operação transforma `[\'eu\', \'tu\']` na string `\'eu-tu\'`?',
    ['TY-5'], 'Materiais teóricos da UC (Split e Join)');

  // ---- dict ----
  T('DI-1', 'dict', 'dict-chaves', 'doc', 'in procura nos valores do dicionário',
    'Achas que `x in d` verifica se `x` existe como chave ou como valor no dicionário `d`.',
    'Num dicionário, `x in d` testa exclusivamente se `x` é uma chave; para procurar nos valores é preciso escrever `x in d.values()`.',
    '`d = {\'a\': 1, \'b\': 2}; print(\'a\' in d, 1 in d, 1 in d.values())` imprime `True False True`.',
    'Com `d = {10: 20}`, quanto valem `10 in d` e `20 in d`?',
    ['DI-5'], 'Materiais teóricos da UC (Dicionários: Operações Básicas); ' + DOC + ' (dict)');
  T('DI-2', 'dict', 'dict-metodos', 'doc', 'get e setdefault confundidos',
    'Achas que `d.get(k, v)` insere a chave `k` no dicionário, ou que `d.setdefault(k, v)` substitui o valor quando `k` já existe.',
    'Quando `k` não existe, `d.get(k, v)` devolve `v` sem alterar `d`, enquanto `d.setdefault(k, v)` devolve `v` e insere `k: v` em `d`. Se `k` já existir, ambos devolvem `d[k]` sem alterar nada.',
    '`d = {\'a\': 1}; print(d.get(\'b\', 9), len(d))` imprime `9 1`, mas `d = {\'a\': 1}; print(d.setdefault(\'b\', 9), len(d))` imprime `9 2`.',
    'Com `d = {\'a\': 1}`, quanto devolve `d.setdefault(\'a\', 99)`, e com que valor fica `d[\'a\']`?',
    ['DI-3'], 'Materiais teóricos da UC (Comparar get e setdefault)');
  T('DI-3', 'dict', 'dict-chaves', 'doc', 'Acesso por posição ou chave inexistente',
    'Achas que `d[0]` acede ao primeiro par do dicionário, ou que uma chave inexistente devolve `None`.',
    'O acesso num dicionário faz-se por chave e nunca por posição: `d[k]` procura a chave `k` e, se ela não existir, lança `KeyError` (para evitar o erro usa-se `d.get(k)`).',
    '`d = {\'a\': 10, \'b\': 20}; print(d.get(\'c\'))` imprime `None`, enquanto `d[\'c\']` e `d[0]` dão `KeyError`.',
    'Como obténs o valor associado à chave `\'z\'` em `d`, ou `0` caso a chave não exista, sem provocar `KeyError`?',
    ['DI-2', 'CO-2'], 'Materiais teóricos da UC (Dicionários: Indexação e KeyError)');
  T('DI-4', 'dict', 'dict-chaves', 'doc', 'Lista como chave de dicionário',
    'Achas que qualquer objeto, incluindo uma lista `[1, 2]`, pode servir de chave num dicionário.',
    'As chaves de um dicionário têm de ser de um tipo imutável (hashable), como `int`, `float`, `str` ou `tuple` (sem elementos mutáveis); os valores é que podem ser de qualquer tipo.',
    '`d = {(1, 2): \'ok\'}; print(d[(1, 2)])` imprime `ok`, mas `{[1, 2]: \'erro\'}` dá `TypeError`.',
    'Qual destes pares chave:valor é válido num dicionário: `[\'a\']: 1` ou `\'a\': [1, 2]`?',
    ['CO-1', 'TU-3'], 'Materiais teóricos da UC (Dicionários: chaves imutáveis e heterogeneidade)');
  T('DI-5', 'dict', 'dict-iter', 'doc', 'for x in d, list(d) e sorted(d) dão pares ou valores',
    'Achas que `for x in d:`, `list(d)` ou `sorted(d)` percorrem os valores ou os pares `(chave, valor)`.',
    'Iterar diretamente sobre um dicionário percorre apenas as chaves (pela ordem de inserção); `sorted(d)` devolve a lista das chaves ordenadas, e `d.items()` dá os pares `(chave, valor)`.',
    '`d = {\'b\': 1, \'a\': 2}; print(list(d), sorted(d))` imprime `[\'b\', \'a\'] [\'a\', \'b\']`.',
    'Que método usas no `for c, v in ...:` para receber a chave em `c` e o valor em `v`?',
    ['DI-1'], 'Materiais teóricos da UC (Ordem e Percorrer Dicionários)');
  T('DI-6', 'dict', 'dict-iter', 'doc', 'Ordem ao apagar e reinserir uma chave',
    'Achas que, se apagares uma chave com `del d[k]` e a voltares a atribuir, ela regressa à posição antiga.',
    'Os dicionários mantêm a ordem de inserção: atualizar uma chave existente mantém a sua posição, mas apagar uma chave e voltar a inseri-la coloca-a no fim.',
    '`d = {\'a\': 1, \'b\': 2, \'c\': 3}; del d[\'b\']; d[\'b\'] = 9; print(list(d))` imprime `[\'a\', \'c\', \'b\']`.',
    'Se em vez de `del d[\'b\']` fizesses só `d[\'b\'] = 9`, qual seria o resultado de `list(d)`?',
    ['DI-5'], 'Materiais teóricos da UC (Dicionários: Ordem a partir de 3.7)');
  T('DI-7', 'dict', 'dict-metodos', 'doc', 'pop e popitem em dicionários',
    'Achas que `d.pop(\'a\')` devolve o par `(\'a\', valor)` ou que `d.pop()` sem argumentos funciona num dicionário.',
    '`d.pop(k)` exige a chave `k`, retira o par e devolve apenas o valor (ou o 2.º argumento `default` se a chave não existir); já `d.popitem()` não leva argumentos e retira e devolve o último par `(chave, valor)` (LIFO).',
    '`d = {\'a\': 1, \'b\': 2}; print(d.pop(\'a\'), d.popitem())` imprime `1 (\'b\', 2)`.',
    'O que devolve `d.pop(\'z\', \'Oops!\')` quando `\'z\'` não é chave de `d`?',
    ['LI-7', 'DI-3'], 'Materiais teóricos da UC (Dicionários: Métodos pop e popitem)');
  T('DI-8', 'dict', 'dict-chaves', 'doc', 'Chaves repetidas num dicionário',
    'Achas que um dicionário pode guardar duas entradas com a mesma chave, ou que repetir uma chave dá erro.',
    'As chaves de um dicionário são todas distintas: atribuir a uma chave já existente (ou repeti-la num literal) substitui o valor anterior e mantém um só par.',
    '`d = {\'a\': 1, \'b\': 2, \'a\': 5}; print(len(d), d[\'a\'])` imprime `2 5`.',
    'Quantos elementos tem o dicionário `{1: \'a\', 1.0: \'b\'}`?',
    ['DI-6'], 'Materiais teóricos da UC (Dicionários: cada chave é associada a um só valor)');

  // ---- colecoes (Tuplos vs Listas vs Dicionários) ----
  T('CO-1', 'colecoes', 'col-mut-chaves', 'doc', 'Mutabilidade e chaves entre tuple, list e dict',
    'Achas que listas e tuplos podem ambos ser alterados por índice ou ambos servir de chave num dicionário.',
    'Tuplos são sequências imutáveis (não suportam `t[i] = x`, mas podem ser chaves de `dict`); listas são sequências mutáveis e dicionários são mapeamentos mutáveis (nenhum dos dois pode ser chave de `dict`).',
    '`d = {(1, 2): [3, 4]}; d[(1, 2)].append(5); print(d[(1, 2)])` imprime `[3, 4, 5]`, enquanto `{[1, 2]: 3}` e `(1, 2)[0] = 9` dão `TypeError`.',
    'Porque é que `(1, [2, 3])` também não pode ser chave de um dicionário, apesar de ser um tuplo?',
    ['TU-3', 'DI-4', 'LI-1'], 'Materiais teóricos da UC (Recordar Sequências, Listas e Dicionários)');
  T('CO-2', 'colecoes', 'col-acesso-fatias', 'doc', 'Fatiamento e indexação em sequências vs dicionários',
    'Achas que os dicionários suportam fatiamento `d[a:b]` como os tuplos e as listas, ou que dão `IndexError`.',
    'Tuplos e listas são sequências indexadas por posição (`0` a `len - 1`), suportam fatiamento `[a:b]` e lançam `IndexError`; dicionários são acedidos por chave, não têm fatiamento (`d[a:b]` dá `TypeError`) e lançam `KeyError`.',
    '`t = (10, 20, 30); L = [10, 20, 30]; print(t[1:], L[1:])` imprime `(20, 30) [20, 30]`, mas `d = {0: 10, 1: 20}; d[0:1]` dá `TypeError`.',
    'Com `L = [10, 20]` e `d = {1: 10, 2: 20}`, que erro dá `L[5]` e que erro dá `d[0]`?',
    ['DI-3', 'ST-3'], 'Materiais teóricos da UC (Dicionários: Porque não existe fatiamento??)');
  T('CO-3', 'colecoes', 'col-acesso-fatias', 'doc', 'Comportamento de in e for nas três coleções',
    'Achas que `x in col` procura sempre nos valores armazenados, quer `col` seja tuplo, lista ou dicionário.',
    'Em tuplos e listas, `x in col` e `for x in col:` percorrem os elementos; num dicionário, percorrem apenas as chaves (para os valores usa-se `d.values()`).',
    '`t = (10,); L = [10]; d = {1: 10}; print(10 in t, 10 in L, 10 in d)` imprime `True True False`.',
    'Para o mesmo `d = {1: 10}`, quanto vale `1 in d` e quanto vale `(1, 10) in d.items()`?',
    ['DI-1', 'DI-5'], 'Materiais teóricos da UC (Operações Básicas em Tuplos, Listas e Dicionários)');
  T('CO-4', 'colecoes', 'col-metodos-mem', 'doc', 'Literais vazios e de um elemento: (), [], {}',
    'Achas que `(5)` é um tuplo de um elemento ou que `{}` cria um tuplo/lista.',
    '`()` é o tuplo vazio e `(5,)` é um tuplo de 1 elemento (`(5)` é o inteiro `5`); `[]` é a lista vazia e `[5]` é uma lista de 1 elemento; `{}` é o dicionário vazio.',
    '`print(type((5)), type((5,)), type([5]), type({}))` imprime `<class \'int\'> <class \'tuple\'> <class \'list\'> <class \'dict\'>`.',
    'Quantos elementos têm `()`, `([],)` e `[()]`?',
    ['TU-1'], 'Materiais teóricos da UC (Literais de Tuplos, Listas e Dicionários)');
  T('CO-5', 'colecoes', 'col-metodos-mem', 'doc', 'Mutação in-place vs criação de objeto novo',
    'Achas que concatenar com `+` altera a coleção original ou que os métodos de lista/dicionário funcionam em tuplos.',
    'Tuplos não têm métodos que os modifiquem (`append`, `sort`, `pop` dão `AttributeError`) e `t + (x,)` cria um tuplo novo; listas e dicionários alteram-se no lugar com `L.append(x)` / `d[k] = v` mantendo o `id`, mas `L + [x]` cria uma lista nova.',
    '`t = (1, 2); L = [1, 2]; L.append(3); print(t + (3,), L)` imprime `(1, 2, 3) [1, 2, 3]`, enquanto `t.append(3)` dá `AttributeError`.',
    'Qual das três estruturas não permite usar a instrução `del col[0]`?',
    ['TU-3', 'LI-4', 'LI-1'], 'Materiais teóricos da UC (Mutabilidade em Sequências e Dicionários)');
  T('CO-6', 'colecoes', 'col-metodos-mem', 'doc', 'Conversões entre tuplos, listas e dicionários',
    'Achas que `list(d)` devolve uma lista de pares `[chave, valor]` ou que `dict([1, 2])` cria um dicionário.',
    '`list(t)` e `tuple(L)` convertem todos os elementos entre sequência mutável e imutável; `list(d)` e `tuple(d)` extraem apenas as chaves de `d` (para pares usa-se `list(d.items())`); e `dict(seq)` exige uma sequência de pares `(chave, valor)`, como `zip(chaves, valores)`.',
    '`d = {\'a\': 1, \'b\': 2}; print(tuple(d), list(d.values()))` imprime `(\'a\', \'b\') [1, 2]`.',
    'O que devolve `dict(zip((\'x\', \'y\'), [10, 20]))`?',
    ['DI-5'], 'Materiais teóricos da UC (Construtores list, tuple e dict)');

  // ---- func ----
  T('FN-1', 'func', 'func-def', 'lit', 'def corre a função',
    'Achas que escrever `def` já corre o corpo da função.',
    '`def` só define a função; o corpo corre cada vez que a função é chamada, por exemplo com `f()`.',
    'Um ficheiro só com `def f(): print(\'oi\')` não mostra nada; com uma linha `f()` a seguir, mostra `oi`.',
    'Quantas vezes aparece `oi` se o ficheiro tiver o `def` e depois `f()` duas vezes?',
    ['OR-1', 'FN-6'], 'Sorva 2012; ' + DOC + ' (definição de funções)');
  T('FN-2', 'func', 'retnone', 'lit', 'print é o mesmo que return',
    'Achas que uma função que faz `print` devolve o valor que imprimiu.',
    '`print` só mostra no ecrã; quem devolve um valor a quem chamou é o `return`. Sem `return`, a função devolve `None`.',
    'Com `def dobro(x): print(x * 2)`, as linhas `y = dobro(3)` e `print(y)` mostram `6` e depois `None`.',
    'Troca `print(x * 2)` por `return x * 2`: o que mostram agora as mesmas duas linhas?',
    ['FN-11', 'FN-12', 'PA-2'], DOC + ' (return e None); prática docente generalizada (sem frequência publicada)');
  T('FN-3', 'func', 'ret-fim', 'lit', 'return não sai logo',
    'Achas que, depois de um `return`, a função continua a correr as linhas seguintes.',
    'O `return` termina a função nesse instante; nada do que vem a seguir no corpo chega a correr.',
    'Com `def f():` e, no corpo, `return 1` seguido de `print(\'depois\')`, a linha `print(f())` mostra só `1`.',
    'Se o corpo de `f` for `return 1` seguido de `return 2`, quanto vale `f() + f()`?',
    ['FN-7', 'FN-4'], PMC + ' (DeferredReturn)');
  T('FN-4', 'func', 'ret-fim', 'lit', 'return sai de várias funções',
    'Achas que um `return` dentro de uma função chamada por outra termina as duas.',
    'O `return` só termina a função onde está e entrega o valor a quem a chamou, que continua a correr.',
    'Se `g` faz `return 1` e `f` faz `x = g()` seguido de `return x + 1`, então `f()` devolve 2.',
    'Com `def g(n): return n * 2` e `def f(n): return g(n) + 1`, que dois números mostra `print(f(3), g(3))`?',
    ['FN-3', 'FN-5'], PMC + ' (ReturnUnwindsMultipleFrames)');
  T('FN-5', 'func', 'func-def', 'lit', 'f(g(x)) chama f primeiro',
    'Achas que, em `f(g(x))`, a função de fora corre primeiro.',
    'Os argumentos são calculados antes da chamada: em `f(g(x))`, `g(x)` corre primeiro e o resultado é passado a `f`.',
    '`abs(min(-3, 2))` dá `3`: primeiro `min(-3, 2)` dá `-3`, depois `abs(-3)` dá `3`.',
    'Em `print(len(str(1234)))`, por que ordem correm as três funções?',
    ['FN-4', 'AR-7'], PMC + ' (OutsideInFunctionNesting)');
  T('FN-6', 'func', 'func-def', 'lit', 'Parênteses opcionais',
    'Achas que, sem argumentos, podes chamar uma função sem parênteses.',
    'Só `f()` chama a função; `f` sozinho é a própria função, e `print(f)` mostra algo como `<function f at 0x...>`.',
    'Com `def f(): return 5`, a linha `x = f` não corre nada, enquanto `x = f()` põe 5 em `x`.',
    'Que diferença há entre escrever `turtle.done` e `turtle.done()` no fim de um programa?',
    ['FN-1'], PMC + ' (ParenthesesOnlyIfArgument)');
  T('FN-7', 'func', 'retloop', 'lit', 'return dentro do ciclo',
    'Achas que um `return` dentro do ciclo só atua depois de o ciclo acabar.',
    'Um `return` dentro do `for` termina a função na volta em que é alcançado; para analisar todos os elementos, o `return` final fica depois do ciclo.',
    'Se `contem(t, alvo)` tiver `if x == alvo: return True` e `else: return False` dentro do `for`, só o primeiro elemento é verificado e `contem((1, 2), 2)` devolve False.',
    'Move o `return False` para depois do ciclo e verifica de novo `contem((1, 2), 2)`.',
    ['AC-3', 'FN-3'], PMC + ' (DeferredReturn); Ettles, Luxton-Reilly & Denny 2018');
  T('FN-8', 'func', 'func-args', 'lit', 'Argumentos associados pelo nome',
    'Achas que os argumentos são associados aos parâmetros pelo nome das variáveis.',
    'Os argumentos associam-se pela ordem: o primeiro argumento vai para o primeiro parâmetro, seja qual for o nome.',
    'Com `def f(a, b): return a - b` e `b, a = 1, 5`, a chamada `f(b, a)` devolve -4, porque o parâmetro `a` recebe 1.',
    'Com os mesmos valores, quanto devolve `f(a, b)`?',
    ['TE-4', 'FN-9'], 'Sorva 2012; ' + DOC + ' (chamadas)');
  T('FN-9', 'func', 'scope', 'lit', 'Atribuir na função muda a global',
    'Achas que atribuir a uma variável dentro de uma função muda a variável global com o mesmo nome.',
    'Uma atribuição dentro da função cria uma variável local; a global só muda se a função declarar `global x`.',
    'Com `x = 1` e `def f(): x = 5`, depois de `f()` a linha `print(x)` mostra `1`.',
    'Acrescenta `global x` como primeira linha de `f`: o que mostra agora `print(x)`?',
    ['FN-13', 'RG-5'], DOC + ' (nomes e âmbitos; instrução global); Sorva 2012');
  T('FN-10', 'func', 'defaults', 'doc', 'Omissão antes de obrigatório',
    'Achas que um parâmetro com valor por omissão pode vir antes de um sem valor.',
    'Os parâmetros com valor por omissão têm de vir depois de todos os parâmetros sem valor.',
    '`def f(a=1, b): pass` dá `SyntaxError`, e `def f(b, a=1): pass` é válido.',
    'Corrige o cabeçalho `def area(largura=1, altura):` de duas formas.',
    ['FN-14'], DOC + ' (valores por omissão)');
  T('FN-11', 'func', 'retnone', 'doc', 'Sem return devolve 0',
    'Achas que uma função sem `return` devolve 0 ou uma string vazia.',
    'Uma função que chega ao fim sem `return` devolve `None`, o valor especial que representa «nada».',
    'Com `def f(x): x * 2`, a conta é feita e deitada fora, por isso `print(f(4))` mostra `None`.',
    'Quanto vale `r` depois de `r = print(\'oi\')`?',
    ['FN-2'], DOC + ' (return e None)');
  T('FN-12', 'func', 'retnone', 'doc', 'O valor devolvido aparece sozinho',
    'Achas que o valor devolvido por `return` aparece sozinho no ecrã.',
    'Num ficheiro, o valor devolvido só aparece se o mostrares com `print`; é a consola interativa (`>>>`) que o mostra automaticamente.',
    'Um ficheiro com `def dobro(x): return x * 2` e a linha `dobro(5)` não mostra nada; com `print(dobro(5))`, mostra `10`.',
    'Que linha acrescentas para ver no ecrã o resultado de `soma(2, 3)`?',
    ['FN-2'], DOC + ' (modo interativo)');
  T('FN-13', 'func', 'scope', 'doc', 'Variável local visível fora',
    'Achas que uma variável criada dentro da função continua a existir depois da chamada.',
    'As variáveis locais só existem enquanto a função corre; para usar o resultado fora, devolve-o com `return` e guarda-o.',
    'Com `def f(): y = 3` e depois `f()`, a linha `print(y)` dá `NameError`.',
    'Reescreve `f` para que `y = f()` traga o 3 para fora.',
    ['FN-9'], DOC + ' (nomes e âmbitos)');
  T('FN-14', 'func', 'defaults', 'doc', 'O valor por omissão ganha sempre',
    'Achas que, havendo valor por omissão, o argumento passado na chamada é ignorado.',
    'O valor por omissão só se usa quando a chamada não passa esse argumento.',
    'Com `def g(a, b=2): return a * b`, `g(5)` devolve 10 e `g(5, 3)` devolve 15.',
    'Quanto devolvem `g(4)` e `g(4, 0)`?',
    ['FN-10', 'FN-8'], DOC + ' (valores por omissão)');

  // ---- turtle (turtle, math e random) ----
  T('MO-1', 'turtle', 'imports', 'doc', 'import math e sqrt sozinho',
    'Achas que, depois de `import math`, podes escrever `sqrt(16)` diretamente.',
    'Com `import math`, as funções usam-se com o prefixo do módulo, como em `math.sqrt(16)`.',
    '`import math; print(sqrt(16))` dá `NameError`, e `import math; print(math.sqrt(16))` imprime `4.0`.',
    'Que linha de import te deixa escrever só `sqrt(16)`?',
    ['MO-2', 'ER-4'], DOC + ' (instrução import)');
  T('MO-2', 'turtle', 'imports', 'doc', 'from import com prefixo',
    'Achas que, depois de `from math import sqrt`, também podes usar `math.sqrt`.',
    '`from math import sqrt` traz apenas o nome `sqrt`; o nome `math` não fica definido.',
    '`from math import sqrt; print(sqrt(16))` imprime `4.0`, mas `from math import sqrt; print(math.sqrt(16))` dá `NameError`.',
    'Depois de `from math import pi`, como escreves a área de um círculo de raio `r`?',
    ['MO-1'], DOC + ' (instrução import)');
  T('MO-3', 'turtle', 'random', 'doc', 'randint exclui o fim',
    'Achas que `random.randint(1, 6)` nunca dá 6, tal como o `range`.',
    '`random.randint(a, b)` pode devolver qualquer inteiro entre `a` e `b`, incluindo os dois extremos.',
    'Para simular um dado escreve-se `random.randint(1, 6)`; já `range(1, 6)` para no 5.',
    'Que chamada a `randint` dá um número de 0 a 10, ambos incluídos?',
    ['RG-1', 'ST-3'], DOC + ' (random.randint: a <= N <= b)');
  T('MO-4', 'turtle', 'math-float', 'doc', 'sqrt devolve int',
    'Achas que `math.sqrt(16)` devolve o inteiro 4.',
    '`math.sqrt` devolve sempre um float, mesmo para quadrados perfeitos.',
    '`math.sqrt(16)` dá `4.0` e `int(math.sqrt(16))` dá `4`.',
    'Diz o tipo de `math.sqrt(9) + 1`.',
    ['TY-6', 'AR-1'], DOC + ' (math.sqrt)');
  T('MO-5', 'turtle', 'math-float', 'doc', 'math em graus',
    'Achas que `math.sin(90)` trabalha em graus, como o turtle.',
    'As funções trigonométricas do `math` usam radianos, e converte-se com `math.radians`; o turtle, por omissão, usa graus.',
    '`math.sin(math.radians(90))` dá `1.0`, mas `round(math.sin(90), 2)` dá `0.89`.',
    'Quanto dá `round(math.cos(math.radians(60)), 2)`? E porque é que `math.cos(60)` não dá o mesmo?',
    ['MO-6'], DOC + ' (math: funções trigonométricas em radianos)');
  T('MO-6', 'turtle', 'turtle', 'doc', 'left(90) aponta para norte',
    'Achas que `left(90)` põe a tartaruga virada para cima, seja qual for a direção em que estava.',
    '`left` e `right` rodam a partir da direção atual; já `setheading` define uma direção absoluta (0 é este, 90 é norte), e `home()` volta ao centro virada a este.',
    'Começando virada a este, `left(90)` duas vezes deixa a tartaruga virada a oeste, e não a norte.',
    'Virada a norte, para onde fica a tartaruga depois de `right(90)` e `right(45)`?',
    ['MO-7', 'MO-9'], DOC + ' (turtle: left, right e setheading)');
  T('MO-7', 'turtle', 'turtle', 'inf', 'Triângulo pelo ângulo interno',
    'Achas que, para desenhar um triângulo, a tartaruga vira o ângulo interno de 60°.',
    'A tartaruga vira o ângulo externo: num polígono regular de `n` lados, `left(360 / n)`, e as viragens somam 360°.',
    'No triângulo, `forward(100)` e `left(120)` três vezes fecham a figura; com `left(60)`, a tartaruga só deu meia volta e a figura fica aberta.',
    'Num hexágono regular, que número pões em `left(...)` depois de cada `forward`? E num quadrado?',
    ['MO-6'], DOC + ' (turtle); Abelson & diSessa 1981 (Turtle Geometry); confusão observada por docentes, não documentada');
  T('MO-8', 'turtle', 'imports', 'doc', 'Ficheiro com nome de módulo',
    'Achas que podes chamar ao teu ficheiro `random.py` ou `turtle.py` sem consequências.',
    'Python procura os módulos primeiro na pasta do teu programa: um ficheiro `random.py` esconde o módulo `random` verdadeiro.',
    'Com o teu `random.py` na pasta, `import random` carrega esse ficheiro e `random.randint(1, 6)` falha com `AttributeError`.',
    'Se guardares o teu programa como `turtle.py` e ele começar por `import turtle`, que ficheiro é carregado: o teu ou o módulo verdadeiro?',
    ['MO-1'], DOC + ' (inicialização de sys.path: a pasta do programa vem primeiro)');
  T('MO-9', 'turtle', 'turtle', 'doc', 'circle com raio negativo',
    'Achas que o sinal do raio em `circle` não muda nada, ou que um raio negativo dá erro.',
    'Com raio positivo, o centro fica à esquerda da tartaruga e o desenho segue o sentido contrário ao dos ponteiros do relógio; com raio negativo, o centro fica à direita e segue o sentido dos ponteiros.',
    'Virada a este, `circle(50)` desenha uma circunferência acima da tartaruga e `circle(-50)` uma do mesmo tamanho abaixo dela.',
    'Virada a norte, de que lado fica o centro de `circle(-30)`?',
    ['MO-6'], DOC + ' (turtle.circle)');
  T('MO-10', 'turtle', 'turtle', 'inf', 'penup para a tartaruga',
    'Achas que, depois de `penup()`, a tartaruga deixa de se mover.',
    '`penup()` só levanta a caneta: a tartaruga continua a andar e a rodar, mas não desenha até `pendown()`.',
    'Depois de `penup()`, `forward(50)` muda a posição em 50 passos sem deixar traço.',
    'Virada a este, no ponto (0, 0), depois de `forward(20)`, `penup()`, `forward(10)`, `pendown()` e `forward(20)`, quantos traços ficam desenhados, e em que ponto termina a tartaruga?',
    ['MO-6'], DOC + ' (turtle: penup e pendown); inferência docente');

  // ---- bug ----
  T('VA-1', 'bug', 'sintaxe', 'lit', '= para comparar',
    'Achas que `=` serve para comparar dois valores numa condição.',
    '`=` atribui e `==` compara; dentro de um `if` ou de um `while` usa-se `==`.',
    '`if n % 2 = 0: pass` dá `SyntaxError`, e `n = 4; print(n % 2 == 0)` imprime `True`.',
    'Depois de `x = 4` e `x = x + 1`, quanto vale `x`? E a seguir, `print(x == x + 1)` muda o valor de `x`?',
    ['IF-4', 'ER-7'], PMC + ' (AssignCompares); Altadmri & Brown 2015 (= vs ==)');
  T('ER-1', 'bug', 'sintaxe', 'lit', 'O erro está na linha indicada',
    'Achas que o erro está sempre exatamente na linha que a mensagem indica.',
    'Num erro de sintaxe, a causa pode estar numa linha anterior, como um parêntese ou umas aspas por fechar; desde o Python 3.10, a mensagem diz, por exemplo, que um `(` nunca foi fechado.',
    'Em `x = (1 + 2` seguido de `print(x)`, a causa está na primeira linha, onde falta o `)`, embora o Python 3.9 e anteriores apontem para a segunda.',
    'Num ficheiro com `n = int(\'3\'` na linha 1 e `print(n)` na linha 2, em que linha está o carácter que falta, e qual é?',
    ['ER-2', 'PA-1'], 'Pritchard 2015 («invalid syntax» é genérico); Becker et al. 2019; ' + DOC + ' (novidades do 3.10)');
  T('ER-2', 'bug', 'traceback', 'doc', 'A primeira linha do traceback',
    'Achas que o erro está descrito na primeira linha do traceback.',
    'Um traceback lê-se de baixo para cima: a última linha diz o tipo de erro e a mensagem, e as de cima mostram onde aconteceu.',
    'Num traceback que começa com `Traceback (most recent call last):` e acaba com `TypeError: can only concatenate str (not "int") to str`, o erro é o `TypeError` da última linha.',
    'Se a última linha de um traceback for `ValueError: invalid literal for int() with base 10: \'abc\'`, qual é o tipo de erro e que valor o causou?',
    ['ER-1', 'ER-5'], DOC + ' (exceções incorporadas)');
  // ---- fich ----
  T('FI-1', 'fich', 'fich-ler', 'doc', 'readline() sem o \\n',
    'Achas que `readline()` devolve a linha sem a mudança de linha no fim.',
    'Cada linha lida de um ficheiro (por `readline()`, `readlines()` ou pelo `for`) traz o `\\n` no fim, exceto talvez a última; usa `strip()` para o tirar.',
    'Com o ficheiro `a\\nb\\n`, `readline()` devolve `\'a\\n\'` e não `\'a\'`.',
    'O que mostra `print(len(f.readline()))` se a primeira linha do ficheiro for `ola`?',
    ['FI-3'], DOC + ' (io.TextIOWrapper.readline)');
  T('FI-2', 'fich', 'fich-escrever', 'doc', 'O modo w acrescenta',
    'Achas que abrir com `\'w\'` acrescenta texto ao que já está no ficheiro.',
    'O modo `\'w\'` apaga o conteúdo logo ao abrir; para acrescentar no fim usa `\'a\'`.',
    'Se `n.txt` tiver `antes`, depois de `open(\'n.txt\', \'w\').write(\'x\')` fica só `x`.',
    'Que modo usarias para guardar um registo novo num ficheiro de histórico sem perder os anteriores?',
    ['FI-4'], DOC + ' (open, modos)');
  T('FI-3', 'fich', 'fich-ler', 'doc', 'Ler outra vez começa do início',
    'Achas que cada `read()` volta a ler o ficheiro desde o princípio.',
    'O ficheiro tem uma posição atual: cada leitura avança-a, e depois de ler tudo `read()` devolve `\'\'`. Só `seek(0)` volta ao início.',
    'Depois de `f.read()`, um segundo `f.read()` devolve a string vazia.',
    'O que devolve `f.readline()` logo a seguir a `f.readlines()`?',
    ['FI-1'], DOC + ' (io, posição no ficheiro)');
  T('FI-4', 'fich', 'fich-escrever', 'lit', 'write() muda de linha',
    'Achas que `write()` funciona como o `print` e muda de linha sozinho.',
    '`write(s)` escreve exatamente `s`: para mudar de linha tens de escrever `\'\\n\'`. Além disso só aceita strings e devolve o número de caracteres escritos.',
    'Dois `f.write(\'a\')` seguidos deixam `aa` no ficheiro, na mesma linha.',
    'Como escreverias os números 1, 2 e 3 em linhas diferentes com `write`?',
    ['FI-2'], DOC + ' (io.TextIOWrapper.write)');
  T('FI-5', 'fich', 'fich-abrir', 'doc', 'Abrir para leitura cria o ficheiro',
    'Achas que `open(nome)` cria o ficheiro quando ele não existe.',
    'Com o modo por omissão `\'r\'`, um ficheiro inexistente dá `FileNotFoundError`; só `\'w\'` e `\'a\'` o criam.',
    '`open(\'nao_existe.txt\')` dá `FileNotFoundError`, mas `open(\'nao_existe.txt\', \'a\')` cria-o vazio.',
    'Que modo podes usar para abrir um ficheiro que talvez ainda não exista, sem apagar nada?',
    ['FI-2'], DOC + ' (open)');
  T('FI-6', 'fich', 'fich-with', 'doc', 'Usar o ficheiro depois do with',
    'Achas que depois do bloco `with` ainda podes ler do ficheiro.',
    'O `with` fecha o ficheiro no fim do bloco: depois disso, ler ou escrever dá `ValueError: I/O operation on closed file`.',
    'Depois de `with open(\'t.txt\') as f: pass`, `f.read()` dá erro e `f.closed` é `True`.',
    'Onde tem de ficar o `for linha in f:` para funcionar: dentro ou fora do `with`?',
    ['FI-3'], DOC + ' (with, gestores de contexto)');

  T('ER-3', 'bug', 'sintaxe', 'doc', 'Com SyntaxError, as linhas de cima correm',
    'Achas que, havendo um `SyntaxError` a meio do ficheiro, as linhas antes dele ainda correm.',
    'Python verifica a sintaxe do ficheiro inteiro antes de correr: com um `SyntaxError`, nenhuma linha corre.',
    'Um ficheiro com `print(\'a\')` e, na linha seguinte, `if x = 1:` não mostra o `a`, só o `SyntaxError`; já com um `NameError` na segunda linha, o `a` aparece antes do erro.',
    'Num ficheiro com `print(\'a\')` nas linhas 1 a 4 e `if x = 1:` na linha 5, quantas vezes aparece `a` no ecrã?',
    ['ER-1', 'TE-2'], DOC + ' (erros de sintaxe vs exceções)');
  T('ER-4', 'bug', 'erro-exec', 'lit', 'NameError visto como problema de valor',
    'Achas que um `NameError` quer dizer que a variável tem um valor que não devia ter.',
    '`NameError` quer dizer que o nome não existe nesse ponto: um erro de escrita, maiúsculas trocadas, aspas esquecidas ou uso antes da atribuição.',
    '`Print(1)` dá `NameError`, e `idade = 3; print(Idade)` dá `NameError`.',
    'Na mensagem `NameError: name \'totl\' is not defined`, que nome procurarias no código?',
    ['TY-8', 'OR-1', 'MO-1'], 'Pritchard 2015 (NameError: 15,1 % dos erros)');
  T('ER-5', 'bug', 'erro-exec', 'doc', 'TypeError e ValueError iguais',
    'Achas que `TypeError` e `ValueError` são a mesma coisa.',
    '`TypeError` é um tipo inadequado para a operação; `ValueError` é o tipo certo com um valor impossível.',
    '`\'a\' + 1` dá `TypeError`, `len(5)` dá `TypeError` e `int(\'abc\')` dá `ValueError`.',
    'Que erro dá `int(\'12a\')`? E `\'12\' * \'2\'`?',
    ['TY-3', 'TY-4'], DOC + ' (exceções incorporadas)');
  T('ER-6', 'bug', 'sintaxe', 'lit', 'IndentationError é estética',
    'Achas que um `IndentationError` é só uma questão de estética.',
    'A indentação faz parte da sintaxe: um bloco sem recuo, ou com recuos incoerentes, impede o programa de correr.',
    'Um `if True:` seguido de `print(1)` na linha seguinte sem recuo provoca `IndentationError`.',
    'Num ficheiro com `for i in range(2):` e, na linha seguinte, `print(i)` sem recuo, quantos números aparecem antes do erro?',
    ['IF-5', 'PA-1'], 'Pritchard 2015 (IndentationError no top 5)');
  T('ER-7', 'bug', 'sintaxe', 'lit', 'Atribuir a uma chamada',
    'Achas que `sqrt(y) = x` é uma forma válida de escrever uma relação matemática.',
    'À esquerda do `=` fica o nome que recebe o valor; a expressão a calcular vai para a direita, como em `x = sqrt(y)`.',
    '`sqrt(y) = x` dá `SyntaxError`, com uma mensagem sobre «function call»; já `y = 16 ** 0.5; print(y)` imprime `4.0`.',
    'Reescreve `2 * n = total` como uma atribuição válida a `n`.',
    ['VA-1', 'VA-2'], 'Pritchard 2015 (exemplo «can\'t assign to function call»)');
  T('ER-8', 'bug', 'erro-exec', 'inf', 'Ciclo infinito dá erro',
    'Achas que um ciclo infinito faz o Python mostrar uma mensagem de erro.',
    'Um ciclo infinito não dá erro nenhum: o programa fica a correr para sempre. É um erro lógico, que se encontra a ler o código.',
    'Com `i = 0` e `while i < 5: i -= 1`, `i` afasta-se de 5 e o ciclo nunca termina, sem qualquer mensagem.',
    'Com `i = 1` e `while i != 10: i += 2`, o ciclo chega a terminar? Que valores toma `i` nas três primeiras voltas?',
    ['WH-7'], 'Inferência docente; Spohrer & Soloway 1986');

  // ---- order ----
  T('IF-5', 'order', 'order', 'lit', 'Indentação decorativa',
    'Achas que a indentação serve só para o código ficar arrumado.',
    'Em Python, a indentação define os blocos: as linhas com mais recuo a seguir a `if`, `for`, `while` ou `def` pertencem a esse bloco.',
    'Com `x = 0`, um `print(\'fim\')` recuado debaixo de `if x > 0:` não corre; o mesmo `print` sem recuo mostra sempre `fim`.',
    'Com `x = 0`, depois `if x > 0:`, um `print(\'a\')` recuado e um `print(\'b\')` sem recuo, o que aparece no ecrã?',
    ['AC-3', 'ER-6'], 'Pritchard 2015 (IndentationError no top 5); ' + DOC + ' (indentação)');
  T('AC-3', 'order', 'bloco', 'lit', 'print ou return dentro do ciclo',
    'Achas que um `print` ou `return` recuado dentro do ciclo é igual a pô-lo depois do ciclo.',
    'A indentação decide a que bloco pertence a linha: dentro do ciclo, corre em cada volta; ao nível do `for`, corre uma vez no fim.',
    'Com `s = 0` e `for i in range(1, 4): s += i`, um `print(s)` dentro do ciclo mostra `1`, `3` e `6`; o mesmo `print(s)` depois do ciclo mostra só `6`.',
    'Numa função que procura um valor num tuplo, onde deve ficar o `return False`?',
    ['FN-7', 'AC-1', 'IF-5'], 'Soloway 1986 (planos); Ettles, Luxton-Reilly & Denny 2018');
  T('VA-5', 'order', 'sequencia', 'lit', 'Instruções todas ao mesmo tempo',
    'Achas que as instruções correm todas ao mesmo tempo, ou pela ordem que faz mais sentido.',
    'As instruções correm uma a uma, de cima para baixo; uma atribuição só afeta as linhas que vêm depois dela.',
    '`x = 1; print(x); x = 2` imprime `1`: o `x = 2` ainda não tinha acontecido.',
    'Se trocares as duas últimas instruções de `x = 1; print(x); x = 2`, que número aparece no ecrã?',
    ['VA-3', 'OR-1'], 'Swidan, Hermans & Smit 2018 (execução sequencial); Pea 1986');
  T('OR-1', 'order', 'sequencia', 'doc', 'Usar antes de criar',
    'Achas que podes usar uma variável ou chamar uma função antes da linha que a cria, desde que ela exista algures no ficheiro.',
    'Um nome só existe depois de a linha que o cria ter corrido: o `def` e as atribuições têm de vir antes do uso.',
    '`print(total); total = 5` dá `NameError`, e chamar `f()` antes do `def f():` também falha com `NameError`.',
    'Num ficheiro com `f()` na linha 1 e `def f(): print(\'oi\')` na linha 2, que erro aparece? E o que mostra o ficheiro com as duas linhas trocadas?',
    ['VA-5', 'FN-1', 'ER-4'], DOC + ' (modelo de execução: nomes e ligações)');

  // ---- papel ----
  T('PA-1', 'papel', 'papel-sintaxe', 'lit', 'Dois pontos esquecidos',
    'Achas que os dois pontos no fim de `def`, `if`, `for` e `while` são opcionais.',
    'Todo o cabeçalho de bloco (`def`, `if`, `elif`, `else`, `for`, `while`) termina com `:`, e o bloco a seguir tem recuo.',
    '`for i in range(3) print(i)` dá `SyntaxError`, e `for i in range(3): print(i)` imprime `0`, `1` e `2`.',
    'Num ficheiro com `while n > 0` na linha 1, sem `:`, e `n -= 1` com recuo na linha 2, que erro aparece, e em que linha?',
    ['ER-6', 'IF-4'], 'Pritchard 2015 (SyntaxError é o erro mais frequente); ' + DOC + ' (instruções compostas)');
  T('PA-2', 'papel', 'papel-func', 'inf', 'input() em vez de parâmetros',
    'Achas que uma função deve pedir os dados com `input()` mesmo quando os recebe como parâmetros.',
    'Quando o enunciado diz «a função recebe `n`», o valor chega pelo parâmetro na chamada; o `input()`, se for preciso, fica fora da função.',
    '`def dobro(n): return n * 2` responde a `dobro(4)` com 8; se a função fizer `n = input()`, ignora o 4 e fica à espera de que o utilizador escreva.',
    'Com `def dobro(n):` e, no corpo, `n = int(input())` seguido de `return n * 2`, quanto devolve `dobro(4)` se o utilizador escrever 7?',
    ['FN-2', 'TY-1'], 'Inferência docente (escrita de funções à mão); ' + DOC + ' (definição de funções)');
  T('PA-3', 'papel', 'papel-func', 'inf', 'Um exemplo chega',
    'Achas que, se a função funciona com um exemplo, funciona com todos.',
    'Testa à mão os casos-limite: tuplo ou string vazios, um só elemento, valores negativos, e o primeiro e o último elementos.',
    'Uma função `maior(t)` que começa com `m = t[0]` funciona para `(3, 8, 1)`, mas `maior(())` falha com `IndexError`.',
    'Se `media(t)` fizer `return sum(t) / len(t)`, quanto devolve `media((4,))`? E o que acontece com `media(())`?',
    ['FN-7', 'ST-1'], 'Inferência docente; Ettles, Luxton-Reilly & Denny 2018 (erros lógicos)');
  T('BO-5', 'papel', 'papel-sintaxe', 'lit', '&& como «e» lógico',
    'Achas que o «e» lógico se escreve `&&` ou `&`, como noutras linguagens.',
    'Em Python, os operadores lógicos são palavras: `and`, `or` e `not`.',
    '`True && False` dá `SyntaxError`, e `True and False` dá `False`.',
    'Reescreve `x > 0 && x < 10` em Python de duas formas.',
    ['BO-6', 'BO-3'], PMC + ' (NoSingleLogicAnd); Altadmri & Brown 2015 (& vs &&)');
  T('BO-6', 'papel', 'papel-sintaxe', 'doc', 'true em minúsculas',
    'Achas que `true` e `false`, em minúsculas, são os valores booleanos.',
    'Os valores booleanos escrevem-se com maiúscula, `True` e `False`, tal como `None`.',
    '`true` dá `NameError`, e `type(True)` dá `<class \'bool\'>`.',
    'Destas quatro linhas, quais dão `NameError`: `x = True`, `x = false`, `x = none` e `x = None`?',
    ['BO-5', 'ER-4'], DOC + ' (constantes incorporadas)');

  // ---------------------------------------------------------------------------------------------
  // Feedback card (Shute 2008: non-evaluative, specific; Narciss/Keuning: KR, KM, KC, KH)

  // pt-PT words that mark a sentence (as opposed to program output such as 'a', 'e', 'o' on their own)
  var FUNC_WORDS = ['o', 'a', 'os', 'as', 'e', 'de', 'do', 'da', 'dos', 'das', 'um', 'uma', 'que', 'com', 'para',
    'no', 'na', 'nos', 'nas', 'em', 'se', 'não', 'ao', 'é', 'por', 'mas', 'ou'];
  var ARTICLES = ['O', 'A', 'Os', 'As', 'Um', 'Uma'];
  var EMPTY = '«não aparece nada»';

  function rep(c, n) {
    var out = '';
    while (n-- > 0) out += c;
    return out;
  }

  // Prose (« ») only for clear pt-PT text; outputs, values, errors and anything doubtful are code
  function looksProse(s) {
    var bare = s.replace(/'[^']*'|"[^"]*"/g, ' ').replace(/^\s+|\s+$/g, '');
    if (!bare || /[()\[\]{}=+*\/%<>_#\\|&^~@$⏎␣→]/.test(bare)) return false;
    var w = bare.split(/\s+/), letters = 0, longW = 0, fn = false;
    for (var i = 0; i < w.length; i++) {
      var k = w[i].replace(/[,.;:!?]$/, '');
      if (/^[A-Za-zÀ-ÿ]+$/.test(k)) {
        letters++;
        if (k.length >= 3) longW++;
        if (FUNC_WORDS.indexOf(k.toLowerCase()) >= 0) fn = true;
      } else if (!/^\d+$/.test(k)) {
        return false;
      }
    }
    var accent = /[À-ÿ]/.test(bare), cap = /^[A-ZÀ-Þ]/.test(bare);
    if (w.length >= 3) return longW >= 2 && (accent || fn || cap);
    if (w.length === 2) return letters === 2 && longW >= 1 && ARTICLES.indexOf(w[0]) >= 0; // 'Um algoritmo'
    return cap && accent && bare.length >= 5; // 'Decomposição'
  }

  // Format a student/correct answer for inline display: one line, visible edge spaces, bounded, no stray backticks.
  // allSpaces marks every space (used when two answers differ only in whitespace).
  function show(v, asCode, allSpaces) {
    var s = String(v);
    if (s === '') return EMPTY;
    var lines = s.replace(/\x60/g, '\'').split(/\r\n|[\r\n\u2028\u2029]/);
    for (var i = 0; i < lines.length; i++) {
      var ln = lines[i].replace(/\t/g, '→').replace(/[\v\f\u00a0]/g, ' ').replace(/[\x00-\x1f\x7f]/g, '\ufffd');
      lines[i] = allSpaces ? ln.replace(/ /g, '␣') : ln.replace(/^ +| +$/g, function (m) { return rep('␣', m.length); });
    }
    s = lines.join(' ⏎ ').replace(/ +$/, '');
    if (s.length > 60) {
      // cut on a code-point boundary (never between the two halves of a surrogate pair)
      var cut = 57, cc = s.charCodeAt(cut - 1);
      if (cc >= 0xd800 && cc <= 0xdbff) cut--;
      s = s.slice(0, cut) + '…';
    }
    var code = asCode === true || (asCode !== false && !looksProse(s));
    return code ? '`' + s + '`' : '«' + s + '»';
  }

  // Present means given (null/undefined = absent); '' is an answer: nothing printed
  function has(ctx, k) {
    return !!ctx && ctx[k] != null;
  }

  function squash(s) {
    return String(s).replace(/\s+/g, ' ').replace(/^ | $/g, '');
  }

  function card(tagId, ctx) {
    var t = tag(tagId);
    var asCode = ctx && typeof ctx.code === 'boolean' ? ctx.code : null;
    var hasC = has(ctx, 'correct'), hasA = has(ctx, 'chosen');
    // answers that differ only in whitespace get every space marked, so they never look the same
    var allSp = hasC && hasA && String(ctx.chosen) !== String(ctx.correct) && squash(ctx.chosen) === squash(ctx.correct);
    var shownC = hasC ? show(ctx.correct, asCode, allSp) : '';
    var shownA = hasA ? show(ctx.chosen, asCode, allSp) : '';
    if (hasA && hasC && shownA === shownC && String(ctx.chosen) !== String(ctx.correct)) hasA = false; // still alike after the cut
    var verif = 'Ainda não.' + (hasC ? ' A resposta certa é ' + shownC + '.' : '');
    if (!t) {
      return {
        verificacao: verif,
        crenca: '',
        contraste: '',
        proximo: 'Traça o código linha a linha com uma tabela de variáveis e compara cada passo com a tua resposta.'
      };
    }
    var body = t.crenca.replace(/^Achas que/, '');
    var crenca = hasA ? 'Se respondeste ' + shownA + ', talvez aches que' + body : 'Talvez aches que' + body;
    return { verificacao: verif, crenca: crenca, contraste: t.regra + ' ' + t.contraste, proximo: t.proximo };
  }

  // ---------------------------------------------------------------------------------------------
  // Lookups

  function tag(id) {
    return Object.prototype.hasOwnProperty.call(TAGS, id) ? TAGS[id] : null;
  }

  function concept(id) {
    if (Object.prototype.hasOwnProperty.call(ALIAS, id)) id = ALIAS[id];
    return Object.prototype.hasOwnProperty.call(CONCEPTS, id) ? CONCEPTS[id] : null;
  }

  function conceptsOf(cat) {
    var out = [];
    for (var i = 0; i < CONCEPT_ORDER.length; i++) if (CONCEPTS[CONCEPT_ORDER[i]].cat === cat) out.push(CONCEPTS[CONCEPT_ORDER[i]]);
    return out;
  }

  function tagsOf(cat) {
    var out = [];
    for (var i = 0; i < TAG_ORDER.length; i++) if (TAGS[TAG_ORDER[i]].cat === cat) out.push(TAGS[TAG_ORDER[i]]);
    return out;
  }

  function tagsOfConcept(id) {
    var c = concept(id), out = [];
    if (!c) return out;
    for (var i = 0; i < TAG_ORDER.length; i++) if (TAGS[TAG_ORDER[i]].concept === c.id) out.push(TAGS[TAG_ORDER[i]]);
    return out;
  }

  return {
    CATS: CATS,
    TAGS: TAGS,
    CONCEPTS: CONCEPTS,
    ALIAS: ALIAS,
    TAG_ORDER: TAG_ORDER,
    CONCEPT_ORDER: CONCEPT_ORDER,
    card: card,
    tag: tag,
    concept: concept,
    conceptsOf: conceptsOf,
    tagsOf: tagsOf,
    tagsOfConcept: tagsOfConcept
  };
})();
