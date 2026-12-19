/* ===== GRIND MODE: generated exercises, by exam type =====
   Each generator receives R (src/engine/lib/grind.js: seeded random numbers and number formatting) and returns one exercise.
   Short on purpose: one idea each, only the result that matters is asked, and no arithmetic that just repeats (one
   input and the bias, two examples at most). Numbers are drawn until the sums come out clean. The build runs every
   generator with hundreds of seeds (tools/validate.js). "miss" are known mistakes, each with its own explanation; the
   ones that happen to give the right answer are dropped by clean(). The other types are in grind-*.js. */

// known mistakes that give the right value with these numbers would be wrong to show
const gdClean = (ans, miss) => miss.filter(m => m.v.some((v, i) => Math.abs(v - ans[i]) > 0.03));
const gdCleanF = (f, miss) => miss.filter(m => [-1.7, -0.9, 0.45, 1.6].some(p => Math.abs(m.f(p) - f(p)) > 1e-6));
const gdK = a => a === 1 ? '' : String(a);
const gdSig = x => 1 / (1 + Math.exp(-x));
const GD_INNER = 'Falta a derivada de dentro: pela regra da cadeia, multiplica-se por ela.';
const GD_COPY = 'Isso é f(net), sem derivar.';

/* ---------- descent: the activations an exam can ask to derive ----------
   o: the output as text; d, as: the derivative, as a function and as text; why: how to get there; miss: known mistakes */
