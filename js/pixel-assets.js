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

  // Pixel Avatar Generator (20x20 Grid)
  function renderPixelAvatar(cfg, size) {
    size = size || 64;
    cfg = cfg || {};
    var base = cfg.base || 'coder';
    var hat = cfg.hat || 'headphones';
    var aura = cfg.aura || 'none';
    var col = cfg.color || '#4F46E5';

    var p = '';

    // --- AURA LAYER ---
    if (aura === 'flame') {
      p += rect(2, 8, 2, 6, '#F97316');
      p += rect(16, 8, 2, 6, '#F97316');
      p += rect(3, 6, 2, 4, '#EF4444');
      p += rect(15, 6, 2, 4, '#EF4444');
      p += rect(4, 4, 1, 3, '#FBBF24');
      p += rect(15, 4, 1, 3, '#FBBF24');
    } else if (aura === 'sparkles') {
      p += rect(2, 3, 2, 2, '#FBBF24');
      p += rect(3, 2, 1, 4, '#FEF08A');
      p += rect(16, 4, 2, 2, '#FBBF24');
      p += rect(17, 3, 1, 4, '#FEF08A');
      p += rect(2, 14, 2, 2, '#FBBF24');
      p += rect(16, 14, 2, 2, '#FBBF24');
    } else if (aura === 'matrix') {
      p += rect(2, 2, 1, 2, '#22C55E');
      p += rect(2, 6, 1, 1, '#15803D');
      p += rect(17, 2, 1, 1, '#15803D');
      p += rect(17, 5, 1, 2, '#22C55E');
      p += rect(17, 9, 1, 1, '#86EFAC');
    } else if (aura === 'hearts') {
      p += rect(1, 3, 3, 2, '#F43F5E');
      p += rect(2, 5, 1, 1, '#F43F5E');
      p += rect(16, 3, 3, 2, '#F43F5E');
      p += rect(17, 5, 1, 1, '#F43F5E');
    }

    // --- BASE CHARACTER LAYER ---
    if (base === 'coder') {
      // Skin
      p += rect(6, 6, 8, 8, '#FCD34D'); // face
      p += rect(5, 7, 1, 3, '#FCD34D'); // ears
      p += rect(14, 7, 1, 3, '#FCD34D');
      // Hair (brown)
      p += rect(6, 4, 8, 3, '#78350F');
      p += rect(5, 5, 2, 2, '#78350F');
      p += rect(6, 6, 2, 2, '#78350F'); // bangs
      // Eyes & Smile
      p += rect(7, 8, 2, 2, '#1E293B'); // left eye
      p += rect(11, 8, 2, 2, '#1E293B'); // right eye
      p += rect(8, 8, 1, 1, '#FFFFFF'); // twinkle
      p += rect(12, 8, 1, 1, '#FFFFFF');
      p += rect(8, 11, 4, 1, '#B45309'); // smile
      // Clothes / Hoodie
      p += rect(5, 14, 10, 5, col);
      p += rect(8, 14, 4, 2, '#FCD34D'); // neck
      p += rect(9, 16, 2, 2, '#FDE047'); // python badge
    } else if (base === 'turtle') {
      // Turtle Green Head
      p += rect(6, 6, 8, 8, '#10B981');
      p += rect(5, 13, 10, 6, '#047857'); // shell body
      p += rect(7, 14, 6, 4, col); // shell plate
      // Big cartoon eyes
      p += rect(6, 8, 3, 3, '#FFFFFF');
      p += rect(11, 8, 3, 3, '#FFFFFF');
      p += rect(7, 9, 2, 2, '#064E3B');
      p += rect(12, 9, 2, 2, '#064E3B');
      p += rect(8, 12, 4, 1, '#065F46'); // smile
      // Headband
      p += rect(5, 7, 10, 2, col);
      p += rect(15, 8, 2, 3, col); // bandana tail
    } else if (base === 'mage') {
      // Wizard hood & glowing face
      p += rect(5, 4, 10, 4, col);
      p += rect(4, 6, 3, 8, col);
      p += rect(13, 6, 3, 8, col);
      p += rect(7, 7, 6, 6, '#1E1B4B'); // shadow face
      p += rect(8, 9, 1, 2, '#38BDF8'); // cyan glowing eyes
      p += rect(11, 9, 1, 2, '#38BDF8');
      p += rect(5, 14, 10, 5, col); // robes
      p += rect(9, 14, 2, 5, '#F59E0B'); // gold sash
    } else if (base === 'cyber') {
      // Cyberpunk with visor
      p += rect(6, 6, 8, 8, '#FCD34D'); // face
      p += rect(5, 4, 10, 3, '#F43F5E'); // neon pink hair
      p += rect(6, 8, 8, 3, '#06B6D4'); // neon visor
      p += rect(7, 9, 6, 1, '#E0F2FE'); // reflection
      p += rect(8, 12, 4, 1, '#92400E');
      p += rect(5, 14, 10, 5, '#1E293B'); // dark jacket
      p += rect(9, 14, 2, 5, col);
    } else if (base === 'cat') {
      // Cat Face
      p += rect(6, 6, 8, 8, col);
      p += rect(5, 4, 3, 3, col); // left ear
      p += rect(12, 4, 3, 3, col); // right ear
      p += rect(6, 5, 1, 1, '#FDA4AF'); // pink inner
      p += rect(13, 5, 1, 1, '#FDA4AF');
      // Cat eyes & snout
      p += rect(7, 8, 2, 2, '#0F172A');
      p += rect(11, 8, 2, 2, '#0F172A');
      p += rect(9, 10, 2, 1, '#FB7185'); // nose
      p += rect(4, 9, 2, 1, '#FFFFFF'); // whiskers
      p += rect(14, 9, 2, 1, '#FFFFFF');
      p += rect(5, 14, 10, 5, '#E2E8F0'); // belly
    } else if (base === 'bot') {
      // Robot chassis
      p += rect(6, 5, 8, 9, '#64748B'); // metal head
      p += rect(9, 2, 2, 3, '#94A3B8'); // antenna
      p += rect(9, 1, 2, 1, '#EF4444'); // led
      // Visor screen
      p += rect(7, 7, 6, 4, '#0F172A');
      p += rect(8, 8, 1, 2, '#22C55E'); // green pixel eyes
      p += rect(11, 8, 1, 2, '#22C55E');
      p += rect(5, 14, 10, 5, col); // body
      p += rect(8, 16, 4, 2, '#38BDF8'); // power core
    }

    // --- HATS & ACCESSORIES LAYER ---
    if (hat === 'headphones') {
      p += rect(7, 3, 6, 2, '#334155'); // headband
      p += rect(4, 6, 2, 5, '#06B6D4'); // left earphone
      p += rect(14, 6, 2, 5, '#06B6D4'); // right earphone
      p += rect(5, 7, 1, 3, '#FFFFFF'); // rgb light
      p += rect(14, 7, 1, 3, '#FFFFFF');
    } else if (hat === 'glasses') {
      p += rect(5, 8, 10, 2, '#000000'); // dark sunglasses
      p += rect(7, 9, 2, 1, '#000000');
      p += rect(11, 9, 2, 1, '#000000');
      p += rect(6, 8, 1, 1, '#FFFFFF'); // lens glare
      p += rect(10, 8, 1, 1, '#FFFFFF');
    } else if (hat === 'beanie') {
      p += rect(5, 3, 10, 4, '#EF4444'); // beanie cap
      p += rect(4, 6, 12, 2, '#B91C1C'); // rim
      p += rect(9, 1, 2, 2, '#FFFFFF'); // pom pom
    } else if (hat === 'wizard') {
      p += rect(9, 0, 2, 2, '#7C3AED'); // tip
      p += rect(8, 2, 4, 3, '#7C3AED');
      p += rect(6, 5, 8, 2, '#7C3AED');
      p += rect(4, 7, 12, 1, '#5B21B6'); // brim
      p += rect(9, 6, 2, 1, '#F59E0B'); // buckle
    } else if (hat === 'crown') {
      p += rect(5, 3, 10, 3, '#F59E0B');
      p += rect(5, 1, 2, 2, '#FBBF24'); // peak 1
      p += rect(9, 0, 2, 3, '#FBBF24'); // peak 2
      p += rect(13, 1, 2, 2, '#FBBF24'); // peak 3
      p += rect(9, 2, 2, 1, '#EF4444'); // ruby
    } else if (hat === 'halo') {
      p += rect(6, 1, 8, 1, '#FDE047');
      p += rect(5, 2, 2, 1, '#FBBF24');
      p += rect(13, 2, 2, 1, '#FBBF24');
      p += rect(6, 3, 8, 1, '#F59E0B');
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
