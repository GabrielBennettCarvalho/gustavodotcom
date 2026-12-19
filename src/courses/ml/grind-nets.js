/* ===== GRIND MODE: perceptron, logistic regression and neural networks =====
   Same rules and helpers as grind.js and grind-trees.js. A whole network belongs to the key problem: here, one value of it. */

/* ---------- Rosenblatt ---------- */
const gpSign = n => n >= 0 ? 1 : -1;
const gpStep = (w, x, t, eta) => { const o = gpSign(gSum(w.map((v, i) => v * x[i]))); return w.map((v, i) => v + eta * (t - o) * x[i]); };
const gpNetT = (w, x, R) => `${R.num(w[0])} + ${w.slice(1).map((v, i) => `${R.par(v)}·${R.par(x[i + 1])}`).join(' + ')} = ${R.num(gSum(w.map((v, i) => v * x[i])))}`;
const gpOne = R => {
  const hit = R.chance(0.3), k = R.until(() => ({ w: [R.nz(-2, 2), R.nz(-2, 2), R.nz(-2, 2)], x: [1, R.nz(-3, 3), R.nz(-3, 3)], t: R.pick([1, -1]), eta: R.pick([0.1, 0.5, 1]) }),
    y => { y.n = gSum(y.w.map((v, i) => v * y.x[i])); return y.n !== 0 && (gpSign(y.n) === y.t) === hit; });
  const o = gpSign(k.n), nw = gpStep(k.w, k.x, k.t, k.eta), mv = (c, b = 1) => k.w.map((v, i) => v + c * k.eta * (i ? 1 : b) * k.x[i]);
  return { q: `Perceptrão com o = sinal(wᵀx), **w = ${R.vec(k.w)}** com o bias primeiro, e **η = ${R.num(k.eta)}**.\nComo ficam os pesos, com a regra de Rosenblatt, depois de **x = ${R.vec(k.x.slice(1))}** com alvo **t = ${R.num(k.t)}**?`,
    res: gOne('w novo', nw, hit ? [[mv(k.t), 'O exemplo já está bem classificado: os pesos só mudam quando erra.'], [mv(2 * k.t), 'O exemplo já está bem classificado: os pesos só mudam quando erra.']]
      : [[mv(k.t), `A diferença t − o é ${R.num(k.t - o)}, não ${R.num(k.t)}: a saída era ${R.num(o)}.`], [mv(-2 * k.t), 'Sinal trocado: soma-se η(t − o)x.'], [k.w, 'O exemplo está mal classificado: os pesos têm de mudar.'], [mv(2 * k.t, 0), 'O bias também se atualiza, com x₀ = 1.']]),
    e: `**1. Saída:** net = ${gpNetT(k.w, k.x, R)} → o = ${R.num(o)}.\n` + (hit ? `**2.** Acertou (o = t), por isso t − o = 0 e os pesos não mudam: **${R.vec(nw)}**.`
      : `**2. Errou:** t − o = ${R.num(k.t)} − ${R.par(o)} = ${R.num(k.t - o)}.\n**3. Atualizar:** ${R.vec(k.w)} + ${R.num(k.eta)}·${R.par(k.t - o)}·${R.vec(k.x)} = **${R.vec(nw)}**.`) };
};
const gpLine = R => {
  const k = R.until(() => ({ w: [R.nz(-6, 6), R.nz(-3, 3), R.nz(-2, 2)], a: R.nz(-3, 3) }), y => { y.b = -(y.w[0] + y.w[1] * y.a) / y.w[2]; return Number.isInteger(y.b * 2) && Math.abs(y.b) <= 8 && y.b !== 0; });
  const s = k.w[0] + k.w[1] * k.a;
  return { q: `Um perceptrão aprendeu **w = ${R.vec(k.w)}**, com o bias primeiro.\nEm que valor de x₂ passa a fronteira de decisão quando **x₁ = ${R.num(k.a)}**?`,
    res: gOne('x₂', k.b, [[-k.b, 'Sinal trocado: ao passar para o outro lado, os termos mudam de sinal.'], [-(k.w[1] * k.a) / k.w[2], 'Faltou o bias w₀.'], [-s, 'Faltou dividir por w₂.']]),
    e: `A fronteira é onde net = 0: w₀ + w₁x₁ + w₂x₂ = 0.\n**1.** ${R.num(k.w[0])} + ${R.par(k.w[1])}·${R.par(k.a)} + ${R.par(k.w[2])}·x₂ = 0.\n**2.** x₂ = −${R.par(s)}/${R.par(k.w[2])} = **${R.num(k.b)}**.` };
};
const gpTwo = R => {
  const net = (w, x) => w[0] + w[1] * x[1];
  const k = R.until(() => ({ w: [R.int(-2, 2), R.nz(-2, 2)], X: [[1, R.nz(-3, 3)], [1, R.nz(-3, 3)]], T: [R.pick([1, -1]), R.pick([1, -1])], eta: R.pick([0.5, 1]) }),
    y => { y.a = gpStep(y.w, y.X[0], y.T[0], y.eta); y.b = gpStep(y.a, y.X[1], y.T[1], y.eta); return y.X[0][1] !== y.X[1][1] && net(y.w, y.X[0]) && net(y.w, y.X[1]) && net(y.a, y.X[1]) && y.a.join() !== y.w.join(); });
  const o1 = gpSign(net(k.w, k.X[0])), n2 = net(k.a, k.X[1]), o2 = gpSign(n2), old = gpStep(k.w, k.X[1], k.T[1], k.eta);
  return { q: `Perceptrão com uma entrada, o = sinal(w₀ + w₁x), **w = ${R.vec(k.w)}** e **η = ${R.num(k.eta)}**.\nComo ficam os pesos depois de uma época com **x = ${R.num(k.X[0][1])}** (t = ${R.num(k.T[0])}) e depois **x = ${R.num(k.X[1][1])}** (t = ${R.num(k.T[1])})?`,
    res: gOne('w final', k.b, [[k.a, 'Isso é só depois do 1.º exemplo: falta ver o 2.º.'], [k.a.map((v, i) => v + old[i] - k.w[i]), 'O 2.º exemplo já se testa com os pesos novos, não com os iniciais.'], [k.w, 'O 1.º exemplo está mal classificado: os pesos têm de mudar.']]),
    e: `**1. x = ${R.num(k.X[0][1])}:** net = ${R.num(net(k.w, k.X[0]))} → o = ${R.num(o1)}, errou. w = ${R.vec(k.w)} + ${R.num(k.eta)}·${R.par(k.T[0] - o1)}·${R.vec(k.X[0])} = ${R.vec(k.a)}.\n**2. x = ${R.num(k.X[1][1])}**, já com estes pesos: net = ${R.num(n2)} → o = ${R.num(o2)}, ${o2 === k.T[1] ? 'acertou: não muda' : 'errou: atualiza outra vez'}. w = **${R.vec(k.b)}**.` };
};

