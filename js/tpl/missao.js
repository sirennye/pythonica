// Pacote da missão final (boss da Biblioteca dos Ficheiros): o analisador de registos (logs) de uma API, em quatro tarefas.
// Cada pergunta gera um registo pequeno ao acaso e pede para prever, completar ou ordenar uma parte da solução.
(function () {
  'use strict';
  var h = GEN.h;
  var I1 = '    ', I2 = '        ', I3 = '            ';

  var IPS = ['10.0.0.5', '192.168.1.10', '172.16.0.4', '10.0.0.9'];
  var REQS = [['GET', '/api/users'], ['POST', '/api/login'], ['GET', '/api/admin'], ['POST', '/api/orders'], ['DELETE', '/api/admin'], ['GET', '/api/config']];
  var RESTRITOS = ['/api/admin', '/api/config'];

  function q(s) { return h.lit(s, '"'); }
  function ask(r, fmt) {
    return fmt === 'output' ? 'Escreve exatamente o que aparece no ecrã.' : fmt === 'fill' ? 'Completa a linha em falta (____) para que o programa mostre exatamente o resultado indicado.' : r.pick(['O que aparece no ecrã?', 'O que mostra este programa?']);
  }
  // A small random log: n parsed records (ip, method, endpoint, status, latency) and their raw lines
  function logs(r, n, opt) {
    opt = opt || {};
    var recs = [], raw = [], i;
    var ips = r.shuffle(IPS).slice(0, opt.ips || 3), reqs = r.shuffle(REQS).slice(0, opt.reqs || 3);
    for (i = 0; i < n; i++) {
      var ip = r.pick(ips), rq = r.pick(reqs), st;
      if (rq[1] === '/api/login') st = r.pick([200, 401, 401, 403]);
      else if (rq[1] === '/api/admin' || rq[1] === '/api/config') st = r.pick([403, 403, 200]);
      else st = r.pick([200, 200, 201, 500]);
      var lat = r.int(2, 40) * 5;
      recs.push([ip, rq[0], rq[1], st, lat]);
      raw.push('2026-11-18 09:0' + r.int(0, 9) + ':' + (r.int(10, 59)) + ' | ' + ip + ' | ' + rq[0] + ' ' + rq[1] + ' | ' + st + ' | ' + lat + 'ms');
    }
    return { recs: recs, raw: raw };
  }
  function recLit(x) { return '(' + q(x[0]) + ', ' + q(x[1]) + ', ' + q(x[2]) + ', ' + x[3] + ', ' + x[4] + ')'; }
  function recsCode(name, recs) {
    var o = [name + ' = ['];
    for (var i = 0; i < recs.length; i++) o.push(I1 + recLit(recs[i]) + (i < recs.length - 1 ? ',' : ''));
    o.push(']');
    return o;
  }

  GEN.register([
    // ---------------- Tarefa 1: strings para tuplos ----------------
    {
      id: 'missao.t1.parse', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output', 'fill'],
      desc: 'Tarefa 1: dividir cada linha por |, ignorar as linhas sem 5 campos e criar tuplos (ip, método, endpoint, código, latência).',
      gen: function (r, fmt) {
        var L = logs(r, r.int(2, 3)), raw = L.raw.slice(), bad = 'LINHA_ESTRAGADA | ' + r.pick(IPS) + ' | 500';
        raw.splice(r.int(0, raw.length), 0, bad);
        var code = ['def parse_logs(raw_logs):', I1 + 'res = []', I1 + 'for linha in raw_logs:', I2 + "partes = [p.strip() for p in linha.split('|')]",
          I2 + 'if len(partes) != 5:', I3 + 'continue', I2 + 'metodo, endpoint = partes[2].split()', I2 + 'estado = int(partes[3])', I2 + "lat = int(partes[4].replace('ms', ''))",
          I2 + 'res.append((partes[1], metodo, endpoint, estado, lat))', I1 + 'return res', '', 'LOGS = ['];
        for (var i = 0; i < raw.length; i++) code.push(I1 + q(raw[i]) + (i < raw.length - 1 ? ',' : ''));
        code.push(']');
        var sk = fmt === 'fill' ? 0 : r.int(0, 1);
        code.push(sk === 0 ? 'print(parse_logs(LOGS)[-1])' : 'print(len(parse_logs(LOGS)))');
        var last = L.recs[L.recs.length - 1], ds = [];
        if (sk === 0) { ds.push({ t: "('" + last[0] + "', '" + last[1] + "', '" + last[2] + "', '" + last[3] + "', '" + last[4] + "ms')", tag: '' }); ds.push({ t: "('" + last[0] + "', '" + last[1] + ' ' + last[2] + "', " + last[3] + ', ' + last[4] + ')', tag: '' }); }
        else { ds.push({ t: String(raw.length), tag: '' }); ds.push({ t: String(raw.length * 5), tag: '' }); }
        var sp = {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'Cada linha é partida pelo | e cada parte perde os espaços com strip(). A linha estragada só tem 3 partes, por isso o continue salta-a. Nas outras, o pedido divide-se em método e endpoint, o código passa a int e a latência perde o «ms» antes do int().'
        };
        if (fmt === 'fill') { sp.blank = { line: 8 }; sp.distractors = [{ t: 'lat = int(partes[4])', tag: '' }]; }
        return sp;
      }
    },
    {
      id: 'missao.t1.valida', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output'],
      desc: 'Tarefa 1: o que dá split("|") numa linha, e porque é preciso strip() e tirar o «ms».',
      gen: function (r, fmt) {
        var L = logs(r, 1), raw = L.raw[0], x = L.recs[0], sk = r.int(0, 2), code = ['linha = ' + q(raw), "partes = linha.split('|')"];
        if (sk === 0) code.push('print(len(partes), repr(partes[1]))');
        else if (sk === 1) code.push('print(partes[2].strip().split())');
        else code.push("print(int(partes[4].strip()[:-2]) + 5)");
        var ds = [];
        if (sk === 0) { ds.push({ t: "5 '" + x[0] + "'", tag: '' }); ds.push({ t: "4 ' " + x[0] + " '", tag: '' }); }
        if (sk === 1) { ds.push({ t: "['" + x[1] + ' ' + x[2] + "']", tag: '' }); ds.push({ t: x[1] + ' ' + x[2], tag: '' }); }
        if (sk === 2) { ds.push({ t: x[4] + '5', tag: 'TY-1' }); ds.push({ t: h.errText('ValueError'), tag: '' }); }
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: sk === 0 ? "split('|') dá 5 partes, mas cada uma guarda os espaços à volta: o IP aparece como ' " + x[0] + " '. É por isso que a solução faz strip() a cada parte."
            : sk === 1 ? 'Depois do strip(), o pedido é «' + x[1] + ' ' + x[2] + '», e split() sem argumentos separa-o pelos espaços em duas strings: o método e o endpoint.'
              : 'A última parte é «' + x[4] + 'ms» (depois do strip). [:-2] tira os dois últimos caracteres (o «ms») e int() converte: ' + x[4] + ' + 5 = ' + (x[4] + 5) + '.'
        };
      }
    },

    // ---------------- Tarefa 2: dicionários com chaves em tuplo ----------------
    {
      id: 'missao.t2.rotas', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output', 'fill'],
      desc: 'Tarefa 2: agrupar as latências por rota, com o tuplo (método, endpoint) como chave.',
      gen: function (r, fmt) {
        var L = logs(r, 4, { reqs: 2 }), code = recsCode('registos', L.recs).concat(['', 'lat = {}', 'for ip, metodo, endpoint, estado, ms in registos:', I1 + 'rota = (metodo, endpoint)',
          I1 + 'if rota not in lat:', I2 + 'lat[rota] = []', I1 + 'lat[rota].append(ms)', 'print(lat)']);
        var sp = {
          code: code, prompt: ask(r, fmt),
          distractors: [{ t: '{' + L.recs.map(function (x) { return "'" + x[2] + "': [" + x[4] + ']'; }).filter(function (s, k, a) { return a.indexOf(s) === k; }).join(', ') + '}', tag: '' }],
          why: 'A chave é o tuplo (método, endpoint): os tuplos são imutáveis, por isso podem ser chaves. Na primeira vez que uma rota aparece cria-se a lista vazia; depois cada latência é acrescentada à lista da sua rota, pela ordem do registo.'
        };
        if (fmt === 'fill') { sp.blank = { line: code.length - 2 }; sp.distractors = [{ t: I1 + 'lat[rota] = ms', tag: '' }]; }
        return sp;
      }
    },
    {
      id: 'missao.t2.visitas', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output', 'fill'],
      desc: 'Tarefa 2: histórico de endpoints por IP, sem repetidos e pela ordem da primeira visita.',
      gen: function (r, fmt) {
        var L = logs(r, 5, { ips: 2, reqs: 3 }), code = recsCode('registos', L.recs).concat(['', 'hist = {}', 'for ip, metodo, endpoint, estado, ms in registos:', I1 + 'if ip not in hist:', I2 + 'hist[ip] = []',
          I1 + 'if endpoint not in hist[ip]:', I2 + 'hist[ip].append(endpoint)', 'print(hist)']);
        var dup = {}, order = [];
        L.recs.forEach(function (x) { if (!dup[x[0]]) { dup[x[0]] = []; order.push(x[0]); } dup[x[0]].push("'" + x[2] + "'"); });
        var sp = {
          code: code, prompt: ask(r, fmt),
          distractors: [{ t: '{' + order.map(function (ip) { return "'" + ip + "': [" + dup[ip].join(', ') + ']'; }).join(', ') + '}', tag: '' }],
          why: 'Para cada IP há uma lista de endpoints. O if endpoint not in hist[ip] impede repetidos, e como o append só acontece na primeira visita, a lista fica pela ordem em que cada endpoint foi visitado pela primeira vez.'
        };
        if (fmt === 'fill') { sp.blank = { line: code.length - 3 }; sp.distractors = [{ t: I1 + 'if endpoint in hist[ip]:', tag: '' }]; }
        return sp;
      }
    },

    // ---------------- Tarefa 3: estatísticas e alertas ----------------
    {
      id: 'missao.t3.medias', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output'],
      desc: 'Tarefa 3: (chamadas, média arredondada a 1 casa, máximo) por rota.',
      gen: function (r, fmt) {
        var a = [r.int(2, 40) * 5, r.int(2, 40) * 5, r.int(2, 40) * 5].slice(0, r.int(2, 3)), b = [r.int(2, 30) * 5];
        var ra = r.pick(REQS), rb = r.pick(REQS.filter(function (x) { return x !== ra; }));
        var code = ['lat = {(' + q(ra[0]) + ', ' + q(ra[1]) + '): [' + a.join(', ') + '], (' + q(rb[0]) + ', ' + q(rb[1]) + '): [' + b.join(', ') + ']}', 'stats = {}', 'for rota, valores in lat.items():',
          I1 + 'media = round(sum(valores) / len(valores), 1)', I1 + 'stats[rota] = (len(valores), media, max(valores))', 'print(stats[(' + q(ra[0]) + ', ' + q(ra[1]) + ')])'];
        var s = 0; a.forEach(function (x) { s += x; });
        var ds = [{ t: '(' + a.length + ', ' + Math.floor(s / a.length) + ', ' + Math.max.apply(null, a) + ')', tag: 'AR-1' }, { t: '(' + s + ', ' + h.fmtF(Math.round(s / a.length * 10) / 10) + ', ' + Math.max.apply(null, a) + ')', tag: '' }];
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'Para a rota ' + ra[0] + ' ' + ra[1] + ' há ' + a.length + ' latências, que somam ' + s + '. A média com / dá um float, arredondado a uma casa com round(..., 1), e max dá a maior latência.'
        };
      }
    },
    {
      id: 'missao.t3.alertas', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output'],
      desc: 'Tarefa 3: sinalizar IPs com 3 ou mais falhas 401/403 ou com acesso a endpoints restritos.',
      gen: function (r, fmt) {
        var L = logs(r, 6, { ips: 3, reqs: 4 });
        var code = recsCode('registos', L.recs).concat(['RESTRITOS = ' + "['/api/admin', '/api/config']", '', 'falhas = {}', 'for ip, metodo, endpoint, estado, ms in registos:',
          I1 + 'if estado == 401 or estado == 403:', I2 + 'falhas[ip] = falhas.get(ip, 0) + 1', '', 'alertas = {}', 'for ip, metodo, endpoint, estado, ms in registos:', I1 + 'motivos = alertas.get(ip, [])',
          I1 + "if falhas.get(ip, 0) >= 3 and 'auth_failures' not in motivos:", I2 + "motivos.append('auth_failures')", I1 + "if endpoint in RESTRITOS and 'restricted_access' not in motivos:",
          I2 + "motivos.append('restricted_access')", I1 + 'if motivos:', I2 + 'alertas[ip] = motivos', 'print(alertas)']);
        var res = h.run(code, {});
        if (res.fatal || res.res.error || res.res.out === '{}') return null;
        return {
          code: code, prompt: ask(r, fmt), distractors: [{ t: '{}', tag: '' }],
          why: 'Primeiro conta-se, por IP, quantas respostas foram 401 ou 403. Depois cada IP recebe «auth_failures» se tiver pelo menos 3 falhas e «restricted_access» se tiver pedido um endpoint restrito; os not in garantem que cada motivo aparece no máximo uma vez. Só entram os IPs com algum motivo.'
        };
      }
    },

    // ---------------- Tarefa 4: ordenar e formatar ----------------
    {
      id: 'missao.t4.ordena', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output', 'parsons'],
      desc: 'Tarefa 4: ordenar as rotas pela média, da maior para a menor, pondo a média como primeiro elemento do tuplo.',
      gen: function (r, fmt) {
        var rs = r.shuffle(REQS).slice(0, 3), meds = r.distinct(3, 4, 60), i, lines = [];
        for (i = 0; i < 3; i++) lines.push('(' + q(rs[i][0]) + ', ' + q(rs[i][1]) + '): (' + r.int(1, 4) + ', ' + h.fmtF(meds[i] * 5) + ', ' + (meds[i] * 5 + r.int(0, 20)) + ')');
        var code = ['stats = {' + lines.join(', ') + '}', 'aux = []', 'for (metodo, endpoint), (n, media, mx) in stats.items():', I1 + 'aux.append((media, metodo, endpoint))', 'aux.sort(reverse=True)', 'for media, metodo, endpoint in aux:', I1 + 'print(metodo, endpoint, media)'];
        if (fmt === 'parsons') {
          return {
            prompt: 'Ordena as linhas: o programa mostra as rotas de stats da maior latência média para a menor (cada valor de stats é (chamadas, média, máximo)).',
            sol: code, parsons: { lines: code },
            why: 'Pondo a média como primeiro elemento de cada tuplo, sort compara primeiro as médias; reverse=True põe a maior primeiro. Só depois se percorre a lista ordenada para mostrar.'
          };
        }
        var asc = [0, 1, 2].sort(function (a, b) { return meds[a] - meds[b]; });
        return {
          code: code, prompt: ask(r, fmt),
          distractors: [{ t: asc.map(function (k) { return rs[k][0] + ' ' + rs[k][1] + ' ' + h.fmtF(meds[k] * 5); }).join('\n'), tag: '' },
            { t: [0, 1, 2].map(function (k) { return rs[k][0] + ' ' + rs[k][1] + ' ' + h.fmtF(meds[k] * 5); }).join('\n'), tag: '' }],
          why: 'Os tuplos comparam-se elemento a elemento, a começar pelo primeiro: como a média vem primeiro, sort(reverse=True) ordena as rotas da maior média para a menor.'
        };
      }
    },
    {
      id: 'missao.t4.relatorio', cat: 'missao', concept: 'logs', level: 3, formats: ['mc', 'output'],
      desc: 'Tarefa 4: secção de alertas com os IPs por ordem alfabética e os motivos juntos com ", ".',
      gen: function (r, fmt) {
        var ips = r.shuffle(IPS).slice(0, r.int(2, 3)), M = [['auth_failures'], ['restricted_access'], ['auth_failures', 'restricted_access']], ent = [];
        for (var i = 0; i < ips.length; i++) ent.push(q(ips[i]) + ': [' + r.pick(M).map(q).join(', ') + ']');
        var code = ['alertas = {' + ent.join(', ') + '}', "linhas = ['=== SECURITY ALERTS ===']", 'for ip in sorted(alertas):', I1 + "linhas.append(ip + ': ' + ', '.join(alertas[ip]))", "print('\\n'.join(linhas))"];
        var res = h.run(code, {});
        if (res.fatal || res.res.error) return null;
        var plain = res.res.out.split('\n'), ds = [];
        ds.push({ t: ['=== SECURITY ALERTS ==='].concat(ips.map(function (ip) { var line = plain.filter(function (l) { return l.indexOf(ip + ':') === 0; })[0]; return line; })).join('\n'), tag: '' });
        return {
          code: code, prompt: ask(r, fmt), distractors: ds,
          why: 'sorted(alertas) percorre as chaves (os IPs) por ordem alfabética, que nas strings compara carácter a carácter (por isso «10.» vem antes de «172.» e de «192.»). join junta os motivos de cada IP com ", ", e o join final com \\n põe uma linha por alerta.'
        };
      }
    }
  ]);
})();
