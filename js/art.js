// Pixel art do jogo: os bosses dos mundos (16x16) e ícones pequenos (corações, estrelas, ficheiro, livro, pista).
// Cada desenho é uma grelha de caracteres; cada carácter é uma cor da paleta e '.' é transparente.
var GAME_ART = (function () {
  'use strict';
  var P = PIXEL_ASSETS;

  // Shared colours: K eyes and outline, W white, Y glow, R red, S skin
  var BASE = { K: '#1C1626', W: '#FFFFFF', Y: '#FDE047', R: '#EF4444', S: '#F5D0A9', G: '#34D399', T: '#2DD4BF' };

  var BOSSES = {
    golem: {
      pal: { A: '#A8B3C2', B: '#6B7280', C: '#3F4756', T: '#2DD4BF' },
      rows: [
        '................',
        '....BBBBBBBB....',
        '...BAAAAAAAAB...',
        '...BATTAATTAB...',
        '...BAAAAAAAAB...',
        '...BACCCCCCAB...',
        '....BBBBBBBB....',
        '.BBBAAAAAAAABBB.',
        'BAABAAAATAAABAAB',
        'BAABAAATTTAABAAB',
        'BAABAAAATAAABAAB',
        'BBBBAAAAAAAABBBB',
        '...BBAAAAAAABB..',
        '...BAAB....BAAB.',
        '...BAAB....BAAB.',
        '..BBBBB....BBBBB'
      ]
    },
    hydra: {
      pal: { A: '#4ADE80', B: '#15803D', C: '#BBF7D0' },
      rows: [
        '.BB....BB....BB.',
        'BAAB..BAAB..BAAB',
        'BYKB..BYKB..BYKB',
        'BAAB..BAAB..BAAB',
        '.BAB..BAAB..BAB.',
        '..BAB.BAAB.BAB..',
        '...BABBAABBAB...',
        '....BAAAAAAB....',
        '...BAACCCCAAB...',
        '..BAACCCCCCAAB..',
        '..BAACCCCCCAAB..',
        '..BAAACCCCAAAB..',
        '...BAAAAAAAAB...',
        '....BBAAAABB....',
        '...BAB....BAB...',
        '...BB......BB...'
      ]
    },
    serpent: {
      pal: { A: '#C084FC', B: '#7E22CE', C: '#F0ABFC' },
      rows: [
        '......BBBB......',
        '.....BAAAAB.....',
        '....BAKAAKAB....',
        '....BAAAAAAB....',
        '....BARRRRAB....',
        '.....BAAAAB.....',
        '......BAAB......',
        '.....BAACB......',
        '....BAACB.......',
        '...BAACBBBBB....',
        '..BAACAAAAAAB...',
        '.BAACAACCCCAAB..',
        '.BACAAB....BAB..',
        '.BACAAAB..BAAB..',
        '..BAACCAAAACB...',
        '...BBBBBBBBB....'
      ]
    },
    wizard: {
      pal: { A: '#60A5FA', B: '#1D4ED8', C: '#92400E' },
      rows: [
        '.......BB.......',
        '......BAAB......',
        '.....BAAYAB.....',
        '....BAAAAAAB....',
        '..BBBBBBBBBBBB..',
        '.....SSSSSS.....',
        '.....SKSSKS.....',
        '.....SSSSSS.....',
        '....WWWWWWWW....',
        '...BAWWWWWWAB...',
        '..BAAAWWWWAAAB..',
        '.YBAAAAWWAAAAB..',
        '.CBAAAAAAAAAAB..',
        '.C.BAAAAAAAAB...',
        '.C.BAAAAAAAAB...',
        '.C.BBBBBBBBBB...'
      ]
    },
    dragon: {
      pal: { A: '#FB923C', B: '#C2410C', C: '#FDE68A' },
      rows: [
        '..B..........B..',
        '.BAB........BAB.',
        '.BAAB......BAAB.',
        '..BAABBBBBBAAB..',
        '...BAAAAAAAAB...',
        '...BAYKAAYKAB...',
        '...BAAAAAAAAB...',
        '...BAWAWWAWAB...',
        '....BCCCCCCB....',
        '.BB.BAAAAAAB.BB.',
        'BAAB.BAAAAB.BAAB',
        'BAAABAACCAABAAAB',
        '.BAAAAACCAAAAAB.',
        '..BBAAAAAAAABB..',
        '...BAAB..BAAB...',
        '...BBB....BBB...'
      ]
    },
    turtle: {
      pal: { A: '#A3E635', B: '#3F6212', C: '#65A30D', S: '#86EFAC' },
      rows: [
        '................',
        '................',
        '................',
        '.....BBBBBB.....',
        '....BCACCACB....',
        '...BCAACCAACB...',
        '..BCCAACCAACB.SS',
        '..BCCCCCCCCCBSKS',
        '.BCCAACCAACCBSSS',
        '.BCCAACCAACCB.S.',
        'BAAAAAAAAAAAAB..',
        '.BSSB.....BSSB..',
        '.BSSB.....BSSB..',
        '..BB.......BB...',
        '................',
        '................'
      ]
    },
    warden: {
      pal: { A: '#A5B4FC', B: '#3730A3', C: '#6366F1' },
      rows: [
        '.......YY.......',
        '.......BB.......',
        '...BBBBBBBBBB...',
        '...BAAAAAAAAB...',
        '...BARRAARRAB...',
        '...BAAAAAAAAB...',
        '...BAWWWWWWAB...',
        '...BBBBBBBBBB...',
        '.BBBCCCCCCCCBBB.',
        'BAABCYCYCYCYBAAB',
        'BAABCCCCCCCCBAAB',
        'BAABCGGGGGGCBAAB',
        '.BBBCCCCCCCCBBB.',
        '...BCCB..BCCB...',
        '...BCCB..BCCB...',
        '..BBBBB..BBBBB..'
      ]
    }
  };

  var ICONS = {
    heart: { pal: { R: '#EF4444', W: '#FECACA' }, rows: ['.......', '.RR.RR.', 'RWRRRRR', 'RRRRRRR', '.RRRRR.', '..RRR..', '...R...'] },
    heart_off: { pal: { R: '#94A3B8' }, rows: ['.......', '.RR.RR.', 'R..R..R', 'R.....R', '.R...R.', '..R.R..', '...R...'] },
    star: { pal: { Y: '#FBBF24', W: '#FEF3C7' }, rows: ['....Y....', '....Y....', '...YWY...', 'YYYYYYYYY', '.YYYYYYY.', '..YYYYY..', '..YYYYY..', '.YYY.YYY.', '.YY...YY.'] },
    star_off: { pal: { Y: '#94A3B8' }, rows: ['....Y....', '....Y....', '...Y.Y...', 'YYYY.YYYY', '.Y.....Y.', '..Y...Y..', '..Y...Y..', '.Y..Y..Y.', '.YY...YY.'] },
    file: { pal: { B: '#64748B', W: '#F8FAFC', K: '#94A3B8' }, rows: ['BBBBB...', 'BWWWBB..', 'BWWWWBB.', 'BWKKKWB.', 'BWWWWWB.', 'BWKKKWB.', 'BWWWWWB.', 'BBBBBBB.'] },
    book: { pal: { B: '#6D28D9', A: '#A78BFA', W: '#F5F3FF' }, rows: ['.BBBBBBB.', 'BAAAAAAAB', 'BAWWWWWAB', 'BAAAAAAAB', 'BAWWWWAAB', 'BAAAAAAAB', 'BAWWWWWAB', 'BAAAAAAAB', '.BBBBBBB.'] },
    bulb: { pal: { Y: '#FDE047', W: '#FFFFFF', G: '#94A3B8' }, rows: ['..YYY....', '.YWYYY...', 'YWYYYYY..', 'YYYYYYY..', '.YYYYY...', '..YYY....', '..GGG....', '..GGG....', '...G.....'] },
    map: { pal: { A: '#FDE68A', B: '#B45309', R: '#EF4444', G: '#34D399' }, rows: ['BBBBBBBBB', 'BAAGAAAAB', 'BAGGAARAB', 'BAAAARRAB', 'BAAAAARAB', 'BAGAAAAAB', 'BGGGAAAAB', 'BAAAAAAAB', 'BBBBBBBBB'] },
    skull: { pal: { W: '#E2E8F0', K: '#1C1626' }, rows: ['.WWWWW.', 'WWWWWWW', 'WKKWKKW', 'WKKWKKW', 'WWWKWWW', '.WWWWW.', '.W.W.W.'] }
  };

  // Cell array of a drawing (palette overrides the shared colours)
  function cells(d, w) {
    var pal = {}, k, out = [];
    for (k in BASE) pal[k] = BASE[k];
    for (k in d.pal) pal[k] = d.pal[k];
    for (var y = 0; y < d.rows.length; y++) for (var x = 0; x < w; x++) {
      var c = d.rows[y].charAt(x);
      out[y * w + x] = c && c !== '.' ? pal[c] : undefined;
    }
    return out;
  }
  function svg(inner, w, h, size, cls) {
    var sw = size, sh = Math.round(size * h / w);
    return '<svg' + (cls ? ' class="' + cls + '"' : '') + ' width="' + sw + '" height="' + sh + '" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:middle;display:inline-block;">' + inner + '</svg>';
  }

  // Boss sprite: 16x16 drawing with a 1px outline (in an 18x18 box); opts.hurt paints it white for a hit flash
  function boss(id, size, opts) {
    opts = opts || {};
    var d = BOSSES[id] || BOSSES.golem, n = 18, g = P.makeGrid(n), src = cells(d, 16), x, y;
    for (y = 0; y < 16; y++) for (x = 0; x < 16; x++) {
      var c = src[y * 16 + x];
      if (c) g.fill(x + 1, y + 1, 1, 1, opts.hurt ? '#FFFFFF' : opts.dim ? '#94A3B8' : c);
    }
    return svg(P.cellsToRects(P.outlineComposite(null, g, null), n, n), n, n, size || 64, opts.cls);
  }
  function icon(name, size) {
    var d = ICONS[name];
    if (!d) return '';
    var w = 0;
    for (var i = 0; i < d.rows.length; i++) w = Math.max(w, d.rows[i].length);
    return svg(P.cellsToRects(cells(d, w), w, d.rows.length), w, d.rows.length, size || 16);
  }
  function hearts(n, max, size) {
    var h = '';
    for (var i = 0; i < max; i++) h += icon(i < n ? 'heart' : 'heart_off', size || 18);
    return h;
  }
  function stars(n, size) {
    var h = '';
    for (var i = 0; i < 3; i++) h += icon(i < n ? 'star' : 'star_off', size || 16);
    return h;
  }

  return { boss: boss, icon: icon, hearts: hearts, stars: stars, BOSS_IDS: Object.keys(BOSSES) };
})();