const GD_FUN = [
  R => { const a = R.int(1, 4); return { o: `${gdK(a)}net²`, out: n => a * n * n, d: n => 2 * a * n, as: `${2 * a}·net`, why: `A derivada de net² é 2·net${a > 1 ? `, e o ${a} fica a multiplicar: ${a}·2·net` : ''}.`,
    miss: [{ f: n => a * n, m: 'O expoente 2 desce a multiplicar.' }, { f: n => a * n * n, m: GD_COPY }, { f: n => 2 * n, m: `O ${a} que multiplica net² também fica na derivada.` }] }; },
  R => { const a = R.int(1, 2); return { o: `${gdK(a)}net³`, out: n => a * n ** 3, d: n => 3 * a * n * n, as: `${3 * a}·net²`, why: `A derivada de net³ é 3·net²${a > 1 ? `, e o ${a} fica a multiplicar` : ''}.`,
    miss: [{ f: n => a * n * n, m: 'O expoente 3 desce a multiplicar.' }, { f: n => 3 * a * n, m: 'O expoente só baixa 1: de net³ passa a net².' }, { f: n => a * n ** 3, m: GD_COPY }] }; },
  R => { const a = R.int(1, 3), b = R.int(1, 4); return { o: `(${gdK(a)}net + ${b})²`, out: n => (a * n + b) ** 2, d: n => 2 * a * (a * n + b), as: `${2 * a}·(${gdK(a)}net + ${b})`,
    why: `Por fora é um quadrado: 2·(${gdK(a)}net + ${b}). Por dentro, a derivada de ${gdK(a)}net + ${b} é ${a}.`, miss: [{ f: n => 2 * (a * n + b), m: GD_INNER }, { f: n => 2 * a * n, m: `O + ${b} continua dentro do parênteses.` }] }; },
  R => { const a = R.int(1, 3); return { o: `exp(${gdK(a)}net)`, out: n => Math.exp(a * n), d: n => a * Math.exp(a * n), as: `${a > 1 ? a + '·' : ''}exp(${gdK(a)}net)`,
    why: a > 1 ? `A exponencial deriva-se nela própria, vezes a derivada de dentro, que é ${a}.` : 'A exponencial de net deriva-se nela própria.', miss: [{ f: n => Math.exp(a * n), m: GD_INNER }, { f: () => a, m: 'A exponencial não desaparece: fica igual e multiplica.' }] }; },
  R => { const b = R.int(1, 3); return { o: `exp(net² + ${b})`, out: n => Math.exp(n * n + b), d: n => 2 * n * Math.exp(n * n + b), as: `2·net·exp(net² + ${b})`,
    why: `A exponencial fica igual, vezes a derivada de dentro: a de net² + ${b} é 2·net.`, miss: [{ f: n => Math.exp(n * n + b), m: GD_INNER }, { f: n => 2 * n, m: 'A exponencial não desaparece: fica igual e multiplica.' }, { f: n => 2 * n * Math.exp(n * n), m: `O + ${b} continua dentro da exponencial.` }] }; },
  R => { const b = R.int(1, 5); return { o: `ln(net² + ${b})`, out: n => Math.log(n * n + b), d: n => 2 * n / (n * n + b), as: `2·net/(net² + ${b})`,
    why: `A derivada de ln(u) é u′/u. Com u = net² + ${b}, u′ = 2·net.`, miss: [{ f: n => 1 / (n * n + b), m: GD_INNER }, { f: n => 2 * n, m: `Falta dividir por net² + ${b}: a derivada de ln(u) é u′/u.` }, { f: n => 2 * n * Math.log(n * n + b), m: 'O logaritmo desaparece: a derivada de ln(u) é u′/u.' }] }; },
  R => { const a = R.int(1, 3); return { o: `tanh(${gdK(a)}net)`, out: n => Math.tanh(a * n), d: n => a * (1 - Math.tanh(a * n) ** 2), as: `${a > 1 ? a + '·' : ''}(1 − tanh²(${gdK(a)}net))`,
    why: `A derivada de tanh(u) é 1 − tanh²(u)${a > 1 ? `, vezes a derivada de dentro, que é ${a}` : ''}. Também se escreve ${a > 1 ? a + '·' : ''}(1 − o²).`, miss: [{ f: n => 1 - Math.tanh(a * n) ** 2, m: GD_INNER }, { f: n => a * Math.tanh(a * n) * (1 - Math.tanh(a * n)), m: 'Essa é a derivada da sigmoide. A da tanh é 1 − tanh².' }] }; },
  R => { const a = R.int(1, 3), s = n => gdSig(a * n); return { o: `σ(${gdK(a)}net)`, out: s, d: n => a * s(n) * (1 - s(n)), as: `${a > 1 ? a + '·' : ''}σ(${gdK(a)}net)·(1 − σ(${gdK(a)}net))`,
    why: `A derivada de σ(u) é σ(u)·(1 − σ(u))${a > 1 ? `, vezes a derivada de dentro, que é ${a}` : ''}. Também se escreve ${a > 1 ? a + '·' : ''}o·(1 − o).`, miss: [{ f: n => s(n) * (1 - s(n)), m: GD_INNER }, { f: n => a * (1 - s(n) ** 2), m: 'Essa é a forma da tanh. A da sigmoide é σ·(1 − σ).' }, { f: n => a * (1 - s(n)), m: 'Falta multiplicar também por σ.' }] }; },
  R => { const b = R.int(1, 4); return { o: `√(net² + ${b})`, out: n => Math.sqrt(n * n + b), d: n => n / Math.sqrt(n * n + b), as: `net/√(net² + ${b})`,
    why: `A derivada de √u é u′/(2√u). Com u = net² + ${b}, u′ = 2·net, e o 2 corta.`, miss: [{ f: n => 1 / (2 * Math.sqrt(n * n + b)), m: GD_INNER }, { f: n => 2 * n / Math.sqrt(n * n + b), m: 'A derivada de √u tem um 2 no denominador, que corta com o de 2·net.' }] }; },
];
const gdRule = R => { const F = R.pick(GD_FUN)(R);
  return { q: `Uma unidade tem **o = ${F.o}**, com net = wᵀx, e erro quadrático E = ½Σ(t − o)².\nA regra de treino é Δwⱼ = η Σ (t − o)·f′(net)·xⱼ. Quanto é **f′(net)**?`,
    res: [{ name: 'f′(net)', f: F.d, out: F.out, as: F.as, miss: gdCleanF(F.d, F.miss) }],
    e: `**1. Função:** o = f(net) = ${F.o}.\n**2. Derivar:** ${F.why}\nf′(net) = **${F.as}**\n**3. Regra completa:** Δwⱼ = η Σ (t − o)·${/^[^(]* [+−] /.test(F.as) ? `(${F.as})` : F.as}·xⱼ.` }; };

