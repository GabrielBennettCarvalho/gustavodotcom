/* ===== GRIND MODE: k-means, cluster validation, EM and PCA =====
   Same rules and helpers as grind.js and grind-trees.js. */

/* ---------- k-means ---------- */
const gkmIt = R => {
  const man = R.chance(0.4), dist = man ? (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) : (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, pt = () => [R.int(-3, 5), R.int(-3, 5)];
  const k = R.until(() => ({ P: [pt(), pt(), pt(), pt()], C: [pt(), pt()], j: R.int(0, 1) }),
    y => { const D = y.P.map(p => y.C.map(c => dist(p, c))); y.w = D.map(d => d[0] < d[1] ? 0 : 1); y.in = y.P.filter((p, i) => y.w[i] === y.j); return D.every(d => d[0] !== d[1]) && new Set(y.P.map(String)).size === 4 && y.in.length >= 2 && y.in.length <= 3; });
  const av = A => [0, 1].map(i => gMean(A.map(p => p[i]))), v = av(k.in), out = k.P.filter((p, i) => k.w[i] !== k.j), nm = `c${GS[k.j]}`;
  return { q: `k-means com distância **${man ? 'Manhattan' : 'euclidiana'}** e centros iniciais **c₁ = ${R.vec(k.C[0])}** e **c₂ = ${R.vec(k.C[1])}**.\nOs pontos são ${k.P.map((p, i) => `x${GS[i]} = ${R.vec(p)}`).join(', ')}.\nOnde fica **${nm}** depois de uma iteração?`,
    res: gOne(nm, v, [[av(out), `Esses são os pontos do outro cluster: pede-se ${nm}.`], [av([...k.in, k.C[k.j]]), 'O centro antigo não entra na média, só os pontos.'], [av(k.P), 'Só entram os pontos mais próximos deste centro.'], [[0, 1].map(i => gSum(k.in.map(p => p[i]))), 'Faltou dividir pelo número de pontos do cluster.'], [k.C[k.j], 'Esse é o centro inicial: falta recalculá-lo.']]),
    e: `**1. Atribuir:** ficam com ${nm} os pontos mais perto dele do que de c${GS[1 - k.j]}: ${k.P.map((p, i) => k.w[i] === k.j ? `x${GS[i]}` : '').filter(Boolean).join(', ')}.\n**2. Média** desses pontos: ${nm} = **${R.vec(v)}**.` };
};
const gkmEnd = R => {
  const step = (P, c) => { const w = P.map(p => Math.abs(p - c[0]) < Math.abs(p - c[1]) ? 0 : 1); return { w, c: [0, 1].map(j => gMean(P.filter((p, i) => w[i] === j))) }; };
  const k = R.until(() => { const P = R.until(() => Array.from({ length: 5 }, () => R.int(0, 14)), a => new Set(a).size === 5).sort((a, b) => a - b); return { P, c: [P[R.int(0, 1)], P[R.int(2, 4)]] }; },
    // exactly two iterations that change something, and no point ever half way between the centres
    y => { let c = y.c; y.S = []; for (let i = 0; i < 4; i++) { if (y.P.some(p => Math.abs(Math.abs(p - c[0]) - Math.abs(p - c[1])) < 1e-9)) return false; const s = step(y.P, c); y.S.push(s); if (String(s.c) === String(c)) break; c = s.c; }
      return y.S.length === 3 && String(y.S[2].c) === String(y.S[1].c) && String(y.S[0].w) !== String(y.S[1].w); });
  const v = k.S[2].c, g = (s, j) => `{${k.P.filter((p, i) => s.w[i] === j).join(', ')}}`;
  return { q: `k-means a uma dimensão com os pontos **${k.P.join(', ')}** e centros iniciais **c₁ = ${k.c[0]}** e **c₂ = ${k.c[1]}**.\nOnde ficam os centros (c₁; c₂) **quando converge**?`,
    res: gOne('centros', v, [[k.S[0].c, 'Isso é depois da 1.ª iteração: na 2.ª ainda há um ponto que muda de cluster.'], [[v[1], v[0]], 'Trocaste a ordem: primeiro c₁.']]),
    e: `${k.S.slice(0, 2).map((s, i) => `**${i + 1}.ª iteração:** ${g(s, 0)} e ${g(s, 1)} → centros ${R.num(s.c[0])} e ${R.num(s.c[1])}.`).join('\n')}\nNa 3.ª ninguém muda de cluster: convergiu em **${R.vec(v)}**.` };
};

/* ---------- validation ---------- */
const gvSil = R => {
  const k = R.until(() => { const n = R.chance(0.5) ? 3 : 2, s = [R.int(2, 3), R.int(1, 2), R.int(1, 2)].slice(0, n); return { C: s.map(m => Array.from({ length: m }, () => R.int(0, 16)).sort((a, b) => a - b)) }; },
    y => { const all = y.C.flat(), p = y.p = y.C[0][0]; y.a = gSum(y.C[0].map(q => Math.abs(q - p))) / (y.C[0].length - 1); y.B = y.C.slice(1).map(c => gMean(c.map(q => Math.abs(q - p)))); y.b = Math.min(...y.B);
      // mostly well placed points, and now and then one that belongs next door
      return new Set(all).size === all.length && y.a !== y.b && Math.abs(y.b - y.a) / Math.max(y.a, y.b) < 0.95 && (y.a < y.b || p % 3 === 0) && (y.B.length < 2 || y.B[0] !== y.B[1]); });
  const s = (a, b) => (b - a) / Math.max(a, b), v = s(k.a, k.b), oth = k.C.slice(1).flat(), m = k.C[0].length;
  return { q: `Pontos a uma dimensão, em ${k.C.length} clusters: ${k.C.map((c, i) => `**C${GS[i]} = {${c.join(', ')}}**`).join(', ')}.\nQual é a silhueta do ponto **${k.p}**?`,
    res: gOne(`s(${k.p})`, v, [[s(k.a * (m - 1) / m, k.b), 'Em a, o próprio ponto não conta: divide por um a menos.'], [s(k.a, gMean(oth.map(q => Math.abs(q - k.p)))), 'b é a média ao cluster vizinho mais próximo, não a todos os outros pontos.'], [s(k.a, Math.max(...k.B)), 'b usa o cluster vizinho mais próximo, não o mais afastado.'], [-v, 'A ordem é b − a: positivo quando o ponto está bem no seu cluster.']]),
    e: `**1. a** = distância média aos outros de C₁ = ${R.num(k.a)}.\n**2. b** = menor distância média a outro cluster: ${k.B.map((b, i) => `C${GS[i + 1]} = ${R.num(b)}`).join(', ')} → b = ${R.num(k.b)}.\n**3. s** = (b − a)/max(a, b) = (${R.num(k.b)} − ${R.num(k.a)})/${R.num(Math.max(k.a, k.b))} = **${R.num(v)}**.${v < 0 ? '\nÉ negativa: está mais perto do cluster vizinho.' : ''}` };
};
const gvPur = R => {
  const L = ['A', 'B', 'C'], top = c => Math.max(...L.map(l => c.filter(v => v === l).length));
  const k = R.until(() => { const n = R.int(2, 3); return { C: Array.from({ length: n }, () => { const m = R.int(2, 5); return Array.from({ length: m }, () => R.pick(L)); }) }; }, y => { y.m = y.C.map(top); y.n = y.C.flat().length; return y.m.some((m, i) => m < y.C[i].length) && new Set(y.C.map(c => c.length)).size > 1; });
  const v = gSum(k.m) / k.n;
  return { q: `Um clustering deu estes grupos, aqui com a classe verdadeira de cada ponto:\n${k.C.map((c, i) => `• C${GS[i]}: ${c.join(', ')}`).join('\n')}\nQual é a pureza?`,
    res: gOne('pureza', v, [[gMean(k.m.map((m, i) => m / k.C[i].length)), 'Os clusters têm tamanhos diferentes: soma primeiro e divide no fim por todos.'], [top(k.C.flat()) / k.n, 'Conta-se a classe mais comum em cada cluster, não no total.'], [gSum(k.m) / k.C.length, 'Divide pelo número de pontos, não pelo de clusters.']]),
    e: `**1. Classe mais comum de cada cluster:** ${k.m.map((m, i) => `C${GS[i]} = ${m}`).join(', ')}.\n**2. Pureza:** (${k.m.join(' + ')})/${k.n} = **${R.num(v)}**.` };
};

/* ---------- EM ---------- */
const geResp = R => {
  const k = R.until(() => ({ p: R.pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.7]), l: [R.int(1, 9) / 20, R.int(1, 9) / 20] }), y => { const a = y.p * y.l[0], b = (1 - y.p) * y.l[1]; return y.l[0] !== y.l[1] && a / (a + b) > 0.05 && a / (a + b) < 0.95; }), j = [k.p * k.l[0], (1 - k.p) * k.l[1]], v = j[0] / (j[0] + j[1]);
  return { q: `EM com dois clusters e priors **π₁ = ${R.num(k.p)}** e **π₂ = ${R.num(1 - k.p)}**. Para um ponto x, **p(x | c₁) = ${R.num(k.l[0])}** e **p(x | c₂) = ${R.num(k.l[1])}**.\nQual é a responsabilidade do cluster 1 por este ponto?`,
    res: gOne('γ₁', v, [[k.l[0] / (k.l[0] + k.l[1]), 'Faltaram os priors π₁ e π₂.'], [j[0], 'Isso é π₁·p(x | c₁): falta dividir pela soma dos dois clusters.'], [1 - v, 'Isso é γ₂, a do cluster 2.']]),
    e: `É a regra de Bayes.\n**1. Produtos:** ${R.num(k.p)}·${R.num(k.l[0])} = ${R.num(j[0])} e ${R.num(1 - k.p)}·${R.num(k.l[1])} = ${R.num(j[1])}.\n**2. Normalizar:** ${R.num(j[0])}/(${R.num(j[0])} + ${R.num(j[1])}) = **${R.num(v)}**.` };
};
const geMean = R => {
  const k = R.until(() => ({ x: gShuf(R, [-2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 3), g: [0, 1, 2].map(() => R.int(1, 9) / 10) }), y => { y.N = gSum(y.g); y.s = gSum(y.x.map((v, i) => v * y.g[i])); return new Set(y.g).size > 1 && Math.abs(y.s / y.N - gMean(y.x)) > 0.1; });
  const pi = R.chance(0.35), mu = k.s / k.N, v = pi ? k.N / 3 : mu;
  return { q: `EM a uma dimensão com os pontos **x = ${R.vec(k.x)}**. Depois do passo E, as responsabilidades do cluster 1 são **γ₁ = ${R.vec(k.g)}**.\nQual é ${pi ? 'o novo **prior π₁**' : 'a nova **média μ₁**'}?`,
    res: gOne(pi ? 'π₁' : 'μ₁', v, pi ? [[k.N, 'Isso é N₁: falta dividir pelo número de pontos.'], [1 - v, 'Isso é π₂.'], [mu, 'Isso é a nova média, não o prior.']] : [[k.s / 3, 'Divide por N₁, a soma das responsabilidades, não pelo número de pontos.'], [k.s, 'Faltou dividir por N₁.'], [gMean(k.x), 'Cada ponto pesa pela sua responsabilidade: isso é a média simples.']]),
    e: `**1. N₁** = soma das responsabilidades = ${R.num(k.N)}.\n` + (pi ? `**2. π₁** = N₁/N = ${R.num(k.N)}/3 = **${R.num(v)}**.` : `**2. Soma pesada:** ${k.x.map((a, i) => `${R.num(k.g[i])}·${R.par(a)}`).join(' + ')} = ${R.num(k.s)}.\n**3. μ₁** = ${R.num(k.s)}/${R.num(k.N)} = **${R.num(v)}**.`) };
};
const geVar = R => {
  // the mean has to be the real weighted mean of these points, so it is drawn first and the points around it
  const k = R.until(() => { const m = R.int(-1, 3); return { m, x: gShuf(R, [-3, -2, -1, 0, 1, 2, 3]).slice(0, 3).map(d => m + d), g: [0, 1, 2].map(() => R.int(1, 9) / 10) }; }, y => Math.abs(gSum(y.x.map((v, i) => (v - y.m) * y.g[i]))) < 1e-9 && new Set(y.g).size > 1);
  const N = gSum(k.g), q = k.x.map(v => (v - k.m) ** 2), s = gSum(q.map((v, i) => v * k.g[i])), v = s / N;
  return { q: `EM a uma dimensão com os pontos **x = ${R.vec(k.x)}** e responsabilidades do cluster 1 **γ₁ = ${R.vec(k.g)}**. A nova média já é **μ₁ = ${R.num(k.m)}**.\nQual é a nova **variância σ₁²**?`,
    res: gOne('σ₁²', v, [[s / 3, 'Divide por N₁, a soma das responsabilidades, não pelo número de pontos.'], [gMean(q), 'Cada quadrado pesa pela responsabilidade do ponto.'], [Math.sqrt(v), 'Isso é o desvio padrão: pede-se a variância.'], [s, 'Faltou dividir por N₁.']]),
    e: `**1. Desvios ao quadrado (x − μ₁)²:** ${q.join('; ')}.\n**2. Pesar e somar:** ${q.map((a, i) => `${R.num(k.g[i])}·${a}`).join(' + ')} = ${R.num(s)}.\n**3. Dividir por N₁** = ${R.num(N)}: σ₁² = **${R.num(v)}**.` };
};

/* ---------- covariance, eigenvalues and eigenvectors ---------- */
// symmetric 2 × 2 matrices with whole eigenvalues, none negative
const gcDraw = R => R.until(() => ({ a: R.int(1, 14), b: R.nz(-6, 6), d: R.int(1, 14) }), y => { const s = Math.sqrt((y.a - y.d) ** 2 + 4 * y.b * y.b); y.l = [(y.a + y.d + s) / 2, (y.a + y.d - s) / 2]; return Number.isInteger(s) && Number.isInteger(y.l[0]) && y.l[1] >= 0 && y.l[0] <= 18; });
const gcUnit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
const gcTxt = (k, R) => gMat([[k.a, k.b], [k.b, k.d]], R);
const gcCov = R => {
  const k = R.until(() => ({ X: [0, 1, 2].map(() => [R.int(-2, 6), R.int(-2, 6)]), e: R.pick([[0, 1], [0, 1], [0, 0], [1, 1]]) }), y => { y.m = [0, 1].map(i => gMean(y.X.map(p => p[i]))); y.D = y.X.map(p => p.map((v, i) => v - y.m[i])); y.s = gSum(y.D.map(d => d[y.e[0]] * d[y.e[1]])); return y.m.every(Number.isInteger) && y.s !== 0; });
  const [i, j] = k.e, v = k.s / 2, nm = `c${GS[i]}${GS[j]}`;
  return { q: `Amostra com 3 pontos: **${k.X.map(p => R.vec(p)).join(', ')}**.\nQuanto é o elemento **${nm}** da matriz de covariância?`,
    res: gOne(nm, v, [[k.s / 3, 'Numa amostra divide-se por n − 1, não por n.'], [k.s, 'Faltou dividir por n − 1 = 2.'], [gSum(k.X.map(p => p[i] * p[j])) / 2, 'Faltou subtrair a média antes de multiplicar.'], [-v, i === j ? 'Uma variância nunca é negativa.' : 'Vê os sinais dos produtos dos desvios.']]),
    e: `**1. Média:** ${R.vec(k.m)}.\n**2. Desvios** ${i === j ? `do ${i + 1}.º atributo: ${k.D.map(d => R.num(d[i])).join('; ')}` : `dos dois atributos: ${k.D.map(d => R.vec(d)).join(', ')}`}.\n**3.** ${nm} = (${k.D.map(d => `${R.par(d[i])}·${R.par(d[j])}`).join(' + ')})/2 = **${R.num(v)}**.` };
};
const gcEig = R => {
  const k = gcDraw(R), t = k.a + k.d, D = k.a * k.d - k.b * k.b;
  return { q: `Quais são os valores próprios de **C = ${gcTxt(k, R)}**, do maior para o menor?`,
    res: gOne('(λ₁; λ₂)', k.l, [[[k.l[1], k.l[0]], 'Põe o maior primeiro.'], [[Math.max(k.a, k.d), Math.min(k.a, k.d)], 'Isso é a diagonal: só são os valores próprios quando o resto é 0.'], [k.l.map(v => -v), 'Sinal trocado: λ² − (traço)λ + det = 0.']]),
    e: `**1.** Traço = ${t} e det = ${k.a}·${k.d} − ${R.par(k.b)}² = ${D}.\n**2.** λ² − ${t}λ + ${D} = 0 → λ = (${t} ± √(${t}² − 4·${D}))/2.\n**3.** **${R.vec(k.l)}**. Confirma: somam ${t} e multiplicados dão ${D}.` };
};
const gcVec = R => {
  const k = gcDraw(R), f = R.chance(0.7) ? 0 : 1, l = k.l[f], r = [k.b, l - k.a], v = gcUnit(r), o = gcUnit([k.b, k.l[1 - f] - k.a]), neg = a => a.map(x => -x);
  const other = `Esse é o vetor próprio do outro valor próprio, λ = ${k.l[1 - f]}.`, norm = 'A direção está certa, mas falta normalizar: divide pela norma.', swap = 'Trocaste as componentes: confirma com Cu = λu.';
  // both signs are right, so a known mistake must differ from the two
  const miss = [[r, norm], [neg(r), norm], [o, other], [neg(o), other], [[v[1], v[0]], swap], [[-v[1], -v[0]], swap]].filter(([m]) => [v, neg(v)].every(a => m.some((x, i) => Math.abs(x - a[i]) > 0.03))).map(([x, m]) => ({ v: x, m }));
  return { q: `A matriz **C = ${gcTxt(k, R)}** tem o valor próprio **λ = ${l}**.\nQual é o vetor próprio **normalizado**? (Qualquer dos dois sinais serve.)`,
    res: [{ name: 'u', ans: v, alt: [neg(v)], miss }],
    e: `**1.** (C − λI)u = 0. A 1.ª linha dá ${R.num(k.a - l)}·u₁ + ${R.par(k.b)}·u₂ = 0, por exemplo u = ${R.vec(r)}.\n**2. Norma:** √(${R.num(r[0] ** 2)} + ${R.num(r[1] ** 2)}) = ${R.num(Math.hypot(...r))}.\n**3. Normalizar:** u = **${R.vec(v)}**.` };
};

/* ---------- using the PCA ---------- */
// results with their own tolerance: known mistakes closer than gap to the answer are dropped
const gaRes = (name, v, tol, gap, miss) => [{ name, ans: [v], tol, miss: miss.filter(([m]) => Math.abs(m - v) > gap).map(([x, m]) => ({ v: [x], m })) }];
const gaVar = R => {
  const k = R.until(() => gcDraw(R), y => y.l[1] > 0), t = k.a + k.d, v = 100 * k.l[0] / t;
  return { q: `A covariância é **C = ${gcTxt(k, R)}** e a 1.ª componente principal tem **λ₁ = ${k.l[0]}**.\nQue percentagem da variância explica?`,
    res: gaRes('%', v, 0.6, 1.5, [[100 * k.l[1] / t, 'Isso é a 2.ª componente.'], [100 * Math.max(k.a, k.d) / t, 'A diagonal tem a variância dos atributos originais, não a das componentes.'], [v / 100, 'Pede-se em percentagem: multiplica por 100.'], [100 * k.l[1] / k.l[0], 'Divide λ₁ pela soma dos valores próprios, que é o traço.']]),
    e: `A variância total é o traço, que é a soma dos valores próprios: não é preciso calcular λ₂.\n${k.l[0]}/(${k.a} + ${k.d}) = ${k.l[0]}/${t} = **${R.num(v, 1)}%**.` };
};
const gaNum = R => {
  const p = R.pick([75, 80, 90, 95]), k = R.until(() => ({ L: gShuf(R, [8, 6, 5, 4, 3, 2.5, 2, 1.5, 0.8, 0.5, 0.4, 0.2]).slice(0, 5).sort((a, b) => b - a) }),
    y => { y.t = gSum(y.L); y.c = y.L.map((_, i) => 100 * gSum(y.L.slice(0, i + 1)) / y.t); y.K = y.L.filter(v => v > 1).length; y.n = y.c.findIndex(v => v >= p) + 1; return y.c.every(v => Math.abs(v - p) > 1) && y.K !== y.n && y.K >= 1 && y.K < 5; });
  return { q: `Uma PCA deu os valores próprios **${k.L.map(v => R.num(v)).join('; ')}**.\nQuantas componentes ficam pelo critério de **Kaiser**, e quantas para explicar pelo menos **${p}%** da variância?`,
    res: gOne('(Kaiser; %)', [k.K, k.n], [[[k.n, k.K], 'Trocaste a ordem: primeiro Kaiser.'], [[k.K, k.n - 1], `Com ${k.n - 1} ainda não chega a ${p}%.`], [[k.K, k.K], 'Os dois critérios são diferentes: no segundo somas até chegar à percentagem.']]),
    e: `**1. Kaiser:** as de λ > 1 → **${k.K}**.\n**2. Acumulado** (a soma é ${R.num(k.t)}): ${k.c.slice(0, k.n).map(v => `${R.num(v, 1)}%`).join('; ')} → **${k.n}**.` };
};
const G_DIR = [[0.6, 0.8], [0.8, 0.6], [0.8, -0.6], [0.6, -0.8], [-0.6, 0.8]];
const gaProj = R => {
  const k = R.until(() => ({ u: R.pick(G_DIR), x: [R.nz(-3, 5), R.nz(-3, 5)] }), y => { y.y = y.u[0] * y.x[0] + y.u[1] * y.x[1]; return Math.abs(y.y) > 0.3 && Math.hypot(y.y * y.u[0] - y.x[0], y.y * y.u[1] - y.x[1]) > 0.3; }), v = k.u.map(a => a * k.y);
  return { q: `A 1.ª componente principal é **u₁ = ${R.vec(k.u)}**. Projeta **x = ${R.vec(k.x)}** nela, como nos slides (sem subtrair a média), e reconstrói.\nQual é a reconstrução x̂?`,
    res: gOne('x̂', v, [[k.x, 'Com uma só componente perde-se informação: x̂ não é o ponto original.'], [k.u.map((a, i) => a * k.x[i]), 'A projeção é um só número: soma os produtos, y = u₁ᵀx.'], [v.map(a => -a), 'Vê o sinal da projeção y.'], [[k.y, k.y], 'A reconstrução é y vezes u₁, componente a componente.']]),
    e: `**1. Projetar:** y = u₁ᵀx = ${R.par(k.u[0])}·${R.par(k.x[0])} + ${R.par(k.u[1])}·${R.par(k.x[1])} = ${R.num(k.y)}.\n**2. Reconstruir:** x̂ = y·u₁ = ${R.num(k.y)}·${R.vec(k.u)} = **${R.vec(v)}**.` };
};
const gaLam = R => {
  const k = gcDraw(R), f = R.int(0, 1), l = k.l[f], u = gcUnit([k.b, l - k.a]).map(v => Math.round(v * 1000) / 1000), m = [k.a * u[0] + k.b * u[1], k.b * u[0] + k.d * u[1]], i = Math.abs(u[0]) > Math.abs(u[1]) ? 0 : 1;
  return { q: `A covariância é **C = ${gcTxt(k, R)}** e um dos vetores próprios é **u = ${R.vec(u)}**.\nQual é a variância dos dados nessa direção?`,
    res: gaRes('λ', l, 0.06, 0.15, [[k.l[1 - f], 'Esse é o valor próprio do outro vetor próprio.'], [l / (k.a + k.d), 'Isso é a fração explicada: pede-se o valor próprio.'], [1, 'A norma de u é 1: o que interessa é por quanto C o multiplica.']]),
    e: `A variância numa direção própria é o seu λ, e Cu = λu.\n**1.** Cu = ${R.vec(m)}.\n**2.** Dividir pela componente de u: ${R.num(m[i])}/${R.par(u[i])} ≈ **${l}**. É a ${f ? '2.ª' : '1.ª'} componente principal.` };
};

STUDY.grinds('ml', [
  { id: 'km', skill: 'km', name: 'k-means', vars: [{ id: 'it', label: 'Uma iteração', gen: gkmIt }, { id: 'end', label: 'Até convergir', gen: gkmEnd }] },
  { id: 'val', skill: 'cl-valid', name: 'silhueta e pureza', vars: [{ id: 'sil', label: 'Silhueta', gen: gvSil }, { id: 'pur', label: 'Pureza', gen: gvPur }] },
  { id: 'em', skill: 'em', name: 'EM', vars: [{ id: 'resp', label: 'Passo E', gen: geResp }, { id: 'mean', label: 'Passo M: média e prior', gen: geMean }, { id: 'var', label: 'Passo M: variância', gen: geVar }] },
  { id: 'cov', skill: 'pca-cov', name: 'valores e vetores próprios', vars: [{ id: 'cov', label: 'Covariância', gen: gcCov }, { id: 'eig', label: 'Valores próprios', gen: gcEig }, { id: 'vec', label: 'Vetor próprio', gen: gcVec }] },
  { id: 'pca', skill: 'pca-use', name: 'PCA', vars: [{ id: 'var', label: 'Variância explicada', gen: gaVar }, { id: 'num', label: 'Quantas componentes', gen: gaNum }, { id: 'proj', label: 'Projetar e reconstruir', gen: gaProj }, { id: 'lam', label: 'Variância numa direção', gen: gaLam }] },
]);
