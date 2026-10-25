// Sintetizador de som retro (Web Audio): efeitos chiptune 8-bit para respostas, sequências, XP, conquistas e subidas de nível.
var SFX = (function () {
  var ctx = null;
  var master = null;
  var noiseBuf = null;
  var waves = {};
  var voiceEnds = [];
  var lastCall = {};
  var MAX_VOICES = 24;
  var THROTTLE_MS = 40;
  var enabled = true;
  try {
    var s = localStorage.getItem('simfreq-sound');
    if (s !== null) enabled = s === 'true';
  } catch (e) {}

  // Lazily create the context and master chain (always inside a user-gesture call)
  function getCtx() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.003;
      comp.release.value = 0.15;
      master = ctx.createGain();
      master.gain.value = 0.18;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      var p = ctx.resume();
      if (p && typeof p.then === 'function') p.then(null, function () {});
    }
    return ctx;
  }

  // MIDI note number to Hz
  function mtof(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  // Pulse wave with the given duty cycle (NES-style 12.5% / 25%)
  function pulseWave(duty) {
    var key = 'p' + duty;
    if (waves[key] !== undefined) return waves[key];
    waves[key] = null;
    if (!ctx.createPeriodicWave) return null;
    var n = 48;
    var real = new Float32Array(n);
    var imag = new Float32Array(n);
    for (var i = 1; i < n; i++) {
      real[i] = (2 / (i * Math.PI)) * Math.sin(2 * Math.PI * i * duty);
      imag[i] = (2 / (i * Math.PI)) * (1 - Math.cos(2 * Math.PI * i * duty));
    }
    try { waves[key] = ctx.createPeriodicWave(real, imag); } catch (e) {}
    return waves[key];
  }

  // One second of white noise, created once and reused
  function getNoise() {
    if (!noiseBuf) {
      var len = Math.floor(ctx.sampleRate);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    return noiseBuf;
  }

  // Count voices still sounding on the audio clock
  function activeVoices() {
    var now = ctx.currentTime;
    var kept = [];
    for (var i = 0; i < voiceEnds.length; i++) {
      if (voiceEnds[i] > now) kept.push(voiceEnds[i]);
    }
    voiceEnds = kept;
    return kept.length;
  }

  // Attack ~5ms, short hold, exponential release
  function envelope(g, t0, dur, vol, hold) {
    var peak = Math.max(0.0002, vol);
    var a = 0.005;
    var h = Math.max(a, dur * (hold || 0.3));
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + a);
    g.gain.setValueAtTime(peak, t0 + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }

  // Tonal voice: o = { m | f, to (slide target Hz), t, d, w, v, hold, vib }
  function tone(t0, o) {
    var start = t0 + (o.t || 0);
    var dur = o.d || 0.1;
    var f = o.f || mtof(o.m);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    var w = o.w || 'p25';
    if (w === 'p12' || w === 'p25') {
      var pw = pulseWave(w === 'p12' ? 0.125 : 0.25);
      if (pw) osc.setPeriodicWave(pw); else osc.type = 'square';
    } else {
      osc.type = w;
    }
    osc.frequency.setValueAtTime(f, start);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, start + (o.slide || dur));
    if (o.vib) {
      // Late vibrato for held fanfare notes
      var lfo = ctx.createOscillator();
      var lg = ctx.createGain();
      lfo.type = 'triangle';
      lfo.frequency.value = 6;
      lg.gain.setValueAtTime(0, start);
      lg.gain.linearRampToValueAtTime(f * 0.012, start + dur * 0.6);
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(start);
      lfo.stop(start + dur + 0.02);
    }
    envelope(g, start, dur, o.v === undefined ? 0.5 : o.v, o.hold);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
    voiceEnds.push(start + dur + 0.02);
  }

  // Noise voice: o = { t, d, v, type, f, to, q }
  function noise(t0, o) {
    var start = t0 + (o.t || 0);
    var dur = o.d || 0.08;
    var src = ctx.createBufferSource();
    var flt = ctx.createBiquadFilter();
    var g = ctx.createGain();
    src.buffer = getNoise();
    flt.type = o.type || 'lowpass';
    flt.frequency.setValueAtTime(o.f || 1200, start);
    if (o.to) flt.frequency.exponentialRampToValueAtTime(o.to, start + dur);
    flt.Q.value = o.q || 0.7;
    envelope(g, start, dur, o.v === undefined ? 0.5 : o.v, o.hold || 0.15);
    src.connect(flt);
    flt.connect(g);
    g.connect(master);
    src.start(start, Math.random() * 0.5);
    src.stop(start + dur + 0.02);
    voiceEnds.push(start + dur + 0.02);
  }

  // Shared guard: enabled, throttle identical calls, cap voices, never throw
  // priority sounds (celebration jingles) skip the voice cap so they are never dropped
  function play(key, voices, fn, priority) {
    if (!enabled) return;
    try {
      var now = Date.now();
      if (lastCall[key] && now - lastCall[key] < THROTTLE_MS) return;
      lastCall[key] = now;
      var c = getCtx();
      if (!c || c.state === 'closed') return;
      if (!priority && activeVoices() + voices > MAX_VOICES) return;
      fn(c.currentTime + 0.01);
    } catch (e) {}
  }

  // Bright arpeggio used by correct() and streak()
  function sparkle(t, shift, extra) {
    tone(t, { m: 76 + shift, t: 0, d: 0.07, w: 'p25', v: 0.45 });
    tone(t, { m: 79 + shift, t: 0.06, d: 0.07, w: 'p25', v: 0.45 });
    tone(t, { m: 84 + shift, t: 0.12, d: 0.22, w: 'p25', v: 0.5, hold: 0.25 });
    tone(t, { m: 60 + shift, t: 0, d: 0.3, w: 'triangle', v: 0.55, hold: 0.4 });
    if (extra) {
      tone(t, { m: 88 + shift, t: 0.18, d: 0.2, w: 'p12', v: 0.3 });
      noise(t, { t: 0.12, d: 0.05, v: 0.18, type: 'highpass', f: 6000 });
    }
  }

  return {
    isEnabled: function () { return enabled; },
    toggle: function () {
      enabled = !enabled;
      try { localStorage.setItem('simfreq-sound', enabled); } catch (e) {}
      return enabled;
    },
    correct: function () {
      play('correct', 4, function (t) { sparkle(t, 0, false); });
    },
    wrong: function () {
      play('wrong', 4, function (t) {
        tone(t, { m: 57, to: mtof(55), t: 0, d: 0.12, w: 'p25', v: 0.4 });
        tone(t, { m: 53, to: mtof(45), t: 0.12, d: 0.3, w: 'p25', v: 0.4, hold: 0.35 });
        tone(t, { m: 41, to: mtof(33), t: 0.12, d: 0.3, w: 'triangle', v: 0.5, hold: 0.35 });
        noise(t, { t: 0, d: 0.09, v: 0.45, type: 'lowpass', f: 900, to: 150 });
      });
    },
    streak: function (n) {
      var step = typeof n === 'number' && n > 0 ? Math.floor(n) : 3;
      var shift = 2 + clamp(step - 3, 0, 10);
      play('streak' + shift, 6, function (t) { sparkle(t, shift, true); });
    },
    levelUp: function () {
      play('levelUp', 16, function (t) {
        var lead = [67, 72, 76, 79];
        for (var i = 0; i < lead.length; i++) {
          tone(t, { m: lead[i], t: i * 0.07, d: 0.08, w: 'p25', v: 0.42 });
          tone(t, { m: lead[i] - 12, t: i * 0.07, d: 0.08, w: 'p12', v: 0.2 });
        }
        tone(t, { m: 84, t: 0.3, d: 0.1, w: 'p25', v: 0.45 });
        tone(t, { m: 79, t: 0.4, d: 0.08, w: 'p25', v: 0.4 });
        tone(t, { m: 84, t: 0.48, d: 0.36, w: 'p25', v: 0.48, hold: 0.45, vib: true });
        tone(t, { m: 76, t: 0.48, d: 0.36, w: 'p12', v: 0.22, hold: 0.45 });
        tone(t, { m: 48, t: 0, d: 0.28, w: 'triangle', v: 0.55 });
        tone(t, { m: 55, t: 0.3, d: 0.16, w: 'triangle', v: 0.55 });
        tone(t, { m: 60, t: 0.48, d: 0.36, w: 'triangle', v: 0.6, hold: 0.45 });
        noise(t, { t: 0.48, d: 0.12, v: 0.2, type: 'highpass', f: 5000 });
      }, true);
    },
    click: function () {
      play('click', 1, function (t) {
        tone(t, { f: 1760, t: 0, d: 0.03, w: 'p12', v: 0.45, hold: 0.15 });
      });
    },
    pixelBlip: function () {
      play('pixelBlip', 1, function (t) {
        tone(t, { f: 620, to: 1320, slide: 0.05, t: 0, d: 0.08, w: 'p25', v: 0.45, hold: 0.5 });
      });
    },
    coin: function () {
      play('coin', 2, function (t) {
        tone(t, { m: 83, t: 0, d: 0.07, w: 'p25', v: 0.6, hold: 0.8 });
        tone(t, { m: 88, t: 0.07, d: 0.32, w: 'p25', v: 0.62, hold: 0.25 });
      });
    },
    achievement: function () {
      play('achievement', 20, function (t) {
        // Victory-style rhythm: three pickups, a held note, then a rising cadence
        var mel = [[84, 0, 0.08], [84, 0.1, 0.08], [84, 0.2, 0.08], [84, 0.3, 0.24], [80, 0.6, 0.12], [82, 0.75, 0.12], [84, 0.9, 0.36]];
        for (var i = 0; i < mel.length; i++) {
          var last = i === mel.length - 1;
          tone(t, { m: mel[i][0], t: mel[i][1], d: mel[i][2], w: 'p25', v: 0.42, hold: last ? 0.45 : 0.6, vib: last });
          tone(t, { m: mel[i][0] - 5, t: mel[i][1], d: mel[i][2], w: 'p12', v: 0.18, hold: last ? 0.45 : 0.6 });
        }
        tone(t, { m: 48, t: 0, d: 0.54, w: 'triangle', v: 0.5, hold: 0.7 });
        tone(t, { m: 44, t: 0.6, d: 0.14, w: 'triangle', v: 0.55 });
        tone(t, { m: 46, t: 0.75, d: 0.14, w: 'triangle', v: 0.55 });
        tone(t, { m: 48, t: 0.9, d: 0.36, w: 'triangle', v: 0.6, hold: 0.45 });
        noise(t, { t: 0.3, d: 0.06, v: 0.2, type: 'highpass', f: 5000 });
        noise(t, { t: 0.9, d: 0.14, v: 0.22, type: 'highpass', f: 5000 });
      }, true);
    },
    combo: function (n) {
      var step = clamp(typeof n === 'number' && n > 0 ? Math.floor(n) : 1, 1, 16);
      var f = mtof(72 + (step - 1) * 2);
      play('combo' + step, 2, function (t) {
        tone(t, { f: f, to: f * 1.5, slide: 0.05, t: 0, d: 0.07, w: 'p12', v: 0.5, hold: 0.6 });
        tone(t, { f: f * 2, t: 0.06, d: 0.08, w: 'p25', v: 0.4 });
      });
    },
    open: function () {
      play('open', 2, function (t) {
        noise(t, { t: 0, d: 0.2, v: 0.28, type: 'bandpass', f: 500, to: 3500, q: 1.4, hold: 0.4 });
        tone(t, { f: 330, to: 990, slide: 0.12, t: 0, d: 0.14, w: 'triangle', v: 0.32, hold: 0.5 });
      });
    }
  };
})();