/* ---------- one update ---------- */
// the units: how the output and its derivative are worked out with numbers
const GD_UNIT = {
  lin: { o: 'net', f: n => n, d: () => 1, ot: (n, R) => `net = ${R.num(n)}`, dt: () => '1 (a unidade é linear)' },
  sq: { o: 'net²', f: n => n * n, d: n => 2 * n, ot: (n, R) => `${R.par(n)}² = ${R.num(n * n)}`, dt: (n, R) => `2·net = ${R.num(2 * n)}` },
  sq2: { o: '2net²', f: n => 2 * n * n, d: n => 4 * n, ot: (n, R) => `2·${R.par(n)}² = ${R.num(2 * n * n)}`, dt: (n, R) => `4·net = ${R.num(4 * n)}` },
  sig: { o: 'σ(net)', f: n => Math.round(gdSig(n) * 1000) / 1000, d: n => { const o = Math.round(gdSig(n) * 1000) / 1000; return o * (1 - o); }, ot: (n, R) => `σ(${R.num(n)}) = ${R.num(gdSig(n))}`,
    dt: (n, R) => { const o = R.num(gdSig(n)); return `o·(1 − o) = ${o}·${R.num(1 - Math.round(gdSig(n) * 1000) / 1000)} = ${R.num(GD_UNIT.sig.d(n))}`; } },
};
const gdNet = (w, x) => w.reduce((a, b, i) => a + b * x[i], 0);
const gdNetT = (w, x, R) => `${R.num(w[0])} + ${R.par(w[1])}·${R.par(x[1])} = ${R.num(gdNet(w, x))}`;
// One input and the bias: a second input would only repeat the same sum. x comes with its 1 for the bias.
const gdDraw = (R, U) => R.until(() => ({ w: [R.nz(-2, 2), R.nz(-2, 2)], x: [1, R.nz(-2, 3)], t: U === GD_UNIT.sig ? R.int(0, 1) : R.int(-2, 9), eta: R.pick([0.1, 0.1, 0.5, 1]) }),
  k => { const n = gdNet(k.w, k.x), e = k.t - U.f(n), s = k.eta * e * U.d(n); return n !== 0 && Math.abs(n) <= 3 && Math.abs(e) >= 0.05 && Math.abs(s) >= 0.03 && Math.abs(s) <= 4 && k.x[1] !== 1; });
// the new weights; s = −1 moves them the wrong way, n and o can be wrong on purpose
const gdStep = (k, U, s = 1, n = gdNet(k.w, k.x), o = U.f(n)) => { const m = s * k.eta * (k.t - o) * U.d(n); return k.w.map((b, i) => b + m * k.x[i]); };
const gdOne = R => { const U = GD_UNIT[R.pick(['lin', 'sq', 'sq', 'sq2', 'sig', 'sig'])], k = gdDraw(R, U), n = gdNet(k.w, k.x), o = U.f(n), d = U.d(n), e = k.t - o, dw = k.x.map(v => k.eta * e * d * v), nw = gdStep(k, U);
  return { q: `Unidade com **o = ${U.o}**, net = w₀ + w₁x e erro E = ½(t − o)².\n**w = ${R.vec(k.w)}**, com o bias primeiro, e **η = ${R.num(k.eta)}**.\nComo ficam os pesos depois de uma atualização com **x = ${R.num(k.x[1])}** e **t = ${R.num(k.t)}**?${U === GD_UNIT.sig ? '\nUsa σ(1) = 0,731; σ(2) = 0,881; σ(3) = 0,953 e σ(−z) = 1 − σ(z).' : ''}`,
    res: [{ name: 'w novo', ans: nw, miss: gdClean(nw, [{ v: gdStep(k, U, -1), m: 'Sinal trocado: com (t − o), a atualização soma-se.' }, ...(U === GD_UNIT.lin ? [] : [{ v: k.w.map((b, i) => b + k.eta * e * k.x[i]), m: 'Faltou multiplicar por f′(net).' }, { v: gdStep(k, U, 1, n, n), m: `Usaste net no lugar de o: falta aplicar ${U.o}.` }]),
        { v: k.w.map((b, i) => b + e * d * k.x[i]), m: 'Faltou a taxa de aprendizagem η.' }, { v: [k.w[0], nw[1]], m: 'O bias também se atualiza, com x₀ = 1.' }, { v: gdStep(k, U, 1, n - k.w[0]), m: 'Faltou somar o bias em net.' }, { v: dw, m: 'Isso é Δw: falta somar aos pesos antigos.' }]) }],
    e: `**1. Saída:** net = ${gdNetT(k.w, k.x, R)}${U === GD_UNIT.lin ? ', e o = net' : `; o = ${U.ot(n, R)}`}. Erro: t − o = ${R.num(e)}.\n**2. Derivada:** f′(net) = ${U.dt(n, R)}.\n**3. Atualizar:** w + η·(t − o)·f′(net)·(1; x) = ${R.vec(k.w)} + ${R.num(k.eta)}·${R.par(e)}·${R.par(d)}·${R.vec(k.x)} = **${R.vec(nw)}**.` }; };

