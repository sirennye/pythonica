// Sintetizador de som retro (Web Audio): efeitos 8-bit para respostas, sequências e subidas de nível.
var SFX = (function () {
  var ctx = null;
  var enabled = true;
  try {
    var s = localStorage.getItem('simfreq-sound');
    if (s !== null) enabled = s === 'true';
  } catch (e) {}

  function getCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, type, duration, delay) {
    if (!enabled) return;
    try {
      var c = getCtx();
      if (!c) return;
      delay = delay || 0;
      setTimeout(function () {
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, c.currentTime);
        gain.gain.setValueAtTime(0.12, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start();
        osc.stop(c.currentTime + duration);
      }, delay * 1000);
    } catch (e) {}
  }

  return {
    isEnabled: function () { return enabled; },
    toggle: function () {
      enabled = !enabled;
      try { localStorage.setItem('simfreq-sound', enabled); } catch (e) {}
      return enabled;
    },
    correct: function () {
      playTone(523.25, 'triangle', 0.15, 0);     // C5
      playTone(659.25, 'triangle', 0.22, 0.08);  // E5
      playTone(783.99, 'sine', 0.35, 0.16);      // G5
    },
    wrong: function () {
      playTone(261.63, 'sawtooth', 0.2, 0);      // C4
      playTone(220.00, 'sawtooth', 0.28, 0.1);   // A3
    },
    streak: function () {
      playTone(587.33, 'triangle', 0.12, 0);     // D5
      playTone(739.99, 'triangle', 0.14, 0.07);  // F#5
      playTone(880.00, 'sine', 0.3, 0.14);       // A5
    },
    levelUp: function () {
      playTone(440, 'triangle', 0.12, 0);
      playTone(554.37, 'triangle', 0.12, 0.08);
      playTone(659.25, 'triangle', 0.14, 0.16);
      playTone(880, 'sine', 0.45, 0.24);
    },
    click: function () {
      playTone(400, 'sine', 0.04, 0);
    },
    pixelBlip: function () {
      playTone(850, 'square', 0.06, 0);
      playTone(1100, 'square', 0.08, 0.04);
    }
  };
})();

function launchConfetti(type) {
  if (typeof confetti !== 'function') return;
  if (type === 'grand') {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    setTimeout(function () {
      confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 } });
    }, 200);
  } else if (type === 'streak') {
    confetti({
      particleCount: 35,
      spread: 45,
      origin: { y: 0.8 },
      colors: ['#F59E0B', '#EF4444', '#FBBF24']
    });
  } else {
    confetti({ particleCount: 25, spread: 40, origin: { y: 0.7 } });
  }
}
