// Mini-interpretador do subconjunto de Python do exame (tokens, parser, avaliador, erros e simulação de conceções erradas).
var PYMINI = (function () {
  'use strict';

  // ---------- helpers ----------
  var hasOwn = Object.prototype.hasOwnProperty;
  var MAXI = 9007199254740991;
  var RECURSION_LIMIT = 1000;
  function own(o, k) { return hasOwn.call(o, k); }
  function dict() { return Object.create(null); }
  function rep(s, n) { var r = ''; while (n > 0) { if (n & 1) r += s; n = Math.floor(n / 2); if (n) s += s; } return r; }
  function pushAll(a, b) { for (var i = 0; i < b.length; i++) a.push(b[i]); }
  function trim(s) { return s.replace(/^\s+|\s+$/g, ''); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function wordSet(s) { var o = dict(), w = s ? s.split(' ') : []; for (var i = 0; i < w.length; i++) o[w[i]] = true; return o; }

  // ---------- values ----------
  function PyFloat(v) { this.v = v; }
  function PyTuple(a) { this.a = a; }
  function PyList(a) { this.a = a; }
  function PyDict(entries) { this.entries = entries || []; }
  function PyDictView(d, kind) { this.d = d; this.kind = kind; }
  function PyRange(start, stop, step) { this.start = start; this.stop = stop; this.step = step; }
  function PyFunc(def, closure, defaults) {
    this.name = def.name; this.params = def.params; this.body = def.body; this.closure = closure;
    this.defaults = defaults; this.locals = def.locals; this.globals = def.globals; this.assigned = def.assigned;
  }
  function PyBuiltin(name, fn, isType, kwOk) {
    this.name = name; this.fn = fn; this.isType = !!isType; this.kwOk = !!kwOk;
    this.kwNames = typeof kwOk === 'string' ? wordSet(kwOk) : null; // allowed keyword names (kwOk true = any)
  }
  function PyMethod(self, name, fn) { this.self = self; this.name = name; this.fn = fn; }
  function PyModule(name, attrs) { this.name = name; this.attrs = attrs; }
  function PyExc(type, msg) { this.type = type; this.msg = msg; }
  function PyIter(name, nx) { this.name = name; this.nx = nx; this.done = false; } // nx() -> value or UNDEF
  // A text file of the virtual file system (run option files): iterating over it reads one line at a time
  function PyFile(name, mode, rec) {
    var self = this;
    PyIter.call(this, '_io.TextIOWrapper', function () { var l = fileReadLine(self); return l === '' ? UNDEF : l; });
    this.fname = name; this.mode = mode; this.rec = rec; this.pos = 0; this.closed = false;
  }
  PyFile.prototype = Object.create(PyIter.prototype);
  function F(v) { return new PyFloat(v); }
  var UNDEF = {};

  // ---------- errors ----------
  function PyErr(type, msg, line) { this.type = type; this.msg = msg; this.line = line; }
  var FATAL = { TimeoutError: 1, UnsupportedError: 1, InternalError: 1 };
  var EXC_PARENT = {
    Exception: 'BaseException', ArithmeticError: 'Exception', ZeroDivisionError: 'ArithmeticError',
    OverflowError: 'ArithmeticError', LookupError: 'Exception', IndexError: 'LookupError', KeyError: 'LookupError',
    ValueError: 'Exception', TypeError: 'Exception', NameError: 'Exception', UnboundLocalError: 'NameError',
    AttributeError: 'Exception', RuntimeError: 'Exception', RecursionError: 'RuntimeError', EOFError: 'Exception',
    AssertionError: 'Exception', ImportError: 'Exception', ModuleNotFoundError: 'ImportError', MemoryError: 'Exception',
    StopIteration: 'Exception', NotImplementedError: 'RuntimeError', OSError: 'Exception', FileNotFoundError: 'OSError',
    UnsupportedOperation: 'OSError', FileExistsError: 'OSError', KeyboardInterrupt: 'BaseException'
  };
  var S = null; // per-run interpreter state
  function raise(type, msg) { throw new PyErr(type, msg, S ? S.line : 0); }
  function unsupported(what, line) { return new PyErr('UnsupportedError', 'não suportado pelo mini-interpretador: ' + what, line || (S ? S.line : 0)); }
  function isSubExc(t, base) { while (t) { if (t === base) return true; t = EXC_PARENT[t]; } return false; }

  // ---------- tokenizer ----------
  var KW = dict();
  ('False None True and as assert async await break class continue def del elif else except finally for from ' +
   'global if import in is lambda nonlocal not or pass raise return try while with yield').split(' ').forEach(function (k) { KW[k] = 1; });
  var OPS = ['**=', '//=', '>>=', '<<=', '...', '**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&=',
    '|=', '^=', '->', '<<', '>>', ':=', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':',
    '.', ';', '@', '&', '|', '^', '~'];
  var NAME_START = /[A-Za-z_À-ÖØ-öø-῿⁰-￿]/;
  var NAME_CHAR = /[A-Za-z0-9_À-ÖØ-öø-῿⁰-￿]/;
  var NUM_RE = /^(?:0[xX][0-9a-fA-F_]+|0[oO][0-7_]+|0[bB][01_]+|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?)/;
  var ESC = { n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', a: '\x07', b: '\b', f: '\f', v: '\x0b' };
  var HEXN = { x: 2, u: 4, U: 8 };

  function tokenize(src, baseLine) {
    var toks = [], indents = [0], alts = [0], depth = 0, i = 0, line = baseLine || 1, n, bol = true, c, j, col, alt, top;
    src = String(src).replace(/\r\n?/g, '\n').replace(/^\uFEFF/, '');
    n = src.length;
    function err(msg, ln, type) { return new PyErr(type || 'SyntaxError', msg, ln || line); }
    function tabErr() { return err('inconsistent use of tabs and spaces in indentation', line, 'TabError'); }
    function readString(prefix) {
      var q = src.charAt(i), triple = src.substr(i, 3) === q + q + q, raw = prefix.indexOf('r') >= 0, start = line, buf = '', cs;
      if (prefix.indexOf('b') >= 0) throw unsupported('bytes', line);
      i += triple ? 3 : 1;
      cs = i;
      while (true) {
        if (i >= n) throw triple ? err('EOF while scanning triple-quoted string literal', line + 1) : err('EOL while scanning string literal', start);
        var ch = src.charAt(i);
        if (ch === '\n' && !triple) throw err('EOL while scanning string literal', line);
        if (triple ? src.substr(i, 3) === q + q + q : ch === q) { i += triple ? 3 : 1; break; }
        if (ch === '\\') {
          var nx = src.charAt(i + 1);
          if (nx === '\n') line++;
          if (raw) { buf += ch + nx; i += 2; continue; }
          i += 2;
          if (nx === '\n') continue;
          if (own(ESC, nx)) { buf += ESC[nx]; continue; }
          if (nx >= '0' && nx <= '7') { // octal escape, up to 3 digits
            var oc = /^[0-7]{1,3}/.exec(src.substr(i - 1, 3))[0];
            buf += String.fromCharCode(parseInt(oc, 8)); i += oc.length - 1; continue;
          }
          if (own(HEXN, nx)) {
            var hx = /^[0-9a-fA-F]*/.exec(src.substr(i, HEXN[nx]))[0], pos = i - 2 - cs;
            if (hx.length < HEXN[nx]) {
              throw err("(unicode error) 'unicodeescape' codec can't decode bytes in position " + pos + '-' + (pos + 1 + hx.length) +
                ': truncated \\' + nx + rep('X', HEXN[nx]) + ' escape', start);
            }
            var cp = parseInt(hx, 16);
            if (cp > 0xffff) throw unsupported('caracteres fora do BMP', start);
            buf += String.fromCharCode(cp); i += hx.length; continue;
          }
          if (nx === 'N') throw unsupported('escapes \\N{...}', start);
          buf += '\\' + nx; continue;
        }
        if (ch === '\n') line++;
        buf += ch; i++;
      }
      toks.push({ t: prefix.indexOf('f') >= 0 ? 'fstr' : 'str', v: buf, line: start });
    }
    try {
      while (i < n) {
        if (bol) {
          bol = false;
          col = 0; alt = 0; j = i;
          while (j < n && /[ \t\f]/.test(src.charAt(j))) {
            c = src.charAt(j);
            if (c === '\t') { col += 8 - col % 8; alt++; } else if (c === ' ') { col++; alt++; } else { col = 0; alt = 0; } // form feed resets
            j++;
          }
          if (j >= n) { i = j; break; }
          c = src.charAt(j);
          if (c === '\n' || c === '#') { // blank or comment-only line
            while (j < n && src.charAt(j) !== '\n') j++;
            i = j + 1; line++; bol = true; continue;
          }
          i = j;
          top = indents[indents.length - 1];
          if (col > top) {
            if (alt <= alts[alts.length - 1]) throw tabErr();
            indents.push(col); alts.push(alt); toks.push({ t: 'indent', line: line });
          } else if (col < top) {
            while (col < indents[indents.length - 1]) { indents.pop(); alts.pop(); toks.push({ t: 'dedent', line: line }); }
            if (col !== indents[indents.length - 1]) throw err('unindent does not match any outer indentation level', line, 'IndentationError');
            if (alt !== alts[alts.length - 1]) throw tabErr();
          } else if (alt !== alts[alts.length - 1]) throw tabErr();
        }
        c = src.charAt(i);
        if (c === ' ' || c === '\t' || c === '\f') { i++; continue; }
        if (c === '#') { while (i < n && src.charAt(i) !== '\n') i++; continue; }
        if (c === '\n') {
          i++;
          if (depth === 0) { toks.push({ t: 'nl', line: line }); bol = true; }
          line++; continue;
        }
        if (c === '\\') {
          if (src.charAt(i + 1) === '\n') { i += 2; line++; continue; }
          throw err('unexpected character after line continuation character');
        }
        if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src.charAt(i + 1)))) {
          var txt = NUM_RE.exec(src.slice(i))[0], clean = txt.replace(/_/g, ''), v, isF = false;
          i += txt.length;
          if (i < n && NAME_CHAR.test(src.charAt(i))) { // a name right after a number is a separate token (1if x else y)
            if (/[jJ]/.test(src.charAt(i))) throw unsupported('números complexos', line);
            if (clean === '0' && /[xXoObB]/.test(src.charAt(i))) throw err('invalid ' + { x: 'hexadecimal', o: 'octal', b: 'binary' }[src.charAt(i).toLowerCase()] + ' literal');
          }
          if (/^0[xX]/.test(clean)) v = parseInt(clean.slice(2), 16);
          else if (/^0[oO]/.test(clean)) v = parseInt(clean.slice(2), 8);
          else if (/^0[bB]/.test(clean)) v = parseInt(clean.slice(2), 2);
          else if (/[.eE]/.test(clean)) { isF = true; v = parseFloat(clean); }
          else {
            if (/^0+[1-9]/.test(clean)) throw err('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers');
            v = parseInt(clean, 10);
          }
          if (!isF && v > MAXI) throw unsupported('inteiros maiores do que 2**53', line);
          toks.push({ t: 'num', v: isF ? F(v) : v, line: line });
          continue;
        }
        if (NAME_START.test(c)) {
          j = i + 1;
          while (j < n && NAME_CHAR.test(src.charAt(j))) j++;
          var word = src.slice(i, j), qc = src.charAt(j);
          if ((qc === '"' || qc === "'") && /^(?:[rRuUfFbB]|[rR][fFbB]|[fFbB][rR])$/.test(word)) { i = j; readString(word.toLowerCase()); continue; }
          toks.push({ t: 'name', v: word, line: line });
          i = j; continue;
        }
        if (c === '"' || c === "'") { readString(''); continue; }
        for (j = 0; j < OPS.length; j++) if (src.substr(i, OPS[j].length) === OPS[j]) break;
        if (j === OPS.length) throw err('invalid syntax');
        var op = OPS[j];
        if (op === '(' || op === '[' || op === '{') depth++;
        else if (op === ')' || op === ']' || op === '}') {
          if (depth === 0) throw err("unmatched '" + op + "'");
          depth--;
        }
        toks.push({ t: 'op', v: op, line: line });
        i += op.length;
      }
      if (depth > 0) throw err('unexpected EOF while parsing', line);
    } catch (e) {
      if (!(e instanceof PyErr)) throw e;
      toks.push({ t: 'err', err: e, line: e.line }); // reported when the parser gets here (like CPython)
      return toks;
    }
    if (toks.length && toks[toks.length - 1].t !== 'nl') toks.push({ t: 'nl', line: line });
    while (indents.length > 1) { indents.pop(); toks.push({ t: 'dedent', line: line }); }
    toks.push({ t: 'eof', line: line });
    return toks;
  }

  // ---------- parser ----------
  var AUG = { '+=': '+', '-=': '-', '*=': '*', '/=': '/', '//=': '//', '%=': '%', '**=': '**', '&=': '&', '|=': '|', '^=': '^', '<<=': '<<', '>>=': '>>' };
  var CMP = { '<': 1, '>': 1, '==': 1, '>=': 1, '<=': 1, '!=': 1 };
  var ST5 = { upper: 1, lower: 1, strip: 1, lstrip: 1, rstrip: 1, replace: 1, capitalize: 1, title: 1, swapcase: 1 };

  function makeParser(toks, mis, walrus) {
    var p = 0, fnDepth = 0, loopDepth = 0, late = null;
    walrus = walrus || null; // names bound by := in the current function (null at module level)
    function peek(k) { var t = toks[p + (k || 0)] || toks[toks.length - 1]; if (t.t === 'err') throw t.err; return t; }
    function next() { var t = peek(); p++; return t; }
    function isOp(v, k) { var t = peek(k); return t.t === 'op' && t.v === v; }
    function isKw(v, k) { var t = peek(k); return t.t === 'name' && t.v === v; }
    function fail(t, msg) {
      t = t || peek();
      if (t.t === 'indent') throw new PyErr('IndentationError', 'unexpected indent', t.line);
      if (t.t === 'eof' && !msg) msg = 'unexpected EOF while parsing';
      throw new PyErr('SyntaxError', msg || 'invalid syntax', t.line);
    }
    function lateErr(t, msg) { if (!late) late = new PyErr('SyntaxError', msg, t.line); }
    function expectOp(v) { if (!isOp(v)) fail(); return next(); }
    function name() { var t = next(); if (t.t !== 'name' || KW[t.v]) fail(t); return t.v; }
    function atEnd() { var t = peek(); return t.t === 'nl' || t.t === 'eof' || (t.t === 'op' && t.v === ';'); }
    function bin(op, l, r) { return { k: 'BinOp', op: op, l: l, r: r, line: l.line }; }
    function startsExpr(t) {
      if (t.t === 'num' || t.t === 'str' || t.t === 'fstr') return true;
      if (t.t === 'name') return !KW[t.v] || t.v === 'not' || t.v === 'None' || t.v === 'True' || t.v === 'False' || t.v === 'lambda';
      return t.t === 'op' && '([{-+~'.indexOf(t.v) >= 0;
    }

    function parseFile() {
      var body = [];
      while (peek().t !== 'eof') {
        if (peek().t === 'nl') { next(); continue; }
        pushAll(body, parseStmt());
      }
      if (late) throw late;
      return body;
    }
    function parseStmt() {
      var t = peek();
      if (t.t === 'indent') fail(t);
      if (t.t === 'name') {
        switch (t.v) {
          case 'if': return [parseIf()];
          case 'while': return [parseWhile()];
          case 'for': return [parseFor()];
          case 'def': return [parseDef()];
          case 'try': return [parseTry()];
          case 'with': if (!isOp(':', 1)) return [parseWith()];
          /* falls through */
          case 'class': case 'async': case 'lambda': case 'nonlocal': case 'yield': case 'await':
            if (t.v === 'class' || startsExpr(peek(1)) || peek(1).t === 'name') throw unsupported("'" + t.v + "'", t.line);
        }
      }
      return parseSimple();
    }
    function parseSimple() {
      var out = [];
      while (true) {
        out.push(parseSmall());
        if (isOp(';')) { next(); if (peek().t === 'nl') break; continue; }
        break;
      }
      if (peek().t !== 'nl') {
        var last = out[out.length - 1];
        if (last.k === 'Expr' && last.value.k === 'Name' && last.value.id === 'print' && startsExpr(peek())) fail(peek(), "Missing parentheses in call to 'print'. Did you mean print(...)?");
        fail();
      }
      next();
      return out;
    }
    function parseSuite() {
      if (peek().t !== 'nl') return parseSimple();
      next();
      if (peek().t !== 'indent') {
        throw new PyErr('IndentationError', 'expected an indented block', peek().line);
      }
      next();
      var body = [];
      while (peek().t !== 'dedent' && peek().t !== 'eof') {
        if (peek().t === 'nl') { next(); continue; }
        pushAll(body, parseStmt());
      }
      if (peek().t === 'dedent') next();
      return body;
    }
    function parseSmall() {
      var t = peek(), line = t.line, e, items;
      if (t.t === 'name') {
        switch (t.v) {
          case 'pass': next(); return { k: 'Pass', line: line };
          case 'break': next(); if (!loopDepth) lateErr(t, "'break' outside loop"); return { k: 'Break', line: line };
          case 'continue': next(); if (!loopDepth) lateErr(t, "'continue' not properly in loop"); return { k: 'Continue', line: line };
          case 'return':
            next(); if (!fnDepth) lateErr(t, "'return' outside function");
            return { k: 'Return', value: atEnd() ? null : noStar(parseTestlist()), line: line };
          case 'global':
            next(); items = [name()];
            while (isOp(',')) { next(); items.push(name()); }
            return { k: 'Global', names: items, line: line };
          case 'del':
            next(); items = [parseTest()];
            while (isOp(',')) { next(); if (atEnd()) break; items.push(parseTest()); }
            for (var di = 0; di < items.length; di++) checkTarget(items[di], false);
            return { k: 'Delete', targets: items, line: line };
          case 'import':
            next(); items = [];
            do {
              if (items.length) next();
              var mod = name(), as = null;
              while (isOp('.')) { next(); mod += '.' + name(); }
              if (isKw('as')) { next(); as = name(); }
              items.push({ name: mod, as: as });
            } while (isOp(','));
            return { k: 'Import', items: items, line: line };
          case 'from':
            next();
            var m = name(); while (isOp('.')) { next(); m += '.' + name(); }
            if (!isKw('import')) fail();
            next();
            if (isOp('*')) { next(); return { k: 'FromImport', mod: m, names: null, line: line }; }
            var par = isOp('(');
            if (par) next();
            items = [];
            while (true) {
              var nm = name(), as2 = null;
              if (isKw('as')) { next(); as2 = name(); }
              items.push({ name: nm, as: as2 });
              if (!isOp(',')) break;
              next();
              if (par && isOp(')')) break;
            }
            if (par) expectOp(')');
            return { k: 'FromImport', mod: m, names: items, line: line };
          case 'assert':
            next(); e = parseTest();
            var msg = null;
            if (isOp(',')) { next(); msg = parseTest(); }
            return { k: 'Assert', test: e, msg: msg, line: line };
          case 'raise':
            next(); e = atEnd() ? null : parseTest();
            if (isKw('from')) throw unsupported('raise ... from', line);
            return { k: 'Raise', exc: e, line: line };
        }
      }
      e = parseTestlist();
      var nt = peek();
      if (nt.t === 'op' && own(AUG, nt.v)) {
        checkTarget(e, true);
        next();
        return { k: 'AugAssign', target: e, op: AUG[nt.v], value: noStar(parseTestlist()), line: line };
      }
      if (isOp('=')) {
        var targets = [e];
        while (isOp('=')) { next(); targets.push(parseTestlist()); }
        var value = noStar(targets.pop());
        for (var i = 0; i < targets.length; i++) checkTarget(targets[i], false);
        return { k: 'Assign', targets: targets, value: value, line: line };
      }
      return { k: 'Expr', value: noStar(e), line: line };
    }
    function noStar(e) { if (e.k === 'Starred') fail(e, "can't use starred expression here"); return e; }
    function checkTarget(e, aug) {
      switch (e.k) {
        case 'Name': case 'Subscript': case 'Attr': return;
        case 'Tuple': case 'List':
          if (aug) fail(e, "'" + (e.k === 'Tuple' ? 'tuple' : 'list') + "' is an illegal expression for augmented assignment");
          if (!e.elts.length && e.k === 'Tuple') fail(e, 'cannot assign to ()');
          var stars = 0;
          for (var i = 0; i < e.elts.length; i++) {
            if (e.elts[i].k === 'Starred') { if (++stars > 1) fail(e, 'multiple starred expressions in assignment'); checkTarget(e.elts[i].e, false); }
            else checkTarget(e.elts[i], false);
          }
          return;
        case 'Starred': fail(e, aug ? "'starred' is an illegal expression for augmented assignment" : 'starred assignment target must be in a list or tuple'); return;
        case 'NamedExpr': fail(e, 'cannot assign to named expression'); return;
        case 'Const': fail(e, 'cannot assign to ' + e.src); return;
        case 'Num': case 'Str': case 'JoinedStr': fail(e, aug ? "'literal' is an illegal expression for augmented assignment" : 'cannot assign to literal'); return;
        case 'Call': fail(e, 'cannot assign to function call'); return;
        case 'BinOp': case 'Unary': case 'BoolOp': case 'Not': fail(e, 'cannot assign to operator'); return;
        case 'Compare': fail(e, 'cannot assign to comparison'); return;
        case 'IfExp': fail(e, 'cannot assign to conditional expression'); return;
        default: fail(e, 'cannot assign to expression');
      }
    }
    function parseIf() {
      var t = next(), clauses = [], orelse = null, test;
      test = parseNamed(); expectOp(':');
      clauses.push({ test: test, body: parseSuite(), line: t.line });
      while (isKw('elif')) {
        var et = next();
        test = parseNamed(); expectOp(':');
        clauses.push({ test: test, body: parseSuite(), line: et.line });
      }
      if (isKw('else')) { next(); expectOp(':'); orelse = parseSuite(); }
      return { k: 'If', clauses: clauses, orelse: orelse, line: t.line };
    }
    function loopBody() { loopDepth++; var b = parseSuite(); loopDepth--; return b; }
    function parseElse() { if (!isKw('else')) return null; next(); expectOp(':'); return parseSuite(); }
    function parseWhile() {
      var t = next(), test = parseNamed();
      expectOp(':');
      var body = loopBody();
      return { k: 'While', test: test, body: body, orelse: parseElse(), line: t.line };
    }
    function parseFor() {
      var t = next(), tl = peek().line, first = isOp('*') ? parseStarred() : parseBitOr(), target = first;
      if (isOp(',')) {
        target = { k: 'Tuple', elts: [first], line: tl };
        while (isOp(',')) { next(); if (isKw('in')) break; target.elts.push(isOp('*') ? parseStarred() : parseBitOr()); }
      }
      checkTarget(target, false);
      if (!isKw('in')) fail();
      next();
      var it = noStar(parseTestlist());
      expectOp(':');
      var body = loopBody();
      return { k: 'For', target: target, iter: it, body: body, orelse: parseElse(), line: t.line };
    }
    function parseDef() {
      var t = next(), fname = name(), params = [], seenDef = false, seen = dict();
      expectOp('(');
      while (!isOp(')')) {
        if (isOp('*') || isOp('**') || isOp('/')) throw unsupported('*args/**kwargs', peek().line);
        var pt = next();
        if (pt.t !== 'name' || KW[pt.v]) fail(pt);
        if (isOp(':')) { next(); parseTest(); } // annotation ignored
        var def = null;
        if (isOp('=')) { next(); def = parseTest(); seenDef = true; }
        else if (seenDef) fail(pt, 'non-default argument follows default argument');
        if (seen[pt.v]) lateErr(pt, "duplicate argument '" + pt.v + "' in function definition");
        seen[pt.v] = true;
        params.push({ name: pt.v, def: def });
        if (!isOp(',')) break;
        next();
      }
      expectOp(')');
      if (isOp('->')) { next(); parseTest(); }
      expectOp(':');
      var saveLoop = loopDepth, saveW = walrus, wn;
      loopDepth = 0; fnDepth++; walrus = dict();
      var body = parseSuite();
      fnDepth--; loopDepth = saveLoop; wn = walrus; walrus = saveW;
      var asg = dict(), gl = dict(), locals = dict(), assigned = dict(), k, i;
      collect(body, asg, gl);
      for (k in wn) asg[k] = true;
      for (i = 0; i < params.length; i++) locals[params[i].name] = true;
      for (k in asg) if (!gl[k]) { locals[k] = true; if (!seen[k]) assigned[k] = true; }
      return { k: 'Def', name: fname, params: params, body: body, locals: locals, globals: gl, assigned: assigned, line: t.line };
    }
    function parseTry() {
      var t = next();
      expectOp(':');
      var body = parseSuite(), handlers = [], orelse = null, fin = null;
      while (isKw('except')) {
        var et = next(), type = null, hn = null;
        if (!isOp(':')) {
          type = parseTest();
          if (isKw('as')) { next(); hn = name(); }
        }
        expectOp(':');
        handlers.push({ type: type, name: hn, body: parseSuite(), line: et.line });
      }
      if (isKw('else')) { if (!handlers.length) fail(); next(); expectOp(':'); orelse = parseSuite(); }
      if (isKw('finally')) { next(); expectOp(':'); fin = parseSuite(); }
      if (!handlers.length && !fin) fail();
      return { k: fin ? 'TryFinally' : 'Try', body: body, handlers: handlers, orelse: orelse, fin: fin, line: t.line };
    }
    // with EXPR [as NAME] [, EXPR [as NAME]]* : suite
    function parseWith() {
      var t = next(), items = [];
      while (true) {
        var ctx = noStar(parseTest()), target = null;
        if (isKw('as')) { next(); target = parseBitOr(); checkTarget(target, false); }
        items.push({ ctx: ctx, target: target });
        if (!isOp(',')) break;
        next();
      }
      expectOp(':');
      return { k: 'With', items: items, body: parseSuite(), line: t.line };
    }

    // expressions
    function parseStarred() { var t = next(); return { k: 'Starred', e: parseBitOr(), line: t.line }; }
    function parseTestlist() {
      var line = peek().line, first = isOp('*') ? parseStarred() : parseTest();
      if (!isOp(',')) return first;
      var elts = [first];
      while (isOp(',')) { next(); if (!startsExpr(peek()) && !isOp('*')) break; elts.push(isOp('*') ? parseStarred() : parseTest()); }
      return { k: 'Tuple', elts: elts, line: line };
    }
    function parseNamed() { // NAME := test (allowed in conditions, parentheses, displays and arguments)
      if (peek().t === 'name' && isOp(':=', 1)) {
        var t = next();
        if (KW[t.v]) fail(t);
        next();
        if (walrus) walrus[t.v] = true;
        return { k: 'NamedExpr', id: t.v, value: parseTest(), line: t.line };
      }
      return parseTest();
    }
    function parseTest() {
      if (isKw('lambda')) throw unsupported('lambda', peek().line);
      var e = parseOr();
      if (isKw('if')) {
        next();
        var cond = parseOr();
        if (!isKw('else')) fail();
        next();
        return { k: 'IfExp', test: cond, body: e, orelse: parseTest(), line: e.line };
      }
      return e;
    }
    function parseOr() {
      var l, op;
      if (mis['BO-3']) { // and/or with equal precedence, left to right
        l = parseNot();
        while (isKw('and') || isKw('or')) { op = next().v; l = { k: 'BoolOp', op: op, l: l, r: parseNot(), line: l.line }; }
        return l;
      }
      l = parseAnd();
      while (isKw('or')) { next(); l = { k: 'BoolOp', op: 'or', l: l, r: parseAnd(), line: l.line }; }
      return l;
    }
    function parseAnd() {
      var l = parseNot();
      while (isKw('and')) { next(); l = { k: 'BoolOp', op: 'and', l: l, r: parseNot(), line: l.line }; }
      return l;
    }
    function parseNot() {
      if (isKw('not')) { var t = next(); return { k: 'Not', e: parseNot(), line: t.line }; }
      return parseComparison();
    }
    function parseComparison() {
      var first = parseBitOr(), ops = [], vals = [first];
      while (true) {
        var t = peek(), op = null;
        if (t.t === 'op' && CMP[t.v]) { next(); op = t.v; }
        else if (isKw('in')) { next(); op = 'in'; }
        else if (isKw('not') && isKw('in', 1)) { next(); next(); op = 'not in'; }
        else if (isKw('is')) { next(); if (isKw('not')) { next(); op = 'is not'; } else op = 'is'; }
        else break;
        ops.push(op); vals.push(parseBitOr());
      }
      return ops.length ? { k: 'Compare', ops: ops, vals: vals, line: first.line } : first;
    }
    function binLevel(sub, ops) {
      return function () {
        var l = sub();
        while (peek().t === 'op' && ops[peek().v]) { var op = next().v; l = bin(op, l, sub()); }
        return l;
      };
    }
    var ADDOPS = { '+': 1, '-': 1 }, MULOPS = { '*': 1, '/': 1, '//': 1, '%': 1, '@': 1 };
    var ALLARITH = { '+': 1, '-': 1, '*': 1, '/': 1, '//': 1, '%': 1, '@': 1 };
    var parseTerm = binLevel(parseFactor, MULOPS);
    var parseArith = mis['AR-7'] ? binLevel(parseFactor, ALLARITH) : binLevel(parseTerm, ADDOPS);
    var parseShift = binLevel(parseArith, { '<<': 1, '>>': 1 });
    var parseBitAnd = binLevel(parseShift, { '&': 1 });
    var parseXor = binLevel(parseBitAnd, { '^': 1 });
    var parseBitOr = binLevel(parseXor, { '|': 1 });
    function isUnary(t) { return t.t === 'op' && (t.v === '-' || t.v === '+' || t.v === '~'); }
    function parseFactor() {
      var t = peek();
      if (isUnary(t)) {
        next();
        if (mis['AR-5'] && t.v === '-') { // -a ** b read as (-a) ** b
          var node = { k: 'Unary', op: '-', e: parseUnaryNoPow(), line: t.line };
          if (isOp('**')) { next(); node = bin('**', node, parseFactor()); }
          return node;
        }
        return { k: 'Unary', op: t.v, e: parseFactor(), line: t.line };
      }
      return parsePower();
    }
    function parseUnaryNoPow() {
      var t = peek();
      if (isUnary(t)) { next(); return { k: 'Unary', op: t.v, e: parseUnaryNoPow(), line: t.line }; }
      return parseAtomExpr();
    }
    function parsePower() {
      var base = parseAtomExpr();
      if (mis['AR-4']) { // left-associative **
        while (isOp('**')) { next(); base = bin('**', base, parseUnaryNoPow()); }
        return base;
      }
      if (isOp('**')) { next(); return bin('**', base, parseFactor()); }
      return base;
    }
    function parseAtomExpr() {
      var e = parseAtom();
      while (true) {
        if (isOp('(')) { next(); e = parseCall(e); }
        else if (isOp('[')) { next(); e = { k: 'Subscript', obj: e, idx: parseSubscript(), line: e.line }; expectOp(']'); }
        else if (isOp('.')) { next(); e = { k: 'Attr', obj: e, name: name(), line: e.line }; }
        else return e;
      }
    }
    function parseCall(f) {
      var args = [], kws = [], seen = dict();
      while (!isOp(')')) {
        if (isOp('**')) throw unsupported('**kwargs', peek().line);
        var t = peek();
        if (isOp('*')) args.push(parseStarred());
        else if (t.t === 'name' && !KW[t.v] && isOp('=', 1)) {
          next(); next();
          if (seen[t.v]) fail(t, 'keyword argument repeated');
          seen[t.v] = true;
          kws.push({ name: t.v, value: parseTest() });
        } else {
          if (kws.length) fail(t, 'positional argument follows keyword argument');
          args.push(parseNamed());
          if (isKw('for')) throw unsupported('expressões geradoras', t.line);
        }
        if (!isOp(',')) break;
        next();
      }
      expectOp(')');
      return { k: 'Call', func: f, args: args, kws: kws, line: f.line };
    }
    function parseSubscript() {
      var lo = null, hi = null, st = null, line = peek().line;
      if (!isOp(':')) {
        lo = parseTest();
        if (!isOp(':')) {
          if (isOp(',')) throw unsupported('índices com vírgula', line);
          return lo;
        }
      }
      next();
      if (!isOp(']') && !isOp(':')) hi = parseTest();
      if (isOp(':')) { next(); if (!isOp(']')) st = parseTest(); }
      return { k: 'Slice', lo: lo, hi: hi, st: st, line: line };
    }
    function parseCompClauses() {
      var clauses = [];
      while (isKw('for')) {
        next();
        var tl = peek().line, first = isOp('*') ? parseStarred() : parseBitOr(), target = first;
        if (isOp(',')) {
          target = { k: 'Tuple', elts: [first], line: tl };
          while (isOp(',')) { next(); if (isKw('in')) break; target.elts.push(isOp('*') ? parseStarred() : parseBitOr()); }
        }
        checkTarget(target, false);
        if (!isKw('in')) fail();
        next();
        var iter = parseOr(), ifs = [];
        while (isKw('if')) { next(); ifs.push(parseOr()); }
        clauses.push({ target: target, iter: iter, ifs: ifs });
      }
      return clauses;
    }
    function parseDisplay(close, kind, t) {
      var elts = [];
      if (isOp(close)) { next(); return { k: kind, elts: elts, line: t.line }; }
      var first = isOp('*') ? parseStarred() : parseNamed();
      if (isKw('for')) {
        noStar(first);
        var clauses = parseCompClauses();
        expectOp(close);
        return { k: 'ListComp', elt: first, clauses: clauses, line: t.line };
      }
      elts.push(first);
      while (isOp(',')) {
        next();
        if (isOp(close)) break;
        elts.push(isOp('*') ? parseStarred() : parseNamed());
      }
      expectOp(close);
      return { k: kind, elts: elts, line: t.line };
    }
    function parseAtom() {
      var t = peek();
      if (t.t === 'num') { next(); return { k: 'Num', v: t.v, line: t.line }; }
      if (t.t === 'str' || t.t === 'fstr') {
        var parts = [], hasF = false;
        while (peek().t === 'str' || peek().t === 'fstr') {
          var st = next();
          if (st.t === 'fstr') { hasF = true; pushAll(parts, parseFParts(st.v, st.line)); } else parts.push(st.v);
        }
        if (!hasF) return { k: 'Str', v: parts.join(''), line: t.line };
        return { k: 'JoinedStr', parts: parts, line: t.line };
      }
      if (t.t === 'name') {
        if (t.v === 'True' || t.v === 'False' || t.v === 'None') {
          next();
          return { k: 'Const', v: t.v === 'None' ? null : t.v === 'True', src: t.v, line: t.line };
        }
        if (KW[t.v]) fail(t);
        next();
        return { k: 'Name', id: t.v, line: t.line };
      }
      if (isOp('(')) {
        next();
        if (isOp(')')) { next(); return { k: 'Tuple', elts: [], line: t.line }; }
        var e = isOp('*') ? parseStarred() : parseNamed();
        if (isKw('for')) throw unsupported('expressões geradoras', t.line);
        if (isOp(',')) {
          var elts = [e];
          while (isOp(',')) { next(); if (isOp(')')) break; elts.push(isOp('*') ? parseStarred() : parseNamed()); }
          expectOp(')');
          return { k: 'Tuple', elts: elts, line: t.line };
        }
        expectOp(')');
        noStar(e);
        // TU-1 only for parentheses written in the source (not the ones wrapped around f-string fields)
        if (mis['TU-1'] && !t.wrap && (e.k === 'Num' || e.k === 'Str' || e.k === 'Name' || e.k === 'Const')) return { k: 'Tuple', elts: [e], line: t.line };
        return e;
      }
      if (isOp('[')) { next(); return parseDisplay(']', 'List', t); }
      if (isOp('{')) {
        next();
        if (isOp('}')) { next(); return { k: 'Dict', keys: [], vals: [], line: t.line }; }
        var k0 = parseTest();
        if (!isOp(':')) throw unsupported('conjuntos (set)', t.line);
        next();
        var v0 = parseTest();
        if (isKw('for')) {
          var dclauses = parseCompClauses();
          expectOp('}');
          return { k: 'DictComp', key: k0, val: v0, clauses: dclauses, line: t.line };
        }
        var dkeys = [k0], dvals = [v0];
        while (isOp(',')) {
          next();
          if (isOp('}')) break;
          dkeys.push(parseTest());
          expectOp(':');
          dvals.push(parseTest());
        }
        expectOp('}');
        return { k: 'Dict', keys: dkeys, vals: dvals, line: t.line };
      }
      if (isOp('...')) throw unsupported('Ellipsis', t.line);
      fail(t);
    }
    function parseFParts(s, line) {
      var parts = [], buf = '', i = 0, n = s.length;
      function ferr(msg) { throw new PyErr('SyntaxError', 'f-string: ' + msg, line); }
      while (i < n) {
        var c = s.charAt(i);
        if (c === '{') {
          if (s.charAt(i + 1) === '{') { buf += '{'; i += 2; continue; }
          if (buf) { parts.push(buf); buf = ''; }
          var j = i + 1, d = 0, q = null;
          while (j < n) {
            var ch = s.charAt(j);
            if (q) { if (ch === q) q = null; }
            else if (ch === '"' || ch === "'") q = ch;
            else if ('([{'.indexOf(ch) >= 0) d++;
            else if (')]'.indexOf(ch) >= 0 || (ch === '}' && d > 0)) d--;
            else if (d === 0 && (ch === '}' || ch === ':' || (ch === '!' && s.charAt(j + 1) !== '='))) break;
            j++;
          }
          if (j >= n) ferr("expecting '}'");
          var text = s.slice(i + 1, j), conv = null, spec = null, dbg = /[^=!<>]=\s*$/.test(text);
          if (!/\S/.test(text)) ferr('empty expression not allowed');
          if (dbg) { buf = text; text = text.replace(/=\s*$/, ''); } // f'{x=}' debug form
          if (s.charAt(j) === '!') {
            conv = s.charAt(j + 1); j += 2;
            if ('rsa'.indexOf(conv) < 0 || !conv) ferr("invalid conversion character: expected 's', 'r', or 'a'");
          }
          if (s.charAt(j) === ':') {
            var k2 = j + 1, dd = 0;
            while (k2 < n && !(s.charAt(k2) === '}' && dd === 0)) {
              if (s.charAt(k2) === '{') dd++; else if (s.charAt(k2) === '}') dd--;
              k2++;
            }
            spec = parseFParts(s.slice(j + 1, k2), line);
            j = k2;
          }
          if (s.charAt(j) !== '}') ferr("expecting '}'");
          var ftoks = tokenize('(' + text + ')', line);
          if (ftoks[0].t === 'op') ftoks[0].wrap = true;
          var sub = makeParser(ftoks, mis, walrus);
          if (dbg) { parts.push(buf); buf = ''; if (!conv && !spec) conv = 'r'; }
          parts.push({ e: sub.expr(), conv: conv, spec: spec });
          i = j + 1;
          continue;
        }
        if (c === '}') {
          if (s.charAt(i + 1) === '}') { buf += '}'; i += 2; continue; }
          ferr("single '}' is not allowed");
        }
        buf += c; i++;
      }
      if (buf) parts.push(buf);
      return parts;
    }
    function collect(stmts, asg, gl) {
      if (!stmts) return;
      for (var i = 0; i < stmts.length; i++) {
        var s = stmts[i], j;
        switch (s.k) {
          case 'Assign': for (j = 0; j < s.targets.length; j++) targetNames(s.targets[j], asg); break;
          case 'AugAssign': targetNames(s.target, asg); break;
          case 'Delete': for (j = 0; j < s.targets.length; j++) targetNames(s.targets[j], asg); break;
          case 'For': targetNames(s.target, asg); collect(s.body, asg, gl); collect(s.orelse, asg, gl); break;
          case 'While': collect(s.body, asg, gl); collect(s.orelse, asg, gl); break;
          case 'If':
            for (j = 0; j < s.clauses.length; j++) collect(s.clauses[j].body, asg, gl);
            collect(s.orelse, asg, gl); break;
          case 'Try': case 'TryFinally':
            collect(s.body, asg, gl); collect(s.orelse, asg, gl); collect(s.fin, asg, gl);
            for (j = 0; j < s.handlers.length; j++) { if (s.handlers[j].name) asg[s.handlers[j].name] = true; collect(s.handlers[j].body, asg, gl); }
            break;
          case 'With':
            for (j = 0; j < s.items.length; j++) if (s.items[j].target) targetNames(s.items[j].target, asg);
            collect(s.body, asg, gl); break;
          case 'Def': asg[s.name] = true; break;
          case 'Import': for (j = 0; j < s.items.length; j++) asg[s.items[j].as || s.items[j].name.split('.')[0]] = true; break;
          case 'FromImport': if (s.names) for (j = 0; j < s.names.length; j++) asg[s.names[j].as || s.names[j].name] = true; break;
          case 'Global': for (j = 0; j < s.names.length; j++) gl[s.names[j]] = true; break;
        }
      }
    }
    function targetNames(t, set) {
      if (t.k === 'Name') set[t.id] = true;
      else if (t.k === 'Starred') targetNames(t.e, set);
      else if (t.k === 'Tuple' || t.k === 'List') for (var i = 0; i < t.elts.length; i++) targetNames(t.elts[i], set);
    }
    return {
      file: parseFile,
      expr: function () { var e = noStar(parseTestlist()); if (peek().t !== 'nl') fail(); return e; }
    };
  }
  function parseProgram(src, mis) { return makeParser(tokenize(src, 1), mis || {}).file(); }

  // ---------- type helpers ----------
  function typeName(v) {
    if (v === null) return 'NoneType';
    switch (typeof v) { case 'boolean': return 'bool'; case 'number': return 'int'; case 'string': return 'str'; }
    if (v instanceof PyFloat) return 'float';
    if (v instanceof PyTuple) return 'tuple';
    if (v instanceof PyList) return 'list';
    if (v instanceof PyDict) return 'dict';
    if (v instanceof PyDictView) return v.kind;
    if (v instanceof PyRange) return 'range';
    if (v instanceof PyFunc) return 'function';
    if (v instanceof PyBuiltin) return v.isType ? 'type' : 'builtin_function_or_method';
    if (v instanceof PyMethod) return 'builtin_function_or_method';
    if (v instanceof PyModule) return 'module';
    if (v instanceof PyExc) return v.type;
    if (v instanceof PyIter) return v.name;
    return 'object';
  }
  function isNum(v) { return typeof v === 'number' || typeof v === 'boolean' || v instanceof PyFloat; }
  function isIntLike(v) { return typeof v === 'number' || typeof v === 'boolean'; }
  function isSeq(v) { return typeof v === 'string' || v instanceof PyTuple || v instanceof PyList; }
  function num(v) { return v instanceof PyFloat ? v.v : +v; }
  function chkInt(v) {
    if (v > MAXI || v < -MAXI) throw unsupported('inteiros maiores do que 2**53');
    return v === 0 ? 0 : v;
  }
  function intArg(v) {
    if (isIntLike(v)) return +v;
    raise('TypeError', "'" + typeName(v) + "' object cannot be interpreted as an integer");
  }
  function strArg(v) {
    if (typeof v !== 'string') raise('TypeError', 'must be str, not ' + typeName(v));
    return v;
  }
  function truthy(v) {
    if (v === null || v === false) return false;
    if (v === true) return true;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (v instanceof PyFloat) return v.v !== 0;
    if (v instanceof PyTuple || v instanceof PyList) return v.a.length > 0;
    if (v instanceof PyDict) return v.entries.length > 0;
    if (v instanceof PyDictView) return v.d.entries.length > 0;
    if (v instanceof PyRange) return rangeLen(v) > 0;
    return true;
  }
  function rangeLen(r) {
    var n = r.step > 0 ? Math.ceil((r.stop - r.start) / r.step) : Math.ceil((r.start - r.stop) / -r.step);
    return n > 0 ? n : 0;
  }
  function lenOf(v) {
    if (typeof v === 'string') return v.length;
    if (v instanceof PyTuple || v instanceof PyList) return v.a.length;
    if (v instanceof PyDict) return v.entries.length;
    if (v instanceof PyDictView) return v.d.entries.length;
    if (v instanceof PyRange) return rangeLen(v);
    raise('TypeError', "object of type '" + typeName(v) + "' has no len()");
  }
  function iterable(v) { return isSeq(v) || v instanceof PyDict || v instanceof PyDictView || v instanceof PyRange || v instanceof PyIter; }
  function notIterable(v) { raise('TypeError', "'" + typeName(v) + "' object is not iterable"); }
  function rawItem(o, i) { return typeof o === 'string' ? o.charAt(i) : o instanceof PyRange ? o.start + i * o.step : o.a[i]; }
  function iterNext(it) {
    if (it.done) return UNDEF;
    var v = it.nx();
    if (v === UNDEF) it.done = true;
    return v;
  }
  function dictViewValues(v) {
    return v.d.entries.map(function (e) {
      return v.kind === 'dict_keys' ? e.k : v.kind === 'dict_values' ? e.v : new PyTuple([e.k, e.v]);
    });
  }
  // iterator over a value; a list is read live by index, like CPython's list_iterator
  function getIter(v) {
    if (v instanceof PyIter) return v;
    if (!iterable(v)) notIterable(v);
    if (v instanceof PyDict || v instanceof PyDictView) {
      var snap = iterValues(v), di = 0;
      return new PyIter(v instanceof PyDict ? 'dict_keyiterator' : v.kind + '_iterator', function () {
        return di < snap.length ? snap[di++] : UNDEF;
      });
    }
    var i = 0, n = v instanceof PyList ? -1 : lenOf(v);
    var name = typeof v === 'string' ? 'str_iterator' : v instanceof PyRange ? 'range_iterator' : typeName(v) + '_iterator';
    return new PyIter(name, function () {
      if (i < (n < 0 ? v.a.length : n)) return rawItem(v, i++);
      return UNDEF;
    });
  }
  function iterValues(v) {
    if (typeof v === 'string') return v.split('');
    if (v instanceof PyTuple || v instanceof PyList) return v.a.slice();
    if (v instanceof PyDict) return v.entries.map(function (e) { return e.k; });
    if (v instanceof PyDictView) return dictViewValues(v);
    var out = [], x;
    if (v instanceof PyRange) {
      var n = rangeLen(v);
      if (n > 1000000) throw new PyErr('TimeoutError', 'range demasiado grande', S.line);
      for (var i = 0; i < n; i++) out.push(v.start + i * v.step);
      return out;
    }
    if (v instanceof PyIter) {
      while ((x = iterNext(v)) !== UNDEF) { out.push(x); if (out.length > 1000000) throw new PyErr('TimeoutError', 'iterador demasiado longo', S.line); }
      return out;
    }
    notIterable(v);
  }

  // ---------- repr / str / float formatting ----------
  function floatRepr(x) {
    if (x !== x) return 'nan';
    if (x === Infinity) return 'inf';
    if (x === -Infinity) return '-inf';
    if (x === 0) return 1 / x < 0 ? '-0.0' : '0.0';
    var m = /^(-?)(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(x.toExponential());
    var sign = m[1], digits = m[2] + (m[3] || ''), exp = parseInt(m[4], 10), ip, fp;
    if (exp >= -4 && exp < 16) {
      if (exp >= 0) {
        if (digits.length <= exp + 1) { ip = digits + rep('0', exp + 1 - digits.length); fp = '0'; }
        else { ip = digits.slice(0, exp + 1); fp = digits.slice(exp + 1); }
      } else { ip = '0'; fp = rep('0', -exp - 1) + digits; }
      return sign + ip + '.' + fp;
    }
    return sign + digits.charAt(0) + (digits.length > 1 ? '.' + digits.slice(1) : '') + 'e' + (exp < 0 ? '-' : '+') + pad2(Math.abs(exp));
  }
  function strRepr(s) {
    var q = s.indexOf("'") >= 0 && s.indexOf('"') < 0 ? '"' : "'", out = q;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i), code = s.charCodeAt(i);
      if (c === '\\') out += '\\\\';
      else if (c === q) out += '\\' + q;
      else if (c === '\n') out += '\\n';
      else if (c === '\r') out += '\\r';
      else if (c === '\t') out += '\\t';
      else if (code < 0x20 || (code >= 0x7f && code <= 0xa0) || code === 0xad) out += '\\x' + (code < 16 ? '0' : '') + code.toString(16);
      else out += c;
    }
    return out + q;
  }
  var ADDR = ' at 0x7f0000000000';
  function repr(v) {
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return v === 0 ? '0' : String(v);
    if (typeof v === 'string') return strRepr(v);
    if (v instanceof PyFloat) return floatRepr(v.v);
    if (v instanceof PyTuple) return v.a.length === 1 ? '(' + repr(v.a[0]) + ',)' : '(' + v.a.map(repr).join(', ') + ')';
    if (v instanceof PyList) return '[' + v.a.map(repr).join(', ') + ']';
    if (v instanceof PyDict) return '{' + v.entries.map(function (e) { return repr(e.k) + ': ' + repr(e.v); }).join(', ') + '}';
    if (v instanceof PyDictView) return v.kind + '([' + dictViewValues(v).map(repr).join(', ') + '])';
    if (v instanceof PyRange) return 'range(' + v.start + ', ' + v.stop + (v.step !== 1 ? ', ' + v.step : '') + ')';
    if (v instanceof PyFunc) return '<function ' + v.name + ADDR + '>';
    if (v instanceof PyBuiltin) return v.isType ? "<class '" + v.name + "'>" : '<built-in function ' + v.name + '>';
    if (v instanceof PyMethod) return '<built-in method ' + v.name + ' of ' + typeName(v.self) + ' object' + ADDR + '>';
    if (v instanceof PyModule) return "<module '" + v.name + "' (built-in)>";
    if (v instanceof PyExc) return v.type + '(' + (v.msg === '' ? '' : strRepr(v.msg)) + ')';
    if (v instanceof PyFile) return '<_io.TextIOWrapper name=' + strRepr(v.fname) + ' mode=' + strRepr(v.mode) + " encoding='UTF-8'>";
    if (v instanceof PyIter) return '<' + v.name + ' object' + ADDR + '>';
    return '<object>';
  }
  function str(v) {
    if (typeof v === 'string') return v;
    if (v instanceof PyExc) return v.msg;
    return repr(v);
  }

  // exact decimal digits of a positive finite double: value = 0.D x 10^E
  function mulSmall(limbs, f) { // little-endian base 1e7 big integer, times a small factor f (< 1e7)
    var carry = 0;
    for (var i = 0; i < limbs.length; i++) { var t = limbs[i] * f + carry; limbs[i] = t % 1e7; carry = Math.floor(t / 1e7); }
    while (carry) { limbs.push(carry % 1e7); carry = Math.floor(carry / 1e7); }
  }
  function exactDigits(x) {
    var e2 = 0, cnt, s, i, d;
    while (x > MAXI) { x /= 2; e2++; } // exact: large doubles are even
    while (x !== Math.floor(x)) { x *= 2; e2--; } // exact: value = x * 2^e2 with x an integer
    var limbs = [x % 1e7, Math.floor(x / 1e7) % 1e7, Math.floor(x / 1e14)];
    for (cnt = Math.abs(e2); cnt > 0; cnt -= 10) mulSmall(limbs, e2 > 0 ? Math.pow(2, Math.min(cnt, 10)) : Math.pow(5, Math.min(cnt, 10)));
    s = '';
    for (i = limbs.length - 1; i >= 0; i--) { d = String(limbs[i]); s += s ? rep('0', 7 - d.length) + d : (limbs[i] ? d : ''); }
    return { D: s.replace(/0+$/, ''), E: s.length + (e2 < 0 ? e2 : 0) };
  }
  // keep k significant digits with round-half-even on the exact value
  function roundAt(D, E, k) {
    if (k < 0) return { D: '', E: E };
    var head = D.slice(0, k), tail = D.slice(k), up = false;
    while (head.length < k) head += '0';
    if (tail.length) {
      var c = tail.charCodeAt(0) - 48;
      if (c > 5) up = true;
      else if (c === 5) up = /[1-9]/.test(tail.slice(1)) || (k > 0 && (head.charCodeAt(k - 1) - 48) % 2 === 1);
    }
    if (up) {
      var arr = head.split(''), i = k - 1;
      while (i >= 0 && arr[i] === '9') { arr[i] = '0'; i--; }
      if (i >= 0) { arr[i] = String.fromCharCode(arr[i].charCodeAt(0) + 1); head = arr.join(''); }
      else { head = ('1' + arr.join('')).slice(0, Math.max(k, 1)); E += 1; }
    }
    return { D: head, E: E };
  }
  function fixedFromDigits(D, E, nd) {
    var ip, fp;
    if (E > 0) { ip = D.slice(0, E); while (ip.length < E) ip += '0'; fp = D.slice(E); }
    else { ip = '0'; fp = rep('0', -E) + D; }
    ip = ip.replace(/^0+(?=\d)/, '');
    fp = (fp + rep('0', nd)).slice(0, nd);
    return nd > 0 ? ip + '.' + fp : ip;
  }
  function fixedStr(ax, nd) {
    if (ax === 0) return fixedFromDigits('', 0, nd);
    var r = exactDigits(ax), rr = roundAt(r.D, r.E, r.E + nd);
    return fixedFromDigits(rr.D, rr.E, nd);
  }
  function expStr(ax, p, alt) {
    var D = '', exp = 0;
    if (ax !== 0) { var r = exactDigits(ax), rr = roundAt(r.D, r.E, p + 1); D = rr.D; exp = rr.E - 1; }
    D = (D + rep('0', p + 1)).slice(0, p + 1);
    return D.charAt(0) + (p > 0 || alt ? '.' + D.slice(1) : '') + 'e' + (exp < 0 ? '-' : '+') + pad2(Math.abs(exp));
  }
  function genStr(ax, p, alt, noneType) {
    var exp = 0, s;
    if (ax !== 0) { var r = exactDigits(ax), rr = roundAt(r.D, r.E, p); exp = rr.E - 1; }
    var fixed = exp >= -4 && exp < (noneType ? p - 1 : p);
    s = fixed ? fixedStr(ax, p - 1 - exp) : expStr(ax, p - 1, alt);
    if (!alt) {
      if (fixed) { if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, ''); }
      else s = s.replace(/(\.\d*?)0+e/, '$1e').replace('.e', 'e');
    } else if (fixed && s.indexOf('.') < 0) s += '.';
    if (noneType && fixed && !/\.\d/.test(s)) s = s.replace(/\.?$/, '.0');
    return s;
  }
  function groupBy(d, g, size) {
    var out = '', k = d.length;
    while (k > size) { out = g + d.slice(k - size, k) + out; k -= size; }
    return d.slice(0, k) + out;
  }
  function zeroPad(d, g, size, minw) { // left-pad digits with zeros up to minw, separators included
    var k = d.length;
    if (!g) return k >= minw ? d : rep('0', minw - k) + d;
    while (k + (k > 0 ? Math.floor((k - 1) / size) : 0) < minw) k++;
    return groupBy(rep('0', k - d.length) + d, g, size);
  }
  function padField(body, sign, fill, align, width) {
    var len = body.length + sign.length;
    if (len >= width) return sign + body;
    var p = width - len, l;
    switch (align) {
      case '<': return sign + body + rep(fill, p);
      case '^': l = Math.floor(p / 2); return rep(fill, l) + sign + body + rep(fill, p - l);
      case '=': return sign + rep(fill, p) + body;
      default: return rep(fill, p) + sign + body;
    }
  }
  var SPEC_RE = /^(?:([\s\S])?([<>=^]))?([-+ ])?(#)?(0)?(\d+)?([,_])?(?:\.(\d+))?([bcdeEfFgGnosxX%])?$/;
  function formatValue(v, spec) {
    if (spec === '') return str(v);
    var m = SPEC_RE.exec(spec);
    if (!m) raise('ValueError', 'Invalid format specifier');
    // the 0 flag sets the fill only when no fill is given, and '=' only when no alignment is given (CPython 3.9)
    var zero = !!m[5], fill = m[1] !== undefined && m[1] !== '' ? m[1] : zero ? '0' : ' ', align = m[2] || (zero ? '=' : ''), sign = m[3] || '';
    var alt = !!m[4], width = m[6] ? +m[6] : 0, group = m[7] || '', prec = m[8] !== undefined && m[8] !== '' ? +m[8] : -1, type = m[9] || '';
    var body, neg = false, x, ax, sgn, prefix = '', ip, rest;
    if (width > 100000) throw unsupported('larguras de campo enormes');
    if (group && (type === 'n' || type === 'c' || (typeof v === 'string' && !type) || type === 's' || (group === ',' && type && 'bxXo'.indexOf(type) >= 0))) {
      raise('ValueError', "Cannot specify '" + group + "' with '" + (type || 's') + "'.");
    }
    if (typeof v === 'string') {
      if (type && type !== 's') raise('ValueError', "Unknown format code '" + type + "' for object of type 'str'");
      if (sign) raise('ValueError', (sign === ' ' ? 'Space' : 'Sign') + ' not allowed in string format specifier');
      if (alt) raise('ValueError', 'Alternate form (#) not allowed in string format specifier');
      if (align === '=') raise('ValueError', "'=' alignment not allowed in string format specifier");
      body = prec >= 0 ? v.slice(0, prec) : v;
      return padField(body, '', fill, align || '<', width);
    }
    if (!isNum(v)) raise('TypeError', 'unsupported format string passed to ' + typeName(v) + '.__format__');
    x = num(v);
    if (!(v instanceof PyFloat) && !(type && 'eEfFgG%'.indexOf(type) >= 0)) {
      if (type === 's') raise('ValueError', "Unknown format code 's' for object of type '" + typeName(v) + "'");
      if (prec >= 0) raise('ValueError', 'Precision not allowed in integer format specifier');
      neg = x < 0; ax = Math.abs(x);
      if (type === 'x' || type === 'X') { body = ax.toString(16); prefix = alt ? '0x' : ''; }
      else if (type === 'o') { body = ax.toString(8); prefix = alt ? '0o' : ''; }
      else if (type === 'b') { body = ax.toString(2); prefix = alt ? '0b' : ''; }
      else if (type === 'c') {
        if (sign) raise('ValueError', "Sign not allowed with integer format specifier 'c'");
        if (alt) raise('ValueError', "Alternate form (#) not allowed with integer format specifier 'c'");
        if (x < 0 || x > 0x10ffff) raise('OverflowError', '%c arg not in range(0x110000)');
        if (x > 0xffff) throw unsupported('caracteres fora do BMP');
        body = String.fromCharCode(x); neg = false;
      } else body = String(ax);
      if (type === 'X') { body = body.toUpperCase(); prefix = prefix.toUpperCase(); }
      ip = type === 'c' ? '' : body; rest = type === 'c' ? body : '';
    } else {
      if ('bcdoxXs'.indexOf(type) >= 0 && type) raise('ValueError', "Unknown format code '" + type + "' for object of type 'float'");
      neg = x < 0 || (x === 0 && 1 / x < 0); ax = Math.abs(x);
      var p = prec < 0 ? 6 : prec;
      if (ax !== ax || ax === Infinity) body = ax !== ax ? 'nan' : 'inf';
      else if (type === 'f' || type === 'F') body = fixedStr(ax, p) + (alt && p === 0 ? '.' : '');
      else if (type === 'e' || type === 'E') body = expStr(ax, p, alt);
      else if (type === '%') body = fixedStr(ax * 100, p) + (alt && p === 0 ? '.' : '');
      else if (type === 'g' || type === 'G' || type === 'n') body = genStr(ax, p || 1, alt, false);
      else {
        body = prec < 0 ? floatRepr(ax) : genStr(ax, prec || 1, alt, true);
        if (alt && prec < 0 && !/[.n]/.test(body)) body = body.replace(/^(\d+)/, '$1.'); // 1e+16 -> 1.e+16
      }
      if (type === '%') body += '%';
      if (type === 'F' || type === 'E' || type === 'G') body = body.toUpperCase();
      ip = /^\d*/.exec(body)[0]; rest = body.slice(ip.length);
    }
    var gsize = type && 'bxXo'.indexOf(type) >= 0 ? 4 : 3;
    sgn = (neg ? '-' : sign === '+' ? '+' : sign === ' ' ? ' ' : '') + prefix;
    if (fill === '0' && align === '=') ip = zeroPad(ip, ip ? group : '', gsize, width - sgn.length - rest.length); // inf/nan: no separators
    else if (group) ip = groupBy(ip, group, gsize);
    return padField(ip + rest, sgn, fill, align || '>', width);
  }
  function strFormat(s, args, kw, st) {
    var out = '', i = 0, n = s.length;
    st = st || { auto: 0, mode: '' }; // auto numbering is shared with nested fields in the spec
    while (i < n) {
      var c = s.charAt(i);
      if (c === '{') {
        if (s.charAt(i + 1) === '{') { out += '{'; i += 2; continue; }
        var j = i + 1, d = 0;
        while (j < n && !(s.charAt(j) === '}' && d === 0)) { if (s.charAt(j) === '{') d++; else if (s.charAt(j) === '}') d--; j++; }
        if (j >= n) raise('ValueError', "Single '{' encountered in format string");
        var field = s.slice(i + 1, j), fname = field, conv = null, spec = '', ci = field.indexOf(':'), v;
        if (ci >= 0) { spec = field.slice(ci + 1); fname = field.slice(0, ci); }
        var bi = fname.indexOf('!');
        if (bi >= 0) { conv = fname.charAt(bi + 1); fname = fname.slice(0, bi); }
        if (fname === '' || /^\d+$/.test(fname)) {
          var idx;
          if (fname === '') {
            if (st.mode === 'm') raise('ValueError', 'cannot switch from manual field specification to automatic field numbering');
            st.mode = 'a'; idx = st.auto++;
          } else {
            if (st.mode === 'a') raise('ValueError', 'cannot switch from automatic field numbering to manual field specification');
            st.mode = 'm'; idx = +fname;
          }
          if (idx >= args.length) raise('IndexError', 'Replacement index ' + idx + ' out of range for positional args tuple');
          v = args[idx];
        } else {
          if (/[.\[]/.test(fname)) throw unsupported('campos com atributos ou índices em format()');
          if (!(fname in kw)) raise('KeyError', strRepr(fname));
          v = kw[fname];
        }
        if (spec.indexOf('{') >= 0) spec = strFormat(spec, args, kw, st);
        if (conv === 'r' || conv === 'a') v = repr(v); else if (conv === 's') v = str(v);
        out += formatValue(v, spec);
        i = j + 1; continue;
      }
      if (c === '}') {
        if (s.charAt(i + 1) === '}') { out += '}'; i += 2; continue; }
        raise('ValueError', "Single '}' encountered in format string");
      }
      out += c; i++;
    }
    return out;
  }
  function percentFormat(fmt, arg) {
    var args = arg instanceof PyTuple ? arg.a : [arg], ai = 0;
    var out = fmt.replace(/%(\([^)]*\))?([-+ 0#]*)(\d+|\*)?(?:\.(\d+|\*))?([\s\S]?)/g, function (all, key, flags, w, pr, t) {
      if (key || w === '*' || pr === '*') throw unsupported("formatação '%' com nomes ou '*'");
      if (t === '%') return '%';
      if (!t || 'sdiurfFeEgGxXoc'.indexOf(t) < 0) raise('ValueError', 'unsupported format character');
      if (ai >= args.length) raise('TypeError', 'not enough arguments for format string');
      return pctField(args[ai++], flags, w ? +w : 0, pr !== undefined && pr !== '' ? +pr : -1, t);
    });
    if (ai < args.length && arg instanceof PyTuple) raise('TypeError', 'not all arguments converted during string formatting');
    if (ai === 0 && !(arg instanceof PyTuple) && !(arg instanceof PyList)) raise('TypeError', 'not all arguments converted during string formatting');
    return out;
  }
  function pctField(v, flags, width, prec, t) { // one printf-style conversion
    var left = flags.indexOf('-') >= 0, zero = flags.indexOf('0') >= 0 && !left, alt = flags.indexOf('#') >= 0;
    var sign = flags.indexOf('+') >= 0 ? '+' : flags.indexOf(' ') >= 0 ? ' ' : '', body, pre = '', x;
    function pad(b) { return b.length >= width ? b : left ? b + rep(' ', width - b.length) : rep(' ', width - b.length) + b; }
    if (t === 's' || t === 'r') { body = t === 's' ? str(v) : repr(v); return pad(prec >= 0 ? body.slice(0, prec) : body); }
    if (t === 'c') {
      if (typeof v === 'string' && v.length === 1) return pad(v);
      if (!isIntLike(v)) raise('TypeError', '%c requires int or char');
      x = +v;
      if (x < 0 || x > 0x10ffff) raise('OverflowError', '%c arg not in range(0x110000)');
      if (x > 0xffff) throw unsupported('caracteres fora do BMP');
      return pad(String.fromCharCode(x));
    }
    if ('diuxXo'.indexOf(t) >= 0) {
      var isD = 'diu'.indexOf(t) >= 0;
      if (!isNum(v) || (!isD && v instanceof PyFloat)) raise('TypeError', '%' + t + ' format: ' + (isD ? 'a number' : 'an integer') + ' is required, not ' + typeName(v));
      x = num(v);
      if (x !== x) raise('ValueError', 'cannot convert float NaN to integer');
      if (!isFinite(x)) raise('OverflowError', 'cannot convert float infinity to integer');
      x = trunc(x);
      if (Math.abs(x) > MAXI && !(v instanceof PyFloat)) chkInt(x);
      body = t === 'x' || t === 'X' ? Math.abs(x).toString(16) : t === 'o' ? Math.abs(x).toString(8) : fixedStr(Math.abs(x), 0); // exact digits
      if (prec > body.length) body = rep('0', prec - body.length) + body; // precision = minimum number of digits
      if (alt && !isD) pre = t === 'o' ? '0o' : '0x';
      if (t === 'X') { body = body.toUpperCase(); pre = pre.toUpperCase(); }
      pre = (x < 0 ? '-' : sign) + pre;
      if (zero && pre.length + body.length < width) body = rep('0', width - pre.length - body.length) + body;
      return pad(pre + body);
    }
    if (!isNum(v)) raise('TypeError', 'must be real number, not ' + typeName(v));
    return formatValue(F(num(v)), (left ? '<' : '') + sign + (alt ? '#' : '') + (zero ? '0' : '') + (width || '') + '.' + (prec < 0 ? 6 : prec) + t);
  }

  // ---------- operators ----------
  function floorDivF(x, y) {
    var mod = x % y, div = (x - mod) / y, fd;
    if (mod && ((y < 0) !== (mod < 0))) div -= 1;
    var q = x / y;
    if (div) { fd = Math.floor(div); if (div - fd > 0.5) fd += 1; } else fd = q < 0 || (q === 0 && 1 / q < 0) ? -0 : 0;
    return fd;
  }
  function modF(x, y) {
    var mod = x % y;
    if (mod) { if ((y < 0) !== (mod < 0)) mod += y; } else mod = y < 0 ? -0 : 0;
    return mod;
  }
  function intMod(x, y) { var r = x % y; if (r !== 0 && ((r < 0) !== (y < 0))) r += y; return r === 0 ? 0 : r; }
  function intPow(x, y) {
    if (x === 0 || x === 1) return y === 0 ? 1 : x;
    if (x === -1) return y % 2 ? -1 : 1;
    var r = 1, b = x;
    while (y > 0) {
      if (y % 2) r = chkInt(r * b);
      y = Math.floor(y / 2);
      if (y) b = chkInt(b * b);
    }
    return r;
  }
  function trunc(x) { return x < 0 ? Math.ceil(x) : Math.floor(x); }
  function arith(op, a, b) {
    var x = num(a), y = num(b), isF = a instanceof PyFloat || b instanceof PyFloat;
    if (!isF) {
      switch (op) {
        case '+': return chkInt(x + y);
        case '-': return chkInt(x - y);
        case '*': return chkInt(x * y);
        case '/':
          if (y === 0) raise('ZeroDivisionError', 'division by zero');
          return S.mis['AR-1'] ? trunc(x / y) : F(x / y);
        case '//':
          if (y === 0) raise('ZeroDivisionError', 'integer division or modulo by zero');
          if (S.mis['AR-2']) return trunc(x / y);
          return chkInt((x - intMod(x, y)) / y);
        case '%':
          if (y === 0) raise('ZeroDivisionError', 'integer division or modulo by zero');
          return intMod(x, y);
        case '**':
          if (y < 0) {
            if (x === 0) raise('ZeroDivisionError', '0.0 cannot be raised to a negative power');
            return F(Math.pow(x, y));
          }
          return intPow(x, y);
        case '&': case '|': case '^': case '<<': case '>>':
          var r;
          if (op === '<<') { if (y < 0) raise('ValueError', 'negative shift count'); r = chkInt(x * Math.pow(2, y)); }
          else if (op === '>>') { if (y < 0) raise('ValueError', 'negative shift count'); r = Math.floor(x / Math.pow(2, y)); }
          else {
            if (Math.abs(x) > 2147483647 || Math.abs(y) > 2147483647) throw unsupported('operações bit a bit com inteiros grandes');
            r = op === '&' ? x & y : op === '|' ? x | y : x ^ y;
            if (typeof a === 'boolean' && typeof b === 'boolean') return !!r;
          }
          return r;
      }
    } else {
      switch (op) {
        case '+': return F(x + y);
        case '-': return F(x - y);
        case '*': return F(x * y);
        case '/': if (y === 0) raise('ZeroDivisionError', 'float division by zero'); return F(x / y);
        case '//': if (y === 0) raise('ZeroDivisionError', 'float floor division by zero'); return F(S.mis['AR-2'] ? trunc(x / y) : floorDivF(x, y));
        case '%': if (y === 0) raise('ZeroDivisionError', 'float modulo'); return F(modF(x, y));
        case '**':
          if (x === 0 && y < 0) raise('ZeroDivisionError', '0.0 cannot be raised to a negative power');
          if (x < 0 && y !== Math.floor(y) && isFinite(y)) throw unsupported('números complexos');
          var pw = Math.pow(x, y);
          if (!isFinite(pw) && isFinite(x) && isFinite(y)) raise('OverflowError', "(34, 'Numerical result out of range')");
          return F(pw);
      }
    }
    raise('TypeError', 'unsupported operand type(s) for ' + op + ": '" + typeName(a) + "' and '" + typeName(b) + "'");
  }
  function repeatSeq(s, n) {
    n = n < 0 ? 0 : n;
    if (lenOf(s) * n > 1000000) throw unsupported('sequências com mais de um milhão de elementos');
    if (typeof s === 'string') return rep(s, n);
    var out = [];
    for (var i = 0; i < n; i++) pushAll(out, s.a);
    return s instanceof PyTuple ? new PyTuple(out) : new PyList(out);
  }
  function binop(op, a, b, aug) {
    if (isNum(a) && isNum(b)) return arith(op, a, b);
    var ta = typeName(a), tb = typeName(b);
    if (op === '+') {
      if (ta === 'str' && tb === 'str') { if (a.length + b.length > 1000000) throw unsupported('strings enormes'); return a + b; }
      if (ta === 'tuple' && tb === 'tuple') return new PyTuple(a.a.concat(b.a));
      if (ta === 'list' && tb === 'list') return new PyList(a.a.concat(b.a));
      if (ta === 'str' || ta === 'tuple' || ta === 'list') raise('TypeError', 'can only concatenate ' + ta + ' (not "' + tb + '") to ' + ta);
    }
    if (op === '*') {
      if (isSeq(a) && isIntLike(b)) return repeatSeq(a, +b);
      if (isIntLike(a) && isSeq(b)) return repeatSeq(b, +a);
      if (isSeq(a)) raise('TypeError', "can't multiply sequence by non-int of type '" + tb + "'");
      if (isSeq(b)) raise('TypeError', "can't multiply sequence by non-int of type '" + ta + "'");
    }
    if (op === '%' && ta === 'str') return percentFormat(a, b);
    raise('TypeError', 'unsupported operand type(s) for ' + (aug ? op + '=' : op === '**' ? '** or pow()' : op) + ": '" + ta + "' and '" + tb + "'");
  }
  function unary(op, v) {
    if (isNum(v)) {
      if (v instanceof PyFloat) { if (op === '-') return F(-v.v); if (op === '+') return v; }
      else {
        if (op === '-') return v === 0 || v === false ? 0 : -v;
        if (op === '+') return +v;
        return -(+v) - 1;
      }
    }
    raise('TypeError', 'bad operand type for unary ' + op + ": '" + typeName(v) + "'");
  }
  function checkHashable(v) {
    if (v === null || typeof v === 'boolean' || typeof v === 'number' || typeof v === 'string' ||
        v instanceof PyFloat || v instanceof PyRange || v instanceof PyFunc || v instanceof PyBuiltin) return;
    if (v instanceof PyTuple) {
      for (var i = 0; i < v.a.length; i++) checkHashable(v.a[i]);
      return;
    }
    raise('TypeError', "unhashable type: '" + typeName(v) + "'");
  }
  function dictFind(d, k) {
    checkHashable(k);
    for (var i = 0; i < d.entries.length; i++) if (eq(d.entries[i].k, k)) return i;
    return -1;
  }
  function dictGet(d, k) {
    var i = dictFind(d, k);
    return i >= 0 ? d.entries[i].v : UNDEF;
  }
  function dictSet(d, k, v) {
    var i = dictFind(d, k);
    if (i >= 0) d.entries[i].v = v;
    else d.entries.push({ k: k, v: v });
  }
  function dictDel(d, k) {
    var i = dictFind(d, k);
    if (i < 0) return false;
    d.entries.splice(i, 1);
    return true;
  }
  function eq(a, b) {
    if (a === b) return !(a instanceof PyFloat && a.v !== a.v);
    if (isNum(a) && isNum(b)) return num(a) === num(b);
    if ((a instanceof PyTuple && b instanceof PyTuple) || (a instanceof PyList && b instanceof PyList)) {
      if (a.a.length !== b.a.length) return false;
      for (var i = 0; i < a.a.length; i++) if (!eq(a.a[i], b.a[i])) return false;
      return true;
    }
    if (a instanceof PyDict && b instanceof PyDict) {
      if (a.entries.length !== b.entries.length) return false;
      for (var di = 0; di < a.entries.length; di++) {
        var bv = dictGet(b, a.entries[di].k);
        if (bv === UNDEF || !eq(a.entries[di].v, bv)) return false;
      }
      return true;
    }
    if (a instanceof PyRange && b instanceof PyRange) return eq(new PyTuple(iterValues(a)), new PyTuple(iterValues(b)));
    return false;
  }
  function cmp3(a, b, op) {
    if (isNum(a) && isNum(b)) {
      var x = num(a), y = num(b);
      if (x !== x || y !== y) return NaN;
      return x < y ? -1 : x > y ? 1 : 0;
    }
    if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
    if ((a instanceof PyTuple && b instanceof PyTuple) || (a instanceof PyList && b instanceof PyList)) {
      var n = Math.min(a.a.length, b.a.length);
      for (var i = 0; i < n; i++) if (!eq(a.a[i], b.a[i])) return cmp3(a.a[i], b.a[i], op);
      return a.a.length < b.a.length ? -1 : a.a.length > b.a.length ? 1 : 0;
    }
    raise('TypeError', "'" + op + "' not supported between instances of '" + typeName(a) + "' and '" + typeName(b) + "'");
  }
  function contains(c, x) {
    if (typeof c === 'string') {
      if (typeof x !== 'string') raise('TypeError', "'in <string>' requires string as left operand, not " + typeName(x));
      return c.indexOf(x) >= 0;
    }
    if (c instanceof PyRange) {
      if (!isNum(x) || num(x) !== Math.floor(num(x))) return false;
      var v = num(x), off = v - c.start;
      return (c.step > 0 ? v >= c.start && v < c.stop : v <= c.start && v > c.stop) && off % c.step === 0;
    }
    if (c instanceof PyTuple || c instanceof PyList) {
      for (var i = 0; i < c.a.length; i++) if (eq(c.a[i], x)) return true;
      return false;
    }
    if (c instanceof PyDict) {
      if (S.mis['DI-1']) {
        for (var di = 0; di < c.entries.length; di++) if (eq(c.entries[di].k, x) || eq(c.entries[di].v, x)) return true;
        return false;
      }
      return dictFind(c, x) >= 0;
    }
    if (c instanceof PyDictView) {
      var dv = dictViewValues(c);
      for (var vi = 0; vi < dv.length; vi++) if (eq(dv[vi], x)) return true;
      return false;
    }
    if (c instanceof PyIter) { // consumes the iterator up to the match
      var y;
      while ((y = iterNext(c)) !== UNDEF) if (eq(y, x)) return true;
      return false;
    }
    raise('TypeError', "argument of type '" + typeName(c) + "' is not iterable");
  }
  function compareOp(op, a, b) {
    if (S.depth >= RECURSION_LIMIT - 1 && op !== 'is' && op !== 'is not') raise('RecursionError', 'maximum recursion depth exceeded in comparison');
    switch (op) {
      case '==': return eq(a, b);
      case '!=': return !eq(a, b);
      case 'in': return contains(b, a);
      case 'not in': return !contains(b, a);
      case 'is': return a === b;
      case 'is not': return a !== b;
    }
    var c = cmp3(a, b, op);
    switch (op) { case '<': return c < 0; case '<=': return c <= 0; case '>': return c > 0; default: return c >= 0; }
  }

  // ---------- indexing ----------
  function seqName(t) { return t === 'str' ? 'string' : t === 'range' ? 'range object' : t; }
  function normIndex(o, idx, assign) {
    var tn = typeName(o);
    if (!isIntLike(idx)) raise('TypeError', tn === 'str' ? 'string indices must be integers' : tn + ' indices must be integers or slices, not ' + typeName(idx));
    var n = lenOf(o), i = +idx;
    if (S.mis['ST-1']) { if (i > 0) i -= 1; else if (i === 0) i = n; } // 1-based belief: s[0] does not exist
    if (i < 0) i += n;
    if (i < 0 || i >= n) raise('IndexError', seqName(tn) + (assign ? ' assignment' : '') + ' index out of range');
    return i;
  }
  function getItem(o, idx) {
    if (o instanceof PyDict) {
      var dv = dictGet(o, idx);
      if (dv === UNDEF) raise('KeyError', repr(idx));
      return dv;
    }
    if (isSeq(o) || o instanceof PyRange) {
      var i = normIndex(o, idx, false);
      if (typeof o === 'string') return o.charAt(i);
      if (o instanceof PyRange) return o.start + i * o.step;
      return o.a[i];
    }
    raise('TypeError', "'" + typeName(o) + "' object is not subscriptable");
  }
  function sliceArg(v) {
    if (v === null || isIntLike(v)) return v === null ? null : +v;
    raise('TypeError', 'slice indices must be integers or None or have an __index__ method');
  }
  function sliceIdx(n, lo, hi, st) {
    var step = st === null ? 1 : st, lower, upper, start, stop, out = [], i;
    if (step === 0) raise('ValueError', 'slice step cannot be zero');
    if (step > 0) { lower = 0; upper = n; } else { lower = -1; upper = n - 1; }
    function clamp(v) { return v < 0 ? Math.max(v + n, lower) : Math.min(v, upper); }
    start = lo === null ? (step < 0 ? upper : lower) : clamp(lo);
    stop = hi === null ? (step < 0 ? lower : upper) : clamp(hi);
    if (hi !== null && S.mis['ST-3']) stop = Math.max(lower, Math.min(upper, stop + (step > 0 ? 1 : -1))); // inclusive end belief
    for (i = start; step > 0 ? i < stop : i > stop; i += step) out.push(i);
    return { idx: out, start: start, stop: stop, step: step };
  }
  function getSlice(o, lo, hi, st) {
    if (o instanceof PyDict) raise('TypeError', "unhashable type: 'slice'");
    lo = sliceArg(lo); hi = sliceArg(hi); st = sliceArg(st);
    if (!(isSeq(o) || o instanceof PyRange)) raise('TypeError', "'" + typeName(o) + "' object is not subscriptable");
    var r = sliceIdx(lenOf(o), lo, hi, st), i;
    if (o instanceof PyRange) return new PyRange(o.start + r.start * o.step, o.start + r.stop * o.step, r.step * o.step);
    if (typeof o === 'string') { var s = ''; for (i = 0; i < r.idx.length; i++) s += o.charAt(r.idx[i]); return s; }
    var out = [];
    for (i = 0; i < r.idx.length; i++) out.push(o.a[r.idx[i]]);
    return o instanceof PyTuple ? new PyTuple(out) : new PyList(out);
  }
  function setItem(o, idx, v) {
    if (o instanceof PyDict) { dictSet(o, idx, v); return; }
    if (o instanceof PyList) { o.a[normIndex(o, idx, true)] = v; return; }
    raise('TypeError', "'" + typeName(o) + "' object does not support item assignment");
  }

  // ---------- methods ----------
  function nargs(name, a, lo, hi) {
    if (a.length < lo || a.length > hi) {
      if (lo === hi) raise('TypeError', name + '() takes ' + (lo === 0 ? 'no arguments' : 'exactly one argument') + ' (' + a.length + ' given)');
      raise('TypeError', name + '() takes ' + (a.length < lo ? 'at least ' + lo : 'at most ' + hi) + ' argument' + ((a.length < lo ? lo : hi) === 1 ? '' : 's') + ' (' + a.length + ' given)');
    }
  }
  function isWs(c) { return /\s/.test(c); }
  function stripChars(s, chars, mode) {
    var inSet = chars === undefined || chars === null ? isWs : function (c) { return strArg(chars).indexOf(c) >= 0; };
    var i = 0, j = s.length;
    if (mode & 1) while (i < j && inSet(s.charAt(i))) i++;
    if (mode & 2) while (j > i && inSet(s.charAt(j - 1))) j--;
    return s.slice(i, j);
  }
  function cased(c) { return c.toLowerCase() !== c.toUpperCase(); }
  function caseTest(s, up) {
    var any = false;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (cased(c)) { any = true; if ((up ? c.toUpperCase() : c.toLowerCase()) !== c) return false; }
    }
    return any;
  }
  // start/end arguments adjusted like CPython: end is clamped to len, start may stay past the end
  function bounds(s, a, from) {
    var n = s.length, st = a.length > from && a[from] !== null ? intArg(a[from]) : 0, en = a.length > from + 1 && a[from + 1] !== null ? intArg(a[from + 1]) : n;
    if (st < 0) st = Math.max(0, st + n);
    if (en < 0) en = Math.max(0, en + n); else if (en > n) en = n;
    return [st, en];
  }
  function findIn(s, a, name, last) {
    nargs(name, a, 1, 3);
    var sub = strArg(a[0]), b = bounds(s, a, 1), r;
    if (b[1] - b[0] < sub.length) return -1;
    r = last ? s.slice(b[0], b[1]).lastIndexOf(sub) : s.slice(b[0], b[1]).indexOf(sub);
    return r < 0 ? -1 : r + b[0];
  }
  function rsplitWs(s, max) {
    var out = [], j = s.length;
    while (j > 0) {
      while (j > 0 && isWs(s.charAt(j - 1))) j--;
      if (j <= 0) break;
      if (max >= 0 && out.length === max) { out.push(s.slice(0, j)); break; }
      var i = j; while (i > 0 && !isWs(s.charAt(i - 1))) i--;
      out.push(s.slice(i, j)); j = i;
    }
    return out.reverse();
  }
  function splitArgs(name, a, kw) {
    if (a.length > 2) raise('TypeError', name + '() takes at most 2 arguments (' + a.length + ' given)');
    var sep = a.length ? a[0] : kw.sep !== undefined ? kw.sep : null, max = a.length > 1 ? intArg(a[1]) : kw.maxsplit !== undefined ? intArg(kw.maxsplit) : -1;
    if (sep !== null && strArg(sep) === '') raise('ValueError', 'empty separator');
    return { sep: sep, max: max };
  }
  function partition(s, a, last) {
    nargs(last ? 'rpartition' : 'partition', a, 1, 1);
    var sep = strArg(a[0]), k;
    if (sep === '') raise('ValueError', 'empty separator');
    k = last ? s.lastIndexOf(sep) : s.indexOf(sep);
    if (k < 0) return new PyTuple(last ? ['', '', s] : [s, '', '']);
    return new PyTuple([s.slice(0, k), sep, s.slice(k + sep.length)]);
  }
  function fillArg(a) {
    if (a.length < 2) return ' ';
    var f = a[1];
    if (typeof f !== 'string' || f.length !== 1) raise('TypeError', 'The fill character must be exactly one character long');
    return f;
  }
  function countSub(s, sub) {
    if (sub === '') return s.length + 1;
    var c = 0, i = s.indexOf(sub);
    while (i >= 0) { c++; i = s.indexOf(sub, i + sub.length); }
    return c;
  }
  function splitWs(s, max) {
    var out = [], i = 0, n = s.length;
    while (i < n) {
      while (i < n && isWs(s.charAt(i))) i++;
      if (i >= n) break;
      if (max >= 0 && out.length === max) { out.push(s.slice(i)); break; }
      var j = i; while (j < n && !isWs(s.charAt(j))) j++;
      out.push(s.slice(i, j)); i = j;
    }
    return out;
  }
  var STR_M = {
    upper: function (s, a) { nargs('upper', a, 0, 0); return s.toUpperCase(); },
    lower: function (s, a) { nargs('lower', a, 0, 0); return s.toLowerCase(); },
    swapcase: function (s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); } return o; },
    capitalize: function (s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); },
    title: function (s) {
      var o = '', prev = false;
      for (var i = 0; i < s.length; i++) { var c = s.charAt(i); o += prev ? c.toLowerCase() : c.toUpperCase(); prev = cased(c); }
      return o;
    },
    strip: function (s, a) { nargs('strip', a, 0, 1); return stripChars(s, a[0], 3); },
    lstrip: function (s, a) { nargs('lstrip', a, 0, 1); return stripChars(s, a[0], 1); },
    rstrip: function (s, a) { nargs('rstrip', a, 0, 1); return stripChars(s, a[0], 2); },
    replace: function (s, a) {
      nargs('replace', a, 2, 3);
      var o = strArg(a[0]), nw = strArg(a[1]), cnt = a.length > 2 ? intArg(a[2]) : -1, out = '', i = 0, done = 0, k;
      if (o === '') {
        for (k = 0; k <= s.length; k++) { if (cnt < 0 || done < cnt) { out += nw; done++; } if (k < s.length) out += s.charAt(k); }
        return out;
      }
      while (cnt < 0 || done < cnt) { k = s.indexOf(o, i); if (k < 0) break; out += s.slice(i, k) + nw; i = k + o.length; done++; }
      return out + s.slice(i);
    },
    find: function (s, a) { return findIn(s, a, 'find', false); },
    rfind: function (s, a) { return findIn(s, a, 'rfind', true); },
    index: function (s, a) { var r = findIn(s, a, 'index', false); if (r < 0) raise('ValueError', 'substring not found'); return r; },
    rindex: function (s, a) { var r = findIn(s, a, 'rindex', true); if (r < 0) raise('ValueError', 'substring not found'); return r; },
    count: function (s, a) {
      nargs('count', a, 1, 3);
      var b = bounds(s, a, 1), sub = strArg(a[0]);
      return b[1] - b[0] < sub.length ? 0 : countSub(s.slice(b[0], b[1]), sub);
    },
    startswith: function (s, a) {
      nargs('startswith', a, 1, 3);
      var b = bounds(s, a, 1), ps = a[0] instanceof PyTuple ? a[0].a : [a[0]];
      for (var i = 0; i < ps.length; i++) { var x = strArg(ps[i]); if (b[0] + x.length <= b[1] && s.substr(b[0], x.length) === x) return true; }
      return false;
    },
    endswith: function (s, a) {
      nargs('endswith', a, 1, 3);
      var b = bounds(s, a, 1), ps = a[0] instanceof PyTuple ? a[0].a : [a[0]];
      for (var i = 0; i < ps.length; i++) { var x = strArg(ps[i]); if (b[1] - x.length >= b[0] && s.slice(b[1] - x.length, b[1]) === x) return true; }
      return false;
    },
    split: function (s, a, kw) {
      var o = splitArgs('split', a, kw), sep = o.sep, max = o.max;
      if (sep === null) return new PyList(splitWs(s, max));
      var parts = s.split(sep);
      if (max >= 0 && parts.length > max + 1) parts = parts.slice(0, max).concat([parts.slice(max).join(sep)]);
      return new PyList(parts);
    },
    rsplit: function (s, a, kw) {
      var o = splitArgs('rsplit', a, kw), sep = o.sep, max = o.max;
      if (sep === null) return new PyList(rsplitWs(s, max));
      var parts = s.split(sep);
      if (max >= 0 && parts.length > max + 1) parts = [parts.slice(0, parts.length - max).join(sep)].concat(parts.slice(parts.length - max));
      return new PyList(parts);
    },
    splitlines: function (s, a, kw) {
      nargs('splitlines', a, 0, 1);
      var keep = a.length ? truthy(a[0]) : kw.keepends !== undefined && truthy(kw.keepends), out = [], last = 0, m;
      var re = /\r\n|[\n\r\x0b\x0c\x1c-\x1e\x85\u2028\u2029]/g;
      while ((m = re.exec(s))) { out.push(s.slice(last, keep ? m.index + m[0].length : m.index)); last = m.index + m[0].length; }
      if (last < s.length) out.push(s.slice(last));
      return new PyList(out);
    },
    partition: function (s, a) { return partition(s, a, false); },
    rpartition: function (s, a) { return partition(s, a, true); },
    casefold: function (s, a) { nargs('casefold', a, 0, 0); return s.toLowerCase(); },
    removeprefix: function (s, a) { nargs('removeprefix', a, 1, 1); var p = strArg(a[0]); return p && s.indexOf(p) === 0 ? s.slice(p.length) : s; },
    removesuffix: function (s, a) { nargs('removesuffix', a, 1, 1); var p = strArg(a[0]); return p && s.length >= p.length && s.slice(s.length - p.length) === p ? s.slice(0, s.length - p.length) : s; },
    istitle: function (s) {
      var any = false, prev = false;
      for (var i = 0; i < s.length; i++) {
        var c = s.charAt(i);
        if (cased(c)) { if ((prev ? c.toLowerCase() : c.toUpperCase()) !== c) return false; any = true; prev = true; } else prev = false;
      }
      return any;
    },
    isascii: function (s) { return /^[\x00-\x7f]*$/.test(s); },
    isidentifier: function (s) { return s.length > 0 && NAME_START.test(s.charAt(0)) && /^[A-Za-z0-9_\u00c0-\uffff]*$/.test(s.slice(1)); },
    join: function (s, a) {
      nargs('join', a, 1, 1);
      var items = iterValues(a[0]);
      for (var i = 0; i < items.length; i++) if (typeof items[i] !== 'string') raise('TypeError', 'sequence item ' + i + ': expected str instance, ' + typeName(items[i]) + ' found');
      return items.join(s);
    },
    isdigit: function (s) { return /^[0-9]+$/.test(s); },
    isnumeric: function (s) { return /^[0-9]+$/.test(s); },
    isdecimal: function (s) { return /^[0-9]+$/.test(s); },
    isalpha: function (s) { if (!s) return false; for (var i = 0; i < s.length; i++) if (!cased(s.charAt(i))) return false; return true; },
    isalnum: function (s) { if (!s) return false; for (var i = 0; i < s.length; i++) if (!cased(s.charAt(i)) && !/[0-9]/.test(s.charAt(i))) return false; return true; },
    isspace: function (s) { return /^\s+$/.test(s); },
    isupper: function (s) { return caseTest(s, true); },
    islower: function (s) { return caseTest(s, false); },
    zfill: function (s, a) {
      var w = intArg(a[0]), sg = s.charAt(0) === '-' || s.charAt(0) === '+' ? s.charAt(0) : '';
      return s.length >= w ? s : sg + rep('0', w - s.length) + s.slice(sg.length);
    },
    center: function (s, a) { // CPython puts the odd pad character on the left when the width is odd
      nargs('center', a, 1, 2);
      var w = intArg(a[0]), f = fillArg(a), marg = w - s.length, left;
      if (marg <= 0) return s;
      left = Math.floor(marg / 2) + (marg & w & 1);
      return rep(f, left) + s + rep(f, marg - left);
    },
    ljust: function (s, a) { nargs('ljust', a, 1, 2); return padField(s, '', fillArg(a), '<', intArg(a[0])); },
    rjust: function (s, a) { nargs('rjust', a, 1, 2); return padField(s, '', fillArg(a), '>', intArg(a[0])); },
    format: function (s, a, kw) { return strFormat(s, a, kw); }
  };
  // methods that accept keywords, with their keyword names ('' = any)
  var KW_METHODS = { split: wordSet('sep maxsplit'), rsplit: wordSet('sep maxsplit'), splitlines: wordSet('keepends'), format: null, sort: wordSet('key reverse'), update: null };
  // real attributes that the mini-interpreter does not implement (UnsupportedError instead of AttributeError)
  var KNOWN_ATTRS = {
    str: wordSet('encode expandtabs format_map isprintable maketrans translate'),
    int: wordSet('as_integer_ratio conjugate denominator from_bytes imag numerator real to_bytes'),
    float: wordSet('as_integer_ratio conjugate fromhex hex imag real'),
    math: wordSet('acosh asinh atanh cosh dist erf erfc expm1 frexp gamma ldexp lgamma log1p nextafter remainder sinh tanh ulp'),
    random: wordSet('betavariate expovariate gammavariate gauss getrandbits getstate lognormvariate normalvariate ' +
      'paretovariate randbytes setstate triangular vonmisesvariate weibullvariate SystemRandom Random')
  };
  KNOWN_ATTRS.bool = KNOWN_ATTRS.int;
  var NUM_M = {
    bit_length: function (x, a) { nargs('bit_length', a, 0, 0); x = Math.abs(+x); var b = 0; while (x >= 1) { x = Math.floor(x / 2); b++; } return b; },
    is_integer: function (x, a) { nargs('is_integer', a, 0, 0); return isFinite(x.v) && x.v === Math.floor(x.v); }
  };
  function seqIndex(arr, a, what) {
    nargs('index', a, 1, 3);
    var n = arr.length, st = a.length > 1 ? intArg(a[1]) : 0, en = a.length > 2 ? intArg(a[2]) : n;
    if (st < 0) st = Math.max(0, st + n);
    if (en < 0) en = Math.max(0, en + n); else if (en > n) en = n;
    for (var i = st; i < en; i++) if (eq(arr[i], a[0])) return i;
    raise('ValueError', what);
  }
  var TUP_M = {
    count: function (t, a) { nargs('count', a, 1, 1); var c = 0; for (var i = 0; i < t.a.length; i++) if (eq(t.a[i], a[0])) c++; return c; },
    index: function (t, a) { return seqIndex(t.a, a, 'tuple.index(x): x not in tuple'); }
  };
  var LIST_M = {
    count: TUP_M.count,
    index: function (l, a) { return seqIndex(l.a, a, repr(a[0]) + ' is not in list'); },
    append: function (l, a) { nargs('append', a, 1, 1); l.a.push(a[0]); return S.mis['LI-1'] ? l : null; },
    extend: function (l, a) { nargs('extend', a, 1, 1); pushAll(l.a, iterValues(a[0])); return S.mis['LI-1'] ? l : null; },
    insert: function (l, a) { nargs('insert', a, 2, 2); var i = intArg(a[0]), n = l.a.length; if (i < 0) i = Math.max(0, i + n); l.a.splice(Math.min(i, n), 0, a[1]); return S.mis['LI-1'] ? l : null; },
    pop: function (l, a) {
      nargs('pop', a, 0, 1);
      if (!l.a.length) raise('IndexError', 'pop from empty list');
      var i = a.length ? intArg(a[0]) : -1, n = l.a.length;
      if (i < 0) i += n;
      if (i < 0 || i >= n) raise('IndexError', 'pop index out of range');
      return l.a.splice(i, 1)[0];
    },
    remove: function (l, a) { nargs('remove', a, 1, 1); l.a.splice(seqIndex(l.a, [a[0]], 'list.remove(x): x not in list'), 1); return S.mis['LI-1'] ? l : null; },
    reverse: function (l, a) { nargs('reverse', a, 0, 0); l.a.reverse(); return S.mis['LI-1'] ? l : null; },
    sort: function (l, a, kw) { nargs('sort', a, 0, 0); l.a = sortValues(l.a, kw); return S.mis['LI-1'] ? l : null; },
    copy: function (l, a) { nargs('copy', a, 0, 0); return new PyList(l.a.slice()); },
    clear: function (l, a) { nargs('clear', a, 0, 0); l.a.length = 0; return null; }
  };
  var DICT_M = {
    copy: function (d, a) { nargs('copy', a, 0, 0); return new PyDict(d.entries.map(function (e) { return { k: e.k, v: e.v }; })); },
    clear: function (d, a) { nargs('clear', a, 0, 0); d.entries.length = 0; return null; },
    keys: function (d, a) { nargs('keys', a, 0, 0); return new PyDictView(d, 'dict_keys'); },
    values: function (d, a) { nargs('values', a, 0, 0); return new PyDictView(d, 'dict_values'); },
    items: function (d, a) { nargs('items', a, 0, 0); return new PyDictView(d, 'dict_items'); },
    get: function (d, a) {
      nargs('get', a, 1, 2);
      var def = a.length > 1 ? a[1] : null, v = dictGet(d, a[0]);
      if (v !== UNDEF) return v;
      if (S.mis['DI-2']) dictSet(d, a[0], def);
      return def;
    },
    setdefault: function (d, a) {
      nargs('setdefault', a, 1, 2);
      var def = a.length > 1 ? a[1] : null, v = dictGet(d, a[0]);
      if (v !== UNDEF) return v;
      dictSet(d, a[0], def);
      return def;
    },
    pop: function (d, a) {
      nargs('pop', a, 1, 2);
      var i = dictFind(d, a[0]);
      if (i >= 0) return d.entries.splice(i, 1)[0].v;
      if (a.length > 1) return a[1];
      raise('KeyError', repr(a[0]));
    },
    popitem: function (d, a) {
      nargs('popitem', a, 0, 0);
      if (!d.entries.length) raise('KeyError', "'popitem(): dictionary is empty'");
      var e = d.entries.pop();
      return new PyTuple([e.k, e.v]);
    },
    update: function (d, a, kw) {
      nargs('update', a, 0, 1);
      if (a.length) {
        var src = a[0];
        if (src instanceof PyDict) {
          for (var i = 0; i < src.entries.length; i++) dictSet(d, src.entries[i].k, src.entries[i].v);
        } else {
          var items = iterValues(src);
          for (var j = 0; j < items.length; j++) {
            var pair = unpack(items[j], 2, -1);
            dictSet(d, pair[0], pair[1]);
          }
        }
      }
      for (var k in kw) dictSet(d, k, kw[k]);
      return null;
    }
  };
  function sortValues(arr, kw) {
    var key = kw.key && kw.key !== null ? kw.key : null, rev = kw.reverse !== undefined && truthy(kw.reverse);
    var items = arr.map(function (v) { return { v: v, k: key ? callValue(key, [v], dict()) : v }; });
    function ms(xs) { // stable merge sort
      if (xs.length < 2) return xs;
      var mid = xs.length >> 1, l = ms(xs.slice(0, mid)), r = ms(xs.slice(mid)), out = [];
      while (l.length && r.length) {
        var takeR = rev ? compareOp('<', l[0].k, r[0].k) : compareOp('<', r[0].k, l[0].k);
        out.push(takeR ? r.shift() : l.shift());
      }
      return out.concat(l, r);
    }
    return ms(items).map(function (x) { return x.v; });
  }
  // ---------- virtual text files ----------
  function fileUse(f, need) {
    if (f.closed) raise('ValueError', 'I/O operation on closed file.');
    var m = f.mode;
    if (need === 'r' && !(m.indexOf('r') >= 0 || m.indexOf('+') >= 0)) raise('UnsupportedOperation', 'not readable');
    if (need === 'w' && !(m.indexOf('w') >= 0 || m.indexOf('a') >= 0 || m.indexOf('+') >= 0)) raise('UnsupportedOperation', 'not writable');
  }
  function fileReadLine(f) {
    fileUse(f, 'r');
    var d = f.rec.data, i = d.indexOf('\n', f.pos), end = i < 0 ? d.length : i + 1, s = d.slice(f.pos, end);
    f.pos = end;
    tick();
    return s;
  }
  function fileWrite(f, s) {
    if (f.closed) raise('ValueError', 'I/O operation on closed file.');
    if (typeof s !== 'string') raise('TypeError', 'write() argument must be str, not ' + typeName(s));
    fileUse(f, 'w');
    var d = f.rec.data;
    if (f.mode.indexOf('a') >= 0) f.pos = d.length;
    f.rec.data = d.slice(0, f.pos) + s + d.slice(f.pos + s.length);
    f.pos += s.length;
    if (f.rec.data.length > 200000) throw new PyErr('TimeoutError', 'ficheiro demasiado grande', S.line);
    return s.length;
  }
  var FILE_M = {
    read: function (f, a) {
      nargs('read', a, 0, 1);
      fileUse(f, 'r');
      var n = a.length && a[0] !== null ? intArg(a[0]) : -1, d = f.rec.data;
      var end = n < 0 ? d.length : Math.min(d.length, f.pos + n), s = d.slice(f.pos, end);
      f.pos = end;
      return s;
    },
    readline: function (f, a) { nargs('readline', a, 0, 0); return fileReadLine(f); },
    readlines: function (f, a) {
      nargs('readlines', a, 0, 0);
      var out = [], l;
      while ((l = fileReadLine(f)) !== '') out.push(l);
      return new PyList(out);
    },
    write: function (f, a) { nargs('write', a, 1, 1); return fileWrite(f, a[0]); },
    writelines: function (f, a) {
      nargs('writelines', a, 1, 1);
      var xs = iterValues(a[0]);
      for (var i = 0; i < xs.length; i++) fileWrite(f, xs[i]);
      return null;
    },
    seek: function (f, a) {
      nargs('seek', a, 1, 2);
      if (f.closed) raise('ValueError', 'I/O operation on closed file.');
      var n = intArg(a[0]), wh = a.length > 1 ? intArg(a[1]) : 0;
      if (wh === 2 && n === 0) n = f.rec.data.length;
      else if (wh !== 0) raise('UnsupportedOperation', "can't do nonzero cur-relative seeks");
      if (n < 0) raise('ValueError', 'negative seek position ' + n);
      f.pos = n; f.done = false;
      return n;
    },
    tell: function (f, a) { nargs('tell', a, 0, 0); if (f.closed) raise('ValueError', 'I/O operation on closed file.'); return f.pos; },
    close: function (f, a) { nargs('close', a, 0, 0); f.closed = true; return null; }
  };
  function getAttr(o, name) {
    var table = null, tn = typeName(o);
    if (o instanceof PyFile) {
      if (name === 'closed') return o.closed;
      if (name === 'name') return o.fname;
      if (name === 'mode') return o.mode;
      table = FILE_M;
    }
    else if (typeof o === 'string') table = STR_M;
    else if (o instanceof PyTuple) table = TUP_M;
    else if (o instanceof PyList) table = LIST_M;
    else if (o instanceof PyDict) table = DICT_M;
    else if (o === BUILTINS.dict && name === 'fromkeys') {
      return new PyBuiltin('fromkeys', function (a) {
        nargs('fromkeys', a, 1, 2);
        var ks = iterValues(a[0]), val = a.length > 1 ? a[1] : null, d = new PyDict([]);
        for (var i = 0; i < ks.length; i++) dictSet(d, ks[i], val);
        return d;
      });
    }
    else if (o instanceof PyModule) {
      if (own(o.attrs, name)) return o.attrs[name];
      if (own(KNOWN_ATTRS, o.name) && KNOWN_ATTRS[o.name][name]) throw unsupported(o.name + '.' + name);
      raise('AttributeError', "module '" + o.name + "' has no attribute '" + name + "'");
    }
    else if ((isIntLike(o) && name === 'bit_length') || (o instanceof PyFloat && name === 'is_integer')) table = NUM_M;
    if (table && own(table, name)) return new PyMethod(o, name, table[name]);
    if (name === '__name__' && (o instanceof PyBuiltin || o instanceof PyFunc)) return o.name;
    if (/^__.*__$/.test(name) || (o instanceof PyBuiltin && o.isType) || o instanceof PyExc || (own(KNOWN_ATTRS, tn) && KNOWN_ATTRS[tn][name])) throw unsupported("o atributo '" + name + "'");
    raise('AttributeError', "'" + tn + "' object has no attribute '" + name + "'");
  }

  // ---------- builtins ----------
  var BUILTINS = dict();
  function bi(name, fn, isType, kwOk) { BUILTINS[name] = new PyBuiltin(name, fn, isType, kwOk); return BUILTINS[name]; }
  function write(s) {
    S.out.push(s); S.outLen += s.length;
    if (S.outLen > 200000) throw new PyErr('TimeoutError', 'output demasiado longo', S.line);
  }
  function optStr(v, what) {
    if (v === null) return null;
    if (typeof v !== 'string') raise('TypeError', what + ' must be None or a string, not ' + typeName(v));
    return v;
  }
  bi('print', function (a, kw) {
    var sep = ' ', end = '\n', k, parts = [], file = null;
    for (k in kw) {
      if (k === 'sep') { sep = optStr(kw.sep, 'sep'); if (sep === null) sep = ' '; }
      else if (k === 'end') { end = optStr(kw.end, 'end'); if (end === null) end = '\n'; }
      else if (k === 'file') {
        if (kw.file !== null && !(kw.file instanceof PyFile)) raise('AttributeError', "'" + typeName(kw.file) + "' object has no attribute 'write'");
        file = kw.file;
      }
      else if (k !== 'flush') raise('TypeError', "'" + k + "' is an invalid keyword argument for print()");
    }
    for (var i = 0; i < a.length; i++) parts.push(str(a[i]));
    var text = parts.join(sep);
    if (file) { fileWrite(file, text + end); return null; }
    write(text + end);
    if (S.frame) S.frame.lastPrint = a.length === 1 ? a[0] : text;
    return null;
  }, false, true);
  bi('open', function (a, kw) {
    if (a.length < 1 || a.length > 2) raise('TypeError', 'open() takes 1 or 2 positional arguments here');
    var name = a[0], mode = a.length > 1 ? a[1] : kw.mode !== undefined ? kw.mode : 'r';
    if (typeof name !== 'string') raise('TypeError', 'expected str, bytes or os.PathLike object, not ' + typeName(name));
    if (typeof mode !== 'string') raise('TypeError', 'open() argument \'mode\' must be str, not ' + typeName(mode));
    var m = mode.replace('t', '');
    if (!/^(r|w|a|x)\+?$/.test(m)) raise('ValueError', "invalid mode: '" + mode + "'");
    var rec = own(S.files, name) ? S.files[name] : null;
    if (!rec && (m.charAt(0) === 'r')) raise('FileNotFoundError', "[Errno 2] No such file or directory: '" + name + "'");
    if (rec && m.charAt(0) === 'x') raise('FileExistsError', "[Errno 17] File exists: '" + name + "'");
    if (!rec) rec = S.files[name] = { data: '' };
    if (m.charAt(0) === 'w') rec.data = '';
    var f = new PyFile(name, mode, rec);
    if (m.charAt(0) === 'a') f.pos = rec.data.length;
    return f;
  }, false, 'mode encoding newline');
  var INT_RE = /^[-+]?\d+(?:_\d+)*$/;
  var FLOAT_RE = /^[-+]?(?:\d+(?:_\d+)*\.?(?:\d+(?:_\d+)*)?|\.\d+(?:_\d+)*)(?:[eE][-+]?\d+(?:_\d+)*)?$/;
  bi('input', function (a) {
    if (a.length > 1) raise('TypeError', 'input expected at most 1 argument, got ' + a.length);
    if (a.length) write(str(a[0]));
    if (S.inPos >= S.inputs.length) raise('EOFError', 'EOF when reading a line');
    var v = String(S.inputs[S.inPos++]);
    if (S.mis['TY-1']) { // numeric text comes back as a number
      var t = trim(v);
      if (INT_RE.test(t)) return chkInt(parseInt(t.replace(/_/g, ''), 10));
      if (FLOAT_RE.test(t)) return F(parseFloat(t.replace(/_/g, '')));
    }
    return v;
  });
  bi('len', function (a) { nargs('len', a, 1, 1); return lenOf(a[0]); });
  bi('range', function (a) {
    if (a.length < 1) raise('TypeError', 'range expected 1 argument, got 0');
    if (a.length > 3) raise('TypeError', 'range expected at most 3 arguments, got ' + a.length);
    var v = a.map(intArg), start = 0, stop, step = 1;
    if (v.length === 1) stop = v[0]; else { start = v[0]; stop = v[1]; if (v.length === 3) step = v[2]; }
    if (step === 0) raise('ValueError', 'range() arg 3 must not be zero');
    if (S.mis['RG-1']) stop += step > 0 ? 1 : -1;
    return new PyRange(start, stop, step);
  }, true);
  function parseIntStr(s, base) {
    var t = trim(s).replace(/(\d)_(?=\d)/g, '$1'), sg = 1, ok = t.length > 0, i;
    if (/^[-+]/.test(t)) { if (t.charAt(0) === '-') sg = -1; t = t.slice(1); }
    if (base === 16) t = t.replace(/^0[xX]/, ''); else if (base === 8) t = t.replace(/^0[oO]/, ''); else if (base === 2) t = t.replace(/^0[bB]/, '');
    if (!t) ok = false;
    for (i = 0; i < t.length && ok; i++) { var d = parseInt(t.charAt(i), 36); if (!(d < base)) ok = false; }
    if (!ok) raise('ValueError', 'invalid literal for int() with base ' + base + ': ' + strRepr(s));
    return chkInt(sg * parseInt(t, base));
  }
  bi('int', function (a, kw) {
    if (!a.length) return 0;
    var x = a[0], base = a.length > 1 ? a[1] : kw.base !== undefined ? kw.base : null;
    if (base !== null) {
      if (typeof x !== 'string') raise('TypeError', "int() can't convert non-string with explicit base");
      return parseIntStr(x, intArg(base));
    }
    if (typeof x === 'number') return x;
    if (typeof x === 'boolean') return x ? 1 : 0;
    if (x instanceof PyFloat) {
      if (x.v !== x.v) raise('ValueError', 'cannot convert float NaN to integer');
      if (!isFinite(x.v)) raise('OverflowError', 'cannot convert float infinity to integer');
      if (S.mis['TY-2']) return chkInt(x.v < 0 ? -Math.floor(-x.v + 0.5) : Math.floor(x.v + 0.5)); // int() rounds belief
      return chkInt(trunc(x.v));
    }
    if (typeof x === 'string') return parseIntStr(x, 10);
    raise('TypeError', "int() argument must be a string, a bytes-like object or a number, not '" + typeName(x) + "'");
  }, true, 'base');
  bi('float', function (a) {
    if (!a.length) return F(0);
    var x = a[0];
    if (x instanceof PyFloat) return x;
    if (isIntLike(x)) return F(+x);
    if (typeof x === 'string') {
      var t = trim(x), low = t.toLowerCase();
      if (FLOAT_RE.test(t)) return F(parseFloat(t.replace(/_/g, '')));
      if (/^[-+]?(?:inf|infinity)$/.test(low)) return F(low.charAt(0) === '-' ? -Infinity : Infinity);
      if (/^[-+]?nan$/.test(low)) return F(NaN);
      raise('ValueError', 'could not convert string to float: ' + strRepr(x));
    }
    raise('TypeError', "float() argument must be a string or a number, not '" + typeName(x) + "'");
  }, true);
  bi('str', function (a) { return a.length ? str(a[0]) : ''; }, true);
  bi('bool', function (a) { return a.length ? truthy(a[0]) : false; }, true);
  bi('tuple', function (a) { if (!a.length) return new PyTuple([]); return a[0] instanceof PyTuple ? a[0] : new PyTuple(iterValues(a[0])); }, true);
  bi('list', function (a) { return new PyList(a.length ? iterValues(a[0]) : []); }, true);
  bi('dict', function (a, kw) {
    if (a.length > 1) raise('TypeError', 'dict expected at most 1 argument, got ' + a.length);
    var d = new PyDict([]);
    if (a.length || kw) DICT_M.update(d, a, kw || dict());
    return d;
  }, true, true);
  bi('id', function (a) {
    nargs('id', a, 1, 1);
    var v = a[0];
    if (v !== null && typeof v === 'object') {
      if (!v._id) { S.nextId += 64; v._id = S.nextId; }
      return v._id;
    }
    var pk = typeof v + ':' + String(v);
    if (!S.primIds[pk]) { S.nextId += 64; S.primIds[pk] = S.nextId; }
    return S.primIds[pk];
  });
  var TYPES = dict();
  function typeOf(v) {
    var n = typeName(v);
    if (n in BUILTINS && BUILTINS[n].isType) return BUILTINS[n];
    if (!TYPES[n]) TYPES[n] = new PyBuiltin(n, function () { raise('TypeError', "cannot create '" + n + "' instances"); }, true);
    return TYPES[n];
  }
  bi('type', function (a) { if (a.length !== 1) throw unsupported('type() com 3 argumentos'); return typeOf(a[0]); }, true);
  bi('abs', function (a) {
    nargs('abs', a, 1, 1);
    var x = a[0];
    if (x instanceof PyFloat) return F(Math.abs(x.v));
    if (isIntLike(x)) return Math.abs(+x);
    raise('TypeError', "bad operand type for abs(): '" + typeName(x) + "'");
  });
  function roundHalfEven(v) { var f = Math.floor(v), d = v - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1); }
  bi('round', function (a, kw) {
    var x = a[0], nd = a.length > 1 ? a[1] : kw.ndigits !== undefined ? kw.ndigits : null;
    if (!a.length) raise('TypeError', "round() missing required argument 'number' (pos 1)");
    if (!isNum(x)) raise('TypeError', 'type ' + typeName(x) + " doesn't define __round__ method");
    if (nd === null) {
      if (!(x instanceof PyFloat)) return +x;
      if (x.v !== x.v) raise('ValueError', 'cannot convert float NaN to integer');
      if (!isFinite(x.v)) raise('OverflowError', 'cannot convert float infinity to integer');
      return chkInt(roundHalfEven(x.v));
    }
    nd = intArg(nd);
    if (!(x instanceof PyFloat)) {
      x = +x;
      if (nd >= 0) return x;
      var p = Math.pow(10, -nd);
      return chkInt(roundHalfEven(x / p) * p);
    }
    var v = x.v;
    if (!isFinite(v) || v === 0) return x;
    var r = exactDigits(Math.abs(v)), rr = roundAt(r.D, r.E, r.E + nd), res = rr.D ? parseFloat('0.' + rr.D + 'e' + rr.E) : 0;
    return F(v < 0 ? -res : res);
  }, false, 'ndigits');
  function minmax(name, gt) {
    return function (a, kw) {
      if (!a.length) raise('TypeError', name + ' expected 1 argument, got 0');
      var items = a.length === 1 ? iterValues(a[0]) : a, key = kw.key && kw.key !== null ? kw.key : null;
      if ('default' in kw && a.length > 1) raise('TypeError', 'Cannot specify a default for ' + name + '() with multiple positional arguments');
      if (!items.length) { if ('default' in kw) return kw['default']; raise('ValueError', name + '() arg is an empty sequence'); }
      var best = items[0], bk = key ? callValue(key, [best], dict()) : best;
      for (var i = 1; i < items.length; i++) {
        var k = key ? callValue(key, [items[i]], dict()) : items[i];
        if (compareOp(gt ? '>' : '<', k, bk)) { best = items[i]; bk = k; }
      }
      return best;
    };
  }
  bi('max', minmax('max', true), false, 'key default');
  bi('min', minmax('min', false), false, 'key default');
  bi('sum', function (a, kw) {
    var acc = a.length > 1 ? a[1] : kw.start !== undefined ? kw.start : 0;
    if (typeof acc === 'string') raise('TypeError', "sum() can't sum strings [use ''.join(seq) instead]");
    var items = iterValues(a[0]);
    for (var i = 0; i < items.length; i++) acc = binop('+', acc, items[i]);
    return acc;
  }, false, 'start');
  bi('ord', function (a) {
    nargs('ord', a, 1, 1);
    if (typeof a[0] !== 'string') raise('TypeError', 'ord() expected string of length 1, but ' + typeName(a[0]) + ' found');
    if (a[0].length !== 1) raise('TypeError', 'ord() expected a character, but string of length ' + a[0].length + ' found');
    return a[0].charCodeAt(0);
  });
  bi('chr', function (a) {
    nargs('chr', a, 1, 1);
    var i = intArg(a[0]);
    if (i < 0 || i > 0x10ffff) raise('ValueError', 'chr() arg not in range(0x110000)');
    if (i > 0xffff) throw unsupported('caracteres fora do BMP');
    return String.fromCharCode(i);
  });
  BUILTINS.sorted = new PyBuiltin('sorted', function (a, kw) { nargs('sorted', a, 1, 1); return new PyList(sortValues(iterValues(a[0]), kw)); }, false, 'key reverse');
  BUILTINS.sorted.kwErr = 'sort';
  // lazy iterators (resumable after break, see changes to the underlying list like CPython)
  bi('reversed', function (a) {
    nargs('reversed', a, 1, 1);
    var o = a[0], i;
    if (!isSeq(o) && !(o instanceof PyRange)) raise('TypeError', "'" + typeName(o) + "' object is not reversible");
    i = lenOf(o) - 1;
    return new PyIter(o instanceof PyList ? 'list_reverseiterator' : o instanceof PyRange ? 'range_iterator' : 'reversed', function () {
      if (i >= 0 && i < lenOf(o)) return rawItem(o, i--);
      i = -1;
      return UNDEF;
    });
  }, true);
  bi('enumerate', function (a, kw) {
    if (!a.length) raise('TypeError', "enumerate() missing required argument 'iterable' (pos 1)");
    var it = getIter(a[0]), k = a.length > 1 ? intArg(a[1]) : kw.start !== undefined ? intArg(kw.start) : 0;
    return new PyIter('enumerate', function () { var v = iterNext(it); return v === UNDEF ? UNDEF : new PyTuple([k++, v]); });
  }, true, 'start');
  bi('zip', function (a) {
    var its = [], i;
    for (i = 0; i < a.length; i++) { if (!iterable(a[i])) raise('TypeError', 'zip argument #' + (i + 1) + ' must support iteration'); its.push(getIter(a[i])); }
    return new PyIter('zip', function () {
      if (!its.length) return UNDEF;
      var row = [];
      for (var j = 0; j < its.length; j++) { var v = iterNext(its[j]); if (v === UNDEF) return UNDEF; row.push(v); }
      return new PyTuple(row);
    });
  }, true);
  bi('map', function (a) {
    if (a.length < 2) raise('TypeError', 'map() must have at least two arguments.');
    var f = a[0], its = a.slice(1).map(getIter);
    return new PyIter('map', function () {
      var args = [];
      for (var j = 0; j < its.length; j++) { var v = iterNext(its[j]); if (v === UNDEF) return UNDEF; args.push(v); }
      return callValue(f, args, dict());
    });
  }, true);
  bi('filter', function (a) {
    if (a.length !== 2) raise('TypeError', 'filter expected 2 arguments, got ' + a.length);
    var f = a[0], it = getIter(a[1]);
    return new PyIter('filter', function () {
      var v;
      while ((v = iterNext(it)) !== UNDEF) if (truthy(f === null ? v : callValue(f, [v], dict()))) return v;
      return UNDEF;
    });
  }, true);
  bi('iter', function (a) {
    if (a.length === 2) throw unsupported('iter() com 2 argumentos');
    nargs('iter', a, 1, 1);
    return getIter(a[0]);
  });
  bi('next', function (a) {
    nargs('next', a, 1, 2);
    if (!(a[0] instanceof PyIter)) raise('TypeError', "'" + typeName(a[0]) + "' object is not an iterator");
    var v = iterNext(a[0]);
    if (v !== UNDEF) return v;
    if (a.length > 1) return a[1];
    raise('StopIteration', '');
  });
  bi('callable', function (a) { nargs('callable', a, 1, 1); var f = a[0]; return f instanceof PyFunc || f instanceof PyBuiltin || f instanceof PyMethod; });
  bi('isinstance', function (a) {
    nargs('isinstance', a, 2, 2);
    var ts = a[1] instanceof PyTuple ? a[1].a : [a[1]], tn = typeName(a[0]);
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      if (!(t instanceof PyBuiltin) || !t.isType) raise('TypeError', 'isinstance() arg 2 must be a type or tuple of types');
      if (t.name === tn || (t.name === 'int' && tn === 'bool') || (t.exc && isSubExc(tn, t.name))) return true;
    }
    return false;
  });
  bi('pow', function (a) {
    nargs('pow', a, 2, 3);
    if (a.length === 3 && a[2] !== null) {
      var b = intArg(a[0]), e = intArg(a[1]), m = intArg(a[2]), r = 1;
      if (m === 0) raise('ValueError', 'pow() 3rd argument cannot be 0');
      if (Math.abs(m) > 94906265) throw unsupported('pow() com módulo grande');
      b = intMod(b, m);
      while (e > 0) { if (e % 2) r = intMod(r * b, m); b = intMod(b * b, m); e = Math.floor(e / 2); }
      return intMod(r, m);
    }
    return binop('**', a[0], a[1]);
  });
  bi('divmod', function (a) { nargs('divmod', a, 2, 2); return new PyTuple([binop('//', a[0], a[1]), binop('%', a[0], a[1])]); });
  bi('any', function (a) { nargs('any', a, 1, 1); var it = getIter(a[0]), v; while ((v = iterNext(it)) !== UNDEF) if (truthy(v)) return true; return false; });
  bi('all', function (a) { nargs('all', a, 1, 1); var it = getIter(a[0]), v; while ((v = iterNext(it)) !== UNDEF) if (!truthy(v)) return false; return true; });
  bi('repr', function (a) { nargs('repr', a, 1, 1); return repr(a[0]); });
  bi('format', function (a) { nargs('format', a, 1, 2); return formatValue(a[0], a.length > 1 ? strArg(a[1]) : ''); });
  bi('hex', function (a) { var x = intArg(a[0]); return (x < 0 ? '-0x' : '0x') + Math.abs(x).toString(16); });
  bi('bin', function (a) { var x = intArg(a[0]); return (x < 0 ? '-0b' : '0b') + Math.abs(x).toString(2); });
  bi('oct', function (a) { nargs('oct', a, 1, 1); var x = intArg(a[0]); return (x < 0 ? '-0o' : '0o') + Math.abs(x).toString(8); });
  // real Python builtins outside the subset: using them gives UnsupportedError, never a NameError
  var PY_ONLY = wordSet('set frozenset hash exit quit help hasattr getattr setattr delattr vars dir globals locals ' +
    'object property staticmethod classmethod super issubclass memoryview bytes bytearray complex slice compile eval ' +
    'exec breakpoint ascii __import__ NotImplemented Ellipsis copyright credits license __build_class__ __debug__ __doc__ ' +
    '__file__ __spec__ __loader__ __package__ __builtins__ __annotations__ aiter anext SystemExit GeneratorExit ' +
    'IOError EnvironmentError PermissionError IsADirectoryError NotADirectoryError TimeoutError ' +
    'ConnectionError BrokenPipeError ConnectionAbortedError ConnectionRefusedError ConnectionResetError ChildProcessError ' +
    'ProcessLookupError InterruptedError BlockingIOError FloatingPointError BufferError ReferenceError SyntaxError ' +
    'IndentationError TabError SystemError UnicodeError UnicodeDecodeError UnicodeEncodeError UnicodeTranslateError ' +
    'StopAsyncIteration Warning UserWarning DeprecationWarning PendingDeprecationWarning SyntaxWarning RuntimeWarning ' +
    'FutureWarning ImportWarning UnicodeWarning BytesWarning ResourceWarning');
  Object.keys(EXC_PARENT).concat(['BaseException']).forEach(function (n) {
    var t = bi(n, function (a) { // str(KeyError(k)) is repr(k)
      return new PyExc(n, a.length === 0 ? '' : a.length === 1 ? (n === 'KeyError' ? repr(a[0]) : str(a[0])) : repr(new PyTuple(a)));
    }, true);
    t.exc = true;
  });

  // ---------- modules ----------
  function realArg(v) {
    if (isNum(v)) return num(v);
    raise('TypeError', 'must be real number, not ' + typeName(v));
  }
  function mfn(name, fn) { return new PyBuiltin(name, fn); }
  function domain(cond) { if (cond) raise('ValueError', 'math domain error'); }
  function toIntF(name, f) {
    return mfn(name, function (a) {
      nargs(name, a, 1, 1);
      if (isIntLike(a[0])) return +a[0];
      var x = realArg(a[0]);
      if (x !== x) raise('ValueError', 'cannot convert float NaN to integer');
      if (!isFinite(x)) raise('OverflowError', 'cannot convert float infinity to integer');
      return chkInt(f(x));
    });
  }
  function f1(name, f, bad) {
    return mfn(name, function (a) { nargs(name, a, 1, 1); var x = realArg(a[0]); domain(bad && bad(x)); return F(f(x)); });
  }
  function logB(x, b) { // exact for powers of the base
    var r = Math.log(x) / Math.log(b), k = Math.round(r);
    return Math.pow(b, k) === x ? k : r;
  }
  function makeMath() {
    var m = dict();
    m.pi = F(Math.PI); m.e = F(Math.E); m.tau = F(2 * Math.PI); m.inf = F(Infinity); m.nan = F(NaN);
    m.sqrt = f1('sqrt', Math.sqrt, function (x) { return x < 0; });
    m.exp = f1('exp', Math.exp);
    m.sin = f1('sin', Math.sin); m.cos = f1('cos', Math.cos); m.tan = f1('tan', Math.tan);
    m.asin = f1('asin', Math.asin, function (x) { return x < -1 || x > 1; });
    m.acos = f1('acos', Math.acos, function (x) { return x < -1 || x > 1; });
    m.atan = f1('atan', Math.atan);
    m.fabs = f1('fabs', Math.abs);
    m.radians = f1('radians', function (x) { return x * Math.PI / 180; });
    m.degrees = f1('degrees', function (x) { return x * 180 / Math.PI; });
    m.log10 = f1('log10', function (x) { return logB(x, 10); }, function (x) { return x <= 0; });
    m.log2 = f1('log2', function (x) { return logB(x, 2); }, function (x) { return x <= 0; });
    m.log = mfn('log', function (a) {
      nargs('log', a, 1, 2);
      var x = realArg(a[0]); domain(x <= 0);
      if (a.length === 1) return F(Math.log(x));
      var b = realArg(a[1]); domain(b <= 0);
      if (b === 1) raise('ZeroDivisionError', 'float division by zero');
      return F(Math.log(x) / Math.log(b));
    });
    m.floor = toIntF('floor', Math.floor);
    m.ceil = toIntF('ceil', Math.ceil);
    m.trunc = toIntF('trunc', trunc);
    m.pow = mfn('pow', function (a) {
      nargs('pow', a, 2, 2);
      var x = realArg(a[0]), y = realArg(a[1]);
      domain((x < 0 && y !== Math.floor(y) && isFinite(y)) || (x === 0 && y < 0));
      var r = Math.pow(x, y);
      if (!isFinite(r) && isFinite(x) && isFinite(y)) raise('OverflowError', 'math range error');
      return F(r);
    });
    m.hypot = mfn('hypot', function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += realArg(a[i]) * realArg(a[i]); return F(Math.sqrt(s)); });
    m.factorial = mfn('factorial', function (a) {
      nargs('factorial', a, 1, 1);
      var n = a[0] instanceof PyFloat && a[0].v === Math.floor(a[0].v) ? a[0].v : intArg(a[0]), r = 1;
      if (n < 0) raise('ValueError', 'factorial() not defined for negative values');
      for (var i = 2; i <= n; i++) r = chkInt(r * i);
      return r;
    });
    m.gcd = mfn('gcd', function (a) {
      var g = 0;
      for (var i = 0; i < a.length; i++) { var b = Math.abs(intArg(a[i])); while (b) { var t = g % b; g = b; b = t; } }
      return g;
    });
    m.isqrt = mfn('isqrt', function (a) { var n = intArg(a[0]); if (n < 0) raise('ValueError', 'isqrt() argument must be nonnegative'); var r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; });
    m.lcm = mfn('lcm', function (a) {
      var l = 1;
      for (var i = 0; i < a.length; i++) {
        var b = Math.abs(intArg(a[i])), g = l, t, c = b;
        if (!b) return 0;
        while (c) { t = g % c; g = c; c = t; }
        l = chkInt(l / g * b);
      }
      return l;
    });
    m.comb = mfn('comb', function (a) {
      nargs('comb', a, 2, 2);
      var n = intArg(a[0]), k = intArg(a[1]), r = 1;
      if (n < 0) raise('ValueError', 'n must be a non-negative integer');
      if (k < 0) raise('ValueError', 'k must be a non-negative integer');
      if (k > n) return 0;
      if (k > n - k) k = n - k;
      for (var i = 1; i <= k; i++) r = chkInt(r * (n - k + i)) / i;
      return r;
    });
    m.perm = mfn('perm', function (a) {
      nargs('perm', a, 1, 2);
      var n = intArg(a[0]), k = a.length > 1 && a[1] !== null ? intArg(a[1]) : n, r = 1;
      if (n < 0) raise('ValueError', 'n must be a non-negative integer');
      if (k < 0) raise('ValueError', 'k must be a non-negative integer');
      if (k > n) return 0;
      for (var i = 0; i < k; i++) r = chkInt(r * (n - i));
      return r;
    });
    m.prod = new PyBuiltin('prod', function (a, kw) {
      nargs('prod', a, 1, 1);
      var acc = kw.start !== undefined ? kw.start : 1, items = iterValues(a[0]);
      for (var i = 0; i < items.length; i++) acc = binop('*', acc, items[i]);
      return acc;
    }, false, 'start');
    m.fsum = mfn('fsum', function (a) { nargs('fsum', a, 1, 1); return F(fsum(iterValues(a[0]).map(realArg))); });
    m.isclose = new PyBuiltin('isclose', function (a, kw) {
      if (a.length !== 2) raise('TypeError', 'isclose() takes exactly 2 positional arguments (' + a.length + ' given)');
      var x = realArg(a[0]), y = realArg(a[1]), rt = kw.rel_tol !== undefined ? realArg(kw.rel_tol) : 1e-9, at = kw.abs_tol !== undefined ? realArg(kw.abs_tol) : 0;
      if (rt < 0 || at < 0) raise('ValueError', 'tolerances must be non-negative');
      if (x === y) return true;
      if (!isFinite(x) || !isFinite(y)) return false;
      var d = Math.abs(y - x);
      return d <= Math.abs(rt * y) || d <= Math.abs(rt * x) || d <= at;
    }, false, 'rel_tol abs_tol');
    m.copysign = mfn('copysign', function (a) {
      nargs('copysign', a, 2, 2);
      var x = Math.abs(realArg(a[0])), y = realArg(a[1]);
      return F(y < 0 || (y === 0 && 1 / y < 0) ? -x : x);
    });
    m.fmod = mfn('fmod', function (a) {
      nargs('fmod', a, 2, 2);
      var x = realArg(a[0]), y = realArg(a[1]);
      domain(y === 0 || !isFinite(x));
      return F(x % y);
    });
    m.atan2 = mfn('atan2', function (a) { nargs('atan2', a, 2, 2); return F(Math.atan2(realArg(a[0]), realArg(a[1]))); });
    m.isfinite = mfn('isfinite', function (a) { nargs('isfinite', a, 1, 1); return isFinite(realArg(a[0])); });
    m.isinf = mfn('isinf', function (a) { nargs('isinf', a, 1, 1); var x = realArg(a[0]); return x === Infinity || x === -Infinity; });
    m.isnan = mfn('isnan', function (a) { nargs('isnan', a, 1, 1); var x = realArg(a[0]); return x !== x; });
    m.modf = mfn('modf', function (a) {
      nargs('modf', a, 1, 1);
      var x = realArg(a[0]), ip = isFinite(x) ? trunc(x) : x, fp = isFinite(x) ? x - ip : 0;
      if (fp === 0 && (x < 0 || 1 / x < 0)) fp = -0;
      return new PyTuple([F(fp), F(ip)]);
    });
    return new PyModule('math', m);
  }
  function fsum(xs) { // Shewchuk's exact summation, rounded like CPython's math.fsum
    var p = [], i, j, x, y, t, hi, lo = 0, plain = 0;
    for (i = 0; i < xs.length; i++) plain += xs[i];
    if (!isFinite(plain)) {
      for (i = 0; i < xs.length; i++) if (!isFinite(xs[i])) return plain;
      raise('OverflowError', 'intermediate overflow in fsum');
    }
    for (i = 0; i < xs.length; i++) {
      x = xs[i]; var k = 0;
      for (j = 0; j < p.length; j++) {
        y = p[j];
        if (Math.abs(x) < Math.abs(y)) { t = x; x = y; y = t; }
        hi = x + y; lo = y - (hi - x);
        if (lo) p[k++] = lo;
        x = hi;
      }
      p.length = k; p.push(x);
    }
    var n = p.length;
    if (!n) return 0;
    hi = p[--n];
    while (n > 0) {
      x = hi; y = p[--n]; hi = x + y; lo = y - (hi - x);
      if (lo) break;
    }
    if (n > 0 && ((lo < 0 && p[n - 1] < 0) || (lo > 0 && p[n - 1] > 0))) {
      y = lo * 2; x = hi + y;
      if (y === x - hi) hi = x;
    }
    return hi;
  }
  function lcg(seed) {
    var s = Math.abs(Math.floor(seed)) % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }
  function makeRandom() {
    var m = dict();
    function rnd() { var r = +S.rnd(); return r >= 1 ? 0.9999999999999999 : r >= 0 ? r : 0; } // also maps NaN to 0
    function rint(v, what) { // randrange() accepts integral floats (3.9) and rejects the others with ValueError
      if (v instanceof PyFloat) { if (v.v !== Math.floor(v.v)) raise('ValueError', 'non-integer ' + what + ' for randrange()'); return v.v; }
      return intArg(v);
    }
    function randrange(a, b, st) {
      var span = rangeLen(new PyRange(a, b, st));
      if (span <= 0) raise('ValueError', 'empty range for randrange() (' + a + ', ' + b + ', ' + (b - a) + ')');
      return a + st * Math.floor(rnd() * span);
    }
    m.randint = mfn('randint', function (a) {
      nargs('randint', a, 2, 2);
      var lo = rint(a[0], 'arg 1'), hi = rint(binop('+', a[1], 1), 'stop');
      if (S.mis['MO-3'] && hi - 1 > lo) hi -= 1; // end excluded, like range
      return randrange(lo, hi, 1);
    });
    m.randrange = mfn('randrange', function (a) {
      nargs('randrange', a, 1, 3);
      if (a.length === 1) return randrange(0, rint(a[0], 'arg 1'), 1);
      return randrange(rint(a[0], 'arg 1'), rint(a[1], 'stop'), a.length > 2 ? rint(a[2], 'step') : 1);
    });
    m.sample = new PyBuiltin('sample', function (a, kw) {
      nargs('sample', a, 2, 2);
      if (!isSeq(a[0]) && !(a[0] instanceof PyRange)) raise('TypeError', 'Population must be a sequence.  For dicts or sets, use sorted(d).');
      var pool = iterValues(a[0]), k = intArg(a[1]), out = [];
      if (kw.counts !== undefined) throw unsupported('random.sample com counts');
      if (k < 0 || k > pool.length) raise('ValueError', 'Sample larger than population or is negative');
      for (var i = 0; i < k; i++) { var j = i + Math.floor(rnd() * (pool.length - i)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; out.push(pool[i]); }
      return new PyList(out);
    }, false, 'counts');
    m.choices = new PyBuiltin('choices', function (a, kw) {
      nargs('choices', a, 1, 2);
      if ((a.length > 1 && a[1] !== null) || (kw.weights !== undefined && kw.weights !== null) || kw.cum_weights !== undefined) throw unsupported('random.choices com pesos');
      var n = lenOf(a[0]), k = kw.k !== undefined ? intArg(kw.k) : 1, out = [];
      for (var i = 0; i < k; i++) { if (!n) raise('IndexError', 'list index out of range'); out.push(rawItem(a[0], Math.floor(rnd() * n))); }
      return new PyList(out);
    }, false, 'weights cum_weights k');
    m.choice = mfn('choice', function (a) {
      nargs('choice', a, 1, 1);
      var n = lenOf(a[0]);
      if (!n) raise('IndexError', 'Cannot choose from an empty sequence');
      var save = S.mis['ST-1']; S.mis['ST-1'] = false;
      try { return getItem(a[0], Math.floor(rnd() * n)); } finally { S.mis['ST-1'] = save; }
    });
    m.random = mfn('random', function () { return F(rnd()); });
    m.uniform = mfn('uniform', function (a) { var x = realArg(a[0]), y = realArg(a[1]); return F(x + (y - x) * rnd()); });
    m.shuffle = mfn('shuffle', function (a) {
      if (!(a[0] instanceof PyList)) raise('TypeError', "'" + typeName(a[0]) + "' object does not support item assignment");
      var arr = a[0].a;
      for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
      return null;
    });
    m.seed = mfn('seed', function (a) { var x = a.length ? a[0] : 1; S.rnd = lcg(isNum(x) ? num(x) : lenOf(x) + 7); return null; });
    return new PyModule('random', m);
  }
  function deepClone(v) {
    if (v instanceof PyList) return new PyList(v.a.map(deepClone));
    if (v instanceof PyDict) return new PyDict(v.entries.map(function (e) { return { k: deepClone(e.k), v: deepClone(e.v) }; }));
    if (v instanceof PyTuple) {
      var ch = false, out = [];
      for (var i = 0; i < v.a.length; i++) { var c = deepClone(v.a[i]); if (c !== v.a[i]) ch = true; out.push(c); }
      return ch ? new PyTuple(out) : v;
    }
    return v;
  }
  function makeCopy() {
    var m = dict();
    m.copy = mfn('copy', function (a) {
      nargs('copy', a, 1, 1);
      var v = a[0];
      if (v instanceof PyList) return new PyList(v.a.slice());
      if (v instanceof PyDict) return DICT_M.copy(v, []);
      return v;
    });
    m.deepcopy = mfn('deepcopy', function (a) {
      nargs('deepcopy', a, 1, 2);
      return deepClone(a[0]);
    });
    return new PyModule('copy', m);
  }
  function makeOperator() {
    var m = dict();
    m.itemgetter = mfn('itemgetter', function (keys) {
      if (!keys.length) raise('TypeError', 'itemgetter expected 1 argument, got 0');
      return new PyBuiltin('itemgetter', function (a) {
        nargs('itemgetter', a, 1, 1);
        var obj = a[0];
        if (keys.length === 1) return getItem(obj, keys[0]);
        var out = [];
        for (var i = 0; i < keys.length; i++) out.push(getItem(obj, keys[i]));
        return new PyTuple(out);
      });
    });
    return new PyModule('operator', m);
  }
  // csv.reader over a file (or any iterable of lines): each line becomes a list of strings
  function csvSplit(line, d) {
    var out = [], cur = '', q = false, i, c;
    for (i = 0; i < line.length; i++) {
      c = line.charAt(i);
      if (q) { if (c === '"') { if (line.charAt(i + 1) === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"' && cur === '') q = true;
      else if (c === d) { out.push(cur); cur = ''; }
      else cur += c;
    }
    out.push(cur);
    return out;
  }
  function makeCsv() {
    var m = dict();
    m.reader = new PyBuiltin('reader', function (a, kw) {
      nargs('reader', a, 1, 1);
      var d = kw.delimiter !== undefined ? kw.delimiter : ',';
      if (typeof d !== 'string' || d.length !== 1) raise('TypeError', '"delimiter" must be a 1-character string');
      var src = getIter(a[0]);
      return new PyIter('_csv.reader', function () {
        var l = iterNext(src);
        if (l === UNDEF) return UNDEF;
        if (typeof l !== 'string') raise('Error', 'iterator should return strings');
        l = l.replace(/\r?\n$/, '');
        return new PyList(l === '' ? [] : csvSplit(l, d));
      });
    }, false, 'delimiter');
    return new PyModule('csv', m);
  }
  var MODULES = { math: makeMath, random: makeRandom, copy: makeCopy, operator: makeOperator, csv: makeCsv };
  function getModule(name) {
    if (!own(MODULES, name)) {
      if (/^(turtle|time|os|sys|string|datetime|statistics|itertools|collections|functools|re|json|decimal|fractions)$/.test(name)) throw unsupported("o módulo '" + name + "'");
      raise('ModuleNotFoundError', "No module named '" + name + "'");
    }
    if (!S.mods[name]) S.mods[name] = MODULES[name]();
    return S.mods[name];
  }

  // ---------- environments ----------
  function Env(parent, fn) {
    this.vars = dict(); this.parent = parent; this.fn = fn || null;
    if (fn) {
      this.locals = fn.locals; this.gl = fn.globals;
      if (S.mis['FN-9']) { // assignments to names that exist globally write the global
        var gl = dict(), k;
        for (k in fn.globals) gl[k] = true;
        for (k in fn.assigned) if (k in S.globals.vars) gl[k] = true;
        this.gl = gl;
      }
    }
  }
  function lookup(env, name) {
    var e = env;
    while (e) {
      if (e.fn) {
        if (e.gl[name]) { e = S.globals; continue; }
        if (e.locals[name]) {
          if (name in e.vars) return e.vars[name];
          if (e === env) raise('UnboundLocalError', "local variable '" + name + "' referenced before assignment");
          raise('NameError', "free variable '" + name + "' referenced before assignment in enclosing scope");
        }
        e = e.parent;
      } else {
        if (name in e.vars) return e.vars[name];
        break;
      }
    }
    if (name in BUILTINS) return BUILTINS[name];
    if (PY_ONLY[name]) throw unsupported("'" + name + "'");
    raise('NameError', "name '" + name + "' is not defined");
  }
  function peekVar(env, name) {
    var e = env;
    while (e) {
      if (e.fn) {
        if (e.gl[name]) { e = S.globals; continue; }
        if (e.locals[name]) return name in e.vars ? e.vars[name] : UNDEF;
        e = e.parent;
      } else return name in e.vars ? e.vars[name] : UNDEF;
    }
    return UNDEF;
  }
  function setVar(env, name, v) {
    if (env.fn && env.gl[name]) S.globals.vars[name] = v;
    else env.vars[name] = v;
  }
  function delVar(env, name) {
    if (env.fn && env.gl[name]) delete S.globals.vars[name];
    else delete env.vars[name];
  }
  function setFound(env, name, v) { // assign in the scope where the name is found (ST-5 belief)
    var e = env;
    while (e) {
      if (e.fn) {
        if (e.gl[name]) { e = S.globals; continue; }
        if (e.locals[name]) break;
        e = e.parent;
      } else break;
    }
    (e || env).vars[name] = v;
  }
  function traceCheck(env, line) {
    if (!S.trace || S.traceRows.length >= 2000) return;
    var vals = {}, changed = false;
    for (var i = 0; i < S.trace.length; i++) {
      var nm = S.trace[i], v = peekVar(env, nm), r = v === UNDEF ? '' : repr(v);
      vals[nm] = r;
      if (r !== S.traceLast[nm]) changed = true;
    }
    if (changed) { S.traceRows.push({ line: line, values: vals }); S.traceLast = vals; }
  }

  // ---------- evaluation ----------
  // One small evaluator per node kind (EV for expressions, EX for statements), called directly by the parent
  // node: a Python call costs only a few small JS frames, so deep recursion reaches CPython's limit.
  function timeout() { return new PyErr('TimeoutError', 'limite de passos excedido (ciclo infinito?)', S.line); }
  function tick() { if (++S.steps > S.maxSteps) throw timeout(); }
  function ev(n, env) { return EV[n.k](n, env); }
  function evConst(n) { return n.v; }
  var EV = {
    Num: evConst, Str: evConst, Const: evConst,
    Name: function (n, env) { return lookup(env, n.id); },
    BinOp: function (n, env) { var l = n.l, r = n.r; return binop(n.op, EV[l.k](l, env), EV[r.k](r, env)); },
    Unary: function (n, env) { var e = n.e; return unary(n.op, EV[e.k](e, env)); },
    BoolOp: function (n, env) {
      var e = n.l, v = EV[e.k](e, env);
      if (n.op === 'and' ? !truthy(v) : truthy(v)) return v;
      e = n.r;
      return EV[e.k](e, env);
    },
    Not: function (n, env) { var e = n.e; return !truthy(EV[e.k](e, env)); },
    Compare: evCompare,
    IfExp: function (n, env) { var e = n.test; e = truthy(EV[e.k](e, env)) ? n.body : n.orelse; return EV[e.k](e, env); },
    Tuple: function (n, env) { return new PyTuple(evList(n.elts, env, false, null)); },
    List: function (n, env) { return new PyList(evList(n.elts, env, false, null)); },
    Dict: function (n, env) {
      var d = new PyDict([]);
      for (var i = 0; i < n.keys.length; i++) {
        var k = ev(n.keys[i], env), v = ev(n.vals[i], env);
        dictSet(d, k, v);
      }
      return d;
    },
    ListComp: function (n, env) {
      var out = [];
      evalComp(n.clauses, env, function () { out.push(ev(n.elt, env)); });
      return new PyList(out);
    },
    DictComp: function (n, env) {
      var d = new PyDict([]);
      evalComp(n.clauses, env, function () {
        var k = ev(n.key, env), v = ev(n.val, env);
        dictSet(d, k, v);
      });
      return d;
    },
    Attr: function (n, env) { var e = n.obj; return getAttr(EV[e.k](e, env), n.name); },
    Subscript: evSubscript,
    Call: evCall,
    JoinedStr: function (n, env) { return joinParts(n.parts, env); },
    NamedExpr: function (n, env) { var e = n.value, v = EV[e.k](e, env); setVar(env, n.id, v); return v; },
    Starred: function (n) { throw new PyErr('SyntaxError', "can't use starred expression here", n.line); }
  };
  function evSubscript(n, env) {
    var o = n.obj, ix = n.idx;
    o = EV[o.k](o, env);
    if (ix.k === 'Slice') return getSlice(o, ix.lo ? ev(ix.lo, env) : null, ix.hi ? ev(ix.hi, env) : null, ix.st ? ev(ix.st, env) : null);
    return getItem(o, EV[ix.k](ix, env));
  }
  function evList(elts, env, inCall, callee) { // *x elements are unpacked
    var out = [];
    for (var i = 0; i < elts.length; i++) {
      var e = elts[i];
      if (e.k === 'Starred') { e = e.e; starInto(out, EV[e.k](e, env), inCall, callee); } else out.push(EV[e.k](e, env));
    }
    return out;
  }
  function starInto(out, v, inCall, callee) {
    if (inCall && !iterable(v)) {
      var nm = callee !== null && callee !== undefined && callee.name ? callee.name : typeName(callee);
      raise('TypeError', nm + '() argument after * must be an iterable, not ' + typeName(v));
    }
    pushAll(out, iterValues(v));
  }
  function evCompare(n, env) {
    var vs = n.vals, e = vs[0], a = EV[e.k](e, env), b;
    for (var i = 0; i < n.ops.length; i++) {
      e = vs[i + 1]; b = EV[e.k](e, env);
      if (!compareOp(n.ops[i], a, b)) return false;
      a = b;
    }
    return true;
  }
  var NOKW = dict(); // shared, never written
  function evCall(n, env) {
    var f = n.func, args;
    f = EV[f.k](f, env);
    args = n.args.length ? evList(n.args, env, true, f) : [];
    if (n.kws.length) return callValue(f, args, evKw(n.kws, env));
    return f instanceof PyFunc ? callUser(f, args, NOKW) : callValue(f, args, dict());
  }
  function evKw(kws, env) {
    var kw = dict();
    for (var i = 0; i < kws.length; i++) kw[kws[i].name] = ev(kws[i].value, env);
    return kw;
  }
  function joinParts(parts, env) {
    var out = '';
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (typeof p === 'string') { out += p; continue; }
      var v = ev(p.e, env);
      if (p.conv === 'r' || p.conv === 'a') v = repr(v); else if (p.conv === 's') v = str(v);
      out += formatValue(v, p.spec ? joinParts(p.spec, env) : '');
    }
    return out;
  }
  function callValue(f, args, kw) {
    if (f instanceof PyFunc) return callUser(f, args, kw);
    var hasKw = false, k;
    for (k in kw) { hasKw = true; break; }
    if (f instanceof PyBuiltin) {
      if (hasKw && !f.kwOk) raise('TypeError', f.name + '() takes no keyword arguments');
      if (hasKw && f.kwNames) checkKw(kw, f.kwNames, f.kwErr || f.name);
      return f.fn(args, kw);
    }
    if (f instanceof PyMethod) {
      if (hasKw && !own(KW_METHODS, f.name)) raise('TypeError', f.name + '() takes no keyword arguments');
      if (hasKw && KW_METHODS[f.name]) checkKw(kw, KW_METHODS[f.name], f.name);
      return f.fn(f.self, args, kw);
    }
    raise('TypeError', "'" + typeName(f) + "' object is not callable");
  }
  function checkKw(kw, names, fname) {
    for (var k in kw) if (!names[k]) raise('TypeError', "'" + k + "' is an invalid keyword argument for " + fname + '()');
  }
  function joinNames(xs) {
    if (xs.length === 1) return xs[0];
    if (xs.length === 2) return xs[0] + ' and ' + xs[1];
    return xs.slice(0, -1).join(', ') + ', and ' + xs[xs.length - 1];
  }
  function bindArgs(f, args, kw) { // new local scope with the parameters bound
    var ps = f.params, n = ps.length, env = new Env(f.closure, f), i, nm, missing = [];
    if (args.length > n) {
      var req = 0;
      for (i = 0; i < n; i++) if (f.defaults[i] === UNDEF) req++;
      var takes = req === n ? String(n) : 'from ' + req + ' to ' + n;
      raise('TypeError', f.name + '() takes ' + takes + ' positional argument' + (req === n && n === 1 ? '' : 's') + ' but ' + args.length + (args.length === 1 ? ' was' : ' were') + ' given');
    }
    for (i = 0; i < args.length; i++) env.vars[ps[i].name] = args[i];
    for (nm in kw) {
      var pi = -1;
      for (i = 0; i < n; i++) if (ps[i].name === nm) pi = i;
      if (pi < 0) raise('TypeError', f.name + "() got an unexpected keyword argument '" + nm + "'");
      if (nm in env.vars) raise('TypeError', f.name + "() got multiple values for argument '" + nm + "'");
      env.vars[nm] = kw[nm];
    }
    for (i = 0; i < n; i++) {
      if (!(ps[i].name in env.vars)) {
        if (f.defaults[i] !== UNDEF) env.vars[ps[i].name] = f.defaults[i];
        else missing.push("'" + ps[i].name + "'");
      }
    }
    if (missing.length) raise('TypeError', f.name + '() missing ' + missing.length + ' required positional argument' + (missing.length > 1 ? 's' : '') + ': ' + joinNames(missing));
    return env;
  }
  // S.depth and S.frame are restored by execTry when an exception unwinds calls (no try/finally here: smaller frames)
  function callUser(f, args, kw) {
    var env = bindArgs(f, args, kw), saveLine = S.line, saveFrame = S.frame, sig;
    if (S.depth >= RECURSION_LIMIT - 1) raise('RecursionError', 'maximum recursion depth exceeded'); // the module frame counts too
    S.depth++; S.frame = env;
    sig = execBlock(f.body, env);
    S.depth--; S.frame = saveFrame; S.line = saveLine;
    if (sig && sig.k === 'return') return sig.v;
    if (S.mis['FN-2'] && env.lastPrint !== undefined) return env.lastPrint; // print taken as return
    return null;
  }
  function unpack(v, n, star) { // star: index of the *target, or -1
    if (!iterable(v)) raise('TypeError', 'cannot unpack non-iterable ' + typeName(v) + ' object');
    var vals = iterValues(v);
    if (star >= 0) {
      if (vals.length < n - 1) raise('ValueError', 'not enough values to unpack (expected at least ' + (n - 1) + ', got ' + vals.length + ')');
      var k = vals.length - (n - 1 - star);
      return vals.slice(0, star).concat([new PyList(vals.slice(star, k))], vals.slice(k));
    }
    if (vals.length > n) raise('ValueError', 'too many values to unpack (expected ' + n + ')');
    if (vals.length < n) raise('ValueError', 'not enough values to unpack (expected ' + n + ', got ' + vals.length + ')');
    return vals;
  }
  function compTargetNames(t, out) {
    if (t.k === 'Name') out[t.id] = true;
    else if (t.k === 'Starred') compTargetNames(t.e, out);
    else if (t.k === 'Tuple' || t.k === 'List') for (var i = 0; i < t.elts.length; i++) compTargetNames(t.elts[i], out);
  }
  function evalComp(clauses, env, bodyFn) {
    var firstIter = iterValues(ev(clauses[0].iter, env));
    var names = dict(), savedVars = dict(), savedLocals = dict(), k;
    for (var ci = 0; ci < clauses.length; ci++) compTargetNames(clauses[ci].target, names);
    for (k in names) {
      var scopeVars = (env.fn && env.gl[k]) ? S.globals.vars : env.vars;
      savedVars[k] = k in scopeVars ? scopeVars[k] : UNDEF;
      if (env.fn) { savedLocals[k] = !!env.locals[k]; env.locals[k] = true; }
    }
    function step(idx, items) {
      var cl = clauses[idx];
      for (var i = 0; i < items.length; i++) {
        tick();
        assignTo(cl.target, items[i], env);
        var ok = true;
        for (var j = 0; j < cl.ifs.length; j++) {
          if (!truthy(ev(cl.ifs[j], env))) { ok = false; break; }
        }
        if (!ok) continue;
        if (idx + 1 < clauses.length) step(idx + 1, iterValues(ev(clauses[idx + 1].iter, env)));
        else bodyFn();
      }
    }
    try {
      step(0, firstIter);
    } finally {
      for (k in names) {
        var sv = (env.fn && env.gl[k]) ? S.globals.vars : env.vars;
        if (savedVars[k] === UNDEF) delete sv[k];
        else sv[k] = savedVars[k];
        if (env.fn) {
          if (savedLocals[k]) env.locals[k] = true;
          else delete env.locals[k];
        }
      }
    }
  }
  function assignSlice(o, sl, v, env) {
    if (!(o instanceof PyList)) raise('TypeError', "'" + typeName(o) + "' object does not support item assignment");
    var rhs = iterValues(v);
    var lo = sl.lo ? sliceArg(ev(sl.lo, env)) : null;
    var hi = sl.hi ? sliceArg(ev(sl.hi, env)) : null;
    var st = sl.st ? sliceArg(ev(sl.st, env)) : null;
    if (st === null || st === 1) {
      var r = sliceIdx(o.a.length, lo, hi, 1);
      var start = r.start, stop = Math.max(start, r.stop);
      o.a.splice.apply(o.a, [start, stop - start].concat(rhs));
    } else {
      var r2 = sliceIdx(o.a.length, lo, hi, st);
      if (rhs.length !== r2.idx.length) {
        raise('ValueError', 'attempt to assign sequence of size ' + rhs.length + ' to extended slice of size ' + r2.idx.length);
      }
      for (var i = 0; i < r2.idx.length; i++) o.a[r2.idx[i]] = rhs[i];
    }
  }
  function deleteTarget(t, env) {
    if (t.k === 'Name') {
      var scope = (env.fn && env.gl[t.id]) ? S.globals : env;
      if (!(t.id in scope.vars)) {
        if (env.fn && !env.gl[t.id] && env.locals[t.id]) raise('UnboundLocalError', "local variable '" + t.id + "' referenced before assignment");
        raise('NameError', "name '" + t.id + "' is not defined");
      }
      delete scope.vars[t.id];
      return;
    }
    if (t.k === 'Tuple' || t.k === 'List') {
      for (var i = 0; i < t.elts.length; i++) deleteTarget(t.elts[i], env);
      return;
    }
    if (t.k === 'Subscript') {
      var o = ev(t.obj, env);
      if (o instanceof PyDict) {
        if (t.idx.k === 'Slice') raise('TypeError', "unhashable type: 'slice'");
        var dk = ev(t.idx, env);
        if (!dictDel(o, dk)) raise('KeyError', repr(dk));
        return;
      }
      if (o instanceof PyList) {
        if (t.idx.k === 'Slice') {
          var lo = t.idx.lo ? sliceArg(ev(t.idx.lo, env)) : null;
          var hi = t.idx.hi ? sliceArg(ev(t.idx.hi, env)) : null;
          var st = t.idx.st ? sliceArg(ev(t.idx.st, env)) : null;
          var r = sliceIdx(o.a.length, lo, hi, st);
          var idxs = r.idx.slice().sort(function (a, b) { return b - a; });
          for (var j = 0; j < idxs.length; j++) o.a.splice(idxs[j], 1);
          return;
        }
        var li = normIndex(o, ev(t.idx, env), true);
        o.a.splice(li, 1);
        return;
      }
      raise('TypeError', "'" + typeName(o) + "' object doesn't support item deletion");
    }
    raise('SyntaxError', 'cannot delete expression');
  }
  function assignTo(t, v, env) {
    switch (t.k) {
      case 'Name': setVar(env, t.id, v); return;
      case 'Tuple': case 'List':
        var star = -1, i;
        for (i = 0; i < t.elts.length; i++) if (t.elts[i].k === 'Starred') star = i;
        var vals = unpack(v, t.elts.length, star);
        for (i = 0; i < vals.length; i++) assignTo(i === star ? t.elts[i].e : t.elts[i], vals[i], env);
        return;
      case 'Subscript':
        var o = ev(t.obj, env);
        if (t.idx.k === 'Slice') { assignSlice(o, t.idx, v, env); return; }
        setItem(o, ev(t.idx, env), v);
        return;
      case 'Attr':
        var m = ev(t.obj, env);
        if (m instanceof PyModule) { m.attrs[t.name] = v; return; }
        raise('AttributeError', "'" + typeName(m) + "' object has no attribute '" + t.name + "'");
    }
  }
  var BREAK = { k: 'break' }, CONTINUE = { k: 'continue' };
  // A handler returns null, a signal (return/break/continue) or a block (array) to run next in this same frame:
  // the chosen branch of an if runs here, without extra JS frames.
  function execBlock(stmts, env) {
    var i = 0, stack = null, s, sig;
    while (true) {
      if (i >= stmts.length) {
        if (!stack || !stack.length) return null;
        i = stack.pop(); stmts = stack.pop();
        continue;
      }
      s = stmts[i++];
      S.line = s.line;
      if (++S.steps > S.maxSteps) throw timeout();
      sig = EX[s.k](s, env);
      if (sig) {
        if (!Array.isArray(sig)) return sig;
        if (i < stmts.length) (stack || (stack = [])).push(stmts, i);
        stmts = sig; i = 0;
      }
    }
  }
  function loopSig(sig) { return sig && sig.k !== 'continue' ? sig : null; }
  function exNone() { return null; }
  var EX = {
    Expr: function (s, env) {
      var e = s.value, v = EV[e.k](e, env);
      if (S.mis['ST-5']) st5(s.value, v, env);
      traceCheck(env, s.line);
      return null;
    },
    Assign: function (s, env) {
      var e = s.value, v = EV[e.k](e, env), ts = s.targets;
      for (var i = 0; i < ts.length; i++) assignTo(ts[i], v, env);
      traceCheck(env, s.line);
      return null;
    },
    AugAssign: function (s, env) { execAug(s, env); traceCheck(env, s.line); return null; },
    Delete: function (s, env) {
      for (var i = 0; i < s.targets.length; i++) deleteTarget(s.targets[i], env);
      traceCheck(env, s.line);
      return null;
    },
    If: execIf, While: execWhile, For: execFor, Try: tryExcept, TryFinally: execTry,
    With: function (s, env) { return withItem(s, env, 0); },
    Def: function (s, env) {
      var defs = [];
      for (var i = 0; i < s.params.length; i++) defs.push(s.params[i].def ? ev(s.params[i].def, env) : UNDEF);
      setVar(env, s.name, new PyFunc(s, env, defs));
      traceCheck(env, s.line);
      return null;
    },
    Return: function (s, env) { var e = s.value; return { k: 'return', v: e ? EV[e.k](e, env) : null }; },
    Pass: exNone, Global: exNone,
    Break: function () { return BREAK; },
    Continue: function () { return CONTINUE; },
    Import: function (s, env) {
      for (var i = 0; i < s.items.length; i++) {
        var it = s.items[i];
        if (it.name.indexOf('.') >= 0) throw unsupported("o módulo '" + it.name + "'");
        setVar(env, it.as || it.name, getModule(it.name));
      }
      return null;
    },
    FromImport: function (s, env) {
      var mod = getModule(s.mod), k, i;
      if (!s.names) { for (k in mod.attrs) setVar(env, k, mod.attrs[k]); return null; }
      for (i = 0; i < s.names.length; i++) {
        var nm = s.names[i].name;
        if (!own(mod.attrs, nm)) raise('ImportError', "cannot import name '" + nm + "' from '" + s.mod + "' (unknown location)");
        setVar(env, s.names[i].as || nm, mod.attrs[nm]);
      }
      traceCheck(env, s.line);
      return null;
    },
    Assert: function (s, env) {
      if (!truthy(ev(s.test, env))) throw new PyErr('AssertionError', s.msg ? str(ev(s.msg, env)) : '', s.line);
      return null;
    },
    Raise: function (s, env) {
      if (!s.exc) {
        if (S.excStack.length) throw S.excStack[S.excStack.length - 1];
        raise('RuntimeError', 'No active exception to reraise');
      }
      var v = ev(s.exc, env);
      if (v instanceof PyExc) { // an exception raised before keeps its innermost traceback line
        if (!v.line) v.line = s.line;
        var pe = new PyErr(v.type, v.msg, v.line);
        pe.exc = v;
        throw pe;
      }
      if (v instanceof PyBuiltin && v.exc) throw new PyErr(v.name, '', s.line);
      raise('TypeError', 'exceptions must derive from BaseException');
    }
  };
  function st5(c, v, env) { // s.upper() as a statement believed to change s
    if (c.k === 'Call' && c.func.k === 'Attr' && c.func.obj.k === 'Name' && ST5[c.func.name] && typeof v === 'string' && typeof peekVar(env, c.func.obj.id) === 'string') setFound(env, c.func.obj.id, v);
  }
  function execIf(s, env) { // returns the block to run (see execBlock)
    var cs = s.clauses, ran = false, sig, c, t, i;
    if (S.mis['IF-1']) { // belief: every true branch runs
      for (i = 0; i < cs.length; i++) {
        c = cs[i]; t = c.test;
        S.line = c.line;
        if (truthy(EV[t.k](t, env))) { ran = true; sig = execBlock(c.body, env); if (sig) return sig; }
      }
      return !ran && s.orelse ? s.orelse : null;
    }
    for (i = 0; i < cs.length; i++) {
      c = cs[i]; t = c.test;
      S.line = c.line;
      if (truthy(EV[t.k](t, env))) return c.body;
    }
    return s.orelse;
  }
  function execAug(s, env) {
    var t = s.target, cur, o, idx, res;
    if (t.k === 'Name') cur = lookup(env, t.id);
    else if (t.k === 'Subscript') {
      o = ev(t.obj, env);
      if (t.idx.k === 'Slice') throw unsupported('atribuição a fatias');
      idx = ev(t.idx, env); cur = getItem(o, idx);
    } else { o = ev(t.obj, env); cur = getAttr(o, t.name); }
    var rhs = ev(s.value, env);
    if (cur instanceof PyList && s.op === '+') { pushAll(cur.a, iterValues(rhs)); res = cur; }
    else res = binop(s.op, cur, rhs, true);
    if (t.k === 'Name') setVar(env, t.id, res);
    else if (t.k === 'Subscript') setItem(o, idx, res);
    else if (o instanceof PyModule) o.attrs[t.name] = res;
    else raise('AttributeError', "'" + typeName(o) + "' object attribute '" + t.name + "' is read-only");
  }
  function execWhile(s, env) {
    var broke = false, iterated = false, extra = false, sig, t = s.test;
    while (true) {
      S.line = s.line;
      if (!truthy(EV[t.k](t, env))) {
        if (S.mis['WH-2'] && iterated && !extra) { // belief: body runs once more
          extra = true;
          sig = execBlock(s.body, env);
          if (sig && sig.k === 'break') broke = true;
          else if (loopSig(sig)) return sig;
        }
        break;
      }
      iterated = true;
      sig = execBlock(s.body, env);
      if (sig && sig.k === 'break') { broke = true; break; }
      if (loopSig(sig)) return sig;
      tick();
    }
    if (!broke && s.orelse) return execBlock(s.orelse, env);
    return null;
  }
  function execFor(s, env) {
    var e = s.iter, it = EV[e.k](e, env), rng = it instanceof PyRange, itr = rng ? null : getIter(it), cur = rng ? it.start : null, sig, broke = false;
    while (true) {
      if (rng) { if (!(it.step > 0 ? cur < it.stop : cur > it.stop)) break; }
      else if ((cur = iterNext(itr)) === UNDEF) break; // live: changes to a list inside the loop are seen, like CPython
      S.line = s.line;
      assignTo(s.target, cur, env);
      traceCheck(env, s.line);
      sig = execBlock(s.body, env);
      if (sig && sig.k === 'break') { broke = true; break; }
      if (loopSig(sig)) return sig;
      if (rng) {
        if (S.mis['RG-5'] && s.target.k === 'Name') { // belief: reassigning i changes the next value
          var nv = peekVar(env, s.target.id);
          if (typeof nv === 'number') cur = nv;
        }
        cur += it.step;
      }
      tick();
    }
    if (!broke && s.orelse) return execBlock(s.orelse, env);
    return null;
  }
  function normErr(e) {
    if (e instanceof PyErr) return e;
    if (e && /call stack|too much recursion/i.test(String(e.message))) return new PyErr('RecursionError', 'maximum recursion depth exceeded', S.line);
    return new PyErr('InternalError', String(e && e.message || e), S.line);
  }
  function excMatches(type, t) {
    if (t instanceof PyTuple) { for (var i = 0; i < t.a.length; i++) if (excMatches(type, t.a[i])) return true; return false; }
    if (t instanceof PyBuiltin && t.exc) return isSubExc(type, t.name);
    raise('TypeError', 'catching classes that do not inherit from BaseException is not allowed');
  }
  // try statements are split in small functions: only a small frame stays on the stack while the body runs
  function execTry(s, env) { // try with finally
    var depth = S.depth, frame = S.frame, sig = null;
    try { sig = s.handlers.length ? tryExcept(s, env) : execBlock(s.body, env); } finally {
      S.depth = depth; S.frame = frame; // unwound calls
      var fs = execBlock(s.fin, env);
      if (fs) return fs; // return/break in finally wins (as in Python)
    }
    return sig;
  }
  // with: every item must be a file; it is closed when the block ends, even after an exception
  function withItem(s, env, i) {
    if (i >= s.items.length) return execBlock(s.body, env);
    var it = s.items[i], v = ev(it.ctx, env);
    if (!(v instanceof PyFile)) raise('TypeError', "'" + typeName(v) + "' object does not support the context manager protocol");
    if (it.target) assignTo(it.target, v, env);
    traceCheck(env, s.line);
    try { return withItem(s, env, i + 1); } finally { v.closed = true; }
  }
  function tryExcept(s, env) {
    var depth = S.depth, frame = S.frame, sig;
    try { sig = execBlock(s.body, env); } catch (e) {
      S.depth = depth; S.frame = frame; // unwound calls
      return handleExc(s, env, normErr(e));
    }
    return !sig && s.orelse ? execBlock(s.orelse, env) : sig; // else runs only when the body ends normally
  }
  function handleExc(s, env, caught) {
    var h = null, i, sig;
    if (FATAL[caught.type]) throw caught;
    for (i = 0; i < s.handlers.length; i++) {
      S.line = s.handlers[i].line;
      if (!s.handlers[i].type || excMatches(caught.type, ev(s.handlers[i].type, env))) { h = s.handlers[i]; break; }
    }
    if (!h) throw caught;
    if (h.name) {
      if (!caught.exc) { caught.exc = new PyExc(caught.type, caught.msg); caught.exc.line = caught.line; }
      setVar(env, h.name, caught.exc);
    }
    S.excStack.push(caught);
    try { sig = execBlock(h.body, env); } finally {
      S.excStack.pop();
      if (h.name) delVar(env, h.name); // CPython deletes the name at the end of the handler
    }
    return sig;
  }

  // ---------- public API ----------
  var MIS_SUPPORTED = ['AR-1', 'AR-2', 'AR-4', 'AR-5', 'AR-7', 'BO-3', 'RG-1', 'ST-3', 'ST-1', 'TY-1', 'TY-2', 'TU-1',
    'IF-1', 'FN-2', 'FN-9', 'MO-3', 'ST-5', 'WH-2', 'RG-5', 'LI-1', 'DI-1', 'DI-2'];
  function run(src, opts) {
    opts = opts || {};
    var mis = dict(), k, prev = S;
    if (opts.mis) for (k in opts.mis) if (opts.mis[k]) mis[k] = true;
    S = {
      out: [], outLen: 0, steps: 0, maxSteps: opts.maxSteps > 0 ? opts.maxSteps : 20000, line: 0, mis: mis,
      inputs: opts.input ? opts.input.slice() : [], inPos: 0, depth: 0, frame: null, excStack: [], mods: dict(),
      rnd: typeof opts.rnd === 'function' ? opts.rnd : lcg(1), globals: null,
      files: dict(),
      nextId: 140000000000000, primIds: dict(),
      trace: opts.trace && opts.trace.length ? opts.trace.slice() : null, traceRows: [], traceLast: {}
    };
    if (S.trace) for (k = 0; k < S.trace.length; k++) S.traceLast[S.trace[k]] = '';
    if (opts.files) for (k in opts.files) if (own(opts.files, k)) S.files[k] = { data: String(opts.files[k]) };
    S.globals = new Env(null, null);
    S.globals.vars.__name__ = '__main__';
    var error = null, st = S;
    try {
      var ast = parseProgram(src === null || src === undefined ? '' : src, mis);
      execBlock(ast, S.globals);
    } catch (e) {
      var pe = normErr(e);
      error = { type: pe.type, line: pe.line, msg: pe.msg };
    }
    S = prev;
    var out = st.out.join('');
    if (out.charAt(out.length - 1) === '\n') out = out.slice(0, -1);
    var files = {};
    for (k in st.files) files[k] = st.files[k].data;
    return { out: out, error: error, steps: st.steps, trace: st.trace ? st.traceRows : null, files: files };
  }
  function check(src) {
    var prev = S;
    S = null;
    try { parseProgram(src === null || src === undefined ? '' : src, {}); return null; } catch (e) {
      if (e instanceof PyErr) return { type: e.type, line: e.line, msg: e.msg };
      return { type: 'SyntaxError', line: 0, msg: String(e && e.message || e) };
    } finally { S = prev; }
  }

  return { run: run, check: check, repr: repr, str: str, MIS_SUPPORTED: MIS_SUPPORTED };
})();