/* ---------- two examples: batch or stochastic, linear unit ---------- */
const gdMany = R => { const sgd = R.chance(0.5), L = GD_UNIT.lin;
  const run = y => { const a = gdStep({ w: y.w, x: y.X[0], t: y.T[0], eta: y.eta }, L); return [a, gdStep({ w: a, x: y.X[1], t: y.T[1], eta: y.eta }, L)]; };
  const all = y => { const e = y.X.map((x, i) => y.T[i] - gdNet(y.w, x)), g = [0, 1].map(j => e[0] * y.X[0][j] + e[1] * y.X[1][j]); return { e, g, b: y.w.map((v, j) => v + y.eta * g[j]) }; };
  const k = R.until(() => ({ w: [R.int(-2, 2), R.nz(-2, 2)], X: [[1, R.int(-2, 3)], [1, R.int(-2, 3)]], T: [R.int(-2, 5), R.int(-2, 5)], eta: R.pick([0.1, 0.1, 0.5]) }),
    y => { const A = all(y), [s1, s2] = run(y);
      return y.X[0][1] !== y.X[1][1] && A.e.every(v => v && Math.abs(v) <= 4) && A.g.every(v => Math.abs(v) <= 9) && s2.some((v, j) => Math.abs(v - A.b[j]) > 0.05) && Math.abs(y.T[1] - gdNet(s1, y.X[1])) > 0.01; });
  const { e, g, b } = all(k), [s1, s2] = run(k), o = k.X.map(x => gdNet(k.w, x));
  const q = `Unidade linear (o = w₀ + w₁x) com erro E = ½Σ(t − o)², **w = ${R.vec(k.w)}** com o bias primeiro, e **η = ${R.num(k.eta)}**.\nExemplos: **x = ${R.num(k.X[0][1])}** com t = ${R.num(k.T[0])}, e depois **x = ${R.num(k.X[1][1])}** com t = ${R.num(k.T[1])}.\n`;
  if (sgd) return { q: `${q}Como ficam os pesos depois de uma época **estocástica**, pela ordem dada?`,
    res: [{ name: 'w final', ans: s2, miss: gdClean(s2, [{ v: b, m: 'Isso é batch. Na estocástica, o 2.º exemplo já usa os pesos atualizados com o 1.º.' }, { v: s1, m: 'Isso é só depois do 1.º exemplo: falta o 2.º.' }]) }],
    e: `Atualiza-se depois de **cada** exemplo, e o seguinte já usa os pesos novos.\n**1. 1.º exemplo:** o = ${R.num(o[0])}, t − o = ${R.num(e[0])} → w = ${R.vec(k.w)} + ${R.num(k.eta)}·${R.par(e[0])}·${R.vec(k.X[0])} = ${R.vec(s1)}.\n**2. 2.º exemplo:** o = ${gdNetT(s1, k.X[1], R)}, t − o = ${R.num(k.T[1] - gdNet(s1, k.X[1]))} → w = **${R.vec(s2)}**.\nEm batch dava ${R.vec(b)}.` };
  return { q: `${q}Como ficam os pesos depois de uma atualização **batch**?`,
    res: [{ name: 'w novo', ans: b, miss: gdClean(b, [{ v: s2, m: 'Isso é a estocástica: no batch os dois exemplos usam os pesos iniciais.' }, { v: k.w.map((v, j) => v + k.eta * g[j] / 2), m: 'Aqui soma-se, não se faz a média: E = ½Σ(t − o)².' }, { v: k.w.map((v, j) => v + k.eta * e[1] * k.X[1][j]), m: 'Só contaste o último exemplo: no batch somam-se todos.' },
      { v: s1, m: 'Só contaste o 1.º exemplo: no batch somam-se todos.' }, { v: k.w.map((v, j) => v - k.eta * g[j]), m: 'Sinal trocado: com (t − o), a atualização soma-se.' }, { v: k.w.map((v, j) => v + g[j]), m: 'Faltou a taxa de aprendizagem η.' }]) }],
    e: `Os dois exemplos usam os **mesmos** pesos, e só se atualiza no fim.\n**1. Erros:** o = ${R.num(o[0])} e ${R.num(o[1])}, logo t − o = ${R.num(e[0])} e ${R.num(e[1])}.\n**2. Somar (t − o)·(1; x):** ${R.par(e[0])}·${R.vec(k.X[0])} + ${R.par(e[1])}·${R.vec(k.X[1])} = ${R.vec(g)}.\n**3. Atualizar:** ${R.vec(k.w)} + ${R.num(k.eta)}·${R.vec(g)} = **${R.vec(b)}**.` }; };

