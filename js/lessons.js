// Livro de Feitiços: uma mini-lição por conceito (ideia, exemplo com o resultado no ecrã e a armadilha mais comum).
// Os exemplos são verificados contra o CPython pelo teste das lições.
var LESSONS = (function () {
  'use strict';
  var L = {};
  function S(id, titulo, ideia, codigo, saida, armadilha) { L[id] = { titulo: titulo, ideia: ideia, codigo: codigo, saida: saida, armadilha: armadilha }; }

  // ---------- Primeiros Passos ----------
  S('print', 'O feitiço print', 'print mostra valores no ecrã. Cada vírgula põe um espaço entre os valores e, no fim, muda de linha. sep muda o separador e end muda o que vem no fim.',
    ["print('ola', 3, True)", "print('a', 'b', sep='-')", "print('sem', end=' ')", "print('linha')"], 'ola 3 True\na-b\nsem linha',
    'As aspas não aparecem no ecrã: print mostra o conteúdo da string, não a forma como a escreveste.');
  S('atrib', 'Atribuição', 'x = expressão calcula primeiro o lado direito e só depois guarda o resultado no nome da esquerda. Lê o = como «passa a valer».',
    ['x = 5', 'y = x + 2', 'x = 10', 'print(x, y)'], '10 7',
    'Mudar x depois não muda y: y guardou o valor que x tinha naquele momento.');
  S('augassign', 'Atribuição aumentada', 'x += 3 é o mesmo que x = x + 3. Também existem -=, *=, /=, //= e %=.',
    ['x = 4', 'x += 3', 'x *= 2', 'print(x)'], '14',
    'Atualiza a tabela de variáveis linha a linha: cada instrução usa o valor que x tem nesse momento.');
  S('divreal', 'Divisão real', 'O operador / dá sempre um float, mesmo quando a divisão é exata.',
    ['print(6 / 3)', 'print(7 / 2)', 'print(type(6 / 3))'], "2.0\n3.5\n<class 'float'>",
    '6 / 3 dá 2.0 e não 2: o .0 aparece no ecrã.');
  S('divmod', 'Divisão inteira e resto', '// dá o quociente inteiro (arredonda para baixo) e % dá o resto. Juntos: a == (a // b) * b + a % b.',
    ['print(17 // 5, 17 % 5)', 'print(-7 // 2, -7 % 2)'], '3 2\n-4 1',
    'Com negativos, // arredonda para baixo (para -infinito), não para zero: -7 // 2 dá -4.');
  S('prec', 'Precedência', 'Ordem: primeiro **, depois * / // %, depois + -, depois comparações, e por fim not, and, or. Os parênteses mandam em tudo.',
    ['print(2 + 3 * 4)', 'print((2 + 3) * 4)', 'print(2 ** 3 ** 2)'], '14\n20\n512',
    '** associa da direita para a esquerda: 2 ** 3 ** 2 é 2 ** 9.');
  S('bool', 'Lógica booleana', 'and só é True se as duas partes forem True; or é True se pelo menos uma for. not inverte. A ordem é not, and, or.',
    ['print(True or False and False)', 'print(not 3 > 5)', 'print(3 < 5 < 7)'], 'True\nTrue\nTrue',
    'and é avaliado antes de or: True or False and False é True or (False and False).');
  S('type', 'Tipos de dados', 'Cada valor tem um tipo: int (inteiro), float (real), str (texto), bool (True/False). type() diz qual é.',
    ["print(type(3), type(3.0))", "print(type('3'), type(3 > 2))"], "<class 'int'> <class 'float'>\n<class 'str'> <class 'bool'>",
    "'3' entre aspas é texto, não número: '3' + 1 dá erro.");
  S('concat', 'Juntar com +', 'Com strings (e tuplos), + junta em vez de somar, e * repete.',
    ["print('ab' + 'cd')", "print('ab' * 3)", "print('1' + '2')"], 'abcd\nababab\n12',
    "'1' + '2' dá '12' e não 3: são strings.");
  S('input', 'input devolve texto', 'input() mostra a mensagem, espera que escrevas e devolve sempre uma str, mesmo que escrevas um número.',
    ["idade = input('Idade? ')   # escreves 20", 'print(idade + idade)'], 'Idade? 2020',
    'Para fazer contas tens de converter: int(input(...)) ou float(input(...)).');
  S('conv', 'Conversões', 'int(), float() e str() criam um valor novo do tipo pedido. int() de um float corta a parte decimal (trunca para zero).',
    ["print(int('42') + 1)", 'print(int(3.9), int(-3.9))', "print(str(5) + '!')", "print(float('2.5') * 2)"], '43\n3 -3\n5!\n5.0',
    "int('3.5') dá ValueError: int() só aceita texto de um número inteiro.");
  S('typeerr', 'Misturar tipos', 'O Python não converte tipos sozinho: somar texto com números dá TypeError.',
    ["x = 'idade: ' + str(20)", 'print(x)', "y = 'idade: ' + 20   # TypeError"], 'idade: 20',
    'Converte com str() antes de juntar texto e números, ou usa vírgulas no print.');
  S('sintaxe', 'Erros de sintaxe', 'Um SyntaxError impede o programa de correr: nenhuma linha é executada. Os mais comuns: faltar :, = em vez de ==, parênteses ou aspas por fechar.',
    ['n = 7', 'if n == 7:', "    print('sete')"], 'sete',
    'O erro às vezes está na linha de cima da que o Python indica (um parêntese que ficou aberto).');
  S('interp', 'O interpretador', 'O Python lê e executa uma instrução de cada vez, de cima para baixo. Algumas mudam o estado (atribuições), outras controlam o fluxo (if, while, for).',
    ['x = 1', 'print(x)', 'x = x + 1', 'print(x)'], '1\n2',
    'Um nome só existe depois da linha que o cria: usá-lo antes dá NameError.');
  S('objeto', 'Objetos', 'Tudo em Python é um objeto com identidade (id), tipo (type) e valor. == compara valores; is compara se é o mesmo objeto.',
    ['a = [1, 2]', 'b = [1, 2]', 'print(a == b, a is b)'], 'True False',
    'Dois objetos podem ter o mesmo valor sem serem o mesmo objeto.');

  // ---------- Floresta do Controlo ----------
  S('ifelif', 'if, elif, else', 'As condições são testadas por ordem e só corre o primeiro ramo verdadeiro. O else corre quando nenhuma é verdadeira.',
    ['n = 15', 'if n > 10:', "    print('grande')", 'elif n > 5:', "    print('médio')", 'else:', "    print('pequeno')"], 'grande',
    'Mesmo que o elif também fosse verdadeiro, já não é testado depois de um ramo correr.');
  S('while', 'Ciclo while', 'O while repete o bloco enquanto a condição for verdadeira. Algo dentro do bloco tem de a tornar falsa, senão o ciclo nunca acaba.',
    ['n = 1', 'while n < 20:', '    n = n * 3', 'print(n)'], '27',
    'A condição só é verificada no início de cada volta: o último valor pode passar do limite.');
  S('breakcont', 'break e continue', 'break sai do ciclo de imediato. continue salta o resto da volta atual e passa à seguinte.',
    ['for i in range(6):', '    if i == 2:', '        continue', '    if i == 4:', '        break', '    print(i)'], '0\n1\n3',
    'continue não sai do ciclo: só salta esta volta.');
  S('range-fim', 'O range', 'range(fim) vai de 0 até fim-1. range(início, fim) começa no início e para antes do fim. O fim nunca entra.',
    ['print(list(range(4)))', 'print(list(range(2, 6)))', 'print(list(range(1, 10, 3)))'], '[0, 1, 2, 3]\n[2, 3, 4, 5]\n[1, 4, 7]',
    'range(1, 5) tem 4 números, não 5.');
  S('rangeneg', 'Contar para trás', 'Com passo negativo, o início tem de ser maior do que o fim, e o fim continua a não entrar.',
    ['print(list(range(5, 0, -1)))', 'print(list(range(0, 5, -1)))'], '[5, 4, 3, 2, 1]\n[]',
    'range(0, 5, -1) está vazio: com passo negativo nunca se chega de 0 a 5.');
  S('for-var', 'A variável do for', 'Em cada volta, a variável do for recebe o elemento seguinte da sequência. Depois do ciclo, fica com o último valor.',
    ['for letra in "ola":', '    print(letra.upper())', 'print(letra)'], 'O\nL\nA\na',
    'Mudar a variável dentro do ciclo não muda a próxima volta: o for dá-lhe sempre o próximo elemento.');
  S('acum', 'Acumuladores', 'Para somar ou contar: inicializa antes do ciclo (0, 1, \'\' ou ()), atualiza dentro e usa depois.',
    ['soma = 0', 'for x in [3, 5, 2]:', '    soma += x', 'print(soma)'], '10',
    'Se inicializares dentro do ciclo, o acumulador volta a zero em cada volta.');
  S('bloco', 'Blocos e indentação', 'A indentação diz o que pertence a cada bloco. Um print dentro do ciclo corre em cada volta; ao nível do for corre só uma vez, no fim.',
    ['total = 0', 'for x in [1, 2, 3]:', '    total += x', '    print(total)', 'print("fim", total)'], '1\n3\n6\nfim 6',
    'Decide para cada print e return: deve correr em cada volta ou só no fim?');
  S('erro-exec', 'Erros a correr', 'Alguns erros só aparecem a correr: NameError (nome que não existe), TypeError (tipo errado), ValueError (valor inválido), IndexError (índice fora), ZeroDivisionError.',
    ['L = [1, 2, 3]', 'print(L[2])', 'print(L[3])   # IndexError'], '3',
    'Um ciclo infinito não dá erro: o programa simplesmente nunca acaba.');

  // ---------- Vale das Sequências ----------
  S('index', 'Índices', 'Os índices começam em 0. Os negativos contam a partir do fim: -1 é o último.',
    ["s = 'python'", 'print(s[0], s[3], s[-1], len(s))'], 'p h n 6',
    'O último índice é len(s) - 1; s[len(s)] dá IndexError.');
  S('slice', 'Fatias', 's[a:b] vai do índice a até antes de b. Omitir a começa no início; omitir b vai até ao fim. s[::-1] inverte.',
    ["s = 'python'", 'print(s[1:4], s[:2], s[3:], s[::-1])'], 'yth py hon nohtyp',
    'O fim da fatia nunca entra: s[1:4] tem 3 caracteres.');
  S('immut', 'Imutáveis', 'Strings e tuplos não se alteram. Métodos e operações devolvem um objeto novo; atribuir a s[i] dá TypeError.',
    ["s = 'gato'", "t = s.replace('g', 'p')", 'print(s, t)'], 'gato pato',
    "s.upper() sozinho não muda s: guarda o resultado, s = s.upper().");
  S('str-metodos', 'Métodos de string', 'upper, lower, strip, replace, split, find, count, startswith... devolvem valores novos.',
    ["s = '  Ola Mundo  '", 'print(s.strip().lower())', "print('a-b-c'.split('-'))", "print('banana'.count('a'), 'banana'.find('n'))"], "ola mundo\n['a', 'b', 'c']\n3 2",
    'split() sem argumentos separa por espaços e ignora espaços a mais.');
  S('strcmp', 'Comparar strings', 'As strings comparam-se carácter a carácter pela ordem dos códigos: maiúsculas vêm antes das minúsculas.',
    ["print('abc' < 'abd', 'Z' < 'a', '10' < '9')"], 'True True True',
    "'10' < '9' é True: compara o '1' com o '9', não os números.");
  S('tup1', 'Tuplos', 'Um tuplo é uma sequência imutável. É a vírgula que o cria: (5,) é um tuplo, (5) é só o número 5.',
    ['t = (5,)', 'u = (5)', 'print(type(t), type(u), len(t))'], "<class 'tuple'> <class 'int'> 1",
    'Para acrescentar a um tuplo: t = t + (x,), com a vírgula.');
  S('unpack', 'Desempacotar', 'a, b = (1, 2) dá a cada nome o elemento na mesma posição. a, b = b, a troca valores.',
    ['a, b = 1, 2', 'a, b = b, a', 'print(a, b)'], '2 1',
    'O número de nomes tem de ser igual ao de elementos, senão dá ValueError.');

  // ---------- Torre das Funções ----------
  S('func-def', 'Definir e chamar', 'def só define a função; ela corre quando é chamada com parênteses. Os argumentos são calculados antes da chamada.',
    ['def dobro(x):', '    return 2 * x', '', 'print(dobro(dobro(3)))'], '12',
    'Escrever dobro sem parênteses não chama a função.');
  S('func-args', 'Parâmetros e argumentos', 'Cada argumento vai para o parâmetro na mesma posição, sejam quais forem os nomes usados na chamada.',
    ['def sub(a, b):', '    return a - b', '', 'b, a = 10, 3', 'print(sub(b, a))'], '7',
    'Os nomes das variáveis na chamada não interessam: só a posição.');
  S('defaults', 'Valores por omissão', 'def f(x, y=2) faz y valer 2 quando a chamada não o passa. Os parâmetros com omissão vêm depois dos obrigatórios.',
    ['def pot(b, e=2):', '    return b ** e', '', 'print(pot(5), pot(2, 3))'], '25 8',
    'Quando passas o argumento, o valor por omissão é ignorado.');
  S('retnone', 'return ou print', 'return devolve um valor a quem chamou; print só mostra no ecrã. Uma função sem return devolve None.',
    ['def a():', '    print(5)', '', 'def b():', '    return 5', '', 'x = a()', 'y = b()', 'print(x, y)'], '5\nNone 5',
    'Se a função faz print em vez de return, o valor não pode ser usado depois.');
  S('ret-fim', 'O return termina', 'Quando a função chega a um return, acaba ali: o código depois dele não corre.',
    ['def f():', "    return 'fim'", "    print('nunca')", '', 'print(f())'], 'fim',
    'Só um return corre em cada chamada.');
  S('retloop', 'return dentro do ciclo', 'Um return dentro do for termina a função na primeira volta. Para acumular, o return vai depois do ciclo.',
    ['def soma(L):', '    t = 0', '    for x in L:', '        t += x', '    return t', '', 'print(soma([1, 2, 3]))'], '6',
    'Confere a indentação do return: ao nível do for, não dentro dele.');
  S('scope', 'Âmbito', 'Variáveis criadas dentro de uma função são locais: só existem lá dentro, e não mudam uma global com o mesmo nome.',
    ['x = 1', 'def f():', '    x = 99', '    return x', '', 'print(f(), x)'], '99 1',
    'Para usar o resultado fora, devolve-o com return e guarda-o numa variável.');
  S('pack', 'Devolver vários valores', 'return a, b devolve o tuplo (a, b), que se pode desempacotar na chamada.',
    ['def minmax(L):', '    return min(L), max(L)', '', 'lo, hi = minmax([4, 1, 9])', 'print(lo, hi, minmax([2]))'], '1 9 (2, 2)',
    'O resultado é um tuplo: aparece entre parênteses se o mostrares inteiro.');
  S('papel-func', 'Escrever funções', 'Uma boa função usa os parâmetros (não input), inicializa o acumulador, devolve com return depois do ciclo e é testada com um caso-limite.',
    ['def conta_pares(L):', '    n = 0', '    for x in L:', '        if x % 2 == 0:', '            n += 1', '    return n', '', 'print(conta_pares([1, 2, 4]), conta_pares([]))'], '2 0',
    'Indica sempre os parâmetros, o resultado e a estratégia antes do código.');

  // ---------- Mercado das Coleções ----------
  S('list-mut', 'Listas mutáveis', 'Uma lista pode ser alterada no lugar: L[i] = x muda um elemento sem criar uma lista nova.',
    ['L = [1, 2, 3]', 'L[0] = 10', 'L[1:] = [7]', 'print(L)'], '[10, 7]',
    'Ao contrário das strings e tuplos, aqui L[i] = x funciona.');
  S('list-metodos', 'Métodos de listas', 'append, extend, insert, remove, sort e reverse alteram a lista e devolvem None. pop devolve o elemento retirado. sorted(L) devolve uma lista nova.',
    ['L = [3, 1, 2]', 'r = L.sort()', 'print(L, r)', 'print(L.pop(), L)'], '[1, 2, 3] None\n3 [1, 2]',
    'L = L.sort() deixa L a valer None!');
  S('list-copia', 'Cópias e partilha', 'b = a não copia: os dois nomes apontam para a mesma lista. a[:] ou list(a) fazem uma cópia superficial.',
    ['a = [1, 2]', 'b = a', 'c = a[:]', 'a.append(3)', 'print(b, c)'], '[1, 2, 3] [1, 2]',
    'Numa cópia superficial, as listas lá dentro continuam partilhadas: usa copy.deepcopy para copiar tudo.');
  S('list-comp', 'Compreensões e split/join', '[expr for x in seq if cond] constrói uma lista. split parte uma string em lista; join junta uma lista de strings.',
    ['L = [x * x for x in range(5) if x % 2 == 0]', 'print(L)', "print('-'.join(['a', 'b']), 'a b c'.split())"], "[0, 4, 16]\na-b ['a', 'b', 'c']",
    'join só junta strings: com números, converte primeiro com str().');
  S('dict-chaves', 'Dicionários', 'Um dicionário associa chaves a valores. Acede-se por chave, d[k]; as chaves são únicas e imutáveis (int, str, tuple).',
    ["d = {'ana': 15, 'rui': 12}", "d['rita'] = 18", "print(d['ana'], len(d), 'rui' in d)"], '15 3 True',
    'Não há índices nem fatias: d[0] procura a chave 0 e dá KeyError se não existir.');
  S('dict-metodos', 'Métodos de dicionários', 'd.get(k, padrão) evita o KeyError. pop(k) retira e devolve. update junta outro dicionário. keys, values e items dão vistas.',
    ["d = {'a': 1}", "print(d.get('b', 0), d.get('a', 0))", "d.update({'b': 2})", "print(d.pop('a'), d)"], "0 1\n1 {'b': 2}",
    'get não acrescenta a chave ao dicionário; setdefault acrescenta.');
  S('dict-iter', 'Percorrer e contar', 'for k in d percorre as chaves. items() dá pares (chave, valor). Para contar: d[x] = d.get(x, 0) + 1.',
    ['cont = {}', "for c in 'banana':", '    cont[c] = cont.get(c, 0) + 1', 'print(cont)'], "{'b': 1, 'a': 3, 'n': 2}",
    'A ordem das chaves é a ordem em que foram inseridas pela primeira vez.');
  S('col-mut-chaves', 'Qual coleção?', 'Tuplo: imutável, pode ser chave. Lista: mutável e ordenada, não pode ser chave. Dicionário: mapeia chaves para valores.',
    ['d = {}', "d[(1, 2)] = 'tuplo ok'", "print(d)", "# d[[1, 2]] = 'x'   ->  TypeError: unhashable type: 'list'"], "{(1, 2): 'tuplo ok'}",
    'Uma lista nunca pode ser chave de um dicionário.');
  S('col-acesso-fatias', 'Aceder às coleções', 'Tuplos e listas acedem-se por posição e aceitam fatias (IndexError fora dos limites); dicionários acedem-se por chave (KeyError) e in procura nas chaves.',
    ['t = (5, 6, 7)', "d = {5: 'a'}", 'print(t[1:], 6 in t, 6 in d, 5 in d)'], '(6, 7) True False True',
    "Num dicionário, in procura nas chaves, não nos valores.");
  S('col-metodos-mem', 'Mudar no lugar ou criar novo', 'Em listas e dicionários os métodos alteram no lugar e devolvem None; + e as fatias criam objetos novos. Em tuplos e strings, tudo cria objetos novos.',
    ['a = [1]', 'b = a + [2]', 'a.append(3)', 'print(a, b)'], '[1, 3] [1, 2]',
    'Guarda o resultado de +, mas nunca o de append.');

  // ---------- Jardim da Turtle ----------
  S('turtle', 'A tartaruga', 'A tartaruga começa em (0, 0) virada para este. forward anda, left roda no sentido contrário ao dos ponteiros, right no sentido dos ponteiros. penup/pendown levantam e baixam a caneta.',
    ['import turtle', 't = turtle.Turtle()', 'for i in range(4):', '    t.forward(100)', '    t.left(90)', 'turtle.done()'], '',
    'Num polígono regular de n lados, roda 360 / n em cada vértice (o ângulo externo).');
  S('imports', 'Módulos e import', 'import math obriga ao prefixo (math.sqrt). from math import sqrt traz só esse nome. as dá outro nome.',
    ['import math', 'from math import floor as chao', 'print(math.sqrt(16), chao(2.7))'], '4.0 2',
    'Com from math import sqrt, escrever math.sqrt dá NameError: o nome math não foi importado.');
  S('math-float', 'O módulo math', 'math.sqrt, math.pi e as funções trigonométricas dão float. sin e cos usam radianos. floor arredonda para baixo e ceil para cima.',
    ['import math', 'print(math.sqrt(9), math.floor(-2.5), math.ceil(2.1))', 'print(round(math.cos(math.pi)))'], '3.0 -3 3\n-1',
    'math.sin(90) não é 1: 90 está em radianos. Usa math.radians(90).');
  S('random', 'O módulo random', 'randint(a, b) dá um inteiro de a a b, com os dois incluídos. choice escolhe um elemento; shuffle baralha a lista no lugar.',
    ['import random', 'dado = random.randint(1, 6)', 'print(1 <= dado <= 6)'], 'True',
    'Ao contrário do range, o fim do randint entra.');

  // ---------- Biblioteca dos Ficheiros ----------
  S('fich-abrir', 'Abrir e fechar', "open(nome, modo) devolve um ficheiro. 'r' lê (tem de existir), 'w' cria ou apaga, 'a' acrescenta no fim. Fecha sempre com close().",
    ["f = open('notas.txt', 'w')", "f.write('15\\n')", 'f.close()', "f = open('notas.txt')", 'print(f.read(), end=\'\')', 'f.close()'], '15',
    "Abrir com 'w' um ficheiro que já existe apaga tudo o que lá estava.");
  S('fich-ler', 'Ler', 'read() lê tudo numa string; readline() lê uma linha (com o \\n); readlines() dá a lista das linhas. Cada leitura continua onde a anterior parou.',
    ["f = open('t.txt', 'w')", "f.write('um\\ndois\\n')", 'f.close()', "f = open('t.txt')", 'print(repr(f.readline()))', 'print(f.readlines())', 'f.close()'], "'um\\n'\n['dois\\n']",
    'Depois de ler tudo, read() devolve a string vazia: usa seek(0) para voltar ao início.');
  S('fich-iter', 'Linha a linha', 'for linha in f percorre o ficheiro uma linha de cada vez. Cada linha traz o \\n: usa strip() antes de comparar e split() para separar campos.',
    ["f = open('t.txt', 'w')", "f.write('ana;15\\nrui;12\\n')", 'f.close()', "for linha in open('t.txt'):", "    nome, nota = linha.strip().split(';')", '    print(nome, int(nota) + 1)'], 'ana 16\nrui 13',
    "Sem strip(), a última parte de cada linha traz o '\\n' agarrado.");
  S('fich-escrever', 'Escrever', 'write(s) só aceita strings, não muda de linha sozinho e devolve o número de caracteres escritos.',
    ["f = open('s.txt', 'w')", "print(f.write('ola\\n'))", 'f.write(str(42))', 'f.close()', "print(open('s.txt').read())"], '4\nola\n42',
    "Para escrever um número, converte com str(); para mudar de linha, escreve '\\n'.");
  S('fich-with', 'with', 'with open(...) as f: fecha o ficheiro sozinho quando o bloco acaba, mesmo que haja um erro lá dentro.',
    ["with open('w.txt', 'w') as f:", "    f.write('x')", 'print(f.closed)'], 'True',
    'Depois do bloco, o ficheiro está fechado: ler ou escrever dá ValueError.');
  S('fich-seek', 'Navegar no ficheiro', 'tell() diz em que posição estás; seek(n) salta para a posição n. r+ lê e escreve sem apagar; w+ apaga primeiro.',
    ["f = open('p.txt', 'w+')", "f.write('abcdef')", 'f.seek(2)', 'print(f.read(3), f.tell())', 'f.close()'], 'cde 5',
    'Depois de escrever, a posição está no fim: faz seek(0) antes de ler.');
  S('fich-dados', 'Do ficheiro para os dados', 'Para cada linha: strip, split, converter os números e guardar numa lista ou dicionário. csv.reader faz o split por vírgulas.',
    ['import csv', "f = open('z.csv', 'w')", "f.write('nome,pernas\\npato,2\\ngato,4\\n')", 'f.close()', "with open('z.csv') as f:", '    leitor = csv.reader(f)', '    next(leitor)', '    for nome, pernas in leitor:', '        print(nome, int(pernas) * 2)'], 'pato 4\ngato 8',
    'O cabeçalho também é uma linha: salta-o com next() antes de converter os números.');
  S('fich-graf', 'Gráficos com matplotlib', 'import matplotlib.pyplot as plt. plt.plot(xs, ys) liga pontos, plt.bar(xs, alturas) desenha barras e plt.show() mostra a janela.',
    ['import matplotlib.pyplot as plt', 'meses = [1, 2, 3]', 'temps = [10.5, 11.3, 12.8]', 'plt.plot(meses, temps)', 'plt.show()'], '',
    'xs e ys têm de ter o mesmo comprimento: lê primeiro os dados do ficheiro para listas.');
  S('logs', 'A missão dos registos', 'Problemas grandes resolvem-se por passos: limpar as linhas, transformá-las em tuplos, agrupar em dicionários e só no fim ordenar e escrever o relatório.',
    ["linha = '10.0.0.5 | GET /api/users | 200 | 45ms'", "ip, pedido, estado, ms = [p.strip() for p in linha.split('|')]", 'print(ip, pedido.split(), int(estado), int(ms[:-2]))'], "10.0.0.5 ['GET', '/api/users'] 200 45",
    'Testa cada passo com um exemplo pequeno antes de passar ao seguinte.');

  return {
    get: function (id) { return L[id] || null; },
    has: function (id) { return !!L[id]; },
    ids: function () { return Object.keys(L); }
  };
})();
