/* ===== GRIND MODE: trees, evaluation, Bayes, kNN and regression =====
   Same rules as grind.js, whose helpers it uses: one idea, only the final result, at most 3 steps in the solution. */
const GS = ['₁', '₂', '₃', '₄', '₅', '₆', '₇'];
// one result asked: its name, the answer and the known mistakes
const gOne = (name, ans, miss) => [{ name, ans: [].concat(ans), miss: gdClean([].concat(ans), miss.map(([v, m]) => ({ v: [].concat(v), m }))) }];
const gSum = a => a.reduce((x, y) => x + y, 0);
const gMean = a => gSum(a) / a.length;
const gShuf = (R, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = R.int(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
// a 2 × 2 (or any) matrix as the app writes it
const gMat = (M, R) => `[${M.map(r => `[${r.map(x => R.num(x)).join('; ')}]`).join(', ')}]`;

/* ---------- entropy and information gain ---------- */
const gH = c => { const n = gSum(c); return -gSum(c.filter(x => x).map(x => x / n * Math.log2(x / n))); };
const G_HTAB = 'Entropias úteis: 1 contra 2 = 0,918; 1 contra 3 = 0,811; 1 contra 4 = 0,722; 2 contra 3 = 0,971.';
const gNode = c => `[${c[0]}+, ${c[1]}−]`;
const gtH = R => { const c = R.pick([[1, 1], [2, 2], [3, 3], [2, 1, 1], [4, 2, 2], [1, 1, 1, 1], [3, 1], [6, 2], [4, 2, 1, 1], [3, 3, 6], [5, 0], [2, 2, 2, 2]]), L = gShuf(R, ['A', 'B', 'C', 'D']), h = gH(c), n = gSum(c);
  const ex = gShuf(R, c.flatMap((k, i) => Array(k).fill(L[i]))), real = c.map((k, i) => [k, L[i]]).filter(x => x[0]);
  return { q: `Um nó de uma árvore tem exemplos destas classes: **${ex.join(', ')}**.\nQual é a entropia do nó, em bits?`,
    res: gOne('H', h, [[h * Math.LN2, 'Usaste ln: a entropia em bits usa log₂.'], [h * Math.log10(2), 'Usaste log₁₀: a entropia em bits usa log₂.'], [1 - gSum(c.map(x => (x / n) ** 2)), 'Isso é o índice de Gini, não a entropia.'], ...(real.length > 1 ? [[-h, 'A entropia nunca é negativa: falta o menos da fórmula.']] : [[1, 'Só com uma classe não há incerteza nenhuma.']])]),
    e: real.length === 1 ? 'Todos os exemplos são da mesma classe: não há incerteza, H = **0**.'
      : `**1. Frequências:** ${real.map(([k, l]) => `${l}: ${k}/${n}`).join(', ')}.\n**2. Entropia:** H = −Σ p·log₂p = **${R.num(h)}** bits.${new Set(c).size === 1 ? `\nCom ${c.length} classes em partes iguais, H = log₂${c.length}, que é o máximo.` : ''}` }; };
const gtIG = R => { const k = R.until(() => { const V = R.chance(0.7) ? ['a', 'b'] : ['a', 'b', 'c']; return { V, r: Array.from({ length: 6 }, () => [R.pick(V), R.pick(['+', '−'])]) }; },
    y => { const b = y.V.map(v => ['+', '−'].map(c => y.r.filter(x => x[0] === v && x[1] === c).length)), t = ['+', '−'].map(c => y.r.filter(x => x[1] === c).length), g = gH(t) - gSum(b.map(x => gSum(x) / 6 * gH(x))); y.b = b; y.t = t; return b.every(x => gSum(x)) && Math.min(...t) >= 2 && g > 0.08 && b.some(x => x[0] && x[1]); });
  const h = gH(k.t), rem = gSum(k.b.map(x => gSum(x) / 6 * gH(x))), g = h - rem;
  return { q: `Qual é o ganho de informação do atributo **y**?\n${G_HTAB}`, d: { tbl: { h: ['', 'y', 'Classe'], r: k.r.map((x, i) => [`x${GS[i]}`, ...x]) } },
    res: gOne('IG(y)', g, [[rem, 'Isso é a entropia depois de dividir: falta subtraí-la à de antes.'], [h, 'Isso é só a entropia antes de dividir.'], [h - gMean(k.b.map(gH)), 'A média das entropias é pesada pelo tamanho de cada ramo.'], [h - gSum(k.b.map(gH)), 'Cada ramo pesa pelo seu tamanho: falta multiplicar por n/6.'], [-g, 'A ordem é antes menos depois: o ganho nunca é negativo.']]),
    e: `**1. Antes:** ${gNode(k.t)} → H = ${R.num(h)}.\n**2. Depois:** ${k.V.map((v, i) => `y = ${v}: ${gNode(k.b[i])} → ${R.num(gH(k.b[i]))}`).join('; ')}.\n**3. Ganho:** ${R.num(h)} − (${k.b.map(x => `${gSum(x)}/6·${R.num(gH(x))}`).join(' + ')}) = **${R.num(g)}**.` }; };
const gtRoot = R => { const k = R.until(() => { const p = R.int(3, 5), n = 8 - p; return { p, n, A: Array.from({ length: 3 }, () => { const a = R.int(0, p), b = R.int(0, n); return [[a, b], [p - a, n - b]]; }) }; },
    y => { y.g = y.A.map(s => gH([y.p, y.n]) - gSum(s.map(b => gSum(b) / 8 * gH(b)))); const s = [...y.g].sort((a, b) => b - a); return y.A.every(a => a.every(b => gSum(b))) && s[0] - s[1] > 0.12 && s[0] < 0.95; });
  const a = k.g.indexOf(Math.max(...k.g));
  return { q: `Um nó com ${gNode([k.p, k.n])} pode ser dividido por três atributos, cada um com dois ramos.\n**Qual é que o ID3 escolhe?** Tenta ver sem fazer as contas todas.`,
    res: [{ pick: k.A.map((s, i) => `y${GS[i]}: ${s.map(gNode).join(' e ')}`), a, say: `O ID3 escolhe y${GS[a]}.` }],
    e: `O ID3 escolhe o maior ganho, ou seja, os ramos mais **puros** (com mais exemplos numa só classe).\nGanhos: ${k.g.map((x, i) => `y${GS[i]}: ${i === a ? '**' : ''}${R.num(x)}${i === a ? '**' : ''}`).join('; ')}.` }; };

/* ---------- confusion matrix ---------- */
const G_MET = { prec: ['precisão', 'TP/(TP + FP)', c => c.tp / (c.tp + c.fp)], rec: ['sensibilidade', 'TP/(TP + FN)', c => c.tp / (c.tp + c.fn)], acc: ['accuracy', '(TP + TN)/total', c => (c.tp + c.tn) / (c.tp + c.tn + c.fp + c.fn)] };
const G_METE = { prec: 'Isso é a precisão: divide pelos que foram previstos positivos.', rec: 'Isso é a sensibilidade: divide pelos que são mesmo positivos.', acc: 'Isso é a accuracy: conta as duas classes.' };
const gcLeaf = R => { const k = R.until(() => ({ L: Array.from({ length: 3 }, (_, i) => ({ c: i < 2 ? 'PN'[i] : R.pick(['P', 'N']), ok: R.int(2, 6), ko: R.int(0, 3) })), m: R.pick(['prec', 'rec', 'acc']) }),
    y => { const s = (c, f) => gSum(y.L.filter(l => l.c === c).map(l => l[f])); y.c = { tp: s('P', 'ok'), fp: s('P', 'ko'), fn: s('N', 'ko'), tn: s('N', 'ok') }; return y.c.fp && y.c.fn && y.c.fp !== y.c.fn; });
  const [name, f, get] = G_MET[k.m], c = k.c, v = get(c);
  return { q: `Uma árvore tem 3 folhas, com estes exemplos de treino:\n${k.L.map((l, i) => `• folha ${i + 1}: prevê **${l.c}**, ${l.ok} certos e ${l.ko} errado${l.ko === 1 ? '' : 's'}`).join('\n')}\nCom P como classe positiva, qual é a **${name}** no treino?`,
    res: gOne(name, v, [...Object.keys(G_MET).filter(m => m !== k.m).map(m => [G_MET[m][2](c), G_METE[m]]), [c.tn / (c.tn + c.fp), 'Isso é a especificidade, a taxa de acerto nos negativos.']]),
    e: `**1. Contar:** folha que prevê P: certos são TP, errados são FP. Folha que prevê N: certos são TN, errados são FN.\nTP = ${c.tp}, FP = ${c.fp}, TN = ${c.tn}, FN = ${c.fn}.\n**2. ${name[0].toUpperCase() + name.slice(1)}** = ${f} = **${R.num(v)}**.` }; };
const gcMulti = R => { const k = R.until(() => ({ M: Array.from({ length: 3 }, (_, i) => Array.from({ length: 3 }, (_, j) => i === j ? R.int(3, 9) : R.int(0, 4))), c: R.int(0, 2), pr: R.chance(0.5), m: R.pick(['prec', 'rec']) }),
    y => { y.row = gSum(y.M[y.c]); y.col = gSum(y.M.map(r => r[y.c])); return y.row !== y.col && y.row > y.M[y.c][y.c] && y.col > y.M[y.c][y.c]; });
  const L = ['A', 'B', 'C'], hit = k.M[k.c][k.c], byRow = (k.m === 'prec') === k.pr, d = byRow ? k.row : k.col, o = byRow ? k.col : k.row, all = gSum(k.M.flat()), name = k.m === 'prec' ? 'precisão' : 'sensibilidade';
  const line = byRow ? k.M[k.c] : k.M.map(r => r[k.c]);
  return { q: `Qual é a **${name} da classe ${L[k.c]}**?`, d: { tbl: { h: [k.pr ? 'Previsto \\ Real' : 'Real \\ Previsto', ...L], r: k.M.map((r, i) => [L[i], ...r.map(String)]) } },
    res: gOne(name, hit / d, [[hit / o, `Somaste na direção errada: ${k.m === 'prec' ? 'a precisão divide pelos previstos' : 'a sensibilidade divide pelos reais'} ${L[k.c]}. Vê o que está nas linhas.`], [gSum(k.M.map((r, i) => r[i])) / all, 'Isso é a accuracy, com as três classes.'], [hit / all, `Divide só pelos ${k.m === 'prec' ? 'previstos' : 'reais'} ${L[k.c]}, não por todos.`]]),
    e: `**1. Orientação:** as linhas são o ${k.pr ? 'previsto' : 'real'}.\n**2.** A ${name} divide os ${L[k.c]} acertados por todos os que ${k.m === 'prec' ? 'foram previstos' : 'são mesmo'} ${L[k.c]}, que estão na ${byRow ? 'linha' : 'coluna'} ${L[k.c]}: ${line.join(' + ')} = ${d}.\n${hit}/${d} = **${R.num(hit / d)}**.` }; };
const gcBack = R => { const k = R.until(() => ({ P: R.pick([10, 20, 40, 50]), N: R.pick([30, 50, 60, 80]), r: R.pick([0.5, 0.6, 0.8, 0.9]), p: R.pick([0.5, 0.6, 0.75, 0.8, 0.9]), fp: R.chance(0.65) }),
    y => { y.tp = y.P * y.r; y.pp = y.tp / y.p; y.FP = y.pp - y.tp; const int = v => Math.abs(v - Math.round(v)) < 1e-9; return int(y.tp) && int(y.pp) && y.FP > 0 && y.FP < y.N; });
  const fn = k.P - k.tp, tn = k.N - k.FP;
  return { q: `Num teste com **${k.P} positivos** e **${k.N} negativos**, um classificador teve sensibilidade ${R.num(k.r)} e precisão ${R.num(k.p)}.\nQuantos ${k.fp ? '**falsos positivos**' : '**verdadeiros negativos**'} houve?`,
    res: gOne(k.fp ? 'FP' : 'TN', k.fp ? k.FP : tn, [[k.pp, 'Esses são todos os que previu positivos: falta tirar os certos.'], [fn, 'Esses são os falsos negativos: os positivos que escaparam.'], [k.fp ? tn : k.FP, k.fp ? 'Esses são os verdadeiros negativos.' : 'Esses são os falsos positivos: os outros negativos é que estão certos.'], [k.tp, 'Esses são os verdadeiros positivos.']]),
    e: `**1. Sensibilidade:** TP = ${R.num(k.r)}·${k.P} = ${R.num(k.tp)}.\n**2. Precisão:** TP/(TP + FP) = ${R.num(k.p)}, logo previu ${R.num(k.tp)}/${R.num(k.p)} = ${R.num(k.pp)} positivos.\n**3.** FP = ${R.num(k.pp)} − ${R.num(k.tp)} = ${k.fp ? `**${R.num(k.FP)}**` : `${R.num(k.FP)}, e TN = ${k.N} − ${R.num(k.FP)} = **${R.num(tn)}**`}.` }; };

/* ---------- Bayes ---------- */
const gbNaive = R => { const k = R.until(() => { const A = R.int(3, 8), B = R.int(3, 8); return { A, B, a: [R.int(1, A - 1), R.int(1, A - 1)], b: [R.int(1, B - 1), R.int(1, B - 1)], x: [1, R.int(0, 1)] }; }, y => { const f = (m, n) => m.reduce((a, v, i) => a * (y.x[i] ? v : n - v) / n, n), a = f(y.a, y.A), b = f(y.b, y.B), p = a / (a + b); return y.A !== y.B && p > 0.08 && p < 0.92; });
  const n = k.A + k.B, ca = k.a.map((v, i) => k.x[i] ? v : k.A - v), cb = k.b.map((v, i) => k.x[i] ? v : k.B - v), la = ca[0] * ca[1] / k.A ** 2, lb = cb[0] * cb[1] / k.B ** 2, ja = k.A / n * la, jb = k.B / n * lb, p = ja / (ja + jb);
  return { q: `Treino com **${k.A} exemplos de A** e **${k.B} de B**, e dois atributos binários. A tabela conta os que têm 1.\nCom Naive Bayes, quanto vale **p(A | x)** para x = (${k.x.join('; ')})?`,
    d: { tbl: { h: ['Exemplos com', 'y₁ = 1', 'y₂ = 1'], r: [[`A (${k.A})`, ...k.a.map(String)], [`B (${k.B})`, ...k.b.map(String)]] } },
    res: gOne('p(A | x)', p, [[ja, 'Isso é p(A)·p(x | A): falta dividir pela soma das duas classes.'], [la / (la + lb), 'Faltaram os priors p(A) e p(B).'], [1 - p, 'Isso é p(B | x).'], [la, 'Isso é a verosimilhança p(x | A).'], ...(k.x[1] ? [] : [[(() => { const u = k.A / n * k.a[0] * k.a[1] / k.A ** 2, v = k.B / n * k.b[0] * k.b[1] / k.B ** 2; return u / (u + v); })(), 'Em y₂ o valor é 0, e a tabela conta os que têm 1: usa os restantes.']])]),
    e: `**1. Classe A:** p(A)·p(y₁|A)·p(y₂|A) = ${k.A}/${n}·${ca[0]}/${k.A}·${ca[1]}/${k.A} = ${R.num(ja)}.\n**2. Classe B:** ${k.B}/${n}·${cb[0]}/${k.B}·${cb[1]}/${k.B} = ${R.num(jb)}.\n**3. Normalizar:** ${R.num(ja)}/(${R.num(ja)} + ${R.num(jb)}) = **${R.num(p)}**, logo a classe é ${p > 0.5 ? 'A' : 'B'}.` }; };
const gbJoint = R => { const k = R.until(() => ({ r: Array.from({ length: 7 }, () => [R.int(0, 1), R.int(0, 1), R.pick(['A', 'B'])]), x: [R.int(0, 1), R.int(0, 1)] }),
    y => { const A = y.r.filter(v => v[2] === 'A'), eq = v => v[0] === y.x[0] && v[1] === y.x[1]; y.nA = A.length; y.h = A.filter(eq).length; y.all = y.r.filter(eq).length; y.nb = A.filter(v => v[0] === y.x[0]).length * A.filter(v => v[1] === y.x[1]).length / y.nA ** 2;
      return y.nA >= 3 && y.nA <= 5 && y.h >= 1 && y.h < y.nA && y.all > y.h && Math.abs(y.nb - y.h / y.nA) > 0.04; });
  const p = k.h / k.nA;
  return { q: `**Sem assumir independência** entre os atributos, quanto vale **p(x | A)** para x = (${k.x.join('; ')})?`, d: { tbl: { h: ['', 'y₁', 'y₂', 'Classe'], r: k.r.map((v, i) => [`x${GS[i]}`, ...v.map(String)]) } },
    res: gOne('p(x | A)', p, [[k.nb, 'Multiplicaste os atributos um a um: isso é Naive Bayes, que assume independência.'], [k.h / 7, 'Divide só pelos exemplos de A, não por todos.'], [k.h / k.all, 'Isso é p(A | x): divide pelos exemplos de A, não pelos que têm este x.']]),
    e: `Sem independência conta-se o par **inteiro**, dentro da classe.\nHá ${k.nA} exemplos de A, e ${k.h} ${k.h === 1 ? 'tem' : 'têm'} exatamente (${k.x.join('; ')}): ${k.h}/${k.nA} = **${R.num(p)}**.\nCom Naive Bayes daria ${R.num(k.nb)}.` }; };
const gbTest = R => { const at = y => { const u = y.pos ? y.s : 1 - y.s, v = y.pos ? y.f : 1 - y.f, j = y.d * u, o = (1 - y.d) * v; return { u, v, j, o, p: j / (j + o) }; };
  // an answer close to 0 or 1 would be right without working it out
  const k = R.until(() => ({ d: R.pick([1, 2, 3, 5, 8, 10, 15, 20, 30, 40]) / 100, s: R.pick([70, 80, 85, 90, 95, 99]) / 100, f: R.pick([2, 5, 10, 15, 20, 30]) / 100, pos: R.chance(0.7) }), y => { const p = at(y).p; return p > 0.05 && p < 0.95; });
  const { d, s, f, pos } = k, { u, v, j, o, p } = at(k), pc = x => `${R.num(x * 100)}%`;
  return { q: `Uma doença afeta **${pc(d)}** das pessoas. O teste dá positivo em **${pc(s)}** dos doentes e em **${pc(f)}** dos saudáveis.\nQual é a probabilidade de estar doente com um teste **${pos ? 'positivo' : 'negativo'}**?`,
    res: gOne('p(doente)', p, [[u, `Isso é p(${pos ? '+' : '−'} | doente), ao contrário do que se pede.`], [u / (u + v), 'Faltou a frequência da doença (o prior).'], [j, 'Isso é p(doente e este resultado): falta dividir por todos os que o têm.'], [1 - p, 'Isso é a probabilidade de estar saudável.']]),
    e: `**1. Doente e ${pos ? 'positivo' : 'negativo'}:** ${R.num(d)}·${R.num(u)} = ${R.num(j, 4)}.\n**2. Saudável e ${pos ? 'positivo' : 'negativo'}:** ${R.num(1 - d)}·${R.num(v)} = ${R.num(o, 4)}.\n**3. Dividir:** ${R.num(j, 4)}/(${R.num(j, 4)} + ${R.num(o, 4)}) = **${R.num(p)}**.` }; };

/* ---------- kNN: five points at five different whole distances, so no tie ever decides ---------- */
const G_OFF = { 1: [[1, 0], [0, 1]], 2: [[2, 0], [0, 2]], 3: [[3, 0], [0, 3]], 4: [[4, 0], [0, 4]], 5: [[3, 4], [4, 3]] };
const gkPts = R => { const x = [R.int(-1, 3), R.int(-1, 3)], P = gShuf(R, [1, 2, 3, 4, 5]).map(d => { const o = R.pick(G_OFF[d]), s = [R.pick([1, -1]), R.pick([1, -1])]; return { d, y: o.map((v, i) => x[i] + s[i] * v) }; }); return { x, P }; };
const gkTbl = (R, P, h, f) => ({ tbl: { h: ['', 'y₁', 'y₂', h], r: P.map((p, i) => [`x${GS[i]}`, ...p.y.map(v => R.num(v)), f(p)]) } });
const gkVote = R => { const k = gkPts(R); R.until(() => { k.P.forEach(p => { p.c = R.pick(['A', 'B']); }); return k; }, y => { const n = y.P.filter(p => p.d <= 3).map(p => p.c); return n.includes('A') && n.includes('B'); });
  const N = k.P.filter(p => p.d <= 3).sort((a, b) => a.d - b.d), s = c => gSum(N.filter(p => p.c === c).map(p => 1 / p.d)), v = [s('A'), s('B')], cnt = c => N.filter(p => p.c === c).length, w = c => gSum(N.filter(p => p.c === c).map(p => p.d));
  return { q: `kNN com **k = 3**, distância euclidiana e votos com peso **1/d**.\nPara **x = ${R.vec(k.x)}**, quantos votos tem cada classe, pela ordem (A; B)?`, d: gkTbl(R, k.P, 'Classe', p => p.c),
    res: gOne('votos', v, [[[cnt('A'), cnt('B')], 'Isso é com pesos uniformes: cada voto vale 1/d.'], [[w('A'), w('B')], 'O peso é 1/d, não d: os mais próximos contam mais.'], [[s('B'), s('A')], 'Trocaste a ordem: primeiro A, depois B.'], [['A', 'B'].map(c => gSum(k.P.filter(p => p.c === c).map(p => 1 / p.d))), 'Só votam os 3 mais próximos, não os 5.']]),
    e: `**1. Os 3 mais próximos:** ${N.map(p => `x${GS[k.P.indexOf(p)]} (d = ${p.d}, ${p.c})`).join(', ')}.\n**2. Somar 1/d:** A = ${R.num(v[0])}, B = ${R.num(v[1])} → **${R.vec(v)}**, ${Math.abs(v[0] - v[1]) < 1e-9 ? 'um empate' : `ganha ${v[0] > v[1] ? 'A' : 'B'}`}.` }; };
const gkReg = R => { const k = gkPts(R), med = R.chance(0.5); R.until(() => { k.P.forEach(p => { p.z = R.int(0, 9); }); return k; }, y => { const z = y.P.filter(p => p.d <= 3).map(p => p.z).sort((a, b) => a - b); return new Set(z).size === 3 && Math.abs(gMean(z) - z[1]) > 0.1; });
  const N = k.P.filter(p => p.d <= 3).sort((a, b) => a.d - b.d), z = N.map(p => p.z), m = [...z].sort((a, b) => a - b)[1], v = med ? m : gMean(z), all = k.P.map(p => p.z).sort((a, b) => a - b);
  return { q: `kNN para regressão com **k = 3**, distância euclidiana e a **${med ? 'mediana' : 'média'}** dos vizinhos.\nQue valor prevê para **x = ${R.vec(k.x)}**?`, d: gkTbl(R, k.P, 'z', p => R.num(p.z)),
    res: gOne('ẑ', v, [[med ? gMean(z) : m, med ? 'Isso é a média: pede-se a mediana, o valor do meio.' : 'Isso é a mediana: pede-se a média.'], [med ? all[2] : gMean(all), 'Só contam os 3 mais próximos, não os 5.'], [z[0], 'Isso é só o vizinho mais próximo (k = 1).']]),
    e: `**1. Os 3 mais próximos:** ${N.map(p => `x${GS[k.P.indexOf(p)]} (d = ${p.d}, z = ${p.z})`).join(', ')}.\n**2. ${med ? 'Mediana' : 'Média'}** de ${z.join('; ')}: **${R.num(v)}**.` }; };
const gkHam = R => { const k = R.until(() => ({ x: [0, 1, 2, 3].map(() => R.int(0, 1)), P: Array.from({ length: 5 }, () => ({ b: [0, 1, 2, 3].map(() => R.int(0, 1)), z: R.int(0, 9) })) }),
    y => { y.P.forEach(p => { p.d = p.b.filter((v, i) => v !== y.x[i]).length; }); const s = [...y.P].sort((a, b) => a.d - b.d); y.N = s.slice(0, 3); return s[2].d < s[3].d && Math.abs(gMean(y.N.map(p => p.z)) - gMean(y.P.map(p => p.z))) > 0.1 && new Set(y.P.map(p => p.b.join(''))).size === 5; });
  const z = k.N.map(p => p.z), v = gMean(z);
  return { q: `kNN para regressão com **k = 3**, distância de **Hamming** e a média dos vizinhos.\nQue valor prevê para **x = (${k.x.join('; ')})**?`, d: { tbl: { h: ['', 'y₁', 'y₂', 'y₃', 'y₄', 'z'], r: k.P.map((p, i) => [`x${GS[i]}`, ...p.b.map(String), String(p.z)]) } },
    res: gOne('ẑ', v, [[gMean(k.P.map(p => p.z)), 'Só contam os 3 mais próximos, não os 5.'], [gMean([...k.P].sort((a, b) => b.d - a.d).slice(0, 3).map(p => p.z)), 'Usaste os 3 mais afastados: a distância de Hamming conta as posições diferentes.']]),
    e: `**1. Hamming** (posições diferentes): ${k.P.map((p, i) => `x${GS[i]}: ${p.d}`).join(', ')}.\n**2. Média** dos 3 mais próximos, ${k.N.map(p => `x${GS[k.P.indexOf(p)]}`).join(', ')}: (${z.join(' + ')})/3 = **${R.num(v)}**.` }; };

/* ---------- regression with basis functions ---------- */
const G_NORM = { l1: ['‖x‖₁', 'a soma dos valores absolutos', x => Math.abs(x[0]) + Math.abs(x[1])], l2: ['‖x‖₂', 'o comprimento √(x₁² + x₂²)', x => Math.hypot(...x)], li: ['‖x‖∞', 'o maior valor absoluto', x => Math.max(Math.abs(x[0]), Math.abs(x[1]))] };
const grX = (R, n) => { const s = () => R.pick([1, -1]); return n === 'l2' ? gShuf(R, R.pick([[3, 4], [3, 4], [0, 2], [0, 3], [0, 4], [6, 8], [0, 5], [5, 12]])).map(v => v * s() + 0) : R.until(() => [R.int(-6, 6), R.int(-6, 6)], x => x[0] && x[1]); };
const grRow = R => { const n = R.pick(['l1', 'l2', 'li']), x = grX(R, n), [t, why, f] = G_NORM[n], u = f(x), row = v => [1, v, v * v];
  return { q: `Regressão polinomial de grau 2 com **φ(x) = ${t}**.\nQual é a linha da matriz de design Φ para **x = ${R.vec(x)}**?`,
    res: gOne('linha', row(u), [...Object.keys(G_NORM).filter(m => m !== n).map(m => [row(G_NORM[m][2](x)), `Usaste ${G_NORM[m][0]}, e aqui é ${t}: ${why}.`]), [[1, x[0], x[1]], 'Primeiro transforma-se x num só número, com φ.'], [[1, u, 2 * u], 'A última coluna é φ ao quadrado, não 2φ.']]),
    e: `**1. φ(x)** = ${t} = ${R.num(u)}: é ${why}.\n**2. Linha:** [1, φ, φ²] = **${R.vec(row(u))}**. O 1 é do bias.` }; };
const grPred = R => { const n = R.pick(['l1', 'l2', 'li']), k = R.until(() => ({ x: grX(R, n), w: [R.nz(-4, 4), R.nz(-2, 2), R.pick([-1, -0.5, 0.5, 1])] }), y => G_NORM[n][2](y.x) <= 5), [t, why, f] = G_NORM[n], g = u => k.w[0] + k.w[1] * u + k.w[2] * u * u, u = f(k.x);
  return { q: `Modelo ŷ = w₀ + w₁φ + w₂φ², com **φ(x) = ${t}** e **w = ${R.vec(k.w)}**.\nQue valor prevê para **x = ${R.vec(k.x)}**?`,
    res: gOne('ŷ', g(u), [...Object.keys(G_NORM).filter(m => m !== n).map(m => [g(G_NORM[m][2](k.x)), `Usaste ${G_NORM[m][0]}, e aqui é ${t}: ${why}.`]), [g(u) - k.w[0], 'Faltou somar o bias w₀.'], [k.w[0] + (k.w[1] + k.w[2]) * u, 'O último termo leva φ ao quadrado.']]),
    e: `**1. φ(x)** = ${t} = ${R.num(u)}: é ${why}.\n**2. Prever:** ${R.num(k.w[0])} + ${R.par(k.w[1])}·${R.num(u)} + ${R.par(k.w[2])}·${R.num(u)}² = **${R.num(g(u))}**.` }; };
const grErr = R => { const mae = R.chance(0.4), k = R.until(() => ({ w: [R.int(-2, 3), R.nz(-2, 2)], x: gShuf(R, [0, 1, 2, 3, 4]).slice(0, 3), e: [R.int(-3, 3), R.int(-3, 3), R.int(-3, 3)] }), y => { const a = y.e.map(Math.abs); return new Set(a).size > 1 && Math.max(...a) >= 2; });
  const y = k.x.map(x => k.w[0] + k.w[1] * x), t = y.map((v, i) => v + k.e[i]), ab = gMean(k.e.map(Math.abs)), ms = gMean(k.e.map(v => v * v)), rm = Math.sqrt(ms), v = mae ? ab : rm;
  return { q: `Modelo **ŷ = ${R.num(k.w[0])} ${k.w[1] < 0 ? '−' : '+'} ${Math.abs(k.w[1]) === 1 ? '' : Math.abs(k.w[1])}x**. Qual é o **${mae ? 'MAE' : 'RMSE'}** nestes exemplos?`, d: { tbl: { h: ['x', 't'], r: k.x.map((x, i) => [R.num(x), R.num(t[i])]) } },
    res: gOne(mae ? 'MAE' : 'RMSE', v, [[mae ? rm : ab, mae ? 'Isso é o RMSE: no MAE somam-se os valores absolutos, sem quadrados.' : 'Isso é o MAE: no RMSE os erros vão ao quadrado, e no fim tira-se a raiz.'], [ms, 'Isso é o MSE.'], [gMean(k.e), 'Os erros não se podem cancelar: usa o valor absoluto ou o quadrado.'], [mae ? 3 * ab : Math.sqrt(3 * ms), 'Faltou dividir pelo número de exemplos.']]),
    e: `**1. Previsões:** ${y.map(v_ => R.num(v_)).join('; ')}.\n**2. Erros t − ŷ:** ${k.e.map(v_ => R.num(v_)).join('; ')}.\n**3. ${mae ? 'MAE' : 'RMSE'}** = ${mae ? `(${k.e.map(v_ => Math.abs(v_)).join(' + ')})/3` : `√((${k.e.map(v_ => v_ * v_).join(' + ')})/3)`} = **${R.num(v)}**.` }; };
const grLs = R => { const k = R.until(() => ({ x: gShuf(R, [-1, 0, 1, 2, 3, 4]).slice(0, 3), w: [R.int(-4, 6) / 2, R.nz(-4, 4) / 2] }), y => y.w[0] !== y.w[1] && y.w[0]), n = 3, a = gSum(k.x), b = gSum(k.x.map(v => v * v)), det = n * b - a * a, r = [n * k.w[0] + a * k.w[1], a * k.w[0] + b * k.w[1]];
  return { q: `Numa regressão y = w₀ + w₁x obtiveste **ΦᵀΦ = ${gMat([[n, a], [a, b]], R)}** e **Φᵀt = ${R.vec(r)}**.\nQuais são os pesos de mínimos quadrados, (w₀; w₁)?`,
    res: gOne('w', k.w, [[[k.w[1], k.w[0]], 'Trocaste a ordem: primeiro w₀, o bias.'], [[b * r[0] / det, n * r[1] / det], 'Na inversa, os elementos fora da diagonal também contam.'], [[(b * r[0] + a * r[1]) / det, (a * r[0] + n * r[1]) / det], 'Na inversa 2 × 2, os elementos fora da diagonal trocam de sinal.'], [k.w.map(v => v * det), 'Faltou dividir pelo determinante.']]),
    e: `**1. Fórmula:** w = (ΦᵀΦ)⁻¹Φᵀt.\n**2. Inversa:** det = ${n}·${b} − ${R.par(a)}² = ${det}, e (ΦᵀΦ)⁻¹ = (1/${det})·${gMat([[b, -a], [-a, n]], R)}.\n**3. Multiplicar:** w = (1/${det})·(${b}·${R.par(r[0])} + ${R.par(-a)}·${R.par(r[1])}; ${R.par(-a)}·${R.par(r[0])} + ${n}·${R.par(r[1])}) = **${R.vec(k.w)}**.` }; };

STUDY.grinds('ml', [
  { id: 'ig', skill: 'dt-gain', name: 'ganho de informação', vars: [{ id: 'h', label: 'Entropia de um nó', gen: gtH }, { id: 'ig', label: 'Ganho de um atributo', gen: gtIG }, { id: 'root', label: 'Escolher o atributo', gen: gtRoot }] },
  { id: 'cm', skill: 'ev-cm', name: 'matriz de confusão', vars: [{ id: 'leaf', label: 'A partir de uma árvore', gen: gcLeaf }, { id: 'multi', label: 'Com três classes', gen: gcMulti }, { id: 'back', label: 'Ao contrário', gen: gcBack }] },
  { id: 'bay', skill: 'bay', name: 'Bayes', vars: [{ id: 'nb', label: 'Naive Bayes', gen: gbNaive }, { id: 'joint', label: 'Sem independência', gen: gbJoint }, { id: 'test', label: 'Teste e doença', gen: gbTest }] },
  { id: 'knn', skill: 'knn', name: 'kNN', vars: [{ id: 'vote', label: 'Votos com peso', gen: gkVote }, { id: 'reg', label: 'Prever um valor', gen: gkReg }, { id: 'ham', label: 'Distância de Hamming', gen: gkHam }] },
  { id: 'lr', skill: 'lr-fit', name: 'regressão com funções base', vars: [{ id: 'row', label: 'Linha da matriz de design', gen: grRow }, { id: 'pred', label: 'Prever', gen: grPred }, { id: 'err', label: 'Erro de treino', gen: grErr }, { id: 'ls', label: 'Pesos de mínimos quadrados', gen: grLs }] },
]);