/* ---------- find the mistake: one wrong line, and the next ones carry its value on ---------- */
// [the wrong line, what went wrong]
const GD_BUG = [[0, 'Faltou o bias w₀ no cálculo de net.'], [1, 'A função foi mal aplicada: o quadrado é net·net.'], [2, 'A derivada de net² é 2·net: faltou o 2.'], [3, 'O erro é t − o, e aqui está o − t.'], [3, 'Faltou multiplicar pela taxa de aprendizagem η.'], [4, 'Com (t − o), a atualização soma-se: w + Δw.']];
const gdBug = R => { const a = R.int(0, 5), U = GD_UNIT.sq;
  // bug: which mistake is made (−1: none). Returns the values and the lines as text
  const work = (k, bug) => { const n = gdNet(k.w, k.x) - (bug === 0 ? k.w[0] : 0), o = bug === 1 ? 2 * n : n * n, d = bug === 2 ? n : 2 * n, e = bug === 3 ? o - k.t : k.t - o, dw = k.x.map(v => (bug === 4 ? 1 : k.eta) * e * d * v), nw = k.w.map((b, i) => bug === 5 ? b - dw[i] : b + dw[i]);
    return { n, o, d, e, dw, nw, L: [`net = ${bug === 0 ? '' : `${R.num(k.w[0])} + `}${R.par(k.w[1])}·${R.par(k.x[1])} = ${R.num(n)}`, `o = net² = ${R.num(o)}`, `f′(net) = ${bug === 2 ? 'net' : '2·net'} = ${R.num(d)}`,
      `Δw = ${bug === 4 ? '' : `${R.num(k.eta)}·`}${bug === 3 ? `(${R.num(o)} − ${R.par(k.t)})` : `(${R.num(k.t)} − ${R.par(o)})`}·${R.par(d)}·${R.vec(k.x)} = ${R.vec(dw)}`, `w novo = ${R.vec(k.w)} ${bug === 5 ? '−' : '+'} ${R.vec(dw)} = ${R.vec(nw)}`] }; };
  const k = R.until(() => Object.assign(gdDraw(R, U), { eta: R.pick([0.1, 0.5]) }), y => { const g = work(y, -1), b = work(y, a); return Math.abs(g.n) !== 2 && b.n && g.e && b.e && Math.max(...[...g.nw, ...b.nw].map(Math.abs)) <= 60; });
  const b = work(k, a), g = work(k, -1), [line, why] = GD_BUG[a];
  return { q: `Unidade com **o = net²**, net = w₀ + w₁x, erro E = ½(t − o)², **w = ${R.vec(k.w)}** com o bias primeiro e **η = ${R.num(k.eta)}**. Exemplo **x = ${R.num(k.x[1])}** com **t = ${R.num(k.t)}**.\nUma linha está errada, e as seguintes usam o valor dela. **Qual é?**`,
    res: [{ pick: b.L, a: line }], e: `**Linha ${line + 1}:** ${why}\nCerto: ${g.L[line]}.\n${line < 4 ? `No fim, w novo = ${R.vec(g.nw)}.` : ''}`.trim() }; };

STUDY.grinds('ml', [
  { id: 'gd', skill: 'gd-rule', name: 'descida do gradiente', vars: [
    { id: 'rule', label: 'Derivar a regra', gen: gdRule },
    { id: 'one', label: 'Atualizar com um exemplo', gen: gdOne },
    { id: 'many', label: 'Batch e estocástica', gen: gdMany },
    { id: 'bug', label: 'Encontrar o erro', gen: gdBug },
  ] },
]);
