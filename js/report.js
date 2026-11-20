// Relatório cumulativo: analisa as fases (simulados) concluídas e identifica erros recorrentes, evolução e prioridades.
var REPORT = (function () {
  'use strict';

  var RECENT = 3; // phases that count as "recent"

  // Concepts recognised from a question's explanation (first matches win, at most 2 per question)
  var CONCEPTS = [
    { id: 'order', label: 'Estrutura e indentação do código', re: /distrator|indentação/i, tip: 'Identifica primeiro o cabeçalho (def/for/if), depois o corpo indentado e por fim o return.' },
    { id: 'ident', label: 'Identificadores válidos', re: /Identificadores/, tip: 'Revê as regras: começa por letra ou _, sem espaços nem palavras reservadas.' },
    { id: 'prec', label: 'Precedência de operadores', re: /precedência|Ordem de avaliação|primeiro comparações|mesmo nível|prioridade|associa da|associam-se/i, tip: 'Avalia as expressões à mão, passo a passo, marcando a ordem: **, * / // %, + -, comparações, not, and, or.' },
    { id: 'divmod', label: 'Divisão inteira e resto (// e %)', re: /\/\/|divisão inteira|resto/, tip: 'Faz exemplos com números negativos e positivos de // e % até o resultado ser automático.' },
    { id: 'augassign', label: 'Atribuição aumentada (+=, *=)', re: /atribuições aumentadas/, tip: 'Traça uma tabela de variáveis e atualiza-a linha a linha.' },
    { id: 'bool', label: 'Expressões booleanas (and, or, not)', re: /booleana/, tip: 'Pratica tabelas de verdade e lembra-te da ordem not, and, or.' },
    { id: 'type', label: 'Tipos de dados e type()', re: /tipo da expressão|heading\(\) retorna float|devolve um valor do tipo/, tip: 'Para cada expressão, escreve o tipo do resultado antes de calcular o valor.' },
    { id: 'conv', label: 'Conversões int(), float() e str()', re: /int\(\) trunca|float\(\) converte|converte a string|wrapper int\(\)/, tip: 'Lembra-te: int() trunca para zero e int(input()) é obrigatório para fazer contas.' },
    { id: 'input', label: 'input() devolve sempre str', re: /input\(\)|n é do tipo str/, tip: 'Sempre que vês input(), assume uma string até haver uma conversão explícita.' },
    { id: 'immut', label: 'Imutabilidade de strings e tuplos', re: /imut(áve|ave|abilidade)/i, tip: 'Métodos como replace() devolvem um objeto novo; atribuir a s[i] dá erro.' },
    { id: 'typeerr', label: 'Mistura de tipos (TypeError)', re: /TypeError|coerção/, tip: 'Python não converte tipos sozinho: str + int dá erro. Identifica os tipos de cada operando.' },
    { id: 'concat', label: 'Concatenação com +', re: /concatenação|concatenar/i, tip: 'Com strings e tuplos, + junta; não soma.' },
    { id: 'ifelif', label: 'if / elif / else', re: /ramificação/, tip: 'Só o primeiro ramo verdadeiro é executado: percorre as condições pela ordem.' },
    { id: 'while', label: 'Ciclos while e condição de paragem', re: /ciclo cessa|deixa de ser/, tip: 'Traça o valor da variável de controlo em cada volta e verifica quando a condição falha.' },
    { id: 'breakcont', label: 'break e continue', re: /break|continue/, tip: 'break sai do ciclo; continue salta só o resto da volta atual.' },
    { id: 'random', label: 'random.randint (limites inclusivos)', re: /randint/, tip: 'randint(a, b) inclui os dois extremos, ao contrário do range.' },
    { id: 'rangeneg', label: 'range com passo negativo', re: /passo negativo/, tip: 'Com passo negativo, o início tem de ser maior que o fim e o fim continua exclusivo.' },
    { id: 'iter', label: 'Contar iterações de um ciclo', re: /Valores assumidos por i|iterações/, tip: 'Traça a variável de controlo volta a volta e conta quantas vezes a condição é verdadeira (atenção a <= e <).' },
    { id: 'range', label: 'Limites do range (fim exclusivo)', re: /range\(\d|range\(n|range\(1,|limite [^.]{0,60}exclusivo|contagem de elementos|Inicia em/, tip: 'Escreve a lista que o range gera antes de responder: o fim nunca entra.' },
    { id: 'index', label: 'Indexação e índices negativos', re: /Indexação|índices negativos|IndexError|Acessos por índice/, tip: 'Desenha a string com os índices positivos e negativos por baixo de cada carácter.' },
    { id: 'slice', label: 'Fatias s[a:b]', re: /Fatiamento|fatia|Passo -?\d|Extrai os/i, tip: 'Numa fatia, o início entra e o fim não. Pratica com passos e índices omitidos.' },
    { id: 'strcmp', label: 'Comparação de strings', re: /lexicográfica/, tip: 'Compara carácter a carácter; maiúsculas vêm antes de minúsculas.' },
    { id: 'tup1', label: 'Tuplo de um só elemento (x,)', re: /unitário|vírgula que cria o tuplo/i, tip: 'É a vírgula que cria o tuplo: (x,) é tuplo, (x) não.' },
    { id: 'unpack', label: 'Desempacotamento de tuplos', re: /Desempacotamento|desempacotado/i, tip: 'Associa cada variável à posição correspondente do tuplo.' },
    { id: 'pack', label: 'Vários valores no return (tuplo)', re: /agrupados num tuplo/, tip: 'return a, b devolve o tuplo (a, b): conta os elementos e os parênteses do resultado.' },
    { id: 'list-mut', label: 'Mutabilidade de listas (índice e fatia)', re: /alterada no lugar|atribuição a fatia|mutabilidade da lista/i, tip: 'Ao contrário de strings e tuplos, uma lista pode ser alterada no lugar com L[i] = x ou L[a:b] = seq sem mudar o id(L).' },
    { id: 'list-metodos', label: 'Métodos de listas e retorno None', re: /in-place|in situ|devolvem None|\.append\(|\.extend\(|\.pop\(|\.remove\(|\.sort\(|sorted\(/i, tip: 'append, extend, insert, remove, reverse e sort alteram a lista in-place e devolvem None; só pop devolve o elemento retirado, e sorted(L) devolve uma lista nova.' },
    { id: 'list-copia', label: 'Partilha de memória, cópia superficial e deepcopy', re: /aliasing|cópia superficial|shallow|deepcopy|profundidade|\[\[\]\] \*/i, tip: 'b = a partilha a mesma lista (aliasing); b = a[:] faz cópia superficial (listas internas continuam partilhadas); copy.deepcopy(a) copia tudo em profundidade.' },
    { id: 'list-comp', label: 'Listas por compreensão e split/join', re: /lista por compreensão|listas por compreensão|\.split\(|\.join\(/i, tip: 'Avalia [expr for x in seq if cond] passo a passo; lembra-te que s.split() devolve uma lista de strings e sep.join(L) junta-as numa string.' },
    { id: 'dict-chaves', label: 'Dicionários: pares chave:valor e chaves imutáveis', re: /unhashable|KeyError|chave imutável|chaves imutáveis|pares chave/i, tip: 'O acesso faz-se por chave d[k] (nunca por posição/fatia); as chaves são únicas e de tipo imutável (int, str, tuple), enquanto os valores podem ser de qualquer tipo.' },
    { id: 'dict-metodos', label: 'Métodos de dicionários (get, setdefault, pop, update)', re: /\.get\(|\.setdefault\(|\.popitem\(|\.update\(|fromkeys/i, tip: 'd[k] dá KeyError se k não existir, mas d.get(k, default) devolve default sem alterar d; já d.setdefault(k, default) insere k:default se k não existir.' },
    { id: 'dict-iter', label: 'Percorrer dicionários, contagem e compreensão', re: /\.items\(\)|\.values\(\)|\.keys\(\)|dicionário por compreensão|ordem de inserção/i, tip: 'Iterar sobre d (ou list(d), sorted(d), k in d) atua sobre as chaves; d.values() dá os valores, d.items() dá pares (chave, valor) e d[k] = d.get(k, 0) + 1 conta ocorrências.' },
    { id: 'col-mut-chaves', label: 'Mutabilidade e chaves válidas (tuple vs list vs dict)', re: /tuplo vs|lista vs|dicionário vs|três coleções|três estruturas/i, tip: 'Tuplos são imutáveis (podem ser chaves de dict); listas e dicionários são mutáveis (não podem ser chaves de dict: TypeError: unhashable type).' },
    { id: 'col-acesso-fatias', label: 'Indexação, fatiamento, pertença (in) e erros', re: /não existe fatiamento|mapeamento|sequência vs/i, tip: 'Tuplos e listas são sequências (acesso por posição 0..len-1, suportam fatias [a:b], dão IndexError); dicionários são mapeamentos (acesso por chave, sem fatias, in testa chaves, dão KeyError).' },
    { id: 'retnone', label: 'return vs print (None)', re: /None|não tem return|sem a devolver/, tip: 'print mostra, return devolve. Uma função sem return devolve None.' },
    { id: 'retloop', label: 'return dentro de um ciclo', re: /return (posicionado |está )?dentro do (ciclo|loop)/i, tip: 'Um return dentro do for termina logo a função: acumula primeiro, devolve depois do ciclo.' },
    { id: 'scope', label: 'Âmbito de variáveis (local e global)', re: /escopo|sombreia|global/i, tip: 'Variáveis criadas dentro da função só existem lá dentro.' },
    { id: 'defaults', label: 'Parâmetros por omissão', re: /por omissão/, tip: 'O valor por omissão só é usado quando a chamada não passa esse argumento.' },
    { id: 'imports', label: 'Módulo math e formas de import', re: /import math|from math|math\./, tip: 'Com import math usa math.sqrt; com from math import sqrt usa só sqrt.' },
    { id: 'turtle', label: 'Comandos turtle e ângulos', re: /left|right|penup|backward|ângulo|orientação/, tip: 'Simula os comandos com uma seta no papel e soma os ângulos com o sinal certo.' }
  ];

  // Concept fallback per category when no rule matches
  var CAT_FALLBACK = {
    teoria: { label: 'Conceitos teóricos e algoritmos', tip: 'Revê as definições das aulas teóricas e explica cada uma por palavras tuas.' },
    listas: { label: 'Listas: mutabilidade, métodos e cópias', tip: 'Distingue métodos que alteram in-place e devolvem None (append, sort) de operações que criam uma lista nova (+, sorted, [:]).' },
    dict: { label: 'Dicionários: chaves, valores e métodos', tip: 'Lembra-te que o acesso e o operador in atuam nas chaves (imutáveis e únicas), e revê a diferença entre d[k], d.get(k) e d.setdefault(k).' },
    colecoes: { label: 'Diferenças entre tuplos, listas e dicionários', tip: 'Compara as três estruturas quanto à mutabilidade, tipo de acesso (posição vs chave), fatiamento e quem pode ser chave de um dicionário.' },
    bug: { label: 'Leitura de erros (sintaxe e execução)', tip: 'Lê o código linha a linha à procura de dois pontos, indentação, tipos e nomes errados.' },
    papel: { label: 'Escrita de código à mão', tip: 'Escreve funções completas em papel e confirma dois pontos, indentação e return.' }
  };

  function conceptsOf(q) {
    var out = [];
    var why = String((q && q.why) || '').slice(0, 1000); // stored data is untrusted: keep regex work bounded
    var max = q && q.cat === 'order' ? 1 : 2; // an order decoy line must not add its own topic
    for (var i = 0; i < CONCEPTS.length && out.length < max; i++) if (CONCEPTS[i].re.test(why)) out.push(CONCEPTS[i]);
    if (!out.length) {
      var fb = CAT_FALLBACK[q && q.cat];
      out.push(fb ? { id: 'cat-' + q.cat, label: fb.label, tip: fb.tip } : { id: 'cat-' + (q && q.cat), label: null, tip: null });
    }
    return out;
  }

  function rate(w, n) { return n ? w / n : 0; }
  function numTxt(v) { return String(v).replace('.', ','); }
  function valTxt(v) { v = Math.abs(v); return numTxt(v) + (v === 1 ? ' valor' : ' valores'); }
  function round1(v) { return Math.round(v * 10) / 10; }

  // phases: S.sims (oldest first). Older entries may only have { d, nota }.
  function analyze(phases) {
    phases = phases || [];
    var detailed = phases.filter(function (p) { return p && p.by; });
    var notas = phases.map(function (p) { return p.nota; });
    var r = {
      count: phases.length,
      detailedCount: detailed.length,
      avg: notas.length ? round1(notas.reduce(function (a, b) { return a + b; }, 0) / notas.length) : null,
      best: notas.length ? Math.max.apply(null, notas) : null,
      last: notas.length ? notas[notas.length - 1] : null,
      prev: notas.length > 1 ? notas[notas.length - 2] : null,
      trend: null,
      cats: {},
      concepts: [],
      priorities: [],
      overcome: [],
      attention: [],
      insights: []
    };
    if (notas.length >= 2) {
      var k = Math.min(RECENT, Math.floor(notas.length / 2)) || 1;
      var recentAvg = notas.slice(-k).reduce(function (a, b) { return a + b; }, 0) / k;
      var olderAvg = notas.slice(0, -k).reduce(function (a, b) { return a + b; }, 0) / (notas.length - k);
      r.trend = round1(recentAvg - olderAvg);
    }

    var recentFrom = Math.max(0, detailed.length - RECENT);
    var conceptMap = {};
    detailed.forEach(function (p, pi) {
      var isRecent = pi >= recentFrom;
      Object.keys(p.by).forEach(function (cat) {
        var b = p.by[cat];
        var c = r.cats[cat] || (r.cats[cat] = { cat: cat, n: 0, wrong: 0, recentN: 0, recentWrong: 0, earlyN: 0, earlyWrong: 0, phasesWithErr: 0, concepts: {} });
        var wrongHere = b[1] - b[0];
        c.n += b[1]; c.wrong += wrongHere;
        if (isRecent) { c.recentN += b[1]; c.recentWrong += wrongHere; } else { c.earlyN += b[1]; c.earlyWrong += wrongHere; }
        if (wrongHere > 0) c.phasesWithErr++;
      });
      (p.wrong || []).forEach(function (w) {
        conceptsOf(w.q).forEach(function (cp) {
          if (!cp.label) return;
          var e = conceptMap[cp.id] || (conceptMap[cp.id] = { id: cp.id, label: cp.label, tip: cp.tip, count: 0, phases: {}, cats: {}, lastPhase: -1 });
          e.count++;
          e.phases[pi] = true;
          e.cats[w.q.cat] = true;
          e.lastPhase = pi;
          var c = r.cats[w.q.cat];
          if (c) c.concepts[cp.id] = (c.concepts[cp.id] || 0) + 1;
        });
      });
    });

    Object.keys(r.cats).forEach(function (cat) {
      var c = r.cats[cat];
      c.rate = rate(c.wrong, c.n);
      c.rateRecent = rate(c.recentWrong, c.recentN);
      c.rateEarly = c.earlyN ? rate(c.earlyWrong, c.earlyN) : null;
      if (!c.wrong) c.status = 'ok';
      else if (c.earlyWrong > 0 && c.recentWrong === 0 && c.recentN >= 2) c.status = 'overcome';
      else if (c.rateRecent >= 0.5 || (c.phasesWithErr >= 3 && c.rateRecent > 0.25)) c.status = 'attention';
      else if (c.rateEarly !== null && c.rateRecent < c.rateEarly) c.status = 'improving';
      else if (c.rateEarly !== null && c.rateRecent > c.rateEarly + 0.2) c.status = 'worse';
      else c.status = 'steady';
      c.score = 0.6 * c.rateRecent + 0.3 * c.rate + 0.1 * rate(c.phasesWithErr, detailed.length);
      c.topConcepts = Object.keys(c.concepts).sort(function (a, b) { return c.concepts[b] - c.concepts[a]; }).slice(0, 3)
        .map(function (id) { return conceptMap[id]; });
      if (c.status === 'overcome') r.overcome.push(c);
      if (c.status === 'attention' || c.status === 'worse') r.attention.push(c);
    });

    r.concepts = Object.keys(conceptMap).map(function (id) {
      var e = conceptMap[id];
      e.phaseCount = Object.keys(e.phases).length;
      e.recurring = e.phaseCount >= 2;
      e.recent = e.lastPhase >= recentFrom;
      return e;
    }).sort(function (a, b) { return b.count - a.count || b.phaseCount - a.phaseCount; });

    r.priorities = Object.keys(r.cats).map(function (k2) { return r.cats[k2]; })
      .filter(function (c) { return c.wrong > 0 && c.status !== 'overcome'; })
      .sort(function (a, b) { return b.score - a.score || b.wrong - a.wrong; })
      .slice(0, 5);
    r.attention.sort(function (a, b) { return b.score - a.score; });

    // Patterns that go beyond a single topic
    var recurring = r.concepts.filter(function (e) { return e.recurring && e.recent; });
    if (recurring.length) {
      r.insights.push({ kind: 'recurring', text: 'Erros que se repetem em várias fases: ' + recurring.slice(0, 3).map(function (e) { return e.label + ' (' + e.phaseCount + ' fases)'; }).join('; ') + '.' });
    }
    var orderC = r.cats.order;
    if (orderC && orderC.status !== 'overcome' && orderC.recentN >= 2 && orderC.rateRecent >= 0.5) {
      r.insights.push({ kind: 'structure', text: 'Ordenar código tem ' + Math.round(orderC.rateRecent * 100) + '% de erro nas fases recentes: a estrutura das funções (cabeçalho, corpo, return) ainda não está automática.' });
    }
    var bugC = r.cats.bug;
    if (bugC && bugC.status !== 'overcome' && bugC.recentN >= 2 && bugC.rateRecent >= 0.5) {
      r.insights.push({ kind: 'reading', text: 'Encontrar erros no código falha em ' + Math.round(bugC.rateRecent * 100) + '% dos casos recentes: lê o código com mais atenção a tipos, indentação e dois pontos.' });
    }
    var slow = detailed.filter(function (p) { return p.secs > 40 * 60; });
    if (slow.length && slow.length >= Math.ceil(detailed.length / 2)) {
      r.insights.push({ kind: 'time', text: 'Excedeste os 40 minutos recomendados em ' + slow.length + ' de ' + detailed.length + ' fases: treina a gestão do tempo.' });
    }
    if (r.last !== null && r.prev !== null && r.last <= r.prev - 3) {
      r.insights.push({ kind: 'drop', text: 'A última nota (' + numTxt(r.last) + ') desceu ' + valTxt(round1(r.prev - r.last)) + ' face à fase anterior: revê os temas dessa fase antes de avançar.' });
    }
    if (r.trend !== null && r.trend >= 1.5) {
      r.insights.push({ kind: 'up', text: 'As notas recentes estão ' + valTxt(r.trend) + ' acima das anteriores: o estudo está a resultar.' });
    }
    return r;
  }

  // Categories whose status changed between two analyses (e.g. before/after a new phase)
  function diff(before, after) {
    var out = { overcome: [], attention: [] };
    Object.keys(after.cats).forEach(function (cat) {
      var a = after.cats[cat], b = before.cats[cat];
      var was = b ? b.status : 'none';
      if (a.status === 'overcome' && was !== 'overcome') out.overcome.push(a);
      if ((a.status === 'attention' || a.status === 'worse') && was !== 'attention' && was !== 'worse') out.attention.push(a);
    });
    return out;
  }

  return { analyze: analyze, diff: diff, conceptsOf: conceptsOf, numTxt: numTxt, valTxt: valTxt, RECENT: RECENT };
})();
