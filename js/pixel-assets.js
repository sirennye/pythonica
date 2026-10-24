// Motor de pixel art: avatares em camadas (20x20), insígnias de nível (20x20) e ícones (16x16) desenhados como SVG.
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

  // 20x20 pixel buffer: layers are painted cell by cell, then merged into horizontal runs of <rect>.
  function makeGrid() {
    var cells = [];
    return {
      cells: cells,
      fill: function (x, y, w, h, color) {
        for (var yy = y; yy < y + (h || 1); yy++) {
          for (var xx = x; xx < x + (w || 1); xx++) {
            if (xx >= 0 && xx < 20 && yy >= 0 && yy < 20) cells[yy * 20 + xx] = color;
          }
        }
      }
    };
  }

  var OUTLINE = '#1C1626';

  // Pixel Avatar Generator (20x20 Grid)
  function renderPixelAvatar(cfg, size) {
    size = size || 64;
    cfg = cfg || {};
    var base = cfg.base || 'coder';
    var hat = cfg.hat || 'headphones';
    var aura = cfg.aura || 'none';
    var col = cfg.color || '#4F46E5';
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
    }

    // --- COMPOSITE: aura, then a 1px outline around the character, then the character and top details ---
    var out = under.cells.slice();
    var x, y, i;
    for (y = 0; y < 20; y++) {
      for (x = 0; x < 20; x++) {
        i = y * 20 + x;
        if (g.cells[i]) continue;
        if ((x > 0 && g.cells[i - 1]) || (x < 19 && g.cells[i + 1]) ||
            (y > 0 && g.cells[i - 20]) || (y < 19 && g.cells[i + 20])) out[i] = OUTLINE;
      }
    }
    for (i = 0; i < 400; i++) {
      if (g.cells[i]) out[i] = g.cells[i];
      if (over.cells[i]) out[i] = over.cells[i];
    }

    var p = '';
    for (y = 0; y < 20; y++) {
      for (x = 0; x < 20; x++) {
        var c = out[y * 20 + x];
        if (!c) continue;
        var run = 1;
        while (x + run < 20 && out[y * 20 + x + run] === c) run++;
        p += rect(x, y, run, 1, c);
        x += run - 1;
      }
    }

    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 20 20" shape-rendering="crispEdges" style="vertical-align:middle;display:inline-block;">' + p + '</svg>';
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
    } else if (name === 'trophy') {
      p += rect(4, 2, 8, 2, '#F59E0B');
      p += rect(4, 4, 8, 5, '#FBBF24');
      p += rect(5, 9, 6, 2, '#F59E0B');
      p += rect(6, 11, 4, 1, '#D97706');
      p += rect(2, 4, 2, 4, '#D97706');
      p += rect(12, 4, 2, 4, '#D97706');
      p += rect(7, 12, 2, 2, '#D97706');
      p += rect(4, 14, 8, 2, '#78350F');
      p += rect(7, 6, 2, 2, '#FFFFFF');
    } else if (name === 'lock') {
      p += rect(5, 3, 6, 5, '#94A3B8');
      p += rect(7, 5, 2, 3, '#0F172A');
      p += rect(4, 8, 8, 7, '#F59E0B');
      p += rect(3, 9, 10, 5, '#D97706');
      p += rect(7, 10, 2, 2, '#0F172A');
      p += rect(7, 12, 2, 2, '#0F172A');
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 16 16" shape-rendering="crispEdges" style="vertical-align:middle;display:inline-block;">' + p + '</svg>';
  }

  return {
    renderLevelIcon: renderLevelIcon,
    renderPixelAvatar: renderPixelAvatar,
    renderPixelIcon: renderPixelIcon
  };
})();
