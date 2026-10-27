// Motor de pixel art: avatares em camadas (20x20), insígnias de nível (20x20), troféus (24x24) e ícones (16x16) desenhados como SVG.
var PIXEL_ASSETS = (function () {
  'use strict';

  // Renders Crisp Pixel Art SVG
  function rect(x, y, w, h, fill) {
    return '<rect x="' + x + '" y="' + y + '" width="' + (w || 1) + '" height="' + (h || 1) + '" fill="' + fill + '" />';
  }

  // Level Badges in Pixel Art (6 Ranks)
  function renderLevelIcon(lvlIndex, size) {
    size = size || 24;
    var p = '';
    if (lvlIndex === 0) {
      // Lvl 1: Pixel Floppy Disk (Disquete Retrô)
      p += rect(2, 2, 16, 16, '#2563EB'); // base blue
      p += rect(4, 2, 12, 6, '#CBD5E1'); // metal slider
      p += rect(12, 3, 3, 4, '#0F172A'); // slider hole
      p += rect(4, 10, 12, 7, '#FFFFFF'); // label
      p += rect(6, 12, 8, 1, '#94A3B8');
      p += rect(6, 14, 6, 1, '#94A3B8');
    } else if (lvlIndex === 1) {
      // Lvl 2: Pixel Bronze Loop Gear (Engrenagem de Ciclos)
      p += rect(8, 2, 4, 16, '#D97706'); // vert teeth
      p += rect(2, 8, 16, 4, '#D97706'); // horiz teeth
      p += rect(4, 4, 12, 12, '#B45309'); // outer circle
      p += rect(6, 6, 8, 8, '#F59E0B'); // inner circle
      p += rect(8, 8, 4, 4, '#0F172A'); // center hole
    } else if (lvlIndex === 2) {
      // Lvl 3: Pixel Silver Slice Dagger (Lâmina de Fatias)
      p += rect(14, 2, 4, 4, '#94A3B8'); // blade tip
      p += rect(10, 6, 4, 4, '#CBD5E1'); // blade mid
      p += rect(6, 10, 4, 4, '#E2E8F0'); // blade light
      p += rect(4, 14, 4, 2, '#475569'); // guard
      p += rect(2, 16, 3, 3, '#78350F'); // handle
      p += rect(12, 3, 1, 1, '#FFFFFF'); // shine
    } else if (lvlIndex === 3) {
      // Lvl 4: Pixel Gold Shield (Escudo do Return)
      p += rect(4, 2, 12, 11, '#F59E0B');
      p += rect(6, 13, 8, 3, '#D97706');
      p += rect(8, 16, 4, 2, '#B45309');
      p += rect(6, 5, 8, 7, '#FEF3C7');
      // Return loop arrow in center
      p += rect(8, 7, 4, 1, '#B45309');
      p += rect(7, 8, 2, 2, '#B45309');
    } else if (lvlIndex === 4) {
      // Lvl 5: Pixel Diamond Turtle (Casco de Tartaruga)
      p += rect(5, 3, 10, 14, '#0D9488'); // shell main
      p += rect(7, 5, 6, 10, '#2DD4BF'); // diamond glow
      p += rect(9, 1, 2, 2, '#14B8A6'); // head
      p += rect(3, 4, 2, 3, '#14B8A6'); // flipper left
      p += rect(15, 4, 2, 3, '#14B8A6'); // flipper right
      p += rect(4, 15, 2, 2, '#0F766E');
      p += rect(14, 15, 2, 2, '#0F766E');
    } else {
      // Lvl 6: Pixel Royal Crown (Coroa de Mestre da Frequência)
      p += rect(2, 12, 16, 4, '#D97706'); // crown base
      p += rect(3, 13, 14, 2, '#F59E0B');
      p += rect(2, 6, 3, 6, '#F59E0B');  // peak left
      p += rect(8, 4, 4, 8, '#FBBF24');  // peak mid high
      p += rect(15, 6, 3, 6, '#F59E0B'); // peak right
      p += rect(3, 5, 2, 2, '#EF4444');  // ruby left
      p += rect(9, 3, 2, 2, '#10B981');  // emerald center
      p += rect(15, 5, 2, 2, '#3B82F6'); // sapphire right
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 20 20" shape-rendering="crispEdges" style="vertical-align:middle;">' + p + '</svg>';
  }

  // Mixes a #RRGGBB colour towards another (t from 0 to 1), used for shading and highlights.
  function mix(hex, to, t) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    var r = Math.round(((a >> 16) & 255) + ((((b >> 16) & 255) - ((a >> 16) & 255)) * t));
    var g = Math.round(((a >> 8) & 255) + ((((b >> 8) & 255) - ((a >> 8) & 255)) * t));
    var bl = Math.round((a & 255) + (((b & 255) - (a & 255)) * t));
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1).toUpperCase();
  }

  // Pixel buffer (20x20 by default): layers are painted cell by cell, then merged into horizontal runs of <rect>.
  function makeGrid(gw, gh) {
    gw = gw || 20;
    gh = gh || gw;
    var cells = [];
    return {
      cells: cells,
      w: gw,
      h: gh,
      fill: function (x, y, w, h, color) {
        for (var yy = y; yy < y + (h || 1); yy++) {
          for (var xx = x; xx < x + (w || 1); xx++) {
            if (xx >= 0 && xx < gw && yy >= 0 && yy < gh) cells[yy * gw + xx] = color;
          }
        }
      }
    };
  }

  var OUTLINE = '#1C1626';

  // Stacks under, a 1px outline around g, g itself and over (under/over optional; all the same size as g).
  function outlineComposite(under, g, over) {
    var gw = g.w, gh = g.h, n = gw * gh;
    var out = under ? under.cells.slice() : [];
    var x, y, i;
    for (y = 0; y < gh; y++) {
      for (x = 0; x < gw; x++) {
        i = y * gw + x;
        if (g.cells[i]) continue;
        if ((x > 0 && g.cells[i - 1]) || (x < gw - 1 && g.cells[i + 1]) ||
            (y > 0 && g.cells[i - gw]) || (y < gh - 1 && g.cells[i + gw])) out[i] = OUTLINE;
      }
    }
    for (i = 0; i < n; i++) {
      if (g.cells[i]) out[i] = g.cells[i];
      if (over && over.cells[i]) out[i] = over.cells[i];
    }
    return out;
  }

  // Merges a flat cell array into horizontal runs of <rect>.
  function cellsToRects(out, gw, gh) {
    var p = '';
    for (var y = 0; y < gh; y++) {
      for (var x = 0; x < gw; x++) {
        var c = out[y * gw + x];
        if (!c) continue;
        var run = 1;
        while (x + run < gw && out[y * gw + x + run] === c) run++;
        p += rect(x, y, run, 1, c);
        x += run - 1;
      }
    }
    return p;
  }

  function pixelSvg(p, view, size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + view + ' ' + view + '" shape-rendering="crispEdges" style="vertical-align:middle;display:inline-block;">' + p + '</svg>';
  }

  // Pixel Avatar Generator (20x20 Grid)
  function renderPixelAvatar(cfg, size) {
    size = size || 64;
    cfg = cfg || {};
    var base = cfg.base || 'coder';
    var hat = cfg.hat || 'headphones';
    var aura = cfg.aura || 'none';
    var col = /^#[0-9A-Fa-f]{6}$/.test(cfg.color) ? cfg.color : '#4F46E5'; // never raw input inside fill="..."
    var colLight = mix(col, '#FFFFFF', 0.35);
    var colDark = mix(col, '#000000', 0.35);

    var under = makeGrid(); // aura, behind the outline
    var g = makeGrid();     // character and hat, wrapped by the outline
    var over = makeGrid();  // fine details drawn on top of the outline
    var u = under.fill, f = g.fill, o = over.fill;

    // --- AURA LAYER ---
    if (aura === 'flame') {
      u(2, 8, 2, 6, '#F97316');
      u(16, 8, 2, 6, '#F97316');
      u(3, 6, 2, 4, '#EF4444');
      u(15, 6, 2, 4, '#EF4444');
      u(4, 4, 1, 3, '#FBBF24');
      u(15, 4, 1, 3, '#FBBF24');
    } else if (aura === 'sparkles') {
      u(2, 3, 2, 2, '#FBBF24');
      u(3, 2, 1, 4, '#FEF08A');
      u(16, 4, 2, 2, '#FBBF24');
      u(17, 3, 1, 4, '#FEF08A');
      u(2, 14, 2, 2, '#FBBF24');
      u(16, 14, 2, 2, '#FBBF24');
    } else if (aura === 'matrix') {
      u(2, 2, 1, 2, '#22C55E');
      u(2, 6, 1, 1, '#15803D');
      u(17, 2, 1, 1, '#15803D');
      u(17, 5, 1, 2, '#22C55E');
      u(17, 9, 1, 1, '#86EFAC');
    } else if (aura === 'hearts') {
      u(1, 3, 3, 2, '#F43F5E');
      u(2, 5, 1, 1, '#F43F5E');
      u(16, 3, 3, 2, '#F43F5E');
      u(17, 5, 1, 1, '#F43F5E');
    } else if (aura === 'bubbles') {
      [[1, 3, 3], [16, 6, 2], [2, 13, 2], [15, 13, 3]].forEach(function (b) {
        var x0 = b[0], y0 = b[1], s = b[2];
        u(x0, y0, s, 1, '#38BDF8');
        u(x0, y0 + s - 1, s, 1, '#38BDF8');
        u(x0, y0, 1, s, '#38BDF8');
        u(x0 + s - 1, y0, 1, s, '#38BDF8');
        u(x0, y0, 1, 1, '#E0F2FE');
      });
    } else if (aura === 'notes') {
      u(1, 8, 2, 2, '#A855F7'); // eighth note
      u(2, 4, 1, 4, '#A855F7');
      u(3, 4, 1, 2, '#A855F7');
      u(16, 11, 2, 2, '#EC4899');
      u(17, 7, 1, 4, '#EC4899');
      u(18, 7, 1, 2, '#EC4899');
      u(16, 3, 1, 1, '#F472B6'); // small notes
      u(17, 1, 1, 2, '#F472B6');
      u(2, 14, 1, 1, '#C084FC');
      u(3, 12, 1, 2, '#C084FC');
    } else if (aura === 'binary') {
      u(1, 2, 1, 1, '#0EA5E9'); // 1
      u(2, 2, 1, 4, '#38BDF8');
      u(1, 8, 3, 1, '#38BDF8'); // 0
      u(1, 11, 3, 1, '#38BDF8');
      u(1, 9, 1, 2, '#38BDF8');
      u(3, 9, 1, 2, '#38BDF8');
      u(2, 14, 1, 4, '#0EA5E9'); // 1
      u(16, 3, 3, 1, '#0EA5E9'); // 0
      u(16, 6, 3, 1, '#0EA5E9');
      u(16, 4, 1, 2, '#0EA5E9');
      u(18, 4, 1, 2, '#0EA5E9');
      u(17, 9, 1, 4, '#38BDF8'); // 1
      u(16, 9, 1, 1, '#38BDF8');
      u(17, 15, 1, 3, '#7DD3FC');
    } else if (aura === 'snow') {
      [[1, 3], [16, 5], [2, 12], [16, 14]].forEach(function (s) {
        u(s[0] + 1, s[1], 1, 3, '#7DD3FC');
        u(s[0], s[1] + 1, 3, 1, '#7DD3FC');
        u(s[0] + 1, s[1] + 1, 1, 1, '#FFFFFF');
      });
      u(4, 8, 1, 1, '#BAE6FD');
      u(18, 10, 1, 1, '#BAE6FD');
      u(1, 17, 1, 1, '#BAE6FD');
      u(18, 2, 1, 1, '#BAE6FD');
    } else if (aura === 'lightning') {
      [[1, 3], [16, 8], [2, 13]].forEach(function (b) {
        u(b[0] + 1, b[1], 2, 1, '#FDE047');
        u(b[0], b[1] + 1, 2, 1, '#FACC15');
        u(b[0], b[1] + 2, 3, 1, '#FACC15');
        u(b[0] + 1, b[1] + 3, 2, 1, '#EAB308');
        u(b[0] + 1, b[1] + 4, 1, 1, '#EAB308');
      });
    }

    // --- BASE CHARACTER LAYER ---
    if (base === 'coder') {
      var skin = '#FBCB9A', skinShade = '#E5A574';
      // Head with a rounded chin and shaded right side
      f(6, 6, 8, 7, skin);
      f(7, 13, 6, 1, skinShade);
      f(13, 7, 1, 6, skinShade);
      f(5, 8, 1, 2, skin); // ears
      f(14, 8, 1, 2, skinShade);
      // Hair (brown) with a highlight
      f(6, 4, 8, 2, '#78350F');
      f(5, 5, 1, 3, '#78350F');
      f(14, 5, 1, 3, '#5B2508');
      f(6, 6, 3, 1, '#78350F'); // bangs
      f(12, 6, 2, 1, '#5B2508');
      f(7, 4, 3, 1, '#A16207');
      // Eyes, blush & smile
      f(7, 8, 2, 2, '#1E293B');
      f(11, 8, 2, 2, '#1E293B');
      f(7, 8, 1, 1, '#FFFFFF'); // twinkle
      f(11, 8, 1, 1, '#FFFFFF');
      f(6, 10, 1, 1, '#F59E8B');
      f(13, 10, 1, 1, '#F59E8B');
      f(9, 11, 2, 1, '#9A3412');
      // Hoodie with sleeves, strings and python badge
      f(9, 14, 2, 1, skinShade); // neck
      f(6, 14, 3, 1, colLight); // hood collar
      f(11, 14, 3, 1, col);
      f(5, 15, 10, 5, col);
      f(4, 16, 1, 4, col);
      f(15, 16, 1, 4, colDark);
      f(14, 15, 1, 5, colDark);
      f(6, 17, 1, 3, colDark); // sleeve seams
      f(13, 17, 1, 3, colDark);
      f(8, 15, 1, 2, '#F8FAFC'); // hoodie strings
      f(11, 15, 1, 2, '#F8FAFC');
      f(9, 17, 2, 2, '#FDE047'); // python badge
      f(10, 18, 1, 1, '#3B82F6');
    } else if (base === 'turtle') {
      var green = '#34D399', greenShade = '#059669';
      // Turtle head
      f(7, 5, 6, 1, green);
      f(6, 6, 8, 7, green);
      f(13, 6, 1, 7, greenShade);
      f(7, 12, 6, 1, greenShade);
      f(8, 5, 2, 1, '#6EE7B7'); // shine
      // Ninja mask with eye holes and a fluttering tail
      f(5, 7, 10, 3, col);
      f(6, 10, 8, 1, colDark);
      f(7, 8, 2, 2, '#FFFFFF');
      f(11, 8, 2, 2, '#FFFFFF');
      f(8, 9, 1, 1, '#064E3B');
      f(12, 9, 1, 1, '#064E3B');
      f(15, 8, 1, 1, col);
      f(16, 9, 1, 1, col);
      f(17, 9, 1, 2, colDark);
      f(9, 11, 2, 1, '#065F46'); // smile
      // Shell rim, plastron plates and arms
      f(8, 13, 4, 1, greenShade); // neck
      f(4, 14, 12, 6, '#047857');
      f(5, 14, 10, 1, '#10B981');
      f(6, 15, 8, 5, '#FDE68A');
      f(6, 17, 8, 1, '#F59E0B');
      f(9, 15, 2, 5, '#FCD34D');
      f(6, 15, 1, 5, col); // belt strap
      f(13, 15, 1, 5, colDark);
      f(4, 17, 2, 3, green);
      f(14, 17, 2, 3, greenShade);
    } else if (base === 'mage') {
      // Hood framing a shadowed face
      f(7, 2, 6, 1, col);
      f(5, 3, 10, 3, col);
      f(4, 6, 2, 8, col);
      f(14, 6, 2, 8, colDark);
      f(6, 3, 3, 1, colLight);
      f(4, 6, 1, 6, colLight);
      f(6, 6, 8, 7, '#1E1B4B');
      // Glowing eyes
      f(7, 8, 2, 1, '#38BDF8');
      f(11, 8, 2, 1, '#38BDF8');
      f(7, 8, 1, 1, '#E0F2FE');
      f(11, 8, 1, 1, '#E0F2FE');
      // Long white beard
      f(7, 10, 6, 3, '#E2E8F0');
      f(8, 13, 4, 2, '#E2E8F0');
      f(9, 15, 2, 1, '#CBD5E1');
      f(12, 10, 1, 3, '#CBD5E1');
      // Robe with gold trim and a star
      f(4, 14, 12, 6, col);
      f(4, 14, 4, 1, colLight);
      f(14, 14, 2, 6, colDark);
      f(9, 16, 2, 4, '#F59E0B');
      f(9, 16, 1, 4, '#FBBF24');
      f(6, 17, 1, 1, '#FDE047');
    } else if (base === 'cyber') {
      var skin2 = '#FBCB9A', skin2Shade = '#E5A574';
      // Face
      f(6, 6, 8, 7, skin2);
      f(7, 13, 6, 1, skin2Shade);
      f(13, 7, 1, 6, skin2Shade);
      // Spiky neon hair with an undercut
      f(5, 4, 10, 2, '#F43F5E');
      f(6, 3, 1, 1, '#F43F5E');
      f(9, 2, 2, 2, '#F43F5E');
      f(13, 3, 1, 1, '#F43F5E');
      f(7, 4, 2, 1, '#FDA4AF');
      f(5, 6, 1, 2, '#9F1239');
      f(14, 6, 1, 2, '#9F1239');
      f(6, 6, 2, 1, '#F43F5E');
      // Wraparound visor with reflection
      f(5, 8, 10, 2, '#06B6D4');
      f(5, 9, 10, 1, '#0E7490');
      f(6, 8, 3, 1, '#E0F2FE');
      f(9, 11, 2, 1, '#92400E');
      f(12, 11, 1, 1, '#22D3EE'); // cheek implant
      // Jacket with popped collar and neon zip
      f(4, 14, 12, 6, '#1E293B');
      f(5, 14, 2, 2, '#334155');
      f(13, 14, 2, 2, '#334155');
      f(8, 14, 4, 6, col);
      f(8, 14, 1, 6, colLight);
      f(10, 15, 1, 5, '#0F172A'); // zipper
      f(4, 16, 1, 1, col); // shoulder neon
      f(15, 16, 1, 1, col);
    } else if (base === 'cat') {
      // Pointy ears
      f(5, 3, 1, 1, col);
      f(5, 4, 2, 1, col);
      f(5, 5, 3, 1, col);
      f(14, 3, 1, 1, colDark);
      f(13, 4, 2, 1, colDark);
      f(12, 5, 3, 1, colDark);
      f(6, 5, 1, 1, '#FDA4AF');
      f(13, 5, 1, 1, '#FDA4AF');
      // Round face with tabby stripes
      f(6, 6, 8, 1, col);
      f(5, 7, 10, 5, col);
      f(6, 12, 8, 1, col);
      f(14, 7, 1, 5, colDark);
      f(8, 6, 1, 2, colDark);
      f(11, 6, 1, 2, colDark);
      f(9, 6, 2, 1, colDark);
      // Slit eyes, muzzle & nose
      f(7, 8, 2, 2, '#A3E635');
      f(11, 8, 2, 2, '#A3E635');
      f(8, 8, 1, 2, '#0F172A');
      f(11, 8, 1, 2, '#0F172A');
      f(8, 10, 4, 2, '#F8FAFC');
      f(9, 10, 2, 1, '#FB7185');
      f(9, 11, 2, 1, '#94A3B8');
      // Collar with a bell, body, belly and tail
      f(6, 13, 8, 1, '#EF4444');
      f(9, 14, 2, 1, '#FBBF24');
      f(5, 14, 10, 6, col);
      f(13, 14, 2, 6, colDark);
      f(7, 15, 6, 5, '#F8FAFC');
      f(9, 14, 2, 1, '#FBBF24');
      f(6, 18, 2, 2, '#F8FAFC'); // paws
      f(12, 18, 2, 2, '#F8FAFC');
      f(15, 17, 2, 2, col); // tail
      f(16, 15, 1, 2, col);
      f(16, 14, 1, 1, colDark);
      // Whiskers (above the outline)
      o(2, 10, 3, 1, '#94A3B8');
      o(3, 12, 2, 1, '#94A3B8');
      o(15, 10, 3, 1, '#94A3B8');
      o(15, 12, 2, 1, '#94A3B8');
    } else if (base === 'bot') {
      // Antenna with LED
      f(9, 1, 2, 1, '#EF4444');
      f(9, 1, 1, 1, '#FCA5A5');
      f(9, 2, 2, 2, '#64748B');
      // Metal head with bolts
      f(6, 4, 8, 9, '#94A3B8');
      f(7, 4, 5, 1, '#CBD5E1');
      f(13, 5, 1, 8, '#64748B');
      f(6, 12, 8, 1, '#64748B');
      f(5, 7, 1, 3, '#475569');
      f(14, 7, 1, 3, '#475569');
      // Visor with pixel eyes and a mouth grill
      f(7, 6, 6, 4, '#0F172A');
      f(8, 7, 1, 2, '#22C55E');
      f(11, 7, 1, 2, '#22C55E');
      f(8, 7, 1, 1, '#BBF7D0');
      f(11, 7, 1, 1, '#BBF7D0');
      f(8, 11, 4, 1, '#475569');
      f(9, 11, 1, 1, '#CBD5E1');
      f(11, 11, 1, 1, '#CBD5E1');
      // Chassis with power core
      f(8, 13, 4, 1, '#475569'); // neck
      f(4, 14, 12, 6, col);
      f(5, 14, 10, 1, colLight);
      f(14, 15, 2, 5, colDark);
      f(5, 15, 1, 1, '#E2E8F0'); // shoulder bolts
      f(14, 15, 1, 1, colLight);
      f(8, 16, 4, 3, '#0F172A');
      f(9, 16, 2, 1, '#7DD3FC');
      f(9, 17, 2, 1, '#38BDF8');
    } else if (base === 'penguin') {
      // Round dark head with a heart-shaped white face
      f(7, 4, 6, 1, '#334155');
      f(6, 5, 8, 8, '#334155');
      f(7, 5, 2, 1, '#475569');
      f(7, 7, 6, 5, '#F8FAFC');
      f(9, 7, 2, 1, '#334155');
      f(12, 8, 1, 4, '#E2E8F0');
      // Eyes, blush & beak
      f(7, 8, 2, 2, '#0F172A');
      f(11, 8, 2, 2, '#0F172A');
      f(7, 8, 1, 1, '#FFFFFF');
      f(11, 8, 1, 1, '#FFFFFF');
      f(7, 10, 1, 1, '#FDA4AF');
      f(12, 10, 1, 1, '#FDA4AF');
      f(9, 10, 2, 1, '#FB923C');
      f(9, 11, 2, 1, '#EA580C');
      // Scarf, body, belly & flippers
      f(6, 13, 8, 1, col);
      f(8, 13, 1, 1, colLight);
      f(11, 13, 1, 1, colLight);
      f(5, 14, 10, 6, '#334155');
      f(7, 14, 6, 6, '#F8FAFC');
      f(12, 15, 1, 5, '#E2E8F0');
      f(4, 15, 1, 3, '#334155');
      f(15, 15, 1, 3, '#334155');
      f(11, 14, 2, 3, col); // scarf tail
      f(11, 16, 2, 1, colDark);
    } else if (base === 'ghost') {
      // Floating sheet with a wavy hem
      f(7, 4, 6, 1, '#F1F5F9');
      f(6, 5, 8, 1, '#F1F5F9');
      f(5, 6, 10, 12, '#F1F5F9');
      f(5, 18, 2, 1, '#F1F5F9');
      f(9, 18, 2, 1, '#F1F5F9');
      f(13, 18, 2, 1, '#CBD5E1');
      f(14, 6, 1, 12, '#CBD5E1');
      f(7, 5, 2, 1, '#FFFFFF');
      f(4, 12, 1, 2, '#F1F5F9'); // little arms
      f(15, 12, 1, 2, '#CBD5E1');
      // Big eyes, blush & tiny mouth
      f(7, 8, 2, 3, '#1E293B');
      f(11, 8, 2, 3, '#1E293B');
      f(7, 8, 1, 1, '#FFFFFF');
      f(11, 8, 1, 1, '#FFFFFF');
      f(6, 11, 1, 1, mix(col, '#FFFFFF', 0.45));
      f(13, 11, 1, 1, mix(col, '#FFFFFF', 0.45));
      f(9, 12, 2, 1, '#475569');
      // Bow tie
      f(8, 15, 4, 2, col);
      f(9, 15, 2, 2, colDark);
    } else if (base === 'dino') {
      // Spikes, head and wide jaw
      f(7, 4, 1, 1, '#F59E0B');
      f(9, 3, 2, 2, '#F59E0B');
      f(12, 4, 1, 1, '#F59E0B');
      f(6, 5, 8, 8, col);
      f(5, 9, 10, 3, col);
      f(13, 5, 1, 4, colDark);
      f(14, 9, 1, 3, colDark);
      f(7, 5, 2, 1, colLight);
      // Eyes, nostrils and a toothy grin
      f(7, 7, 2, 2, '#FFFFFF');
      f(11, 7, 2, 2, '#FFFFFF');
      f(8, 8, 1, 1, '#0F172A');
      f(11, 8, 1, 1, '#0F172A');
      f(8, 10, 1, 1, colDark);
      f(11, 10, 1, 1, colDark);
      f(6, 11, 8, 1, '#7F1D1D');
      f(7, 11, 1, 1, '#FFFFFF');
      f(12, 11, 1, 1, '#FFFFFF');
      // Body, striped belly, stubby arms & tail
      f(5, 13, 10, 7, col);
      f(14, 13, 1, 7, colDark);
      f(7, 14, 6, 6, '#FDE68A');
      f(7, 16, 6, 1, '#FCD34D');
      f(7, 18, 6, 1, '#FCD34D');
      f(4, 15, 2, 2, col);
      f(14, 15, 1, 2, colDark);
      f(15, 17, 2, 2, col);
      f(17, 16, 1, 2, col);
      f(17, 15, 1, 1, '#F59E0B');
    } else if (base === 'astro') {
      // Space helmet
      f(6, 3, 8, 1, '#F1F5F9');
      f(5, 4, 10, 9, '#F1F5F9');
      f(6, 13, 8, 1, '#E2E8F0');
      f(14, 4, 1, 9, '#CBD5E1');
      f(6, 4, 2, 1, '#FFFFFF');
      f(4, 8, 1, 2, '#94A3B8');
      f(15, 8, 1, 2, '#94A3B8');
      // Visor with the face inside and a glass glint
      f(6, 6, 8, 5, '#1E3A8A');
      f(7, 7, 6, 4, '#FBCB9A');
      f(8, 8, 1, 1, '#1E293B');
      f(11, 8, 1, 1, '#1E293B');
      f(9, 10, 2, 1, '#9A3412');
      f(12, 7, 1, 2, '#DBEAFE');
      // Space suit with control panel
      f(4, 14, 12, 6, '#E2E8F0');
      f(14, 14, 2, 6, '#CBD5E1');
      f(6, 14, 8, 1, '#94A3B8');
      f(5, 16, 1, 2, col); // arm stripes
      f(14, 16, 1, 2, colDark);
      f(8, 16, 4, 3, col);
      f(9, 17, 1, 1, '#22C55E');
      f(10, 17, 1, 1, '#EF4444');
    } else if (base === 'snake') {
      // Round head with slit eyes
      f(7, 4, 6, 1, col);
      f(6, 5, 8, 7, col);
      f(7, 12, 6, 1, col);
      f(13, 5, 1, 7, colDark);
      f(8, 5, 2, 1, colLight);
      f(7, 7, 2, 2, '#FFFFFF');
      f(11, 7, 2, 2, '#FFFFFF');
      f(8, 7, 1, 2, '#0F172A');
      f(11, 7, 1, 2, '#0F172A');
      f(8, 10, 1, 1, colDark);
      f(11, 10, 1, 1, colDark);
      f(8, 11, 4, 1, colDark);
      // Coiled body with a yellow belly (Python colours)
      f(8, 13, 4, 2, col);
      f(4, 15, 12, 2, col);
      f(3, 17, 14, 3, col);
      f(4, 17, 12, 1, colDark);
      f(6, 16, 8, 1, '#FDE047');
      f(6, 18, 1, 1, colLight);
      f(10, 18, 1, 1, colLight);
      f(14, 18, 1, 1, colLight);
      f(16, 15, 1, 2, col); // tail tip
      f(17, 14, 1, 1, col);
      // Forked tongue (above the outline)
      o(9, 12, 1, 2, '#F43F5E');
      o(8, 14, 1, 1, '#F43F5E');
      o(10, 14, 1, 1, '#F43F5E');
    }

    // --- HATS & ACCESSORIES LAYER ---
    if (hat === 'headphones') {
      f(6, 3, 8, 1, '#334155'); // headband
      f(5, 4, 1, 2, '#334155');
      f(14, 4, 1, 2, '#334155');
      f(4, 6, 2, 5, '#06B6D4'); // ear cups
      f(14, 6, 2, 5, '#0891B2');
      f(4, 7, 1, 3, '#FFFFFF'); // rgb light
      f(15, 7, 1, 3, '#67E8F9');
    } else if (hat === 'glasses') {
      f(5, 8, 10, 1, '#000000'); // dark sunglasses
      f(6, 9, 3, 1, '#000000');
      f(11, 9, 3, 1, '#000000');
      f(6, 8, 1, 1, '#FFFFFF'); // lens glare
      f(11, 8, 1, 1, '#FFFFFF');
    } else if (hat === 'beanie') {
      f(6, 2, 8, 1, '#EF4444'); // beanie cap
      f(5, 3, 10, 3, '#EF4444');
      f(6, 3, 2, 2, '#F87171');
      f(4, 5, 12, 2, '#B91C1C'); // rim
      f(5, 5, 1, 2, '#991B1B');
      f(8, 5, 1, 2, '#991B1B');
      f(11, 5, 1, 2, '#991B1B');
      f(14, 5, 1, 2, '#991B1B');
      f(9, 0, 2, 2, '#FFFFFF'); // pom pom
    } else if (hat === 'wizard') {
      f(11, 0, 2, 1, '#7C3AED'); // bent tip
      f(9, 1, 3, 1, '#7C3AED');
      f(8, 2, 4, 3, '#7C3AED');
      f(7, 5, 6, 1, '#7C3AED');
      f(6, 6, 8, 1, '#7C3AED');
      f(8, 2, 1, 4, '#A78BFA');
      f(4, 7, 12, 1, '#5B21B6'); // brim
      f(6, 6, 8, 1, '#F59E0B'); // band
      f(9, 6, 2, 1, '#FDE047'); // buckle
      f(10, 3, 1, 1, '#FDE047'); // star
    } else if (hat === 'crown') {
      f(5, 3, 10, 3, '#F59E0B');
      f(5, 5, 10, 1, '#D97706');
      f(5, 1, 2, 2, '#FBBF24'); // peaks
      f(9, 0, 2, 3, '#FBBF24');
      f(13, 1, 2, 2, '#FBBF24');
      f(6, 3, 1, 2, '#FDE68A');
      f(9, 3, 2, 2, '#EF4444'); // ruby
      f(9, 3, 1, 1, '#FCA5A5');
      f(6, 4, 1, 1, '#3B82F6');
      f(13, 4, 1, 1, '#10B981');
    } else if (hat === 'halo') {
      // Floats above the head, so it skips the outline
      o(6, 1, 8, 1, '#FDE047');
      o(5, 2, 2, 1, '#FBBF24');
      o(13, 2, 2, 1, '#FBBF24');
      o(6, 3, 8, 1, '#F59E0B');
      o(8, 1, 2, 1, '#FFFFFF');
    } else if (hat === 'cap') {
      f(9, 1, 2, 1, '#1E40AF'); // button
      f(7, 2, 6, 1, '#2563EB');
      f(6, 3, 8, 3, '#2563EB');
      f(7, 3, 2, 1, '#60A5FA');
      f(9, 4, 2, 1, '#FDE047'); // logo
      f(5, 6, 11, 1, '#1E40AF'); // brim
    } else if (hat === 'bow') {
      f(9, 2, 3, 3, '#EC4899');
      f(13, 2, 3, 3, '#EC4899');
      f(12, 3, 1, 1, '#BE185D'); // knot
      f(10, 2, 1, 1, '#F9A8D4');
      f(14, 2, 1, 1, '#F9A8D4');
      f(9, 4, 1, 1, '#BE185D');
      f(15, 4, 1, 1, '#BE185D');
    } else if (hat === 'catears') {
      f(5, 1, 1, 1, '#A855F7');
      f(5, 2, 2, 1, '#A855F7');
      f(5, 3, 3, 1, '#A855F7');
      f(14, 1, 1, 1, '#A855F7');
      f(13, 2, 2, 1, '#A855F7');
      f(12, 3, 3, 1, '#A855F7');
      f(6, 3, 1, 1, '#F9A8D4');
      f(13, 3, 1, 1, '#F9A8D4');
      f(5, 4, 10, 1, '#7E22CE'); // headband
    } else if (hat === 'pirate') {
      f(5, 3, 10, 3, '#1E293B');
      f(3, 4, 1, 1, '#0F172A'); // turned-up corners
      f(16, 4, 1, 1, '#0F172A');
      f(3, 5, 14, 1, '#0F172A');
      f(4, 6, 12, 1, '#F59E0B'); // gold trim
      f(9, 3, 2, 2, '#F8FAFC'); // skull
      f(9, 4, 1, 1, '#1E293B');
    } else if (hat === 'party') {
      f(9, 0, 2, 1, '#FDE047'); // pom pom
      f(9, 1, 2, 1, '#F43F5E');
      f(8, 2, 4, 2, '#FBBF24');
      f(9, 3, 1, 1, '#F43F5E');
      f(7, 4, 6, 2, '#38BDF8');
      f(10, 4, 1, 1, '#FFFFFF');
      f(6, 6, 8, 1, '#0EA5E9');
    } else if (hat === 'laurel') {
      f(7, 3, 2, 1, '#16A34A');
      f(11, 3, 2, 1, '#16A34A');
      f(5, 4, 2, 1, '#4ADE80');
      f(13, 4, 2, 1, '#4ADE80');
      f(4, 5, 2, 1, '#16A34A');
      f(14, 5, 2, 1, '#16A34A');
      f(4, 6, 1, 2, '#4ADE80');
      f(15, 6, 1, 2, '#4ADE80');
      f(9, 3, 2, 1, '#F59E0B'); // gold clasp
    }

    // --- COMPOSITE: aura, then a 1px outline around the character, then the character and top details ---
    return pixelSvg(cellsToRects(outlineComposite(under, g, over), 20, 20), 20, size);
  }

  // Metal ramps for trophies, lightest to darkest.
  var TROPHY_METALS = {
    gold: ['#FDE047', '#FBBF24', '#F59E0B', '#D97706', '#B45309'],
    silver: ['#F8FAFC', '#E2E8F0', '#CBD5E1', '#94A3B8', '#64748B'],
    bronze: ['#FDBA74', '#FB923C', '#EA580C', '#C2410C', '#9A3412']
  };

  // Pixel Trophy (24x24 Grid): cup, curled handles, star emblem, stem and two-step plinth with a plaque
  function renderTrophy(tier, size) {
    size = size || 48;
    var m = TROPHY_METALS[tier] || TROPHY_METALS.gold;
    var g = makeGrid(24);
    var over = makeGrid(24);
    var f = g.fill, o = over.fill;
    var W = '#FFFFFF';
    var x, y;

    // fills a span and its mirror across the vertical centre line
    function sym(x0, y0, w, h, cl, cr) {
      f(x0, y0, w, h, cl);
      f(24 - x0 - (w || 1), y0, w, h, cr || cl);
    }
    // cup shading per column: lit from the left, darkening to the right
    var shade = [0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4];
    function body(y0, x0, x1, dark) {
      for (x = x0; x <= x1; x++) f(x, y0, 1, 1, m[Math.min(4, shade[x] + dark)]);
    }

    // --- HANDLES (left lit, right in shadow) ---
    sym(3, 4, 3, 1, m[1], m[3]);
    sym(2, 5, 1, 4, m[1], m[3]);
    sym(3, 9, 4, 1, m[2], m[4]);
    f(3, 5, 1, 1, m[0]); // inner curl highlight

    // --- RIM ---
    f(5, 2, 14, 1, m[0]);
    f(5, 2, 1, 1, m[1]);
    f(17, 2, 2, 1, m[2]);
    f(7, 2, 2, 1, W);
    f(5, 3, 14, 1, m[2]);
    f(5, 3, 1, 1, m[1]);
    f(16, 3, 3, 1, m[3]);

    // --- CUP BODY ---
    for (y = 4; y <= 8; y++) body(y, 6, 17, 0);
    body(9, 7, 16, 0);
    body(10, 8, 15, 1);
    body(11, 9, 14, 1);
    f(10, 11, 4, 1, m[3]);

    // specular shine
    f(7, 4, 1, 4, W);
    f(8, 4, 1, 1, W);
    f(8, 9, 1, 1, m[0]);

    // engraved star emblem, its lower edge catching the light
    f(11, 5, 2, 1, m[4]);
    f(9, 6, 6, 1, m[4]);
    f(10, 7, 4, 2, m[4]);
    f(10, 9, 1, 1, m[4]);
    f(13, 9, 1, 1, m[4]);
    f(11, 9, 2, 1, m[0]);
    f(14, 7, 1, 1, m[0]);

    // --- STEM ---
    f(10, 12, 4, 1, m[2]);
    f(10, 12, 1, 1, m[1]);
    f(13, 12, 1, 1, m[4]);
    f(11, 13, 2, 2, m[3]);
    f(11, 13, 1, 2, m[1]);
    f(9, 15, 6, 1, m[2]);
    f(9, 15, 2, 1, m[1]);
    f(13, 15, 2, 1, m[4]);

    // --- PLINTH ---
    f(7, 16, 10, 1, '#64748B');
    f(7, 17, 10, 1, '#334155');
    f(7, 16, 1, 2, '#94A3B8');
    f(16, 16, 1, 2, '#1E293B');
    f(5, 18, 14, 1, '#64748B');
    f(5, 19, 14, 2, '#334155');
    f(5, 21, 14, 1, '#1E293B');
    f(5, 18, 1, 3, '#94A3B8');
    f(18, 18, 1, 4, '#0F172A');
    // plaque
    f(9, 19, 6, 1, m[1]);
    f(9, 20, 6, 1, m[3]);
    f(9, 19, 1, 1, m[0]);
    f(14, 20, 1, 1, m[4]);
    f(11, 20, 2, 1, m[2]);

    // --- GLINT (drawn over, not outlined) ---
    o(21, 0, 1, 3, m[0]);
    o(20, 1, 3, 1, m[0]);
    o(21, 1, 1, 1, W);

    return pixelSvg(cellsToRects(outlineComposite(null, g, over), 24, 24), 24, size);
  }

  // 8-Bit Pixel Art Icons (16x16 Grid)
  function renderPixelIcon(name, size) {
    size = size || 16;
    var p = '';
    if (name === 'tab_base') {
      p += rect(4, 2, 8, 2, '#4F46E5');
      p += rect(3, 4, 10, 8, '#FCD34D');
      p += rect(3, 4, 1, 4, '#4F46E5');
      p += rect(12, 4, 1, 4, '#4F46E5');
      p += rect(5, 6, 2, 2, '#0F172A');
      p += rect(9, 6, 2, 2, '#0F172A');
      p += rect(7, 9, 2, 1, '#B45309');
      p += rect(4, 12, 8, 2, '#4F46E5');
    } else if (name === 'tab_hat') {
      p += rect(3, 11, 10, 3, '#D97706');
      p += rect(4, 8, 8, 3, '#F59E0B');
      p += rect(3, 5, 2, 5, '#FBBF24');
      p += rect(7, 3, 2, 7, '#FBBF24');
      p += rect(11, 5, 2, 5, '#FBBF24');
      p += rect(7, 9, 2, 2, '#EF4444');
    } else if (name === 'tab_aura') {
      p += rect(7, 1, 2, 10, '#F59E0B');
      p += rect(3, 5, 10, 2, '#F59E0B');
      p += rect(6, 4, 4, 4, '#FBBF24');
      p += rect(7, 5, 2, 2, '#FFFFFF');
      p += rect(12, 10, 2, 4, '#F59E0B');
      p += rect(11, 11, 4, 2, '#F59E0B');
      p += rect(12, 11, 2, 2, '#FDE047');
    } else if (name === 'tab_color') {
      p += rect(3, 4, 10, 8, '#D97706');
      p += rect(2, 6, 12, 4, '#F59E0B');
      p += rect(4, 3, 7, 10, '#F59E0B');
      p += rect(10, 9, 2, 2, '#1E293B');
      p += rect(4, 5, 2, 2, '#EF4444');
      p += rect(7, 4, 2, 2, '#3B82F6');
      p += rect(10, 5, 2, 2, '#10B981');
      p += rect(5, 8, 2, 2, '#FBBF24');
    } else if (name === 'dice') {
      p += rect(2, 2, 12, 12, '#334155');
      p += rect(3, 3, 10, 10, '#F8FAFC');
      p += rect(5, 5, 2, 2, '#0F172A');
      p += rect(9, 5, 2, 2, '#0F172A');
      p += rect(7, 7, 2, 2, '#EF4444');
      p += rect(5, 9, 2, 2, '#0F172A');
      p += rect(9, 9, 2, 2, '#0F172A');
    } else if (name === 'hat_none') {
      p += rect(4, 2, 8, 2, '#EF4444');
      p += rect(4, 12, 8, 2, '#EF4444');
      p += rect(2, 4, 2, 8, '#EF4444');
      p += rect(12, 4, 2, 8, '#EF4444');
      p += rect(4, 4, 2, 2, '#EF4444');
      p += rect(6, 6, 2, 2, '#EF4444');
      p += rect(8, 8, 2, 2, '#EF4444');
      p += rect(10, 10, 2, 2, '#EF4444');
    } else if (name === 'hat_headphones') {
      p += rect(5, 3, 6, 2, '#334155');
      p += rect(4, 5, 2, 2, '#334155');
      p += rect(10, 5, 2, 2, '#334155');
      p += rect(2, 6, 3, 6, '#06B6D4');
      p += rect(3, 7, 1, 4, '#FFFFFF');
      p += rect(11, 6, 3, 6, '#06B6D4');
      p += rect(12, 7, 1, 4, '#FFFFFF');
    } else if (name === 'hat_glasses') {
      p += rect(1, 6, 14, 2, '#0F172A');
      p += rect(2, 8, 5, 3, '#0F172A');
      p += rect(3, 8, 1, 1, '#FFFFFF');
      p += rect(9, 8, 5, 3, '#0F172A');
      p += rect(10, 8, 1, 1, '#FFFFFF');
    } else if (name === 'hat_beanie') {
      p += rect(7, 1, 2, 2, '#FFFFFF');
      p += rect(4, 3, 8, 6, '#EF4444');
      p += rect(3, 5, 10, 4, '#EF4444');
      p += rect(2, 9, 12, 3, '#B91C1C');
      p += rect(3, 10, 10, 1, '#FFFFFF');
    } else if (name === 'hat_wizard') {
      p += rect(8, 1, 2, 2, '#7C3AED');
      p += rect(7, 3, 3, 2, '#7C3AED');
      p += rect(6, 5, 4, 3, '#7C3AED');
      p += rect(5, 7, 6, 2, '#7C3AED');
      p += rect(4, 9, 8, 2, '#5B21B6');
      p += rect(7, 9, 2, 2, '#F59E0B');
      p += rect(2, 11, 12, 2, '#4C1D95');
    } else if (name === 'hat_crown') {
      p += rect(3, 10, 10, 3, '#D97706');
      p += rect(3, 5, 2, 5, '#FBBF24');
      p += rect(7, 3, 2, 7, '#FBBF24');
      p += rect(11, 5, 2, 5, '#FBBF24');
      p += rect(4, 4, 1, 1, '#EF4444');
      p += rect(7, 2, 2, 1, '#10B981');
      p += rect(11, 4, 1, 1, '#3B82F6');
    } else if (name === 'hat_halo') {
      p += rect(4, 6, 8, 1, '#FDE047');
      p += rect(3, 7, 2, 1, '#FBBF24');
      p += rect(11, 7, 2, 1, '#FBBF24');
      p += rect(4, 8, 8, 1, '#F59E0B');
    } else if (name === 'aura_none') {
      p += rect(5, 3, 6, 1, '#94A3B8');
      p += rect(5, 12, 6, 1, '#94A3B8');
      p += rect(3, 5, 1, 6, '#94A3B8');
      p += rect(12, 5, 1, 6, '#94A3B8');
    } else if (name === 'aura_sparkles') {
      p += rect(5, 2, 2, 6, '#FBBF24');
      p += rect(3, 4, 6, 2, '#FBBF24');
      p += rect(5, 4, 2, 2, '#FFFFFF');
      p += rect(11, 8, 2, 5, '#FBBF24');
      p += rect(9, 10, 6, 2, '#FBBF24');
      p += rect(11, 10, 2, 2, '#FFFFFF');
    } else if (name === 'aura_flame') {
      p += rect(6, 2, 4, 12, '#EF4444');
      p += rect(4, 5, 8, 9, '#EF4444');
      p += rect(3, 8, 10, 6, '#EF4444');
      p += rect(5, 6, 6, 8, '#F97316');
      p += rect(6, 4, 4, 9, '#F97316');
      p += rect(6, 8, 4, 5, '#FDE047');
      p += rect(7, 9, 2, 3, '#FFFFFF');
    } else if (name === 'aura_matrix') {
      p += rect(3, 2, 2, 3, '#22C55E');
      p += rect(3, 7, 2, 2, '#15803D');
      p += rect(3, 11, 2, 3, '#86EFAC');
      p += rect(7, 4, 2, 3, '#86EFAC');
      p += rect(7, 9, 2, 4, '#22C55E');
      p += rect(11, 2, 2, 4, '#15803D');
      p += rect(11, 8, 2, 2, '#86EFAC');
      p += rect(11, 11, 2, 3, '#22C55E');
    } else if (name === 'aura_hearts') {
      p += rect(4, 3, 3, 2, '#F43F5E');
      p += rect(9, 3, 3, 2, '#F43F5E');
      p += rect(3, 5, 10, 3, '#E11D48');
      p += rect(4, 8, 8, 2, '#BE123C');
      p += rect(5, 10, 6, 2, '#BE123C');
      p += rect(6, 12, 4, 2, '#9F1239');
      p += rect(7, 14, 2, 1, '#9F1239');
      p += rect(4, 5, 1, 2, '#FDA4AF');
    } else if (name === 'timer') {
      p += rect(7, 1, 2, 2, '#475569');
      p += rect(6, 0, 4, 1, '#64748B');
      p += rect(4, 3, 8, 11, '#2563EB');
      p += rect(3, 4, 10, 9, '#2563EB');
      p += rect(5, 5, 6, 7, '#FFFFFF');
      p += rect(7, 6, 2, 3, '#0F172A');
      p += rect(7, 8, 3, 1, '#0F172A');
    } else if (name === 'lightning') {
      p += rect(8, 1, 3, 4, '#FBBF24');
      p += rect(6, 4, 4, 3, '#F59E0B');
      p += rect(4, 7, 7, 2, '#FBBF24');
      p += rect(7, 9, 3, 3, '#F59E0B');
      p += rect(8, 12, 2, 3, '#FBBF24');
    } else if (name === 'target') {
      p += rect(5, 2, 6, 12, '#EF4444');
      p += rect(2, 5, 12, 6, '#EF4444');
      p += rect(5, 4, 6, 8, '#FFFFFF');
      p += rect(4, 5, 8, 6, '#FFFFFF');
      p += rect(6, 6, 4, 4, '#EF4444');
      p += rect(7, 7, 2, 2, '#FFFFFF');
    } else if (name === 'trophy' || name === 'lock') {
      // outlined icons share the trophy's 1px outline pass
      var ig = makeGrid(16), q = ig.fill;
      if (name === 'trophy') {
        // handles
        q(2, 2, 2, 1, '#FBBF24');
        q(1, 3, 1, 2, '#FBBF24');
        q(2, 5, 2, 1, '#F59E0B');
        q(12, 2, 2, 1, '#D97706');
        q(14, 3, 1, 2, '#D97706');
        q(12, 5, 2, 1, '#B45309');
        // rim
        q(3, 1, 10, 1, '#FDE047');
        q(11, 1, 2, 1, '#F59E0B');
        // cup, lit from the left
        q(4, 2, 8, 4, '#FBBF24');
        q(4, 2, 1, 4, '#FBBF24');
        q(5, 2, 2, 4, '#FDE047');
        q(8, 2, 2, 4, '#F59E0B');
        q(10, 2, 1, 4, '#D97706');
        q(11, 2, 1, 4, '#B45309');
        q(5, 6, 6, 1, '#F59E0B');
        q(5, 6, 2, 1, '#FBBF24');
        q(9, 6, 2, 1, '#D97706');
        q(6, 7, 4, 1, '#D97706');
        q(5, 2, 1, 3, '#FFFFFF'); // shine
        q(6, 2, 1, 1, '#FFFFFF');
        // stem and foot
        q(7, 8, 2, 2, '#D97706');
        q(7, 8, 1, 2, '#FBBF24');
        q(6, 10, 4, 1, '#F59E0B');
        q(9, 10, 1, 1, '#B45309');
        // plinth with plaque
        q(4, 11, 8, 1, '#64748B');
        q(3, 12, 10, 1, '#334155');
        q(6, 12, 4, 1, '#FBBF24');
        q(3, 13, 10, 1, '#1E293B');
      } else {
        // shackle
        q(6, 1, 4, 1, '#E2E8F0');
        q(5, 2, 2, 1, '#E2E8F0');
        q(9, 2, 2, 1, '#CBD5E1');
        q(4, 3, 2, 4, '#CBD5E1');
        q(10, 3, 2, 4, '#94A3B8');
        q(4, 3, 1, 4, '#F8FAFC');
        // steel body
        q(3, 7, 10, 6, '#94A3B8');
        q(3, 7, 10, 1, '#CBD5E1');
        q(3, 7, 1, 6, '#CBD5E1');
        q(12, 7, 1, 6, '#64748B');
        q(3, 13, 10, 1, '#475569');
        q(4, 8, 1, 2, '#FFFFFF');
        // keyhole
        q(7, 9, 2, 2, '#1C1626');
        q(7, 11, 2, 1, '#475569');
      }
      p += cellsToRects(outlineComposite(null, ig, null), 16, 16);
    } else if (name === 'hat_cap') {
      p += rect(7, 3, 2, 1, '#1E40AF');
      p += rect(4, 4, 8, 1, '#2563EB');
      p += rect(3, 5, 10, 5, '#2563EB');
      p += rect(4, 5, 3, 1, '#60A5FA');
      p += rect(7, 7, 2, 2, '#FDE047');
      p += rect(1, 10, 14, 2, '#1E40AF');
    } else if (name === 'hat_bow') {
      p += rect(1, 4, 5, 8, '#EC4899');
      p += rect(10, 4, 5, 8, '#EC4899');
      p += rect(6, 6, 4, 4, '#BE185D');
      p += rect(2, 5, 2, 2, '#F9A8D4');
      p += rect(11, 5, 2, 2, '#F9A8D4');
      p += rect(1, 10, 2, 2, '#BE185D');
      p += rect(13, 10, 2, 2, '#BE185D');
    } else if (name === 'hat_catears') {
      p += rect(2, 2, 2, 2, '#A855F7');
      p += rect(2, 4, 4, 2, '#A855F7');
      p += rect(2, 6, 6, 3, '#A855F7');
      p += rect(12, 2, 2, 2, '#A855F7');
      p += rect(10, 4, 4, 2, '#A855F7');
      p += rect(8, 6, 6, 3, '#A855F7');
      p += rect(3, 6, 2, 2, '#F9A8D4');
      p += rect(11, 6, 2, 2, '#F9A8D4');
      p += rect(1, 9, 14, 2, '#7E22CE');
    } else if (name === 'hat_pirate') {
      p += rect(4, 3, 8, 6, '#1E293B');
      p += rect(1, 6, 2, 2, '#0F172A');
      p += rect(13, 6, 2, 2, '#0F172A');
      p += rect(1, 8, 14, 2, '#0F172A');
      p += rect(2, 10, 12, 2, '#F59E0B');
      p += rect(6, 4, 4, 3, '#F8FAFC');
      p += rect(6, 5, 1, 1, '#1E293B');
      p += rect(9, 5, 1, 1, '#1E293B');
    } else if (name === 'hat_party') {
      p += rect(7, 0, 2, 2, '#FDE047');
      p += rect(7, 2, 2, 2, '#F43F5E');
      p += rect(6, 4, 4, 3, '#FBBF24');
      p += rect(5, 7, 6, 3, '#38BDF8');
      p += rect(4, 10, 8, 3, '#F43F5E');
      p += rect(3, 13, 10, 1, '#0EA5E9');
      p += rect(7, 8, 1, 1, '#FFFFFF');
    } else if (name === 'hat_laurel') {
      p += rect(2, 4, 2, 2, '#16A34A');
      p += rect(1, 6, 2, 3, '#4ADE80');
      p += rect(2, 9, 2, 2, '#16A34A');
      p += rect(4, 11, 2, 2, '#4ADE80');
      p += rect(12, 4, 2, 2, '#16A34A');
      p += rect(13, 6, 2, 3, '#4ADE80');
      p += rect(12, 9, 2, 2, '#16A34A');
      p += rect(10, 11, 2, 2, '#4ADE80');
      p += rect(7, 12, 2, 2, '#F59E0B');
    } else if (name === 'aura_bubbles') {
      p += rect(2, 2, 6, 1, '#38BDF8');
      p += rect(2, 7, 6, 1, '#38BDF8');
      p += rect(2, 2, 1, 6, '#38BDF8');
      p += rect(7, 2, 1, 6, '#38BDF8');
      p += rect(3, 3, 1, 1, '#E0F2FE');
      p += rect(9, 9, 5, 1, '#0EA5E9');
      p += rect(9, 13, 5, 1, '#0EA5E9');
      p += rect(9, 9, 1, 5, '#0EA5E9');
      p += rect(13, 9, 1, 5, '#0EA5E9');
      p += rect(10, 10, 1, 1, '#E0F2FE');
      p += rect(11, 3, 2, 2, '#7DD3FC');
    } else if (name === 'aura_notes') {
      p += rect(2, 10, 4, 4, '#A855F7');
      p += rect(5, 2, 2, 9, '#A855F7');
      p += rect(7, 2, 6, 2, '#A855F7');
      p += rect(11, 4, 2, 6, '#A855F7');
      p += rect(9, 9, 4, 4, '#A855F7');
      p += rect(3, 11, 1, 1, '#E9D5FF');
      p += rect(10, 10, 1, 1, '#E9D5FF');
    } else if (name === 'aura_binary') {
      p += rect(2, 2, 1, 1, '#0EA5E9');
      p += rect(3, 2, 2, 5, '#0EA5E9');
      p += rect(9, 2, 5, 1, '#38BDF8');
      p += rect(9, 6, 5, 1, '#38BDF8');
      p += rect(9, 2, 1, 5, '#38BDF8');
      p += rect(12, 2, 2, 5, '#38BDF8');
      p += rect(2, 9, 5, 1, '#38BDF8');
      p += rect(2, 13, 5, 1, '#38BDF8');
      p += rect(2, 9, 2, 5, '#38BDF8');
      p += rect(6, 9, 1, 5, '#38BDF8');
      p += rect(10, 9, 1, 1, '#0EA5E9');
      p += rect(11, 9, 2, 5, '#0EA5E9');
    } else if (name === 'aura_snow') {
      p += rect(7, 1, 2, 14, '#38BDF8');
      p += rect(1, 7, 14, 2, '#38BDF8');
      p += rect(3, 3, 2, 2, '#7DD3FC');
      p += rect(11, 3, 2, 2, '#7DD3FC');
      p += rect(3, 11, 2, 2, '#7DD3FC');
      p += rect(11, 11, 2, 2, '#7DD3FC');
      p += rect(5, 2, 2, 1, '#7DD3FC');
      p += rect(9, 2, 2, 1, '#7DD3FC');
      p += rect(5, 13, 2, 1, '#7DD3FC');
      p += rect(9, 13, 2, 1, '#7DD3FC');
      p += rect(6, 6, 4, 4, '#E0F2FE');
    } else if (name === 'aura_lightning') {
      p += rect(8, 1, 5, 2, '#FDE047');
      p += rect(6, 3, 5, 2, '#FACC15');
      p += rect(4, 5, 5, 2, '#FACC15');
      p += rect(4, 7, 9, 2, '#FACC15');
      p += rect(8, 9, 4, 2, '#EAB308');
      p += rect(6, 11, 4, 2, '#EAB308');
      p += rect(5, 13, 3, 2, '#CA8A04');
    } else if (name === 'calendar') {
      p += rect(1, 2, 14, 13, '#334155');
      p += rect(2, 3, 12, 11, '#F8FAFC');
      p += rect(2, 3, 12, 3, '#EF4444');
      p += rect(4, 1, 2, 3, '#475569');
      p += rect(10, 1, 2, 3, '#475569');
      p += rect(4, 8, 2, 2, '#94A3B8');
      p += rect(7, 8, 2, 2, '#94A3B8');
      p += rect(10, 8, 2, 2, '#EF4444');
      p += rect(4, 11, 2, 2, '#94A3B8');
      p += rect(7, 11, 2, 2, '#94A3B8');
    } else if (name === 'medal') {
      p += rect(4, 0, 3, 6, '#2563EB');
      p += rect(9, 0, 3, 6, '#DC2626');
      p += rect(5, 5, 6, 10, '#D97706');
      p += rect(3, 7, 10, 6, '#D97706');
      p += rect(4, 6, 8, 8, '#F59E0B');
      p += rect(6, 8, 4, 4, '#FBBF24');
      p += rect(5, 7, 1, 2, '#FEF3C7');
    }

    // Monochrome interface icons follow the surrounding text colour.
    var ink = 'currentColor';
    if (name === 'arrow_left') {
      p += rect(2, 7, 12, 2, ink);
      p += rect(4, 5, 2, 2, ink);
      p += rect(6, 3, 2, 2, ink);
      p += rect(4, 9, 2, 2, ink);
      p += rect(6, 11, 2, 2, ink);
    } else if (name === 'arrow_right') {
      p += rect(2, 7, 12, 2, ink);
      p += rect(10, 5, 2, 2, ink);
      p += rect(8, 3, 2, 2, ink);
      p += rect(10, 9, 2, 2, ink);
      p += rect(8, 11, 2, 2, ink);
    } else if (name === 'close' || name === 'cross') {
      p += rect(3, 3, 2, 2, ink);
      p += rect(5, 5, 2, 2, ink);
      p += rect(7, 7, 2, 2, ink);
      p += rect(9, 9, 2, 2, ink);
      p += rect(11, 11, 2, 2, ink);
      p += rect(11, 3, 2, 2, ink);
      p += rect(9, 5, 2, 2, ink);
      p += rect(5, 9, 2, 2, ink);
      p += rect(3, 11, 2, 2, ink);
    } else if (name === 'check') {
      p += rect(1, 8, 2, 2, ink);
      p += rect(3, 10, 2, 2, ink);
      p += rect(5, 12, 2, 2, ink);
      p += rect(7, 10, 2, 2, ink);
      p += rect(9, 8, 2, 2, ink);
      p += rect(11, 6, 2, 2, ink);
      p += rect(13, 4, 2, 2, ink);
    } else if (name === 'info') {
      p += rect(5, 1, 6, 1, ink);
      p += rect(3, 2, 2, 1, ink);
      p += rect(11, 2, 2, 1, ink);
      p += rect(2, 3, 1, 2, ink);
      p += rect(13, 3, 1, 2, ink);
      p += rect(1, 5, 1, 6, ink);
      p += rect(14, 5, 1, 6, ink);
      p += rect(2, 11, 1, 2, ink);
      p += rect(13, 11, 1, 2, ink);
      p += rect(3, 13, 2, 1, ink);
      p += rect(11, 13, 2, 1, ink);
      p += rect(5, 14, 6, 1, ink);
      p += rect(7, 4, 2, 2, ink);
      p += rect(7, 7, 2, 5, ink);
    } else if (name === 'pencil') {
      p += rect(12, 1, 3, 3, ink);
      p += rect(10, 4, 2, 2, ink);
      p += rect(8, 5, 3, 3, ink);
      p += rect(6, 7, 3, 3, ink);
      p += rect(4, 9, 3, 3, ink);
      p += rect(2, 12, 2, 2, ink);
      p += rect(3, 11, 2, 2, ink);
      p += rect(11, 3, 2, 2, ink);
    } else if (name === 'star') {
      p += rect(7, 1, 2, 3, ink);
      p += rect(6, 4, 4, 2, ink);
      p += rect(1, 6, 14, 2, ink);
      p += rect(3, 8, 10, 2, ink);
      p += rect(4, 10, 8, 1, ink);
      p += rect(4, 11, 3, 1, ink);
      p += rect(9, 11, 3, 1, ink);
      p += rect(3, 12, 3, 2, ink);
      p += rect(10, 12, 3, 2, ink);
    } else if (name === 'sound_on' || name === 'sound_off') {
      p += rect(1, 6, 3, 4, ink);
      p += rect(4, 5, 1, 6, ink);
      p += rect(5, 4, 1, 8, ink);
      p += rect(6, 3, 2, 10, ink);
      if (name === 'sound_on') {
        p += rect(10, 6, 1, 4, ink);
        p += rect(9, 5, 1, 1, ink);
        p += rect(9, 10, 1, 1, ink);
        p += rect(13, 4, 1, 8, ink);
        p += rect(12, 3, 1, 1, ink);
        p += rect(12, 12, 1, 1, ink);
      } else {
        p += rect(10, 5, 1, 1, ink);
        p += rect(11, 6, 1, 1, ink);
        p += rect(12, 7, 1, 2, ink);
        p += rect(13, 9, 1, 1, ink);
        p += rect(14, 10, 1, 1, ink);
        p += rect(14, 5, 1, 1, ink);
        p += rect(13, 6, 1, 1, ink);
        p += rect(11, 9, 1, 1, ink);
        p += rect(10, 10, 1, 1, ink);
      }
    } else if (name === 'sun') {
      p += rect(5, 6, 6, 4, ink);
      p += rect(6, 5, 4, 6, ink);
      p += rect(7, 1, 2, 2, ink);
      p += rect(7, 13, 2, 2, ink);
      p += rect(1, 7, 2, 2, ink);
      p += rect(13, 7, 2, 2, ink);
      p += rect(3, 3, 2, 2, ink);
      p += rect(11, 3, 2, 2, ink);
      p += rect(3, 11, 2, 2, ink);
      p += rect(11, 11, 2, 2, ink);
    } else if (name === 'moon') {
      p += rect(5, 2, 4, 1, ink);
      p += rect(3, 3, 4, 1, ink);
      p += rect(2, 4, 3, 2, ink);
      p += rect(1, 6, 4, 4, ink);
      p += rect(2, 10, 3, 2, ink);
      p += rect(3, 12, 4, 1, ink);
      p += rect(5, 13, 4, 1, ink);
      p += rect(11, 3, 1, 3, ink);
      p += rect(10, 4, 3, 1, ink);
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 16 16" shape-rendering="crispEdges" style="vertical-align:middle;display:inline-block;">' + p + '</svg>';
  }

  // World Scenes (64x24 landscape banners): one per theme world, drawn on a pixel buffer
  function renderWorldScene(id) {
    var W = 64, H = 24, g = makeGrid(W, H), x, y;
    function tri(cx, top, base, color) { for (y = top; y <= base; y++) g.fill(cx - (y - top), y, 2 * (y - top) + 1, 1, color); }
    function hills(base, amp, period, phase, color) {
      for (x = 0; x < W; x++) { var t = base - Math.round(amp * Math.sin((x + phase) / period)); g.fill(x, t, 1, H - t, color); }
    }
    function cloud(cx, cy) { g.fill(cx, cy, 6, 1, '#FFFFFF'); g.fill(cx + 1, cy - 1, 3, 1, '#FFFFFF'); g.fill(cx - 1, cy + 1, 8, 1, '#F1F5F9'); }
    function sun(cx, cy, c) { g.fill(cx, cy - 1, 2, 4, c); g.fill(cx - 1, cy, 4, 2, c); }
    if (id === 'T1') {
      g.fill(0, 0, W, H, '#BFE3FF');
      sun(52, 4, '#FCD34D'); cloud(8, 4); cloud(30, 3);
      hills(15, 2, 6, 0, '#86EFAC');
      hills(19, 2, 5, 9, '#22C55E');
      for (x = 0; x < W; x++) if (x % 9 === 3) { g.fill(x, 11, 3, 3, '#15803D'); g.fill(x + 1, 10, 1, 1, '#15803D'); g.fill(x + 1, 14, 1, 2, '#92400E'); }
      for (x = 24; x < 40; x++) g.fill(x, 22 - Math.floor((x - 24) / 4), 2, 1, '#FDE68A');
      g.fill(44, 15, 1, 4, '#92400E'); g.fill(42, 14, 5, 2, '#FBBF24');
    } else if (id === 'T2') {
      g.fill(0, 0, W, 15, '#BAE6FD');
      sun(10, 4, '#FCD34D'); cloud(40, 3); cloud(52, 6);
      g.fill(0, 15, W, H - 15, '#14B8A6');
      for (y = 17; y < H; y += 3) for (x = (y % 2) * 4; x < W; x += 9) g.fill(x, y, 3, 1, '#5EEAD4');
      g.fill(8, 14, 16, 2, '#FDE68A'); g.fill(10, 13, 12, 1, '#FDE68A');
      g.fill(15, 7, 1, 6, '#A16207'); g.fill(12, 6, 7, 1, '#16A34A'); g.fill(11, 7, 2, 1, '#16A34A'); g.fill(18, 7, 2, 1, '#16A34A');
      g.fill(38, 14, 12, 2, '#FDE68A'); g.fill(40, 13, 8, 1, '#FDE68A');
      g.fill(43, 9, 1, 4, '#A16207'); g.fill(41, 8, 5, 1, '#16A34A');
      g.fill(54, 16, 6, 1, '#7C2D12'); g.fill(55, 17, 4, 1, '#7C2D12'); g.fill(57, 12, 1, 4, '#F8FAFC'); g.fill(56, 13, 1, 2, '#F8FAFC');
    } else if (id === 'T3') {
      g.fill(0, 0, W, 8, '#FED7AA'); g.fill(0, 8, W, 8, '#FDBA74');
      sun(48, 4, '#F97316');
      tri(20, 6, 17, '#D97706');
      for (y = 6; y <= 17; y++) g.fill(20, y, y - 6 + 1, 1, '#B45309');
      tri(34, 11, 17, '#F59E0B');
      hills(18, 1, 4, 0, '#FBBF24');
      hills(21, 1, 7, 3, '#F59E0B');
      g.fill(52, 12, 2, 7, '#15803D'); g.fill(50, 14, 1, 3, '#15803D'); g.fill(51, 16, 1, 1, '#15803D'); g.fill(55, 13, 1, 3, '#15803D'); g.fill(54, 15, 1, 1, '#15803D');
    } else if (id === 'T4') {
      g.fill(0, 0, W, H, '#C7D2FE');
      cloud(6, 3); cloud(46, 4);
      tri(18, 3, 18, '#64748B'); tri(18, 3, 6, '#F8FAFC');
      tri(40, 6, 18, '#94A3B8'); tri(40, 6, 8, '#F8FAFC');
      tri(56, 9, 18, '#64748B');
      g.fill(0, 18, W, H - 18, '#4ADE80'); g.fill(0, 18, W, 1, '#22C55E');
      g.fill(26, 15, 8, 3, '#16A34A'); g.fill(27, 14, 6, 1, '#16A34A');
      g.fill(28, 15, 1, 1, '#15803D'); g.fill(31, 15, 1, 1, '#15803D'); g.fill(29, 16, 2, 1, '#15803D');
      g.fill(34, 15, 2, 2, '#86EFAC'); g.fill(35, 15, 1, 1, '#1C1626');
      g.fill(27, 18, 1, 1, '#86EFAC'); g.fill(32, 18, 1, 1, '#86EFAC');
    } else {
      g.fill(0, 0, W, 12, '#1E1B4B'); g.fill(0, 12, W, 8, '#312E81');
      for (x = 2; x < W; x += 7) g.fill(x, (x * 7) % 9, 1, 1, '#FDE68A');
      g.fill(50, 2, 4, 4, '#F1F5F9'); g.fill(52, 2, 2, 2, '#1E1B4B');
      g.fill(18, 10, 28, 10, '#475569');
      g.fill(14, 6, 7, 14, '#64748B'); g.fill(43, 6, 7, 14, '#64748B'); g.fill(28, 4, 8, 6, '#64748B');
      for (x = 14; x < 21; x += 2) g.fill(x, 5, 1, 1, '#64748B');
      for (x = 43; x < 50; x += 2) g.fill(x, 5, 1, 1, '#64748B');
      for (x = 28; x < 36; x += 2) g.fill(x, 3, 1, 1, '#64748B');
      g.fill(31, 0, 1, 4, '#CBD5E1'); g.fill(32, 0, 3, 2, '#E11D48');
      g.fill(16, 9, 2, 2, '#FBBF24'); g.fill(46, 9, 2, 2, '#FBBF24'); g.fill(31, 6, 2, 2, '#FBBF24');
      g.fill(30, 15, 4, 5, '#1E293B'); g.fill(31, 14, 2, 1, '#1E293B');
      g.fill(0, 20, W, H - 20, '#1E293B');
    }
    return '<svg class="world-scene" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + cellsToRects(g.cells, W, H) + '</svg>';
  }

  return {
    renderLevelIcon: renderLevelIcon,
    renderPixelAvatar: renderPixelAvatar,
    renderPixelIcon: renderPixelIcon,
    renderTrophy: renderTrophy,
    renderWorldScene: renderWorldScene
  };
})();
