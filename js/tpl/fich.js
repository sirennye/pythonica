// Pacote de templates: ficheiros de texto (open, modos, leitura, escrita, with, seek/tell, ficheiro para dicionário, CSV e matplotlib).
// Os ficheiros são virtuais (spec.files) e o PYMINI corre o código sobre eles, por isso as respostas são calculadas.
(function () {
  'use strict';
  var h = GEN.h;
  var I1 = '    ', I2 = '        ';

  var ASK = {
    mc: ['O que aparece no ecrã?', 'O que mostra este programa?', 'Ao correr este programa, o que fica escrito no ecrã?'],
    output: ['Escreve exatamente o que aparece no ecrã.', 'O que escreve este programa? Responde exatamente como aparece no ecrã.'],
    count: ['Quantas linhas aparecem no ecrã?'],
    fill: ['Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.',
      'Que linha falta no lugar de ____ para o programa mostrar exatamente o resultado indicado?'],
    traceback: ['Ao correr este código, que erro aparece e em que linha?', 'Que erro aparece quando corres este código, e em que linha?']
  };
  function ask(r, fmt) { var p = ASK[fmt]; return p ? r.pick(p) : undefined; }

  // Outcome of a code variant over the same files, in the terms of the format (null when unusable).
  function alt(fmt, lines, files, tag) {
    var v = h.run(lines, { files: files });
    if (v.fatal) return null;
    var e = v.res.error;
    if (fmt === 'traceback') return { t: e ? h.errLabel(e.type, e.line) : h.noErrText(v.res.out), tag: tag || '' };
    if (fmt === 'count') return e ? null : { t: String(v.res.out === '' ? 0 : v.res.out.split('\n').length), tag: tag || '' };
    if (fmt === 'output') return e || v.res.out === '' ? null : { t: v.res.out, tag: tag || '' };
    return { t: v.text, tag: tag || '' };
  }
  function add(list, d) { if (d) list.push(d); return list; }
  function set(code, k, line) { var c = code.slice(); c[k] = line; return c; }
  function q(s) { return h.lit(s, "'"); }
  function fname(r) { return r.pick(['dados.txt', 'notas.txt', 'lista.txt', 'registo.txt', 'texto.txt', 'nomes.txt']); }
  var CIDADES = ['Lisboa', 'Porto', 'Coimbra', 'Faro', 'Braga', 'Evora', 'Viseu', 'Aveiro', 'Leiria', 'Beja'];
  var NOMES = ['ana', 'rui', 'ines', 'joao', 'marta', 'tiago', 'sara', 'pedro', 'rita', 'luis'];

  GEN.register([
    // =====================================================================
    // fich-abrir: open, modos e close
    // =====================================================================
    {
      id: 'fich.abrir.modos', cat: 'fich', concept: 'fich-abrir', level: 1, formats: ['concept'],
      desc: 'Escolher o modo de abertura certo para cada situação (FI-2, FI-5).',
      gen: function (r) {
        var sit = r.pick([
          { p: 'Queres acrescentar uma linha ao fim de um ficheiro de histórico, sem perder o que lá está.', ok: "'a'", w: [["'w'", 'FI-2'], ["'r'", 'FI-5'], ["'r+'", '']] },
          { p: 'Queres criar um ficheiro novo com o relatório de hoje. Se já existir um relatório antigo com o mesmo nome, pode ser substituído.', ok: "'w'", w: [["'a'", 'FI-2'], ["'r'", 'FI-5'], ["'r+'", '']] },
          { p: 'Queres só ler as linhas de um ficheiro de dados que já existe, sem o alterar.', ok: "'r'", w: [["'w'", 'FI-2'], ["'a'", ''], ["'w+'", 'FI-2']] },
          { p: 'Queres ler um ficheiro que já existe e depois alterar o início dele, sem o apagar ao abrir.', ok: "'r+'", w: [["'w+'", 'FI-2'], ["'a'", ''], ["'r'", '']] }
        ]);
        var ch = [{ t: 'open(nome, ' + sit.ok + ')', ok: true }];
        for (var i = 0; i < sit.w.length; i++) ch.push({ t: 'open(nome, ' + sit.w[i][0] + ')', tag: sit.w[i][1] || undefined });
        return {
          prompt: sit.p + ' Que chamada usas?', choices: ch,
          why: "'r' só lê e o ficheiro tem de existir; 'w' cria o ficheiro ou apaga tudo o que lá estava; 'a' acrescenta no fim sem apagar; " +
            "'r+' lê e escreve a partir do início sem apagar, e 'w+' também lê e escreve mas apaga primeiro. Aqui a resposta é " + sit.ok + '.'
        };
      }
    },
    {
      id: 'fich.abrir.existe', cat: 'fich', concept: 'fich-abrir', level: 1, formats: ['mc', 'traceback'],
      desc: "Abrir para leitura um ficheiro que não existe dá FileNotFoundError; 'a' e 'w' criam-no (FI-5).",
      gen: function (r, fmt) {
        var fn = fname(r), other = fn === 'dados.txt' ? 'notas.txt' : 'dados.txt', wd = r.word(3, 7), files = {};
        files[other] = wd + '\n';
        var mode = fmt === 'traceback' ? r.pick(['', "'r'"]) : r.pick(['', "'r'", "'a'", "'w'"]);
        var creates = mode === "'a'" || mode === "'w'";
        function prog(name, m) {
          var cr = m === "'a'" || m === "'w'";
          return ['print(' + q('a abrir') + ')', 'f = open(' + q(name) + (m ? ', ' + m : '') + ')', cr ? 'print(f.write(' + q(wd) + '))' : 'print(f.read().strip())', 'f.close()'];
        }
        var code = prog(fn, mode), ds = [];
        add(ds, alt(fmt, creates ? prog(fn, '') : prog(fn, "'a'"), files, 'FI-5'));
        add(ds, alt(fmt, prog(other, ''), files));
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds, fallback: [h.errText('NameError'), 'a abrir\n0'],
          why: creates ? 'Com o modo ' + mode + ', o open cria o ficheiro ' + fn + ' quando ele não existe. Depois write devolve o número de caracteres escritos: ' + wd.length + '.'
            : 'O ficheiro ' + fn + ' não existe e o modo é de leitura (' + (mode ? "'r'" : "'r' por omissão") + "): open dá FileNotFoundError na linha 2, depois de já ter aparecido «a abrir». Só 'w' e 'a' criam um ficheiro novo."
        };
      }
    },
    {
      id: 'fich.abrir.fechado', cat: 'fich', concept: 'fich-abrir', level: 1, formats: ['mc', 'traceback'],
      desc: 'Usar um ficheiro depois de close() dá ValueError; o atributo closed diz se está fechado.',
      gen: function (r, fmt) {
        var fn = fname(r), w1 = r.word(3, 7), w2 = r.word(3, 7), files = {}, v = r.name('str');
        files[fn] = w1 + '\n' + w2 + '\n';
        var sk = fmt === 'traceback' ? 0 : r.int(0, 1), code;
        if (sk === 0) code = ['f = open(' + q(fn) + ')', v + ' = f.readline()', 'f.close()', 'print(' + v + '.strip())', 'print(f.readline().strip())'];
        else code = ['f = open(' + q(fn) + ')', 'print(f.closed)', v + ' = f.read()', 'f.close()', 'print(f.closed, len(' + v + '))'];
        var ds = [];
        if (sk === 0) add(ds, alt(fmt, code.slice(0, 2).concat(code.slice(3)), files, ''));
        else add(ds, alt(fmt, set(code, 4, 'print(f.closed, len(' + v + '.strip()))'), files, 'FI-1'));
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds, fallback: [w1 + '\n' + w2, 'True\nTrue ' + (w1.length + w2.length + 2)],
          why: sk === 0 ? 'A primeira linha foi lida antes do close(), por isso aparece ' + w1 + '. Mas depois de f.close() o ficheiro já não pode ser usado: f.readline() dá ValueError (I/O operation on closed file) na linha 5.'
            : 'Logo a seguir ao open, f.closed é False. Depois de close() passa a True. O texto lido continua guardado na variável: tem ' + (w1.length + w2.length + 2) + ' caracteres, contando os dois \\n.'
        };
      }
    },

    // =====================================================================
    // fich-ler: read, readline e readlines
    // =====================================================================
    {
      id: 'fich.ler.readline', cat: 'fich', concept: 'fich-ler', level: 1, formats: ['mc', 'output'],
      desc: 'readline() devolve a linha com o \\n no fim, e cada chamada continua onde a anterior parou (FI-1, FI-3).',
      gen: function (r, fmt) {
        var fn = fname(r), ws = [r.word(3, 6), r.word(3, 6), r.word(3, 6)], files = {}, a = r.name('str'), b = r.name('str');
        files[fn] = ws.join('\n') + '\n';
        var sk = r.int(0, 2), code;
        if (sk === 0) code = ['f = open(' + q(fn) + ')', a + ' = f.readline()', b + ' = f.readline()', 'f.close()', 'print(len(' + a + '), ' + b + '.strip())'];
        else if (sk === 1) code = ['f = open(' + q(fn) + ')', 'f.readline()', a + ' = f.readline()', 'f.close()', 'print(' + a + ".strip() + '!')"];
        else code = ['f = open(' + q(fn) + ')', a + ' = f.readline()', 'print(' + a + ' == ' + q(ws[0]) + ', ' + a + '.strip() == ' + q(ws[0]) + ')', 'f.close()'];
        var ds = [];
        if (sk === 0) { ds.push({ t: ws[0].length + ' ' + ws[1], tag: 'FI-1' }); ds.push({ t: (ws[0].length + 1) + ' ' + ws[0], tag: 'FI-3' }); }
        if (sk === 1) { ds.push({ t: ws[0] + '!', tag: 'FI-3' }); ds.push({ t: ws[2] + '!', tag: '' }); }
        if (sk === 2) { ds.push({ t: 'True True', tag: 'FI-1' }); ds.push({ t: 'False False', tag: '' }); ds.push({ t: 'True False', tag: '' }); }
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? 'Cada readline() lê a linha seguinte, com o \\n no fim: ' + a + " é '" + ws[0] + "\\n', com " + (ws[0].length + 1) + ' caracteres, e ' + b + " é a segunda linha, '" + ws[1] + "\\n'. O strip() tira o \\n ao mostrar."
            : sk === 1 ? 'O primeiro readline() lê (e descarta) a primeira linha; o segundo continua onde o primeiro parou e devolve a segunda, ' + ws[1] + '.'
              : "readline() devolve '" + ws[0] + "\\n', com o \\n no fim: comparado com '" + ws[0] + "' dá False. Depois do strip() já são iguais, por isso dá True."
        };
      }
    },
    {
      id: 'fich.ler.readlines', cat: 'fich', concept: 'fich-ler', level: 1, formats: ['mc', 'output'],
      desc: 'readlines() devolve uma lista de strings, cada uma com o \\n (FI-1).',
      gen: function (r, fmt) {
        var fn = fname(r), n = r.int(3, 4), ws = [], i, files = {}, L = r.name('list');
        for (i = 0; i < n; i++) ws.push(r.word(3, 6));
        var last = r.chance(0.5);
        files[fn] = ws.join('\n') + (last ? '\n' : '');
        var k = r.int(0, n - 1), sk = r.int(0, 2), code = ['f = open(' + q(fn) + ')', L + ' = f.readlines()', 'f.close()'];
        if (sk === 0) code.push('print(len(' + L + '))');
        else if (sk === 1) code.push('print(' + L + '[' + k + '])');
        else code.push('print(' + L + '[-1])');
        var ds = [];
        if (sk === 0) { ds.push({ t: String(files[fn].length), tag: '' }); ds.push({ t: String(n - 1), tag: '' }); ds.push({ t: String(n + 1), tag: '' }); }
        if (sk === 1) { ds.push({ t: "['" + ws[k] + "']", tag: '' }); ds.push({ t: ws[Math.min(n - 1, k + 1)] === ws[k] ? ws[0] : ws[Math.min(n - 1, k + 1)], tag: '' }); }
        if (sk === 2) { ds.push({ t: ws[n - 1].charAt(ws[n - 1].length - 1), tag: '' }); ds.push({ t: ws[0], tag: '' }); }
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'readlines() devolve uma lista com uma string por linha: ' + h.repr(ws.map(function (w, j) { return w + (j < n - 1 || last ? '\n' : ''); })) + '. ' +
            (sk === 0 ? 'Tem ' + n + ' elementos, um por linha.' : 'Cada elemento traz o \\n no fim (exceto talvez a última linha), e o print mostra-o como uma mudança de linha a mais.')
        };
      }
    },
    {
      id: 'fich.ler.posicao', cat: 'fich', concept: 'fich-ler', level: 2, formats: ['mc', 'output'],
      desc: 'Cada leitura continua onde a anterior parou: depois de ler tudo, read() devolve a string vazia (FI-3).',
      gen: function (r, fmt) {
        var fn = fname(r), ws = [r.word(3, 6), r.word(3, 6), r.word(3, 6)], files = {}, a = r.name('str'), b = r.name('str');
        files[fn] = ws.join('\n') + '\n';
        var sk = r.int(0, 2), code;
        if (sk === 0) code = ['f = open(' + q(fn) + ')', a + ' = f.read()', b + ' = f.read()', 'f.close()', 'print(len(' + a + '), len(' + b + '))'];
        else if (sk === 1) code = ['f = open(' + q(fn) + ')', a + ' = f.readlines()', b + ' = f.readline()', 'f.close()', 'print(len(' + a + '), ' + h.lit('[', "'") + ' + ' + b + " + ']')"];
        else code = ['f = open(' + q(fn) + ')', 'f.readline()', a + ' = f.read()', 'f.close()', 'print(' + a + '.split())'];
        var tot = files[fn].length, ds = [];
        if (sk === 0) { ds.push({ t: tot + ' ' + tot, tag: 'FI-3' }); ds.push({ t: (tot - 3) + ' 0', tag: '' }); }
        if (sk === 1) { ds.push({ t: '3 [' + ws[0] + '\n]', tag: 'FI-3' }); ds.push({ t: '2 []', tag: '' }); }
        if (sk === 2) { ds.push({ t: "['" + ws.join("', '") + "']", tag: 'FI-3' }); ds.push({ t: "['" + ws[2] + "']", tag: '' }); }
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? 'O primeiro read() lê o ficheiro todo (' + tot + ' caracteres, contando os \\n) e deixa a posição no fim. O segundo read() já não tem nada para ler e devolve a string vazia.'
            : sk === 1 ? 'readlines() lê as 3 linhas e deixa a posição no fim do ficheiro; o readline() seguinte devolve a string vazia, por isso aparece [].'
              : 'O readline() consome a primeira linha; o read() lê só o resto (as duas últimas linhas), e o split() separa-as em palavras.'
        };
      }
    },
    {
      id: 'fich.ler.readn', cat: 'fich', concept: 'fich-ler', level: 2, formats: ['mc', 'output'],
      desc: 'read(n) lê no máximo n caracteres a partir da posição atual (o \\n conta como um carácter).',
      gen: function (r, fmt) {
        var fn = fname(r), w1 = r.word(4, 7), w2 = r.word(4, 7), files = {};
        files[fn] = w1 + '\n' + w2 + '\n';
        var k1 = r.int(2, w1.length - 1), k2 = r.int(2, 4);
        var code = ['f = open(' + q(fn) + ')', 'a = f.read(' + k1 + ')', 'b = f.read(' + k2 + ')', 'f.close()', 'print(a + ' + q('|') + ' + b.strip())'];
        var ds = [];
        ds.push({ t: w1.slice(0, k1) + '|' + w1.slice(0, k2), tag: 'FI-3' });
        ds.push({ t: w1.slice(0, k1) + '|' + (w1 + w2).slice(k1, k1 + k2), tag: 'FI-1' });
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'read(' + k1 + ') lê os primeiros ' + k1 + " caracteres ('" + w1.slice(0, k1) + "'); read(" + k2 + ') continua dali e lê os ' + k2 +
            ' seguintes, incluindo o \\n se ele aparecer, que o strip() depois tira.'
        };
      }
    },

    // =====================================================================
    // fich-iter: for linha in f, strip e split
    // =====================================================================
    {
      id: 'fich.iter.soma', cat: 'fich', concept: 'fich-iter', level: 2, formats: ['mc', 'output', 'fill', 'parsons'],
      desc: 'Somar os números de um ficheiro, um por linha (int() aceita o \\n à volta).',
      gen: function (r, fmt) {
        var fn = r.pick(['numeros.txt', 'valores.txt', 'pontos.txt']), n = r.int(3, 5), vals = [], i, files = {}, acc = r.name('acc');
        for (i = 0; i < n; i++) vals.push(r.int(1, 30));
        files[fn] = vals.join('\n') + '\n';
        var cond = r.chance(0.4) ? r.int(8, 20) : 0;
        var code = [acc + ' = 0', 'with open(' + q(fn) + ') as f:', I1 + 'for linha in f:'];
        if (cond) code.push(I2 + 'if int(linha) > ' + cond + ':', I2 + I1 + acc + ' += int(linha)');
        else code.push(I2 + acc + ' += int(linha)');
        code.push('print(' + acc + ')');
        var tot = 0; for (i = 0; i < n; i++) if (!cond || vals[i] > cond) tot += vals[i];
        var ds = [{ t: vals.join(''), tag: 'TY-1' }, { t: String(vals[n - 1]), tag: '' }];
        var sp = {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'O for percorre o ficheiro linha a linha; int(linha) converte cada linha num número (aceita o \\n à volta) e o acumulador soma ' +
            (cond ? 'só os valores maiores do que ' + cond : 'todos os valores') + ': o total é ' + tot + '. Sem o int(), += juntava strings.'
        };
        if (fmt === 'fill') { sp.blank = { line: code.length - 2 }; sp.distractors = [{ t: acc + ' += linha', tag: 'TY-1' }, { t: acc + ' = int(linha)', tag: '' }]; }
        if (fmt === 'parsons') sp.prompt = 'Ordena as linhas para obter um programa que mostra a soma ' + (cond ? 'dos números maiores do que ' + cond : 'de todos os números') + ' do ficheiro ' + fn + ' (um número por linha).';
        return sp;
      }
    },
    {
      id: 'fich.iter.strip', cat: 'fich', concept: 'fich-iter', level: 2, formats: ['mc', 'output', 'count'],
      desc: 'Comparar linhas sem strip() falha por causa do \\n (FI-1); print(linha) deixa linhas em branco.',
      gen: function (r, fmt) {
        var fn = 'nomes.txt', n = r.int(3, 5), ns = r.shuffle(NOMES).slice(0, n), files = {}, alvo = r.pick(ns), c = r.name('num');
        files[fn] = ns.join('\n') + '\n';
        var sk = fmt === 'count' ? 1 : r.int(0, 2), code;
        if (sk === 0) code = [c + ' = 0', 'with open(' + q(fn) + ') as f:', I1 + 'for linha in f:', I2 + 'if linha == ' + q(alvo) + ':', I2 + I1 + c + ' += 1', 'print(' + c + ')'];
        else if (sk === 1) code = ['with open(' + q(fn) + ') as f:', I1 + 'for linha in f:', I2 + 'print(linha.upper())'];
        else code = [c + ' = 0', 'with open(' + q(fn) + ') as f:', I1 + 'for linha in f:', I2 + 'if linha.strip() == ' + q(alvo) + ':', I2 + I1 + c + ' += 1', 'print(' + c + ')'];
        var ds = [];
        if (sk === 0) ds.push({ t: '1', tag: 'FI-1' });
        if (sk === 1) { ds.push({ t: fmt === 'count' ? String(n) : ns.join('\n').toUpperCase(), tag: 'FI-1' }); }
        if (sk === 2) ds.push({ t: '0', tag: 'FI-1' });
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? "Cada linha lida traz o \\n no fim: a linha do nome é '" + alvo + "\\n', que é diferente de '" + alvo + "'. Por isso a contagem fica a 0. Para funcionar, compara linha.strip()."
            : sk === 1 ? 'Cada linha já traz o seu \\n e o print acrescenta outro: entre os nomes aparecem linhas em branco. Ao todo são ' + (2 * n - 1) + ' linhas no ecrã (a última linha em branco não conta).'
              : 'O strip() tira o \\n de cada linha, por isso a comparação com ' + q(alvo) + ' funciona e a contagem dá 1.'
        };
      }
    },
    {
      id: 'fich.iter.split', cat: 'fich', concept: 'fich-iter', level: 2, formats: ['mc', 'output', 'fill'],
      desc: 'Separar campos de cada linha com split(";") e converter a nota com int().',
      gen: function (r, fmt) {
        var fn = 'pauta.txt', n = r.int(3, 5), ns = r.shuffle(NOMES).slice(0, n), notas = [], i, files = {}, L = [];
        for (i = 0; i < n; i++) notas.push(r.int(4, 19));
        if (notas.every(function (x) { return x < 10; })) notas[0] = 14;
        var sep = r.pick([';', ',', ' ']);
        for (i = 0; i < n; i++) L.push(ns[i] + sep + notas[i]);
        files[fn] = L.join('\n') + '\n';
        var lim = r.pick([10, 10, 12]);
        var code = ['with open(' + q(fn) + ') as f:', I1 + 'for linha in f:', I2 + 'nome, nota = linha.strip().split(' + (sep === ' ' ? '' : q(sep)) + ')',
          I2 + 'if int(nota) >= ' + lim + ':', I2 + I1 + 'print(nome)'];
        var ok = []; for (i = 0; i < n; i++) if (notas[i] >= lim) ok.push(ns[i]);
        var ds = [{ t: ns.join('\n'), tag: '' }];
        var bad = []; for (i = 0; i < n; i++) if (notas[i] < lim) bad.push(ns[i]);
        if (bad.length) ds.push({ t: bad.join('\n'), tag: '' });
        var sp = {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'Para cada linha, strip() tira o \\n e split(' + (sep === ' ' ? '' : q(sep)) + ') separa o nome da nota. A nota vem como string, por isso é convertida com int() antes de comparar com ' + lim + '. Passam: ' + (ok.length ? ok.join(', ') : 'ninguém') + '.'
        };
        if (!ok.length) return null;
        if (fmt === 'fill') { sp.blank = { line: 2 }; sp.distractors = [{ t: 'nome, nota = linha.split()', tag: '' }]; }
        return sp;
      }
    },

    // =====================================================================
    // fich-escrever: write, modos w e a
    // =====================================================================
    {
      id: 'fich.escr.modo', cat: 'fich', concept: 'fich-escrever', level: 2, formats: ['mc', 'output'],
      desc: "'w' apaga o conteúdo e 'a' acrescenta; write() não muda de linha sozinho (FI-2, FI-4).",
      gen: function (r, fmt) {
        var fn = r.pick(['log.txt', 'historico.txt', 'saida.txt']), old = r.word(3, 6), w1 = r.word(3, 6), w2 = r.word(3, 6), files = {};
        files[fn] = old + '\n';
        var mode = r.pick(['w', 'a']), nl = r.chance(0.5);
        var code = ['f = open(' + q(fn) + ', ' + q(mode) + ')', 'f.write(' + q(w1 + (nl ? '\n' : '')) + ')', 'f.write(' + q(w2) + ')', 'f.close()',
          'g = open(' + q(fn) + ')', 'print(g.read())', 'g.close()'];
        var ds = [];
        add(ds, alt(fmt, set(code, 0, 'f = open(' + q(fn) + ', ' + q(mode === 'w' ? 'a' : 'w') + ')'), files, 'FI-2'));
        if (!nl) ds.push({ t: (mode === 'a' ? old + '\n' : '') + w1 + '\n' + w2, tag: 'FI-4' });
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: (mode === 'w' ? "O modo 'w' apaga o que estava no ficheiro (" + old + ') logo ao abrir.' : "O modo 'a' mantém o que estava no ficheiro (" + old + ') e escreve no fim.') +
            ' O write() escreve exatamente a string que recebe: ' + (nl ? 'a primeira tem \\n, por isso ' + w2 + ' fica na linha seguinte.' : 'como nenhuma tem \\n, ' + w1 + ' e ' + w2 + ' ficam colados na mesma linha.')
        };
      }
    },
    {
      id: 'fich.escr.retorno', cat: 'fich', concept: 'fich-escrever', level: 2, formats: ['mc', 'traceback'],
      desc: 'write() devolve o número de caracteres escritos e só aceita strings (TypeError com números).',
      gen: function (r, fmt) {
        var fn = 'saida.txt', w = r.word(3, 7), n = r.int(2, 99), files = {};
        var sk = fmt === 'traceback' ? 1 : r.int(0, 1), code;
        if (sk === 0) code = ['f = open(' + q(fn) + ", 'w')", 'x = f.write(' + q(w + '\n') + ')', 'y = f.write(str(' + n + '))', 'f.close()', 'print(x, y)'];
        else code = ['f = open(' + q(fn) + ", 'w')", 'f.write(' + q(w + ' ') + ')', 'f.write(' + n + ')', 'f.close()', 'print(' + q('feito') + ')'];
        var ds = [];
        if (sk === 0) { ds.push({ t: w.length + ' ' + String(n).length, tag: 'FI-1' }); ds.push({ t: 'None None', tag: 'LI-1' }); ds.push({ t: (w.length + 1) + ' ' + n, tag: '' }); }
        else add(ds, alt(fmt, set(code, 2, 'f.write(str(' + n + '))'), files, ''));
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? 'write() devolve o número de caracteres que escreveu: ' + q(w + '\n') + ' tem ' + (w.length + 1) + ' (o \\n conta) e str(' + n + ') tem ' + String(n).length + '.'
            : 'write() só aceita strings: f.write(' + n + ') dá TypeError na linha 3. Para escrever um número, converte-o primeiro com str(' + n + ').'
        };
      }
    },
    {
      id: 'fich.escr.linhas', cat: 'fich', concept: 'fich-escrever', level: 2, formats: ['mc', 'output', 'fill', 'parsons'],
      desc: 'Escrever valores um por linha com write(str(x) + "\\n") e depois ler o ficheiro.',
      gen: function (r, fmt) {
        var fn = r.pick(['quadrados.txt', 'tabuada.txt', 'pares.txt']), a = r.int(1, 3), b = a + r.int(2, 3), k = r.int(2, 5), files = {};
        var expr = fn === 'quadrados.txt' ? 'i * i' : fn === 'tabuada.txt' ? 'i * ' + k : '2 * i';
        var code = ['f = open(' + q(fn) + ", 'w')", 'for i in range(' + a + ', ' + b + '):', I1 + 'f.write(str(' + expr + ') + ' + q('\n') + ')', 'f.close()',
          'f = open(' + q(fn) + ')', 'print(f.read().split())', 'f.close()'];
        var ds = [];
        add(ds, alt(fmt, set(code, 2, I1 + 'f.write(str(' + expr + '))'), files, 'FI-4'));
        add(ds, alt(fmt, set(code, 1, 'for i in range(' + a + ', ' + (b + 1) + '):'), files, 'RG-1'));
        var sp = {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'Para cada i de ' + a + ' a ' + (b - 1) + ' (o fim do range não entra), escreve ' + expr + ' seguido de \\n, um valor por linha. Depois lê o ficheiro todo e split() separa-o numa lista de strings.'
        };
        if (fmt === 'fill') { sp.blank = { line: 2 }; sp.distractors = [{ t: 'f.write(' + expr + ')', tag: '' }]; }
        if (fmt === 'parsons') { sp.prompt = 'Ordena as linhas: o programa escreve no ficheiro ' + fn + ' os valores de ' + expr + ' para i de ' + a + ' a ' + (b - 1) + ', um por linha, e depois mostra a lista lida.'; }
        return sp;
      }
    },

    // =====================================================================
    // fich-with
    // =====================================================================
    {
      id: 'fich.with.fecha', cat: 'fich', concept: 'fich-with', level: 2, formats: ['mc', 'traceback', 'concept'],
      desc: 'with fecha o ficheiro no fim do bloco: usá-lo depois dá ValueError (FI-6).',
      gen: function (r, fmt) {
        if (fmt === 'concept') {
          return {
            prompt: 'Qual é a principal vantagem de escrever with open(nome) as f: em vez de f = open(nome) ... f.close()?',
            choices: [
              { t: 'O ficheiro é fechado automaticamente no fim do bloco, mesmo que aconteça um erro lá dentro.', ok: true },
              { t: 'O ficheiro fica aberto até ao fim do programa, para poder ser usado em qualquer sítio.', tag: 'FI-6' },
              { t: 'Lê o ficheiro todo para a memória de uma só vez.' },
              { t: 'Permite abrir um ficheiro que não existe sem dar erro.', tag: 'FI-5' }
            ],
            why: 'with chama o close() por ti quando o bloco indentado termina, também quando há uma exceção. Fora do bloco, o ficheiro já está fechado.'
          };
        }
        var fn = fname(r), ws = [r.word(3, 6), r.word(3, 6)], files = {};
        files[fn] = ws.join('\n') + '\n';
        var sk = fmt === 'traceback' ? 0 : r.int(0, 1), code;
        if (sk === 0) code = ['with open(' + q(fn) + ') as f:', I1 + 'primeira = f.readline()', 'print(primeira.strip())', 'segunda = f.readline()', 'print(segunda.strip())'];
        else code = ['with open(' + q(fn) + ') as f:', I1 + 'print(f.closed)', I1 + 'texto = f.read()', 'print(f.closed)', 'print(texto.split())'];
        var ds = [];
        if (sk === 0) add(ds, alt(fmt, set(code, 3, I1 + 'segunda = f.readline()'), files, 'FI-6'));
        else ds.push({ t: 'False\nFalse\n' + h.repr(ws), tag: 'FI-6' });
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? 'A primeira linha é lida dentro do with e aparece ' + ws[0] + '. Quando o bloco acaba, o ficheiro é fechado: o readline() da linha 4 dá ValueError (I/O operation on closed file).'
            : 'Dentro do bloco o ficheiro está aberto (f.closed é False); quando o bloco acaba, o with fecha-o e f.closed passa a True. O texto lido continua na variável.'
        };
      }
    },

    // =====================================================================
    // fich-seek: seek, tell, r+ e w+
    // =====================================================================
    {
      id: 'fich.seek.tell', cat: 'fich', concept: 'fich-seek', level: 3, formats: ['mc', 'output'],
      desc: 'tell() dá a posição atual e seek(n) muda-a; seek(0) volta ao início (FI-3).',
      gen: function (r, fmt) {
        var fn = fname(r), w1 = r.word(4, 7), w2 = r.word(4, 7), files = {};
        files[fn] = w1 + '\n' + w2 + '\n';
        var k = r.int(2, w1.length), p = r.int(1, w1.length - 1);
        var code = ['f = open(' + q(fn) + ')', 'a = f.read(' + k + ')', 'print(a, f.tell())', 'f.seek(' + p + ')', 'print(f.readline().strip())', 'f.close()'];
        var ds = [];
        ds.push({ t: w1.slice(0, k) + ' ' + (k - 1) + '\n' + w1.slice(p), tag: '' });
        ds.push({ t: w1.slice(0, k) + ' ' + k + '\n' + w1.slice(k), tag: 'FI-3' });
        ds.push({ t: w1.slice(0, k) + ' ' + k + '\n' + w1.slice(p + 1), tag: '' });
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'Depois de read(' + k + '), a posição é ' + k + ' (contada a partir de 0, é o número de caracteres já lidos). seek(' + p + ') salta para a posição ' + p +
            ', e readline() lê dali até ao fim da linha: ' + w1.slice(p) + '.'
        };
      }
    },
    {
      id: 'fich.seek.rplus', cat: 'fich', concept: 'fich-seek', level: 3, formats: ['mc', 'output'],
      desc: "r+ escreve por cima a partir da posição atual sem apagar; w+ apaga primeiro (FI-2).",
      gen: function (r, fmt) {
        var fn = fname(r), w = r.word(6, 9), x = r.pick(['XY', 'AB', '12', 'ok']), files = {};
        files[fn] = w + '\n';
        var mode = r.pick(['r+', 'w+']);
        var code = ['f = open(' + q(fn) + ', ' + q(mode) + ')', 'f.write(' + q(x) + ')', 'f.seek(0)', 'print(f.read().strip())', 'f.close()'];
        var ds = [];
        add(ds, alt(fmt, set(code, 0, 'f = open(' + q(fn) + ', ' + q(mode === 'r+' ? 'w+' : 'r+') + ')'), files, 'FI-2'));
        ds.push({ t: x + w, tag: '' });
        ds.push({ t: w + x, tag: 'FI-2' });
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: mode === 'r+' ? "Com 'r+' o conteúdo não é apagado: a escrita começa na posição 0 e substitui os primeiros " + x.length + ' caracteres de ' + w + '. seek(0) volta ao início para ler o resultado.'
            : "Com 'w+' o ficheiro é apagado ao abrir: depois de escrever " + x + ' e voltar ao início com seek(0), só há ' + x + ' para ler.'
        };
      }
    },

    // =====================================================================
    // fich-dados: ficheiro para dicionário ou lista, CSV
    // =====================================================================
    {
      id: 'fich.dados.dict', cat: 'fich', concept: 'fich-dados', level: 3, formats: ['mc', 'output', 'fill'],
      desc: 'Ler um ficheiro cidade;temperatura para um dicionário e procurar o máximo (dados do tempo em Portugal).',
      gen: function (r, fmt) {
        var fn = 'temperaturas.txt', n = r.int(3, 4), cs = r.shuffle(CIDADES).slice(0, n), ts = [], i, files = {}, L = [];
        var vals = r.distinct(n, 95, 240);
        for (i = 0; i < n; i++) { ts.push(vals[i] / 10); L.push(cs[i] + ';' + h.fmtF(ts[i])); }
        files[fn] = L.join('\n') + '\n';
        var d = r.name('dict'), sk = r.int(0, 1);
        var code = [d + ' = {}', 'with open(' + q(fn) + ') as f:', I1 + 'for linha in f:', I2 + 'cidade, temp = linha.strip().split(' + q(';') + ')', I2 + d + '[cidade] = float(temp)'];
        var mx = 0; for (i = 1; i < n; i++) if (ts[i] > ts[mx]) mx = i;
        if (sk === 0) code.push('print(max(' + d + ', key=' + d + '.get))');
        else code.push('print(len(' + d + '), ' + d + '[' + q(cs[n - 1]) + '])');
        var ds = [];
        if (sk === 0) { ds.push({ t: cs[n - 1], tag: '' }); var al = 0; for (i = 1; i < n; i++) if (cs[i] > cs[al]) al = i; if (al !== mx) ds.push({ t: cs[al], tag: '' }); ds.push({ t: h.fmtF(ts[mx]), tag: '' }); }
        else { ds.push({ t: n + ' ' + h.fmtF(ts[n - 1]).replace(/\.0$/, ''), tag: '' }); ds.push({ t: (n * 2) + ' ' + h.fmtF(ts[n - 1]), tag: '' }); }
        var sp = {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds,
          why: 'Cada linha dá um par cidade;temperatura: strip() tira o \\n, split(";") separa os campos e float() converte a temperatura. O dicionário fica ' +
            '{' + cs.map(function (c, j) { return "'" + c + "': " + h.fmtF(ts[j]); }).join(', ') + '}. ' +
            (sk === 0 ? 'max com key=' + d + '.get devolve a chave com o maior valor: ' + cs[mx] + '.' : 'Tem ' + n + ' chaves, e o valor de ' + cs[n - 1] + ' é o float ' + h.fmtF(ts[n - 1]) + '.')
        };
        if (fmt === 'fill') { sp.blank = { line: 4 }; sp.distractors = [{ t: d + '[cidade] = temp', tag: 'TY-1' }]; if (sk === 0) return null; }
        return sp;
      }
    },
    {
      id: 'fich.dados.contagem', cat: 'fich', concept: 'fich-dados', level: 3, formats: ['mc', 'output', 'parsons', 'self'],
      desc: 'Contar quantas vezes aparece cada número de um ficheiro, com vários números por linha (ficha 9, problema 9.12).',
      gen: function (r, fmt) {
        var fn = 'numeros.txt', rows = r.int(2, 3), L = [], i, j, files = {}, all = [];
        for (i = 0; i < rows; i++) { var row = []; for (j = 0; j < r.int(2, 4); j++) { var v = r.int(1, 4); row.push(v); all.push(v); } L.push(row.join(' ')); }
        files[fn] = L.join('\n') + '\n';
        var fnm = 'conta_numeros', d = 'cont';
        var sol = ['def ' + fnm + '(nome):', I1 + d + ' = {}', I1 + 'with open(nome) as f:', I2 + 'for linha in f:', I2 + I1 + 'for x in linha.split():',
          I2 + I2 + 'n = int(x)', I2 + I2 + d + '[n] = ' + d + '.get(n, 0) + 1', I1 + 'return ' + d];
        if (fmt === 'self') {
          return {
            prompt: 'Escreve a função ' + fnm + '(nome) que lê o ficheiro com esse nome, onde há números inteiros separados por espaços (vários por linha, com repetições), e devolve um dicionário em que as chaves são os números e os valores quantas vezes cada um aparece.',
            sol: sol, checklist: ['Abre o ficheiro (de preferência com with) e percorre-o linha a linha.', 'Usa split() para separar os números de cada linha e int() para os converter.',
              'Conta com d[n] = d.get(n, 0) + 1 (ou com if n in d).', 'Devolve o dicionário com return, depois de percorrer o ficheiro todo.'],
            why: 'Dois ciclos: um pelas linhas do ficheiro e outro pelos números de cada linha. O get(n, 0) devolve 0 quando o número ainda não é chave, por isso a primeira ocorrência fica com 1.'
          };
        }
        var code = sol.concat(['', 'print(' + fnm + '(' + q(fn) + '))']);
        var sp = {
          code: code, files: files, prompt: ask(r, fmt),
          distractors: [{ t: '{' + all.map(function (x) { return x + ': 1'; }).filter(function (x, k, a) { return a.indexOf(x) === k; }).join(', ') + '}', tag: 'DI-2' }],
          why: 'Os números aparecem por esta ordem: ' + all.join(', ') + '. A primeira vez que cada um aparece fica com 1 (get devolve 0) e as seguintes somam 1; o dicionário guarda a ordem em que as chaves foram inseridas.'
        };
        if (fmt === 'parsons') { sp.prompt = 'Ordena as linhas para obter a função ' + fnm + '(nome), que devolve um dicionário com quantas vezes aparece cada número do ficheiro (vários números por linha).'; sp.sol = sol; }
        return sp;
      }
    },
    {
      id: 'fich.dados.csv', cat: 'fich', concept: 'fich-dados', level: 3, formats: ['mc', 'output'],
      desc: 'csv.reader dá uma lista de strings por linha; o cabeçalho também é uma linha (dados do zoo).',
      gen: function (r, fmt) {
        var fn = 'zoo.csv', animais = r.shuffle([['urso', 4, 'mamifero'], ['pato', 2, 'ave'], ['cobra', 0, 'reptil'], ['gato', 4, 'mamifero'], ['polvo', 8, 'molusco'],
          ['galinha', 2, 'ave'], ['sapo', 4, 'anfibio'], ['peixe', 0, 'peixe']]).slice(0, r.int(4, 5)), L = ['nome,pernas,tipo'], i, files = {};
        for (i = 0; i < animais.length; i++) L.push(animais[i].join(','));
        files[fn] = L.join('\n') + '\n';
        var sk = r.int(0, 2), code = ['import csv', 'with open(' + q(fn) + ') as f:', I1 + 'leitor = csv.reader(f)'];
        var pn = r.pick([0, 2, 4]);
        if (sk === 0) code.push(I1 + 'next(leitor)', I1 + 'for linha in leitor:', I2 + 'if int(linha[1]) == ' + pn + ':', I2 + I1 + 'print(linha[0])');
        else if (sk === 1) code.push(I1 + 'linhas = list(leitor)', 'print(len(linhas), linhas[1])');
        else code.push(I1 + 'next(leitor)', I1 + 'total = 0', I1 + 'for linha in leitor:', I2 + 'total += int(linha[1])', 'print(total)');
        var res = h.run(code, { files: files });
        if (res.fatal || res.res.error || res.res.out === '') return null;
        var ds = [];
        if (sk === 1) { ds.push({ t: (animais.length) + ' ' + h.repr(animais[0].map(String)), tag: '' }); ds.push({ t: (animais.length + 1) + ' ' + animais[0].join(','), tag: '' }); }
        if (sk === 2) { var tt = 0; for (i = 0; i < animais.length; i++) tt += animais[i][1]; ds.push({ t: animais.map(function (a) { return a[1]; }).join(''), tag: 'TY-1' }); ds.push({ t: String(tt - animais[0][1]), tag: '' }); }
        if (sk === 0) add(ds, alt(fmt, set(code, 5, I2 + 'if linha[1] == ' + pn + ':'), files, 'TY-1'));
        return {
          code: code, files: files, prompt: ask(r, fmt), distractors: ds, fallback: [h.errText('ValueError')],
          why: 'csv.reader devolve, para cada linha, uma lista de strings já separada pelas vírgulas. ' +
            (sk === 1 ? 'list(leitor) guarda todas as linhas, incluindo o cabeçalho, por isso há ' + (animais.length + 1) + ' e linhas[1] é a do primeiro animal.'
              : 'next(leitor) salta o cabeçalho (nome,pernas,tipo), que senão dava ValueError ao converter «pernas» com int(). Os números vêm como strings e têm de ser convertidos com int().')
        };
      }
    },
    {
      id: 'fich.dados.copia', cat: 'fich', concept: 'fich-dados', level: 2, formats: ['parsons', 'self'],
      desc: 'Função que copia um ficheiro para outro, com os nomes como argumentos (ficha 9, problema 9.6).',
      gen: function (r, fmt) {
        var sol = ['def copia(origem, destino):', I1 + "with open(origem) as fin, open(destino, 'w') as fout:", I2 + 'for linha in fin:', I2 + I1 + 'fout.write(linha)'];
        if (r.chance(0.5)) sol = ['def copia(origem, destino):', I1 + 'fin = open(origem)', I1 + "fout = open(destino, 'w')", I1 + 'fout.write(fin.read())', I1 + 'fin.close()', I1 + 'fout.close()'];
        return {
          prompt: fmt === 'self' ? 'Escreve a função copia(origem, destino), que copia o conteúdo do ficheiro origem para um ficheiro novo chamado destino. Os nomes dos ficheiros são os argumentos da função.'
            : 'Ordena as linhas para obter a função copia(origem, destino), que copia o ficheiro origem para destino.',
          sol: sol,
          parsons: { lines: sol, test: ["f = open('a.txt', 'w')", "f.write('linha 1\\nlinha 2\\n')", 'f.close()', "copia('a.txt', 'b.txt')", "print(open('b.txt').read())"] },
          checklist: ['A origem é aberta para leitura e o destino com o modo \'w\'.', 'Copia as linhas (ou o texto todo) sem perder os \\n.', 'Os dois ficheiros são fechados, com close() ou com with.'],
          why: "Abre a origem para ler e o destino com 'w' (cria-o ou apaga-o). Cada linha lida já traz o \\n, por isso write(linha) mantém a divisão em linhas. Fechar o destino garante que tudo fica gravado."
        };
      }
    },

    // =====================================================================
    // fich-graf: matplotlib (só em conceito)
    // =====================================================================
    {
      id: 'fich.graf.conceito', cat: 'fich', concept: 'fich-graf', level: 2, formats: ['concept'],
      desc: 'O que faz cada chamada do matplotlib.pyplot e como se preparam as listas de dados.',
      gen: function (r) {
        var sk = r.int(0, 3);
        if (sk === 0) return {
          prompt: 'Tens meses = [1, 2, ..., 12] e temps com as 12 temperaturas médias de Coimbra, lidas de um ficheiro. Que instruções desenham a linha da temperatura ao longo do ano e mostram o gráfico?',
          choices: [{ t: 'plt.plot(meses, temps)\nplt.show()', ok: true }, { t: 'plt.plot(temps, meses)\nplt.show()' }, { t: 'plt.show(meses, temps)' }, { t: 'plt.bar(meses)\nplt.plot()' }],
          why: 'plt.plot(xs, ys) usa a primeira lista para o eixo dos x e a segunda para os y, e liga os pontos com linhas. plt.show() abre a janela com o gráfico.'
        };
        if (sk === 1) return {
          prompt: 'Contaste quantas vezes saiu cada face de um dado e queres um gráfico em que cada face tem uma barra com essa altura. Que função usas?',
          choices: [{ t: 'plt.bar(faces, contagens)', ok: true }, { t: 'plt.plot(faces, contagens)' }, { t: 'plt.pie(faces)' }, { t: 'plt.show(contagens)' }],
          why: 'plt.bar(xs, alturas) desenha uma barra por cada x, com a altura correspondente: é o gráfico próprio para frequências. plt.plot liga pontos com linhas.'
        };
        if (sk === 2) return {
          prompt: 'O que acontece se chamares plt.plot(xs, ys) com xs de 12 elementos e ys de 11?',
          choices: [{ t: 'Dá erro: as duas listas têm de ter o mesmo comprimento.', ok: true }, { t: 'O matplotlib ignora o último x e desenha 11 pontos.' },
            { t: 'O último ponto fica com y = 0.' }, { t: 'Desenha o gráfico, mas só aparece depois de plt.show().' }],
          why: 'Cada ponto é um par (xs[i], ys[i]): se as listas tiverem comprimentos diferentes, o matplotlib dá ValueError. Confirma com len() antes de desenhar.'
        };
        return {
          prompt: 'Num programa que lê temperaturas de um ficheiro e as desenha, qual destas é a ordem certa dos passos?',
          choices: [{ t: 'Ler o ficheiro e guardar os valores em listas; desenhar com plt.plot; mostrar com plt.show().', ok: true },
            { t: 'Chamar plt.show(); depois ler o ficheiro; depois plt.plot.' }, { t: 'Chamar plt.plot com o nome do ficheiro; o matplotlib lê os dados sozinho.' },
            { t: 'Desenhar com plt.plot linha a linha enquanto o ficheiro está fechado.', tag: 'FI-6' }],
          why: 'O matplotlib desenha listas de números, não lê ficheiros: primeiro transformas as linhas do ficheiro em listas (com split e float), depois desenhas e por fim mostras.'
        };
      }
    }
  ]);
})();
