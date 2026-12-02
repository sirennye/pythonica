// Mapa do jogo: 7 mundos, cada um com níveis (um conceito, ou dois pequenos, por nível) e um boss no fim.
// Cada nível escolhe perguntas com GEN.make(cat, { concept }) entre os pares [cat, concept] indicados.
var WORLDS = (function () {
  'use strict';

  function L(id, nome, picks, opt) {
    var o = { id: id, nome: nome, picks: picks };
    if (opt) for (var k in opt) o[k] = opt[k];
    return o;
  }

  var LIST = [
    {
      id: 'w1', nome: 'Primeiros Passos', cor: 'var(--w1)', sprite: 'golem',
      desc: 'print, variáveis, contas, tipos e conversões: as bases de qualquer programa.',
      boss: { nome: 'Golem da Sintaxe', fala: 'Nenhum print me derruba! Mostra que sabes ler o que o Python escreve.' },
      niveis: [
        L('w1-1', 'Olá, print', [['expr', 'print']]),
        L('w1-2', 'Variáveis', [['expr', 'atrib'], ['expr', 'augassign']]),
        L('w1-3', 'Contas e divisões', [['expr', 'divreal'], ['expr', 'divmod']]),
        L('w1-4', 'Precedência e lógica', [['expr', 'prec'], ['expr', 'bool']]),
        L('w1-5', 'Tipos de dados', [['tipos', 'type'], ['tipos', 'concat']]),
        L('w1-6', 'input e conversões', [['tipos', 'input'], ['tipos', 'conv']]),
        L('w1-7', 'Erros de tipo e sintaxe', [['tipos', 'typeerr'], ['bug', 'sintaxe']]),
        L('w1-8', 'Como pensa o computador', [['teoria', 'pensamento'], ['teoria', 'objeto']])
      ]
    },
    {
      id: 'w2', nome: 'Floresta do Controlo', cor: 'var(--w2)', sprite: 'hydra',
      desc: 'if, while, for e range: decidir e repetir.',
      boss: { nome: 'Hidra dos Ciclos', fala: 'Corta-me uma cabeça e nascem duas voltas a mais. Sabes onde o ciclo para?' },
      niveis: [
        L('w2-1', 'Se... senão', [['cond', 'ifelif']]),
        L('w2-2', 'Enquanto', [['cond', 'while']]),
        L('w2-3', 'break e continue', [['cond', 'breakcont']]),
        L('w2-4', 'O range', [['range', 'range-fim']]),
        L('w2-5', 'Contar para trás', [['range', 'rangeneg']]),
        L('w2-6', 'Ciclos for', [['range', 'for-var'], ['teoria', 'interp']]),
        L('w2-7', 'Acumuladores', [['range', 'acum']]),
        L('w2-8', 'Blocos e indentação', [['order', 'bloco'], ['bug', 'erro-exec']])
      ]
    },
    {
      id: 'w3', nome: 'Vale das Sequências', cor: 'var(--w3)', sprite: 'serpent',
      desc: 'Strings e tuplos: índices, fatias, métodos e imutabilidade.',
      boss: { nome: 'Serpente das Fatias', fala: 'O fim da fatia nunca entra... ou entra? Sssss.' },
      niveis: [
        L('w3-1', 'Índices', [['str', 'index']]),
        L('w3-2', 'Fatias', [['str', 'slice']]),
        L('w3-3', 'Imutáveis', [['str', 'immut'], ['tup', 'immut']]),
        L('w3-4', 'Métodos de string', [['str', 'str-metodos']]),
        L('w3-5', 'Comparar strings', [['str', 'strcmp']]),
        L('w3-6', 'Tuplos', [['tup', 'tup1']]),
        L('w3-7', 'Desempacotar', [['tup', 'unpack']])
      ]
    },
    {
      id: 'w4', nome: 'Torre das Funções', cor: 'var(--w4)', sprite: 'wizard',
      desc: 'def, parâmetros, return e âmbito: dar nomes a ideias.',
      boss: { nome: 'Mago do Return', fala: 'Os meus feitiços imprimem, mas não devolvem nada. Consegues ver a diferença?' },
      niveis: [
        L('w4-1', 'def e chamadas', [['func', 'func-def']]),
        L('w4-2', 'Parâmetros', [['func', 'func-args'], ['func', 'defaults']]),
        L('w4-3', 'return ou print', [['func', 'retnone']]),
        L('w4-4', 'O return termina', [['func', 'ret-fim'], ['func', 'retloop']]),
        L('w4-5', 'Âmbito das variáveis', [['func', 'scope']]),
        L('w4-6', 'Devolver vários valores', [['func', 'pack'], ['tup', 'unpack']]),
        L('w4-7', 'Escrever funções', [['papel', 'papel-func']], { kinds: ['self', 'order'] })
      ]
    },
    {
      id: 'w5', nome: 'Mercado das Coleções', cor: 'var(--w5)', sprite: 'dragon',
      desc: 'Listas e dicionários: guardar, alterar, copiar e contar.',
      boss: { nome: 'Dragão do Mercado', fala: 'Guardo tesouros em listas que mudam sozinhas. Copiaste mesmo, ou só deste outro nome?' },
      niveis: [
        L('w5-1', 'Listas mutáveis', [['listas', 'list-mut']]),
        L('w5-2', 'Métodos de listas', [['listas', 'list-metodos']]),
        L('w5-3', 'Cópias e partilha', [['listas', 'list-copia']]),
        L('w5-4', 'Compreensões e split', [['listas', 'list-comp']]),
        L('w5-5', 'Dicionários', [['dict', 'dict-chaves']]),
        L('w5-6', 'Métodos de dicionários', [['dict', 'dict-metodos']]),
        L('w5-7', 'Percorrer e contar', [['dict', 'dict-iter']]),
        L('w5-8', 'Tuplo, lista ou dicionário?', [['colecoes', 'col-mut-chaves'], ['colecoes', 'col-acesso-fatias'], ['colecoes', 'col-metodos-mem']])
      ]
    },
    {
      id: 'w6', nome: 'Jardim da Turtle', cor: 'var(--w6)', sprite: 'turtle',
      desc: 'Módulos turtle, math e random: desenhar, calcular e sortear.',
      boss: { nome: 'Tartaruga Ancestral', fala: 'Há mil anos que rodo para a esquerda. Sabes onde vou parar?' },
      niveis: [
        L('w6-1', 'Comandos da tartaruga', [['turtle', 'turtle']]),
        L('w6-2', 'import e módulos', [['turtle', 'imports'], ['teoria', 'imports']]),
        L('w6-3', 'O módulo math', [['turtle', 'math-float']]),
        L('w6-4', 'O módulo random', [['turtle', 'random']])
      ]
    },
    {
      id: 'w7', nome: 'Biblioteca dos Ficheiros', cor: 'var(--w7)', sprite: 'warden',
      desc: 'Abrir, ler, escrever e processar ficheiros de texto e CSV.',
      boss: { nome: 'Guardião dos Registos', fala: 'Os meus registos estão cheios de lixo. Só quem os souber limpar passa por mim.', missao: true },
      niveis: [
        L('w7-1', 'Abrir e fechar', [['fich', 'fich-abrir']]),
        L('w7-2', 'Ler', [['fich', 'fich-ler']]),
        L('w7-3', 'Linha a linha', [['fich', 'fich-iter']]),
        L('w7-4', 'Escrever', [['fich', 'fich-escrever']]),
        L('w7-5', 'with', [['fich', 'fich-with']]),
        L('w7-6', 'Navegar no ficheiro', [['fich', 'fich-seek']]),
        L('w7-7', 'Dados, CSV e gráficos', [['fich', 'fich-dados'], ['fich', 'fich-graf']])
      ]
    }
  ];

  // Final boss: the log analyser challenge, in four stages (templates of the missao category, in this order)
  var MISSAO = [
    { nome: 'Tarefa 1 · Limpar os registos', texto: 'Cada linha do registo tem data, IP, pedido, código e latência, separados por |. Há linhas estragadas. Transforma as boas em tuplos.', tpl: ['missao.t1.parse', 'missao.t1.valida'] },
    { nome: 'Tarefa 2 · Organizar o tráfego', texto: 'Agrupa as latências por rota (método e endpoint) e guarda, para cada IP, os endpoints visitados, sem repetidos.', tpl: ['missao.t2.rotas', 'missao.t2.visitas'] },
    { nome: 'Tarefa 3 · Medir e alertar', texto: 'Calcula a média e o máximo por rota e sinaliza os IPs com 3 ou mais respostas 401/403, ou com acesso a endpoints restritos.', tpl: ['missao.t3.medias', 'missao.t3.alertas'] },
    { nome: 'Tarefa 4 · O relatório final', texto: 'Ordena as rotas pela latência média, da maior para a menor, e os IPs sinalizados por ordem alfabética.', tpl: ['missao.t4.ordena', 'missao.t4.relatorio'] }
  ];

  var BY_LEVEL = {}, BY_WORLD = {};
  LIST.forEach(function (w, wi) {
    BY_WORLD[w.id] = w;
    w.index = wi;
    w.niveis.forEach(function (n, ni) { n.world = w.id; n.index = ni; BY_LEVEL[n.id] = n; });
  });

  // World of each category (for colours): the first world whose levels use it
  var CAT_WORLD = {};
  LIST.forEach(function (w) { w.niveis.forEach(function (n) { n.picks.forEach(function (p) { if (!CAT_WORLD[p[0]]) CAT_WORLD[p[0]] = w.id; }); }); });
  CAT_WORLD.missao = 'w7';

  // Concepts taught in a world (for the spell book and the progress screen)
  function conceptsOf(w) {
    var seen = {}, out = [];
    w.niveis.forEach(function (n) { n.picks.forEach(function (p) { if (!seen[p[1]]) { seen[p[1]] = 1; out.push(p[1]); } }); });
    if (w.boss.missao) out.push('logs');
    return out;
  }

  return {
    LIST: LIST, MISSAO: MISSAO,
    world: function (id) { return BY_WORLD[id] || null; },
    level: function (id) { return BY_LEVEL[id] || null; },
    worldOfCat: function (cat) { return BY_WORLD[CAT_WORLD[cat]] || null; },
    conceptsOf: conceptsOf
  };
})();