/* ---------- logistic regression ---------- */
const G_SIG = 'Usa σ(1) = 0,731; σ(2) = 0,881; σ(3) = 0,953 e σ(−z) = 1 − σ(z).';
const gsStep = (w, x, t, eta) => { const o = GD_UNIT.sig.f(gdNet(w, x)); return w.map((v, i) => v + eta * (t - o) * x[i]); };
const glOne = R => {
  const k = R.until(() => ({ w: [R.nz(-4, 4), R.nz(-3, 3)], x: [1, R.nz(-4, 5)], t: R.int(0, 1), eta: R.pick([0.1, 0.2, 0.5, 1]) }), y => { const n = gdNet(y.w, y.x); return n && Math.abs(n) <= 3 && y.x[1] !== 1 && y.eta * Math.abs(y.t - GD_UNIT.sig.f(n)) >= 0.05; });
  const n = gdNet(k.w, k.x), o = GD_UNIT.sig.f(n), e = k.t - o, nw = gsStep(k.w, k.x, k.t, k.eta);
  return { q: `Regressão logística com **entropia cruzada**, p = σ(w₀ + w₁x), **w = ${R.vec(k.w)}** e **η = ${R.num(k.eta)}**.\nComo ficam os pesos depois de uma atualização com **x = ${R.num(k.x[1])}** e **t = ${k.t}**?\n${G_SIG}`,
    res: gOne('w novo', nw, [[gdStep(k, GD_UNIT.sig), 'Multiplicaste por o(1 − o). Isso é com erro quadrático: na entropia cruzada esse fator corta.'], [k.w.map((v, i) => v - k.eta * e * k.x[i]), 'Sinal trocado: com (t − o), a atualização soma-se.'],
      [k.w.map((v, i) => v + k.eta * (k.t - n) * k.x[i]), 'Usaste net no lugar de o: falta aplicar a sigmoide.'], [[k.w[0], nw[1]], 'O bias também se atualiza, com x₀ = 1.'], [k.w.map((v, i) => v + e * k.x[i]), 'Faltou a taxa de aprendizagem η.']]),
    e: `**1. Saída:** net = ${gdNetT(k.w, k.x, R)} → o = σ(${R.num(n)}) = ${R.num(o)}.\n**2. Erro:** t − o = ${R.num(e)}. Com entropia cruzada não há f′: Δw = η(t − o)x.\n**3. Atualizar:** ${R.vec(k.w)} + ${R.num(k.eta)}·${R.par(e)}·${R.vec(k.x)} = **${R.vec(nw)}**.` };
};
const glBatch = R => {
  const k = R.until(() => ({ w: [R.int(-2, 2), R.nz(-2, 2)], X: [[1, R.int(-2, 2)], [1, R.int(-2, 2)]], T: [R.int(0, 1), R.int(0, 1)], eta: R.pick([0.5, 1]) }), y => { const n = y.X.map(x => gdNet(y.w, x)); return y.X[0][1] !== y.X[1][1] && n.every(v => v && Math.abs(v) <= 3); });
  const n = k.X.map(x => gdNet(k.w, x)), o = n.map(GD_UNIT.sig.f), e = o.map((v, i) => k.T[i] - v), g = [0, 1].map(j => e[0] * k.X[0][j] + e[1] * k.X[1][j]), b = k.w.map((v, j) => v + k.eta * g[j]);
  return { q: `Regressão logística com entropia cruzada, p = σ(w₀ + w₁x), **w = ${R.vec(k.w)}** e **η = ${R.num(k.eta)}**.\nComo ficam os pesos depois de uma atualização **batch** com **x = ${R.num(k.X[0][1])}** (t = ${k.T[0]}) e **x = ${R.num(k.X[1][1])}** (t = ${k.T[1]})?\n${G_SIG}`,
    res: gOne('w novo', b, [[gsStep(k.w, k.X[0], k.T[0], k.eta), 'Só contaste o 1.º exemplo: no batch somam-se todos.'], [gsStep(k.w, k.X[1], k.T[1], k.eta), 'Só contaste o 2.º exemplo: no batch somam-se todos.'], [k.w.map((v, j) => v - k.eta * g[j]), 'Sinal trocado: com (t − o), a atualização soma-se.'],
      [k.w.map((v, j) => v + k.eta * gSum([0, 1].map(i => e[i] * o[i] * (1 - o[i]) * k.X[i][j]))), 'Multiplicaste por o(1 − o): na entropia cruzada esse fator corta.'], [k.w.map((v, j) => v + k.eta * g[j] / 2), 'Aqui soma-se, não se faz a média.']]),
    e: `**1. Saídas:** net = ${R.num(n[0])} e ${R.num(n[1])} → o = ${R.num(o[0])} e ${R.num(o[1])}; t − o = ${R.num(e[0])} e ${R.num(e[1])}.\n**2. Somar (t − o)·(1; x):** ${R.par(e[0])}·${R.vec(k.X[0])} + ${R.par(e[1])}·${R.vec(k.X[1])} = ${R.vec(g)}.\n**3. Atualizar:** ${R.vec(k.w)} + ${R.num(k.eta)}·${R.vec(g)} = **${R.vec(b)}**.` };
};
const G_PROB = [[0.7, 0.2, 0.1], [0.6, 0.3, 0.1], [0.5, 0.3, 0.2], [0.8, 0.1, 0.1], [0.4, 0.4, 0.2], [0.5, 0.4, 0.1]];
const glSoft = R => {
  const o = gShuf(R, R.pick(G_PROB)), c = R.int(0, 2), t = [0, 1, 2].map(i => i === c ? 1 : 0), b = [R.int(-1, 1), R.int(-1, 1), R.int(-1, 1)], eta = R.pick([0.1, 0.5, 1]), d = o.map((v, i) => v - t[i]), nb = b.map((v, i) => v - eta * d[i]);
  return { q: `Saída **softmax** com entropia cruzada: **o = ${R.vec(o)}**, e a classe certa é a **${c + 1}.ª**.\nCom biases **b = ${R.vec(b)}** e **η = ${R.num(eta)}**, como ficam depois de uma atualização?`,
    res: gOne('b novo', nb, [[b.map((v, i) => v + eta * d[i]), 'Sinal trocado: subtrai-se η(o − t).'], [b.map((v, i) => v - eta * o[i]), 'Faltou subtrair o alvo: δ = o − t.'], [b.map((v, i) => v - eta * d[i] * o[i] * (1 - o[i])), 'Com softmax e entropia cruzada não há f′: δ = o − t.'], [b.map((v, i) => i === c ? nb[i] : v), 'As outras classes também mudam: o δ delas é o − 0.']]),
    e: `**1. Alvo:** t = ${R.vec(t)}.\n**2. Delta:** δ = o − t = ${R.vec(d)}, que é também o gradiente dos biases.\n**3. Atualizar:** b − η·δ = **${R.vec(nb)}**. A classe certa sobe e as outras descem.` };
};

