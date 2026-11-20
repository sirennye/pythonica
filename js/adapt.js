// Modelo da estudante: Elo por conceito, níveis N1-N3, seleção de itens, revisão espaçada (Leitner), rotação de formatos e XP.
var ADAPT = (function () {
  'use strict';

  // ---- constants ----------------------------------------------------------
  var DAY = 86400000;
  var BOXES = [0, 1, 3, 7, 14];          // Leitner intervals in days (box index 0..4)
  var EXIT_BOX = 3;                      // leaves the queue from box >= 3 on another calendar day
  var LEVEL_B0 = { 1: -1, 2: 0, 3: 1 };  // rubric prior difficulty per level (logit scale)
  var M0 = 0.5;                          // neutral EMA when a concept starts or changes level
  var TARGET = 0.75, TARGET_HARD = 0.65, TARGET_EASY = 0.85, TARGET_REVIEW = 0.65;
  var W_PROB = 1, W_COUNT = 1, W_TIME = 120;
  var CATS = ['teoria', 'expr', 'tipos', 'cond', 'range', 'str', 'tup', 'listas', 'dict', 'colecoes', 'func', 'turtle', 'bug', 'order', 'papel'];
  var FORMATS = ['mc', 'concept', 'explain', 'traceback', 'reverse', 'bug', 'output', 'count', 'trace', 'fill', 'parsons', 'self'];
  var MC_FORMATS = ['mc', 'concept', 'explain', 'traceback', 'reverse', 'bug'];
  var CAP = { skill: 200, items: 2000, rev: 200, formats: 12, hashes: 200, recent: 10, conf: 300, scan: 5000 };
  var MAX_MS = 1e14;                     // ~year 5138: any larger timestamp is garbage
  var KEY_RE = /^[A-Za-z0-9_][A-Za-z0-9_.:\-]{0,63}$/;
  var TAG_RE = /^[A-Z]{2,3}-[0-9]{1,2}$/;
  var DAY_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
  var hasOwn = Object.prototype.hasOwnProperty;

  // ---- small helpers ------------------------------------------------------
  function isNum(v) { return typeof v === 'number' && isFinite(v); }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function num(v, lo, hi, def) { return isNum(v) ? clamp(v, lo, hi) : def; }
  function int(v, lo, hi, def) { return isNum(v) ? clamp(Math.floor(v), lo, hi) : def; }
  function own(o, k) { return o !== null && typeof o === 'object' && hasOwn.call(o, k); }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function indexOf(arr, v) { for (var i = 0; i < arr.length; i++) if (arr[i] === v) return i; return -1; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  // Map keys must be plain ids and never shadow Object.prototype (__proto__, constructor, toString...).
  function validKey(k) {
    return typeof k === 'string' && KEY_RE.test(k) && !(k in Object.prototype) && k !== 'prototype';
  }
  function validTag(t) { return typeof t === 'string' && TAG_RE.test(t); }
  function validDay(d) { return typeof d === 'string' && DAY_RE.test(d); }

  // Accepts a function returning [0,1) or an object with next() (GEN.rng); falls back to 0 (no noise).
  function rngFn(rnd) {
    var f = null;
    if (typeof rnd === 'function') f = rnd;
    else if (rnd && typeof rnd.next === 'function') f = function () { return rnd.next(); };
    return function () {
      var v = 0;
      if (f) { try { v = f(); } catch (e) { v = 0; } }
      return isNum(v) ? clamp(v, 0, 0.999999) : 0;
    };
  }

  // ---- dates (local time) -------------------------------------------------
  function dayOf(ms) {
    if (!isNum(ms) || ms < 0 || ms > MAX_MS) return '';
    var d = new Date(ms);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function startOfDay(ms) {
    var d = new Date(ms);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }
  function addDays(ms, n) {
    var d = new Date(ms);
    d.setDate(d.getDate() + n);
    return d.getTime();
  }
  function parseDay(s) {
    if (!validDay(s)) return NaN;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    var t = new Date(y, m - 1, d);
    if (t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) return NaN;
    return t.getTime();
  }
  // Calendar days from now's day to examDay ('YYYY-MM-DD'); null when unknown.
  function daysLeft(now, examDay) {
    var e = parseDay(examDay);
    if (!isNum(now) || !isNum(e)) return null;
    return Math.round((e - startOfDay(now)) / DAY);
  }

  // ---- Elo ----------------------------------------------------------------
  // P(correct) with guessing correction; k = number of options (0/1/undefined = open answer).
  function predict(theta, b, k) {
    var g = (isNum(k) && k >= 2) ? 1 / Math.floor(k) : 0;
    var t = isNum(theta) ? theta : 0, d = isNum(b) ? b : 0;
    return g + (1 - g) / (1 + Math.exp(-(t - d)));
  }

  // Elo update in place (Pelánek 2016). Returns the prediction made before the update.
  function update(skill, item, correct, k, now) {
    var hasSkill = isObj(skill), hasItem = isObj(item);
    var theta = hasSkill && isNum(skill.theta) ? skill.theta : 0;
    var b = hasItem && isNum(item.b) ? item.b : 0;
    var p = predict(theta, b, k), c = correct ? 1 : 0;
    if (hasSkill) {
      var sn = int(skill.n, 0, 1e6, 0);
      var ks = Math.max(0.2, 1 / (1 + 0.05 * sn));        // uncertainty step, floor keeps learning
      skill.theta = clamp(theta + ks * (c - p), -6, 6);
      skill.n = sn + 1;
    }
    if (hasItem) {
      var b0 = num(item.b0, -3, 3, 0), inn = int(item.n, 0, 1e6, 0);
      var ki = 0.3 / (1 + 0.05 * inn);                     // small step, anchored to the rubric
      item.b0 = b0;
      item.b = clamp(b - ki * (c - p), b0 - 1, b0 + 1);
      item.n = inn + 1;
      if (isNum(now) && now >= 0 && now <= MAX_MS) item.last = now;
    }
    return p;
  }

  // Target success from the last <=10 outcomes (needs >=5 to move off the default).
  function target(recent) {
    if (!Array.isArray(recent)) return TARGET;
    var start = Math.max(0, recent.length - CAP.recent), n = 0, ok = 0;
    for (var i = start; i < recent.length; i++) {
      var v = recent[i];
      if (v === 1 || v === true) { ok++; n++; } else if (v === 0 || v === false) n++;
    }
    if (n < 5) return TARGET;
    var rate = ok / n;
    if (rate < 0.6) return TARGET_EASY;
    if (rate > 0.9) return TARGET_HARD;
    return TARGET;
  }

  // Papoušek & Pelánek (AIED 2015) selection score; secsSince 0/absent = never shown.
  function score(p, tgt, nSeen, secsSince) {
    var pe = num(p, 0, 1, 0.5), pt = num(tgt, 0.01, 0.99, TARGET);
    var sp = pt >= pe ? pe / pt : (1 - pe) / (1 - pt);
    var n = num(nSeen, 0, 1e9, 0);
    var st = (isNum(secsSince) && secsSince > 0) ? -1 / Math.max(secsSince, 0.001) : 0;
    return W_PROB * sp + W_COUNT / Math.sqrt(1 + n) + W_TIME * st;
  }

  function ema(m, correct) {
    return 0.7 * num(m, 0, 1, M0) + 0.3 * (correct ? 1 : 0);
  }

  // New level 1..3 for a concept (pure; apply it with setLevel to reset per-level counters).
  function levelStep(skill) {
    if (!isObj(skill)) return 1;
    var lvl = int(skill.lvl, 1, 3, 1), m = num(skill.m, 0, 1, M0);
    var at = int(skill.atLvl, 0, 1e6, 0), sw = int(skill.streakWrong, 0, 1e6, 0);
    if (lvl > 1 && (sw >= 2 || (m < 0.4 && at >= 3))) return lvl - 1;
    if (lvl < 3 && m >= 0.85 && at >= 4) return lvl + 1;
    return lvl;
  }

  function setLevel(skill, lvl) {
    var nl = int(lvl, 1, 3, 1);
    if (!isObj(skill)) return nl;
    if (nl !== skill.lvl) { skill.lvl = nl; skill.atLvl = 0; skill.streakWrong = 0; skill.m = M0; }
    return nl;
  }

  // ---- state shapes -------------------------------------------------------
  function freshSkill() { return { theta: 0, n: 0, m: M0, lvl: 1, atLvl: 0, streakWrong: 0 }; }
  function freshItem(level) {
    var b0 = LEVEL_B0[int(level, 1, 3, 2)];
    return { b: b0, b0: b0, n: 0, last: 0 };
  }
  function fresh() {
    return { skill: {}, items: {}, rev: [], hist: { formats: [], hashes: [] }, recent: [], conf: [] };
  }
  function ensure(state) {
    if (!isObj(state)) return fresh();
    if (!isObj(state.skill)) state.skill = {};
    if (!isObj(state.items)) state.items = {};
    if (!Array.isArray(state.rev)) state.rev = [];
    if (!isObj(state.hist)) state.hist = { formats: [], hashes: [] };
    if (!Array.isArray(state.hist.formats)) state.hist.formats = [];
    if (!Array.isArray(state.hist.hashes)) state.hist.hashes = [];
    if (!Array.isArray(state.recent)) state.recent = [];
    if (!Array.isArray(state.conf)) state.conf = [];
    return state;
  }
  function countKeys(o) { var n = 0; for (var k in o) if (hasOwn.call(o, k)) n++; return n; }

  // Read-only lookups: never create records (rapid guesses, choose).
  function peekSkill(state, concept) {
    return isObj(state) && validKey(concept) && own(state.skill, concept) && isObj(state.skill[concept]) ? state.skill[concept] : freshSkill();
  }
  function peekItem(state, tpl, level) {
    return isObj(state) && validKey(tpl) && own(state.items, tpl) && isObj(state.items[tpl]) ? state.items[tpl] : freshItem(level);
  }

  // Get-or-create; a bad id, a full map or a missing state gives a detached record (never stored).
  function skillOf(state, concept) {
    if (!isObj(state)) return freshSkill();
    ensure(state);
    if (!validKey(concept)) return freshSkill();
    if (own(state.skill, concept)) {
      if (isObj(state.skill[concept])) return state.skill[concept];
      return (state.skill[concept] = freshSkill());   // broken record (5, null...): replace in place
    }
    var s = freshSkill();
    if (countKeys(state.skill) < CAP.skill) state.skill[concept] = s;
    return s;
  }
  function itemOf(state, tpl, level) {
    if (!isObj(state)) return freshItem(level);
    ensure(state);
    if (!validKey(tpl)) return freshItem(level);
    if (own(state.items, tpl)) {
      if (isObj(state.items[tpl])) return state.items[tpl];
      return (state.items[tpl] = freshItem(level));     // broken record: replace in place
    }
    var it = freshItem(level);
    if (countKeys(state.items) < CAP.items) state.items[tpl] = it;
    return it;
  }

  function pushCapped(arr, v, cap) { arr.push(v); while (arr.length > cap) arr.shift(); }

  // Record an answer's format and hash (anti-repetition history).
  function noteItem(state, fmt, hash) {
    if (!isObj(state)) return;
    ensure(state);
    if (typeof fmt === 'string' && indexOf(FORMATS, fmt) >= 0) pushCapped(state.hist.formats, fmt, CAP.formats);
    if (typeof hash === 'string' && hash.length > 0 && hash.length <= 64) {
      var i = indexOf(state.hist.hashes, hash);
      if (i >= 0) state.hist.hashes.splice(i, 1);
      pushCapped(state.hist.hashes, hash, CAP.hashes);
    }
  }

  // One-call bookkeeping for a graded answer.
  // ev = {concept, tpl, level, k, correct, now, conf (1..3, optional), rapid (bool)}
  // Rapid guesses carry no information: state is left untouched (no records created either).
  // A missing/non-object state is a no-op too (skipped: true).
  function observe(state, ev) {
    ev = isObj(ev) ? ev : {};
    if (ev.rapid || !isObj(state)) {
      var ps = peekSkill(state, ev.concept), pl = int(ps.lvl, 1, 3, 1);
      return { p: predict(ps.theta, peekItem(state, ev.tpl, ev.level).b, ev.k), lvl: pl, prevLvl: pl, change: 0, skipped: true };
    }
    ensure(state);
    var sk = skillOf(state, ev.concept), it = itemOf(state, ev.tpl, ev.level);
    var prev = int(sk.lvl, 1, 3, 1), ok = !!ev.correct;
    var p = update(sk, it, ok, ev.k, ev.now);
    sk.m = ema(sk.m, ok);
    sk.atLvl = int(sk.atLvl, 0, 1e6, 0) + 1;
    sk.streakWrong = ok ? 0 : int(sk.streakWrong, 0, 1e6, 0) + 1;
    var nl = setLevel(sk, levelStep(sk));
    pushCapped(state.recent, ok ? 1 : 0, CAP.recent);
    var cf = ev.conf;
    if (cf === 1 || cf === 2 || cf === 3) pushCapped(state.conf, { conf: cf, ok: ok ? 1 : 0 }, CAP.conf);
    return { p: p, lvl: nl, prevLvl: prev, change: nl > prev ? 1 : (nl < prev ? -1 : 0), skipped: false };
  }

  // Pick the best candidate by selection score. cands = [{tpl, concept, level, k}].
  // Returns {index, p, target, score} or null. Small rnd noise breaks ties.
  // A missing state is read as fresh() (choose never writes).
  function choose(state, cands, now, rnd) {
    if (!Array.isArray(cands) || !cands.length) return null;
    var r = rngFn(rnd), tgt = target(isObj(state) ? state.recent : null), best = null;
    for (var i = 0; i < cands.length && i < CAP.scan; i++) {
      var c = cands[i];
      if (!isObj(c)) continue;
      var sk = peekSkill(state, c.concept), it = peekItem(state, c.tpl, c.level);
      var p = predict(sk.theta, it.b, c.k);
      var secs = (isNum(now) && isNum(it.last) && it.last > 0) ? Math.max(0.001, (now - it.last) / 1000) : 0;
      var s = score(p, tgt, it.n, secs) + 0.01 * r();
      if (!best || s > best.score) best = { index: i, p: p, target: tgt, score: s };
    }
    return best;
  }

  // ---- format rotation ----------------------------------------------------
  // Never the same format twice in a row (unless it is the only one); least-recently-used wins,
  // rnd adds up to 2 positions of noise so the order is not a fixed cycle.
  function chooseFormat(candidates, hist, rnd) {
    if (!Array.isArray(candidates)) return null;
    var list = [], i;
    for (i = 0; i < candidates.length && i < CAP.scan; i++) {
      var f = candidates[i];
      if (typeof f === 'string' && f && indexOf(list, f) < 0) list.push(f);
    }
    if (!list.length) return null;
    var h = Array.isArray(hist) ? hist : (isObj(hist) && Array.isArray(hist.formats) ? hist.formats : []);
    var last = h.length ? h[h.length - 1] : null;
    if (list.length === 1) return list[0];
    var r = rngFn(rnd), best = null, bestS = -Infinity;
    for (i = 0; i < list.length; i++) {
      if (list[i] === last) continue;
      var age = h.length + 2;              // never used recently: oldest possible
      for (var j = h.length - 1; j >= 0; j--) if (h[j] === list[i]) { age = h.length - j; break; }
      var s = age + 2 * r();
      if (s > bestS) { bestS = s; best = list[i]; }
    }
    return best;
  }

  // ---- spaced review (Leitner) --------------------------------------------
  function capDays(dl) {
    return isNum(dl) ? Math.max(1, Math.floor(0.25 * dl)) : Infinity;
  }
  // Effective due time: interval capped at max(1, 0.25 * daysLeft) days.
  function dueAt(entry, dl) {
    if (!isObj(entry)) return 0;
    var due = num(entry.due, 0, MAX_MS, 0), iv = BOXES[int(entry.box, 0, 4, 0)], cap = capDays(dl);
    return iv > cap ? addDays(due, -(iv - cap)) : due;
  }

  function cleanEntry(e, validItem) {
    if (!isObj(e)) return null;
    var out = {
      tpl: validKey(e.tpl) ? e.tpl : '',
      seed: (isNum(e.seed) && e.seed >= 0 && e.seed <= 9007199254740991) ? Math.floor(e.seed) :
        (typeof e.seed === 'string' && e.seed.length <= 64 ? e.seed : 0),
      cat: (typeof e.cat === 'string' && indexOf(CATS, e.cat) >= 0) ? e.cat : '',
      concept: validKey(e.concept) ? e.concept : '',
      tag: validTag(e.tag) ? e.tag : '',
      box: int(e.box, 0, 4, 0),
      due: num(e.due, 0, MAX_MS, 0),
      lastOkDay: validDay(e.lastOkDay) ? e.lastOkDay : '',
      errDay: validDay(e.errDay) ? e.errDay : '',
      q: null
    };
    if (e.q !== undefined && e.q !== null && typeof validItem === 'function') {
      var v = false;
      try { v = validItem(e.q); } catch (err) { v = false; }
      if (isObj(v)) out.q = v; else if (v === true && isObj(e.q)) out.q = e.q;
    }
    if (!out.tpl && !out.q) return null;   // nothing to regenerate or show
    return out;
  }
  function sameEntry(a, b) {
    if (a.tpl && b.tpl) return a.tpl === b.tpl && a.tag === b.tag;
    if (!a.tpl && !b.tpl && a.q && b.q && typeof a.q.hash === 'string' && a.q.hash) return a.q.hash === b.q.hash;
    return false;
  }

  // Add a missed item (or reset its twin): box 0, due now. Returns the stored entry or null.
  // entry = {tpl, seed, cat, concept, tag, q?}; q is kept only through review.add's caller trusting it.
  function revAdd(state, entry, now) {
    if (!isObj(state)) return null;
    ensure(state);
    var e = cleanEntry(entry, function (q) { return isObj(q); });
    if (!e) return null;
    var t = isNum(now) ? now : 0, today = dayOf(t);
    for (var i = 0; i < state.rev.length; i++) {
      var x = state.rev[i];
      if (isObj(x) && sameEntry(x, e)) {
        x.box = 0; x.due = t; x.errDay = today;
        if (e.q) x.q = e.q;
        return x;
      }
    }
    e.box = 0; e.due = t; e.lastOkDay = ''; e.errDay = today;
    state.rev.push(e);
    while (state.rev.length > CAP.rev) {
      // drop the least urgent entry other than the new one: garbage first, then highest box, then latest due
      var w = -1;
      for (var j = 0; j < state.rev.length; j++) {
        var a = state.rev[j];
        if (a === e) continue;
        if (!isObj(a)) { w = j; break; }
        var b = w >= 0 ? state.rev[w] : null;
        if (!b || a.box > b.box || (a.box === b.box && a.due > b.due)) w = j;
      }
      if (w < 0) break;
      state.rev.splice(w, 1);
    }
    return e;
  }

  // Entries due now (capped intervals), most overdue first.
  function revDue(state, now, dl) {
    if (!isObj(state)) return [];
    ensure(state);
    var t = isNum(now) ? now : 0, out = [];
    for (var i = 0; i < state.rev.length; i++) {
      var e = state.rev[i];
      if (isObj(e) && dueAt(e, dl) <= t) out.push(e);
    }
    out.sort(function (a, b) { return (dueAt(a, dl) - dueAt(b, dl)) || (a.box - b.box); });
    return out;
  }

  // Grade a review answer in place. Returns {done, box, due, fixedOtherDay, promoted}.
  // Wrong → box 0, due now. Correct → box+1 (box >= 1 only promotes on a new calendar day);
  // a correct answer in box >= 3 on a day different from the previous correct removes it (done).
  function revAnswer(entry, correct, now) {
    var res = { done: false, box: 0, due: 0, fixedOtherDay: false, promoted: false };
    if (!isObj(entry)) return res;
    var t = isNum(now) ? now : 0, today = dayOf(t);
    var box = int(entry.box, 0, 4, 0), last = validDay(entry.lastOkDay) ? entry.lastOkDay : '';
    var errDay = validDay(entry.errDay) ? entry.errDay : '';
    if (!correct) {
      entry.box = 0; entry.due = t; entry.errDay = today;
      res.box = 0; res.due = t;
      return res;
    }
    if (errDay && today && errDay !== today) { res.fixedOtherDay = true; errDay = ''; }
    entry.errDay = errDay;
    if (box >= EXIT_BOX && last && today && last !== today) {
      res.done = true;
    } else if (box === 0 || (today && last !== today)) {
      box = Math.min(4, box + 1);
      entry.box = box;
      entry.due = addDays(startOfDay(t), BOXES[box]);
      res.promoted = true;
    }
    entry.box = box;
    if (!isNum(entry.due)) entry.due = t;
    entry.lastOkDay = today;
    res.box = box; res.due = entry.due;
    return res;
  }

  function revRemove(state, entry) {
    if (!isObj(state)) return false;
    ensure(state);
    var i = indexOf(state.rev, entry);
    if (i >= 0) { state.rev.splice(i, 1); return true; }
    return false;
  }
  // answer + remove when done.
  function revResolve(state, entry, correct, now) {
    var r = revAnswer(entry, correct, now);
    if (r.done) revRemove(state, entry);
    return r;
  }

  // ---- XP, rapid guesses, calibration -------------------------------------
  // Correct: max(2, round(10 * (1 - p))) (+10 when an error is fixed on another day); wrong/rapid: 0.
  // opts.fullHint (last hint level used) pays the minimum base.
  function xp(p, correct, opts) {
    var o = isObj(opts) ? opts : {};
    if (!correct || o.rapidGuess) return 0;
    var base = Math.max(2, Math.round(10 * (1 - num(p, 0, 1, 0.5))));
    if (o.fullHint) base = 2;
    return base + (o.fixedOtherDay ? 10 : 0);
  }

  // Per-format minimum plausible answer time (ms).
  function rapidThreshold(item) {
    var fmt = typeof item === 'string' ? item : (isObj(item) && typeof item.format === 'string' ? item.format : 'mc');
    var code = isObj(item) && Array.isArray(item.code) && item.code.length > 0;
    if (fmt === 'self') return 0;
    if (fmt === 'trace' || fmt === 'parsons') return 4000;
    if (fmt === 'output' || fmt === 'count') return 2000 + (code ? 1000 : 0);
    if (fmt === 'fill') return 2500 + (code ? 1000 : 0);
    return 1500 + (code ? 1000 : 0);
  }
  function rapidGuess(ms, item) {
    if (!isNum(ms) || ms < 0) return false;   // unknown timing: never punish
    return ms < rapidThreshold(item);
  }

  // records [{conf:1..3, ok:0/1}] → [{conf, n, ok, acc}] for conf 1..3 (acc null when empty).
  function calibration(records) {
    var bins = [{ conf: 1, n: 0, ok: 0, acc: null }, { conf: 2, n: 0, ok: 0, acc: null }, { conf: 3, n: 0, ok: 0, acc: null }];
    if (Array.isArray(records)) {
      for (var i = 0; i < records.length && i < 100000; i++) {
        var r = records[i];
        if (!isObj(r) || (r.conf !== 1 && r.conf !== 2 && r.conf !== 3)) continue;
        var ok = r.ok === 1 || r.ok === true ? 1 : (r.ok === 0 || r.ok === false ? 0 : -1);
        if (ok < 0) continue;
        bins[r.conf - 1].n++; bins[r.conf - 1].ok += ok;
      }
    }
    for (var j = 0; j < 3; j++) if (bins[j].n) bins[j].acc = bins[j].ok / bins[j].n;
    return bins;
  }

  // ---- sanitize (untrusted localStorage) ----------------------------------
  function ownKeys(o) {
    var ks = [];
    for (var k in o) {
      if (hasOwn.call(o, k)) { ks.push(k); if (ks.length >= CAP.scan) break; }
    }
    return ks;
  }
  function tail(arr, cap) {
    if (!Array.isArray(arr)) return { arr: null, start: 0 };
    var start = Math.max(0, arr.length - cap * 4);  // scan a bounded window at the end
    return { arr: arr, start: start };
  }

  // Never throws: a hostile element (throwing getter, revoked proxy...) is skipped on its own,
  // a hostile section keeps what was already copied, a hostile root gives fresh().
  function sanitize(obj, validItem) {
    var s = fresh();
    try { if (!isObj(obj)) return s; } catch (e0) { return s; }
    var ks, i, k, v, sec;
    try {
      sec = obj.skill;
      if (isObj(sec)) {
        ks = ownKeys(sec);
        for (i = 0; i < ks.length && countKeys(s.skill) < CAP.skill; i++) {
          try {
            k = ks[i]; v = sec[k];
            if (!validKey(k) || !isObj(v)) continue;
            s.skill[k] = {
              theta: num(v.theta, -6, 6, 0), n: int(v.n, 0, 1e6, 0), m: num(v.m, 0, 1, M0),
              lvl: int(v.lvl, 1, 3, 1), atLvl: int(v.atLvl, 0, 1e6, 0), streakWrong: int(v.streakWrong, 0, 1e6, 0)
            };
          } catch (e1) { /* skip this skill */ }
        }
      }
    } catch (e1b) { /* keep the skills copied so far */ }
    try {
      sec = obj.items;
      if (isObj(sec)) {
        ks = ownKeys(sec);
        var nItems = 0;
        for (i = 0; i < ks.length && nItems < CAP.items; i++) {
          try {
            k = ks[i]; v = sec[k];
            if (!validKey(k) || !isObj(v)) continue;
            var b0 = num(v.b0, -3, 3, 0);
            s.items[k] = { b: num(v.b, b0 - 1, b0 + 1, b0), b0: b0, n: int(v.n, 0, 1e6, 0), last: num(v.last, 0, MAX_MS, 0) };
            nItems++;
          } catch (e2) { /* skip this item */ }
        }
      }
    } catch (e2b) { /* keep the items copied so far */ }
    try {
      sec = obj.rev;
      if (Array.isArray(sec)) {
        var nRev = sec.length;
        for (i = 0; i < nRev && i < CAP.rev * 10 && s.rev.length < CAP.rev; i++) {
          try {
            var e = cleanEntry(sec[i], validItem);
            if (!e) continue;
            var dup = false;
            for (var j = 0; j < s.rev.length; j++) if (sameEntry(s.rev[j], e)) { dup = true; break; }
            if (!dup) s.rev.push(e);
          } catch (e3) { /* skip this entry */ }
        }
      }
    } catch (e3b) { /* keep the entries copied so far */ }
    try {
      var h = obj.hist, w;
      if (!isObj(h)) h = {};
      try {
        w = tail(h.formats, CAP.formats);
        if (w.arr) for (i = w.start; i < w.arr.length; i++) {
          try {
            v = w.arr[i];
            if (typeof v === 'string' && indexOf(FORMATS, v) >= 0) pushCapped(s.hist.formats, v, CAP.formats);
          } catch (e4) { /* skip */ }
        }
      } catch (e4b) { /* keep formats so far */ }
      try {
        w = tail(h.hashes, CAP.hashes);
        if (w.arr) for (i = w.start; i < w.arr.length; i++) {
          try {
            v = w.arr[i];
            if (typeof v === 'string' && v.length > 0 && v.length <= 64 && indexOf(s.hist.hashes, v) < 0) pushCapped(s.hist.hashes, v, CAP.hashes);
          } catch (e5) { /* skip */ }
        }
      } catch (e5b) { /* keep hashes so far */ }
    } catch (e4c) { /* hostile hist: keep what was copied */ }
    try {
      var wr = tail(obj.recent, CAP.recent);
      if (wr.arr) for (i = wr.start; i < wr.arr.length; i++) {
        try {
          v = wr.arr[i];
          if (v === 1 || v === true) pushCapped(s.recent, 1, CAP.recent);
          else if (v === 0 || v === false) pushCapped(s.recent, 0, CAP.recent);
        } catch (e6) { /* skip */ }
      }
    } catch (e6b) { /* keep recent so far */ }
    try {
      var wc = tail(obj.conf, CAP.conf);
      if (wc.arr) for (i = wc.start; i < wc.arr.length; i++) {
        try {
          v = wc.arr[i];
          if (!isObj(v)) continue;
          var cf = v.conf, ok = v.ok;
          if (cf !== 1 && cf !== 2 && cf !== 3) continue;
          if (ok === 1 || ok === true) pushCapped(s.conf, { conf: cf, ok: 1 }, CAP.conf);
          else if (ok === 0 || ok === false) pushCapped(s.conf, { conf: cf, ok: 0 }, CAP.conf);
        } catch (e7) { /* skip */ }
      }
    } catch (e7b) { /* keep conf so far */ }
    return s;
  }

  return {
    DAY: DAY, BOXES: BOXES, LEVEL_B0: LEVEL_B0, FORMATS: FORMATS, MC_FORMATS: MC_FORMATS, CATS: CATS, CAP: CAP,
    TARGET: TARGET, TARGET_REVIEW: TARGET_REVIEW,
    dayOf: dayOf, startOfDay: startOfDay, addDays: addDays, daysLeft: daysLeft,
    predict: predict, update: update, target: target, score: score, ema: ema,
    levelStep: levelStep, setLevel: setLevel,
    fresh: fresh, sanitize: sanitize, skillOf: skillOf, itemOf: itemOf,
    observe: observe, choose: choose, noteItem: noteItem,
    chooseFormat: chooseFormat,
    review: { add: revAdd, due: revDue, answer: revAnswer, remove: revRemove, resolve: revResolve, dueAt: dueAt },
    xp: xp, rapidGuess: rapidGuess, rapidThreshold: rapidThreshold, calibration: calibration
  };
})();
