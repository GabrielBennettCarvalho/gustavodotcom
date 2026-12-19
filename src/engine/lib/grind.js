/* ===== Grind Mode maths: seeded random numbers, typed formulas and number formatting =====
   Pure functions with no state (window.GRIND). app/grind.js draws the screen; tools/validate.js runs every generator
   with many seeds through the same functions.
   - rng(seed): the R a course's generator receives: random draws, and num/vec/par to write numbers as the app does.
     The same seed always gives the same exercise.
   - parse(text): a formula typed by the student, in one variable ("net"), into a tree; throws when it makes no sense.
     It reads 2net, net², (net+1)(net−1), e^net, exp(…), ln(…), tanh(…), σ(…), √(…), and "o" for the unit's output.
   - same(tree, f, o): is the formula equal to the function f? Compared at several points, so any equivalent form is right.
   - show(tree): the formula as it was understood, with every bracket that matters, for the preview under the box. */
(() => {
const ROOT = typeof window !== 'undefined' ? window : globalThis;

/* ---------- random ---------- */
function rng(seed) {
  let s = seed >>> 0;
  const next = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = {
    next, num, vec, par,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    nz: (a, b) => { let x; do x = R.int(a, b); while (!x); return x; },   // an integer that is not 0
    pick: a => a[Math.floor(next() * a.length)],
    chance: p => next() < p,
    // keeps drawing until the exercise is a good one (clean numbers, no ambiguous answer)
    until: (make, ok) => { for (let i = 0; i < 500; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no good exercise found'); },
  };
  return R;
}

/* ---------- numbers as the app writes them: 0,5 and −3 ---------- */
const num = (n, d = 3) => { const k = 10 ** d, r = Math.round(n * k) / k; return String(r === 0 ? 0 : r).replace('.', ',').replace('-', '−'); };
const vec = (a, d) => `(${a.map(x => num(x, d)).join('; ')})`;
const par = n => n < 0 ? `(${num(n)})` : num(n);   // a negative number inside a sum or a product

/* ---------- typed formulas ---------- */
const FN = { exp: Math.exp, ln: Math.log, tanh: Math.tanh, sig: x => 1 / (1 + Math.exp(-x)), sqrt: Math.sqrt };
const NAMES = [['sigmoide', 'sig'], ['sigmoid', 'sig'], ['sig', 'sig'], ['σ', 'sig'], ['tanh', 'tanh'], ['tgh', 'tanh'], ['sqrt', 'sqrt'], ['raiz', 'sqrt'], ['√', 'sqrt'], ['exp', 'exp'], ['ln', 'ln'], ['log', 'ln'],
  ['wᵀx', 'net'], ['wtx', 'net'], ['net', 'net'], ['o', 'o'], ['z', 'net'], ['x', 'net'], ['n', 'net'], ['e', 'e']];
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5 };
function lex(src) {
  const s = String(src).toLowerCase().replace(/[−–]/g, '-').replace(/[×·∙•]/g, '*').replace(/[[{]/g, '(').replace(/[\]}]/g, ')').replace(/\s+/g, ' '), T = [];
  for (let i = 0; i < s.length;) {
    const c = s[i], rest = s.slice(i);
    if (c === ' ') { i++; continue; }
    const n = rest.match(/^(\d+([.,]\d+)?|[.,]\d+)/); if (n) { T.push({ t: 'num', v: Number(n[0].replace(',', '.')) }); i += n[0].length; continue; }
    if (SUP[c] !== undefined) { T.push({ t: '^' }, { t: 'num', v: SUP[c] }); i++; continue; }
    if ('+-*/^()'.includes(c)) { T.push({ t: c }); i++; continue; }
    const m = NAMES.find(([k]) => rest.startsWith(k)); if (!m) throw new Error('symbol');
    T.push(FN[m[1]] ? { t: 'fn', f: m[1] } : { t: 'var', v: m[1] }); i += m[0].length;
  }
  return T;
}
function parse(src) {
  const T = lex(src); let i = 0; if (!T.length) throw new Error('empty');
  const is = t => T[i] && T[i].t === t, starts = () => T[i] && ['num', 'var', 'fn', '('].includes(T[i].t);
  const sum = () => { let a = prod(); while (is('+') || is('-')) { const op = T[i++].t; a = { t: op, a, b: prod() }; } return a; };
  const prod = () => { let a = unary(); for (;;) { if (is('*') || is('/')) { const op = T[i++].t; a = { t: op, a, b: unary() }; } else if (starts()) a = { t: '*', a, b: power() }; else return a; } };
  const unary = () => { if (is('-')) { i++; return { t: 'neg', a: unary() }; } if (is('+')) { i++; return unary(); } return power(); };
  const power = () => { const a = atom(); if (is('^')) { i++; return { t: '^', a, b: unary() }; } return a; };
  const atom = () => {
    const x = T[i++]; if (!x) throw new Error('incomplete');
    if (x.t === 'num' || x.t === 'var') return x;
    if (x.t === '(') { const a = sum(); if (!is(')')) throw new Error('bracket'); i++; return a; }
    if (x.t === 'fn') {   // tanh²(net) is (tanh(net))²; "ln net" needs no brackets
      let p = null; if (is('^')) { i++; p = atom(); }
      const a = is('(') ? atom() : atomPow(), c = { t: 'call', f: x.f, a }; return p ? { t: '^', a: c, b: p } : c; }
    throw new Error('order');
  };
  const atomPow = () => { const a = atom(); if (is('^')) { i++; return { t: '^', a, b: unary() }; } return a; };
  const r = sum(); if (i < T.length) throw new Error('extra'); return r;
}
function val(n, net, o) {
  switch (n.t) {
    case 'num': return n.v;
    case 'var': return n.v === 'net' ? net : n.v === 'o' ? o : Math.E;
    case 'neg': return -val(n.a, net, o);
    case 'call': return FN[n.f](val(n.a, net, o));
    case '+': return val(n.a, net, o) + val(n.b, net, o);
    case '-': return val(n.a, net, o) - val(n.b, net, o);
    case '*': return val(n.a, net, o) * val(n.b, net, o);
    case '/': return val(n.a, net, o) / val(n.b, net, o);
    default: return Math.pow(val(n.a, net, o), val(n.b, net, o));
  }
}
const POINTS = [-1.7, -0.9, -0.35, 0.45, 0.8, 1.6];
// f: the right function of net; out: the unit's output, for who writes it with "o" (σ′ = o(1 − o))
function same(tree, f, out) {
  return POINTS.every(p => { const a = f(p), b = val(tree, p, out ? out(p) : NaN); return Number.isFinite(b) && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a)); });
}
const LV = { '+': 1, '-': 1, neg: 1, '*': 2, '/': 2, '^': 3 };
function show(n) {
  const lv = x => LV[x.t] || 4, w = (x, min) => lv(x) < min ? `(${show(x)})` : show(x);
  switch (n.t) {
    case 'num': return num(n.v, 6);
    case 'var': return n.v;
    case 'neg': return `−${w(n.a, 2)}`;
    case 'call': return n.f === 'sqrt' ? `√(${show(n.a)})` : `${n.f === 'sig' ? 'σ' : n.f}(${show(n.a)})`;
    case '+': return `${show(n.a)} + ${w(n.b, 1)}`;
    case '-': return `${show(n.a)} − ${w(n.b, 2)}`;
    case '*': return `${w(n.a, 2)}·${w(n.b, n.b.t === '/' ? 3 : 2)}`;
    case '/': return `${n.a.t === '*' ? `(${show(n.a)})` : w(n.a, 3)} / ${w(n.b, 3)}`;
    default: { const b = n.b.t === 'num' && [2, 3].includes(n.b.v) ? (n.b.v === 2 ? '²' : '³') : `^${w(n.b, 4)}`; if (n.a.t === 'call' && n.a.f !== 'sqrt') return `${n.a.f === 'sig' ? 'σ' : n.a.f}${b}(${show(n.a.a)})`;   // tanh²(net), never tanh(net)²
      return `${w(n.a, 4)}${b}`; }
  }
}
ROOT.GRIND = { rng, num, vec, par, parse, same, show, val };
})();