/* ---------- forward propagation ---------- */
const gmMul = (W, x) => W.map(r => gSum(r.map((v, i) => v * x[i])));
const G_ACT = { relu: ['ReLU', z => Math.max(0, z)], sq: ['f(z) = z²', z => z * z] };
const gfNet = R => {
  const k = R.until(() => ({ W: [[R.int(-2, 2), R.int(-2, 2)], [R.int(-2, 2), R.int(-2, 2)]], b: [R.int(-1, 1), R.int(-1, 1)], x: [R.nz(-2, 3), R.nz(-2, 3)], v: [R.nz(-2, 3), R.nz(-2, 3)], c: R.nz(-2, 2), f: R.pick(['relu', 'relu', 'sq']) }),
    y => { y.z = gmMul(y.W, y.x).map((v, i) => v + y.b[i]); y.a = y.z.map(G_ACT[y.f][1]);
      return y.W.every(r => r.some(v => v)) && y.b.some(v => v) && y.W[0][1] !== y.W[1][0] && (y.f === 'sq' ? y.z.every(v => v && Math.abs(v) <= 3) : y.z.some(v => v < 0) && y.z.some(v => v > 0)); });
  const F = G_ACT[k.f][1], out = a => k.v[0] * a[0] + k.v[1] * a[1] + k.c, o = out(k.a), T = gmMul([[k.W[0][0], k.W[1][0]], [k.W[0][1], k.W[1][1]]], k.x).map((v, i) => F(v + k.b[i]));
  return { q: `Rede 2-2-1 com **${G_ACT[k.f][0]}** na camada escondida e saída linear.\nQuanto é a saída x[2] para **x[0] = ${R.vec(k.x)}**?`,
    d: [{ mat: [{ n: 'W[1]', v: k.W }, { n: 'b[1]', v: k.b.map(v => [v]) }] }, { mat: [{ n: 'W[2]', v: [k.v] }, { n: 'b[2]', v: [[k.c]] }] }],
    res: gOne('x[2]', o, [[out(k.z), 'Faltou aplicar a ativação na camada escondida.'], [o - k.c, 'Faltou somar b[2].'], [out(gmMul(k.W, k.x).map(F)), 'Faltou somar b[1].'], [out(T), 'Cada neurónio é uma linha de W[1], não uma coluna.'], [F(o), 'A saída é linear: não leva ativação.']]),
    e: `**1. Camada escondida:** z[1] = W[1]x[0] + b[1] = ${R.vec(k.z)}.\n**2. Ativação:** x[1] = ${R.vec(k.a)}${k.f === 'relu' ? ' (a ReLU põe os negativos a 0)' : ''}.\n**3. Saída:** ${R.par(k.v[0])}·${R.num(k.a[0])} + ${R.par(k.v[1])}·${R.num(k.a[1])} + ${R.par(k.c)} = **${R.num(o)}**.` };
};
const gfDim = R => {
  const A = R.until(() => { const n = R.int(3, 4); return Array.from({ length: n }, () => R.int(2, 9)); }, a => new Set(a).size === a.length), l = R.int(1, A.length - 1);
  return { q: `Uma rede tem a arquitetura **${A.join('-')}** (entrada primeiro).\nQual é o tamanho da matriz **W[${l}]**, em (linhas; colunas)?`,
    res: gOne(`W[${l}]`, [A[l], A[l - 1]], [[[A[l - 1], A[l]], 'Está ao contrário: há uma linha por neurónio e uma coluna por entrada.'], ...(l < A.length - 1 ? [[[A[l + 1], A[l]], `Isso é W[${l + 1}]: a camada 0 é a entrada.`]] : []), ...(l > 1 ? [[[A[l - 1], A[l - 2]], `Isso é W[${l - 1}]: a camada 0 é a entrada.`]] : []),
      [[A[l], A[l - 1] + 1], 'O bias não é uma coluna de W: está à parte, em b.']]),
    e: `W[${l}] liga a camada ${l - 1}, com ${A[l - 1]} unidades, à camada ${l}, com ${A[l]}.\nTem uma linha por neurónio e uma coluna por entrada: **(${A[l]}; ${A[l - 1]})**. Só assim W[${l}]·x[${l - 1}] faz sentido.` };
};
const gfPar = R => {
  const A = R.until(() => { const n = R.int(3, 4); return Array.from({ length: n }, () => R.int(1, 8)); }, a => a[0] > 1), L = A.slice(1).map((n, i) => [A[i], n]), w = gSum(L.map(([a, b]) => a * b)), v = gSum(L.map(([a, b]) => (a + 1) * b));
  return { q: `Quantos parâmetros (pesos e biases) tem uma rede **${A.join('-')}**?`,
    res: gOne('parâmetros', v, [[w, 'Faltaram os biases: um por neurónio, menos na entrada.'], [w + A.length - 1, 'O bias é um por neurónio, não um por camada.'], [v + A[0], 'A camada de entrada não tem biases.'], [gSum(L.map(([a, b]) => a * (b + 1))), 'O bias junta-se às entradas de cada neurónio: (entradas + 1)·neurónios.']]),
    e: `Cada neurónio tem um peso por entrada e um bias: (entradas + 1)·neurónios.\n${L.map(([a, b]) => `(${a} + 1)·${b}`).join(' + ')} = ${L.map(([a, b]) => (a + 1) * b).join(' + ')} = **${v}**.` };
};

/* ---------- backpropagation ---------- */
// the output layer: activation, error, f′ as text and as a function of (z, x); null when f′ cancels
const G_OUT = {
  soft: ['softmax', 'entropia cruzada', '', null], sigce: ['sigmoide', 'entropia cruzada', '', null],
  lin: ['linear', 'erro quadrático', 'f′ = 1', () => 1], sig: ['sigmoide', 'erro quadrático', 'f′ = x(1 − x)', (z, a) => a * (1 - a)],
  tanh: ['tanh', 'erro quadrático', 'f′ = 1 − x²', (z, a) => 1 - a * a], sq: ['f(z) = 2z²', 'erro quadrático', 'f′ = 4z', z => 4 * z],
};
const gbOut = R => {
  const id = R.pick(['soft', 'soft', 'sigce', 'lin', 'sig', 'tanh', 'sq', 'sq']), [act, err, ft, f] = G_OUT[id];
  const k = R.until(() => {
    if (id === 'soft') { const p = R.pick([0.1, 0.2, 0.3, 0.6, 0.7, 0.8, 0.9]), c = R.int(0, 1); return { a: [p, 1 - p], t: [1 - c, c] }; }
    if (id === 'sigce' || id === 'sig') return { a: [R.pick([0.1, 0.3, 0.7, 0.9]), R.pick([0.2, 0.4, 0.5, 0.6, 0.8])], t: [R.int(0, 1), R.int(0, 1)] };
    if (id === 'tanh') return { a: [R.pick([-0.8, -0.5, 0.5, 0.6]), R.pick([-0.6, -0.4, 0, 0.8])], t: [R.pick([-1, 1]), R.pick([-1, 1])] };
    if (id === 'sq') { const z = [R.nz(-2, 2), R.nz(-2, 2)]; return { z, a: z.map(v => 2 * v * v), t: [R.int(0, 9), R.int(0, 9)] }; }
    return { a: [R.int(-3, 5), R.int(-3, 5)], t: [R.int(-3, 5), R.int(-3, 5)] }; }, y => y.a.every((v, i) => Math.abs(v - y.t[i]) > 0.05));
  const d0 = k.a.map((v, i) => v - k.t[i]), fp = f ? k.a.map((v, i) => f(k.z ? k.z[i] : 0, v)) : [1, 1], d = d0.map((v, i) => v * fp[i]);
  return { q: `Saída **${act}** com **${err}**${f ? ', E = ½Σ(x − t)²' : ''}.\nA forward deu ${k.z ? `z[2] = ${R.vec(k.z)} e ` : ''}**x[2] = ${R.vec(k.a)}**, e o alvo é **t = ${R.vec(k.t)}**. Quanto é δ[2] = ∂E/∂z[2]?`,
    res: gOne('δ[2]', d, [...(f ? [[d0, `Faltou multiplicar por f′(z): aqui ${ft}.`]] : [[d0.map((v, i) => v * k.a[i] * (1 - k.a[i])), 'Com entropia cruzada o f′ corta: fica só x − t.']]), [d.map(v => -v), 'Sinal trocado: é x − t.'], [fp.map((v, i) => v * k.a[i]), 'Faltou subtrair o alvo t.']]),
    e: f ? `Com erro quadrático, δ = (x − t) ⊙ f′(z).\n**1.** x − t = ${R.vec(d0)}.\n**2.** ${ft}: ${R.vec(fp)}.\n**3.** Elemento a elemento: **${R.vec(d)}**.` : `Com ${act} e entropia cruzada, o f′ corta e fica δ = x − t.\n${R.vec(k.a)} − ${R.vec(k.t)} = **${R.vec(d)}**.` };
};
const G_HID = { relu: ['ReLU', '1 se z > 0, senão 0', z => z > 0 ? 1 : 0], sig: ['sigmoide', 'x(1 − x)', (z, a) => a * (1 - a)], tanh: ['tanh', '1 − x²', (z, a) => 1 - a * a] };
const gbHid = R => {
  const id = R.pick(['relu', 'relu', 'sig', 'tanh']), [act, ft, f] = G_HID[id];
  const k = R.until(() => ({ W: [[R.int(-2, 3), R.int(-2, 3)], [R.int(-2, 3), R.int(-2, 3)]], d: [R.nz(-4, 4) / 2, R.nz(-4, 4) / 2], z: [R.nz(-3, 3), R.nz(-3, 3)], a: id === 'sig' ? [R.pick([0.5, 0.2, 0.8]), R.pick([0.5, 0.6, 0.9])] : [R.pick([0, 0.5, -0.5]), R.pick([0.6, -0.8, 0])] }),
    y => { y.g = [0, 1].map(j => y.W[0][j] * y.d[0] + y.W[1][j] * y.d[1]); return y.W[0][1] !== y.W[1][0] && y.g.every(v => v) && (id !== 'relu' || (y.z.some(v => v < 0) && y.z.some(v => v > 0))); });
  const fp = k.z.map((z, i) => f(z, k.a[i])), v = k.g.map((x, i) => x * fp[i]), wr = gmMul(k.W, k.d);
  return { q: `Camada escondida com **${act}** e **${id === 'relu' ? `z[1] = ${R.vec(k.z)}` : `x[1] = ${R.vec(k.a)}`}**. Já tens **δ[2] = ${R.vec(k.d)}**.\nQuanto é δ[1]?`, d: { mat: [{ n: 'W[2]', v: k.W }] },
    res: gOne('δ[1]', v, [[k.g, `Faltou multiplicar por f′(z[1]): na ${act} é ${ft}.`], [wr.map((x, i) => x * fp[i]), 'Para trás usa-se W[2] transposta: cada coluna dá um valor.'], [k.d.map((x, i) => x * fp[i]), 'Faltou propagar pelos pesos: (W[2])ᵀδ[2].']]),
    e: `δ[1] = (W[2])ᵀδ[2] ⊙ f′(z[1]).\n**1. Para trás:** (W[2])ᵀδ[2] = (${[0, 1].map(j => `${R.par(k.W[0][j])}·${R.par(k.d[0])} + ${R.par(k.W[1][j])}·${R.par(k.d[1])}`).join('; ')}) = ${R.vec(k.g)}.\n**2. f′(z[1])** (${ft}): ${R.vec(fp)}.\n**3.** Elemento a elemento: **${R.vec(v)}**.` };
};
const gbUpd = R => {
  const k = R.until(() => ({ w: [[R.int(-2, 2), R.int(-2, 2)], [R.int(-2, 2), R.int(-2, 2)]], d: [R.nz(-4, 4) / 2, R.nz(-4, 4) / 2], a: [R.int(0, 3), R.int(1, 3)], eta: R.pick([0.1, 0.5]), r: R.int(0, 1) }), y => Math.abs(y.d[0]) !== Math.abs(y.d[1]) && y.a[0] !== y.a[1]);
  const w = k.w[k.r], d = k.d[k.r], go = (c, u) => w.map((v, i) => v + c * u[i]), v = go(-k.eta * d, k.a), g = k.a.map(x => x * d);
  return { q: `Já tens **x[1] = ${R.vec(k.a)}** e **δ[2] = ${R.vec(k.d)}**, com **η = ${R.num(k.eta)}**.\nComo fica a **${k.r + 1}.ª linha** de W[2] depois da atualização?`, d: { mat: [{ n: 'W[2]', v: k.w }] },
    res: gOne('linha', v, [[go(k.eta * d, k.a), 'Sinal trocado: descer o gradiente é subtrair.'], [go(-k.eta * k.d[1 - k.r], k.a), `A ${k.r + 1}.ª linha usa o ${k.r + 1}.º δ.`], [go(-d, k.a), 'Faltou a taxa de aprendizagem η.'], [go(-k.eta * k.a[k.r], k.d), 'Trocaste δ e x: o gradiente é δ[2]·(x[1])ᵀ, com uma linha por neurónio de saída.'], [go(-k.eta * d, [1, 1]), 'Faltou multiplicar por x[1].']]),
    e: `O gradiente é δ[2]·(x[1])ᵀ: a ${k.r + 1}.ª linha usa δ = ${R.num(d)}.\n**1. Gradiente:** ${R.par(d)}·${R.vec(k.a)} = ${R.vec(g)}.\n**2. Atualizar:** ${R.vec(w)} − ${R.num(k.eta)}·${R.vec(g)} = **${R.vec(v)}**.` };
};

STUDY.grinds('ml', [
  { id: 'pe', skill: 'pe-update', name: 'perceptrão', vars: [{ id: 'one', label: 'Uma atualização', gen: gpOne }, { id: 'line', label: 'A fronteira', gen: gpLine }, { id: 'two', label: 'Uma época', gen: gpTwo }] },
  { id: 'lg', skill: 'lg', name: 'regressão logística', vars: [{ id: 'one', label: 'Um exemplo', gen: glOne }, { id: 'batch', label: 'Batch', gen: glBatch }, { id: 'soft', label: 'Softmax', gen: glSoft }] },
  { id: 'fwd', skill: 'mlp-fwd', name: 'forward propagation', vars: [{ id: 'net', label: 'Calcular a saída', gen: gfNet }, { id: 'dim', label: 'Tamanho das matrizes', gen: gfDim }, { id: 'par', label: 'Contar parâmetros', gen: gfPar }] },
  { id: 'bp', skill: 'mlp-bp', name: 'backpropagation', vars: [{ id: 'out', label: 'Delta da saída', gen: gbOut }, { id: 'hid', label: 'Delta da camada escondida', gen: gbHid }, { id: 'upd', label: 'Atualizar pesos', gen: gbUpd }] },
]);
