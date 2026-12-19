/* ===== EXAMES DE 2021/22 (1.º) E 2022/23: as alíneas que faltavam =====
   The parts of these three exams that had no question of their own, in the original order.
   The RBF network of "Exame 1 2021/22, 5.b" is in svm-dft.js, as supplementary: the current slides no longer teach it. */
const X22_TBL = { tbl: { h: ['', 'y₁', 'y₂', 'z'], r: [['x₁', '3', '1', '0,1'], ['x₂', '1', '2', '0,4'], ['x₃', '3', '3', '0,3'], ['x₄', '1', '0', '0,7']] } };
const X23B_TBL = { tbl: { h: ['', 'y₁', 'y₂', 'z'], r: [['x₁', '0', '3', 'A'], ['x₂', '2', '1', 'C'], ['x₃', '3', '1', 'B'], ['x₄', '2', '3', 'B']] } };
const X23B_NN_TXT = 'Rede 3-2-3:\n• camada escondida: W[1] = [[−1, 1, 1], [1, 1, 1]], b[1] = (1, 0), sigmoide;\n• saída: W[2] = [[1, 1], [−1, 1], [1, 1]], b[2] = (1, 0, −1), softmax;\n• entropia cruzada com logaritmo natural;\n• exemplo: x[0] = (2, −1, 1), t = (0, 1, 0).';

STUDY.questions('ml', [
/* ----- Exame 1 2021/22 ----- */
{ id: 'x22-knn', t: 'exam', l: 3, les: 'k-knn', card: 3, calc: true, src: 'Exame 1 2021/22, 4.a.i', d: X22_TBL,
  q: 'Com as 4 observações da tabela, que valor de z prevê um kNN para x = (1, 1), com k = 3, distância euclidiana, pesos uniformes e o estimador mediana?',
  o: ['0,4', '0,35', '0,3', '0,7'], a: 0,
  e: '**Dados:** x₁ = (3, 1), x₂ = (1, 2), x₃ = (3, 3), x₄ = (1, 0); ponto novo x = (1, 1); k = 3.\n**1. Distâncias a x:** x₁: 2; x₂: 1; x₃: √(4 + 4) = 2,83; x₄: 1.\n**2. Os 3 mais próximos:** x₂, x₄ e x₁. O x₃ fica de fora.\n**3. Os valores de z deles:** 0,4; 0,7; 0,1.\n**4. Mediana:** por ordem, 0,1; 0,4; 0,7 → o do meio é **0,4**.',
  w: { 1: 'É a mediana dos 4 exemplos: só contam os 3 mais próximos.', 2: 'Incluíste x₃, que é o mais afastado, em vez de x₄.', 3: 'É o valor de um dos vizinhos mais próximos, ou seja k = 1.' } },
{ id: 'x22-rg', t: 'exam', l: 2, les: 'lr-basis', card: 2, calc: true, src: 'Exame 1 2021/22, 4.a.ii',
  q: 'Uma regressão linear usa φ(x) = ‖x‖₂² e w = (−0,2; 0,5), com o bias primeiro. Que valor prevê para x = (1, 1)?',
  o: ['0,8', '0,51', '0,3', '1'], a: 0,
  e: '**Dados:** φ(x) = ‖x‖₂² (a norma euclidiana **ao quadrado**), w₀ = −0,2, w₁ = 0,5, x = (1, 1).\n**1. Aplicar φ:** ‖x‖₂² = 1² + 1² = 2. O quadrado cancela a raiz.\n**2. Modelo:** ẑ = w₀ + w₁·φ(x) = −0,2 + 0,5·2 = **0,8**.',
  w: { 1: 'Usaste ‖x‖₂ = √2, sem o quadrado.', 2: 'Usaste φ(x) = 1, o maior valor absoluto (norma do máximo).', 3: 'Faltou o bias −0,2.' } },
{ id: 'x22-pca-1', t: 'exam', l: 4, les: 'pc-cov', card: 1, calc: true, ch: 'x22-pca', step: '1/2', src: 'Exame 1 2021/22, 4.b',
  q: 'A covariância de uns dados é C = [[1,333; 0,667], [0,667; 1,667]], com λ₁ = 2,187 e λ₂ = 0,813. Qual é o vetor próprio normalizado da componente mais informativa?',
  o: ['(0,615; 0,788)', '(−0,788; 0,615)', '(0,788; 0,615)', '(0,667; 0,854)'], a: 0,
  e: '**Dados:** C = [[1,333; 0,667], [0,667; 1,667]]. A componente mais informativa é a do maior valor próprio, λ₁ = 2,187.\n**1. Equação:** (C − λ₁I)u = 0. A 1.ª linha dá (1,333 − 2,187)·a + 0,667·b = 0 → b = (0,854/0,667)·a = 1,28a.\n**2. Escolher a = 1:** u = (1; 1,28).\n**3. Normalizar:** ‖u‖ = √(1 + 1,28²) = 1,625 → u₁ = (1/1,625; 1,28/1,625) = **(0,615; 0,788)**.\n**4. Verificar:** 1,333·0,615 + 0,667·0,788 = 1,345 = 2,187·0,615.\nO vetor com os dois sinais trocados também servia.',
  w: { 1: 'É o vetor próprio de λ₂ = 0,813, a componente menos informativa.', 2: 'Trocaste as duas coordenadas: confirma com Cu = λu.', 3: 'Tem a direção certa, mas falta normalizar (a norma não é 1).' } },
{ id: 'x22-pca-2', t: 'exam', l: 3, les: 'pc-pca', card: 2, calc: true, ch: 'x22-pca', step: '2/2', src: 'Exame 1 2021/22, 4.b', d: X22_TBL,
  q: 'A 1.ª componente principal de (y₁, y₂) é u₁ = (0,615; 0,788) e a 2.ª é u₂ = (−0,788; 0,615). Projeta as 4 observações numa só dimensão, como nos slides (sem subtrair a média). O que obténs?',
  o: ['(2,63; 2,19; 4,21; 0,62)', '(−1,75; 0,44; −0,52; −0,79)', '(0,22; −0,22; 1,80; −1,80)', '(2,98; 2,02; 4,21; 0,79)'], a: 0,
  e: '**Dados:** x₁ = (3, 1), x₂ = (1, 2), x₃ = (3, 3), x₄ = (1, 0); u₁ = (0,615; 0,788).\n**1. Uma dimensão** = só a componente mais informativa, a 1.ª.\n**2. Projetar:** y = u₁ᵀx para cada ponto.\n• x₁: 0,615·3 + 0,788·1 = 2,63\n• x₂: 0,615·1 + 0,788·2 = 2,19\n• x₃: 0,615·3 + 0,788·3 = 4,21\n• x₄: 0,615·1 + 0 = 0,62\nResultado: **(2,63; 2,19; 4,21; 0,62)**.',
  w: { 1: 'Projetaste em u₂, a componente com menos variância.', 2: 'Subtraíste a média, e o enunciado pede sem subtrair.', 3: 'Trocaste as coordenadas de u₁.' } },
{ id: 'x22-km', t: 'exam', l: 2, les: 'c-kmeans', card: 3, calc: true, src: 'Exame 1 2021/22, 5.a',
  q: 'k-means com k = 2 nos pontos x₁ = (1, 2, 0, 0), x₂ = (3, 2, 0, 0) e x₃ = (0, 0, 0, 2). Os centros iniciais são c₁ = (1, 2, 0, 0) e c₂ = (0, 0, 0, 1). Quais são os centros finais?',
  o: ['(2, 2, 0, 0) e (0, 0, 0, 2)', '(1, 2, 0, 0) e (0, 0, 0, 1)', '(4, 4, 0, 0) e (0, 0, 0, 2)', '(2, 2, 0, 0) e (0, 0, 0, 1)'], a: 0,
  e: '**Dados:** x₁ e x₂ só têm valores nas 2 primeiras coordenadas, x₃ só na última. Por isso vê-se sem contas quem fica com quem.\n**1. Atribuir:** x₁ está em cima de c₁; x₂ está a 2 de c₁ e muito mais longe de c₂; x₃ está a 1 de c₂. Clusters {x₁, x₂} e {x₃}.\n**2. Novos centros:** c₁ = média de x₁ e x₂ = ((1 + 3)/2, (2 + 2)/2, 0, 0) = **(2, 2, 0, 0)**; c₂ = x₃ = **(0, 0, 0, 2)**.\n**3. 2.ª iteração:** ninguém muda de cluster → convergiu.',
  w: { 1: 'São os centros iniciais: falta recalculá-los com a média dos pontos.', 2: 'Somaste x₁ e x₂, mas falta dividir por 2.', 3: 'O c₂ também se atualiza: passa a ser x₃, o único ponto do cluster.' } },

/* ----- Exame 1 2022/23 ----- */
{ id: 'x23-cm', t: 'exam', l: 3, les: 'ev-cm', card: 3, calc: true, src: 'Exame 1 2022/23, II.2.b', d: { tbl: { h: ['Nº de exemplos', 'y₁ = A', 'y₁ = B', 'y₁ = C'], r: [['Classe P (doente)', '1', '3', '4'], ['Classe N (saudável)', '3', '1', '2']] } },
  q: 'Uma árvore tem duas regras: y₁ = A dá P; y₁ = B ou C dá N. Com os 14 exemplos da tabela, qual é a matriz de confusão (linhas = previsto P, N; colunas = real P, N)?',
  o: ['[[1, 3], [7, 3]]', '[[1, 7], [3, 3]]', '[[3, 1], [3, 7]]', '[[7, 3], [1, 3]]'], a: 0,
  e: 'Passa por cada regra e separa os exemplos pela classe real.\n**1. y₁ = A, prevê P:** 1 é mesmo P → TP = 1; 3 são N → FP = 3.\n**2. y₁ = B ou C, prevê N:** 3 + 4 = 7 são P → FN = 7; 1 + 2 = 3 são N → TN = 3.\n**3. Montar:** linha “previsto P” = [TP, FP] = [1, 3]; linha “previsto N” = [FN, TN] = [7, 3] → **[[1, 3], [7, 3]]**.\n**4. Verificar:** a coluna P soma 8 e a coluna N soma 6, como na tabela.',
  w: { 1: 'Está transposta: tem o real nas linhas.', 2: 'Trocaste as colunas: a 1.ª é a dos que são mesmo P.', 3: 'Trocaste as linhas: quem tem y₁ = A é previsto P.' } },

/* ----- Exame 2 2022/23 ----- */
{ id: 'x23b-knn', t: 'exam', l: 3, les: 'k-knn', card: 3, calc: true, src: 'Exame 2 2022/23, II.3', d: X23B_TBL,
  q: 'Classifica x = (2, 0) com kNN, k = 3, distância euclidiana sobre (y₁, y₂) e votos pesados por 1/d. Que classe ganha?',
  o: ['B, com 1,04 contra 1 de C', 'C, com 1 contra 0,71 de B', 'C, com 1 contra 0,61 de B', 'C, com 3 contra 2,41 de B'], a: 0,
  e: '**Dados:** x₁ = (0, 3) A, x₂ = (2, 1) C, x₃ = (3, 1) B, x₄ = (2, 3) B; x = (2, 0); k = 3.\n**1. Distâncias:** x₁: √(4 + 9) = √13 = 3,61; x₂: 1; x₃: √(1 + 1) = √2; x₄: 3.\n**2. Os 3 mais próximos:** x₂ (C), x₃ (B), x₄ (B).\n**3. Somar 1/d por classe:** C = 1/1 = 1; B = 1/√2 + 1/3 = 0,707 + 0,333 = 1,04.\n**4. Ganha B**, por pouco, apesar de o vizinho mais próximo ser C.',
  w: { 1: 'Só contaste x₃ para B: o x₄ também é um dos 3 vizinhos.', 2: 'Esse é o resultado com pesos 1/d².', 3: 'Aí um voto mais afastado pesa mais: o peso é 1/d, não d.' } },
{ id: 'x23b-em', t: 'exam', l: 3, les: 'c-em', card: 2, calc: true, src: 'Exame 2 2022/23, II.4.a', d: { tbl: { h: ['', 'x₁', 'x₂', 'x₃', 'x₄'], r: [['p(x|c₁)', '0,03', '0,1', '0,4', '0,03'], ['p(x|c₂)', '0,01', '0,4', '0,1', '0,01']] } },
  q: 'EM com 2 clusters e priors π₁ = π₂ = 0,5. A tabela dá as verosimilhanças dos 4 pontos. Quais são os novos priors depois do passo M?',
  o: ['π₁ = 0,625; π₂ = 0,375', 'π₁ = 0,52; π₂ = 0,48', 'π₁ = 2,5; π₂ = 1,5', 'π₁ = 0,5; π₂ = 0,5'], a: 0,
  e: 'A tabela tem p(x|c), e o passo M precisa das responsabilidades p(c|x): falta aplicar Bayes a cada ponto.\n**1. Responsabilidades do cluster 1:** γ₁ = p(x|c₁)π₁ / (p(x|c₁)π₁ + p(x|c₂)π₂). Como os priors são iguais, cortam-se:\n• x₁: 0,03/(0,03 + 0,01) = 0,75\n• x₂: 0,1/(0,1 + 0,4) = 0,2\n• x₃: 0,4/(0,4 + 0,1) = 0,8\n• x₄: 0,03/(0,03 + 0,01) = 0,75\n**2. Somar:** N₁ = 0,75 + 0,2 + 0,8 + 0,75 = 2,5; N₂ = 4 − 2,5 = 1,5.\n**3. Novos priors:** π₁ = 2,5/4 = **0,625**; π₂ = 1,5/4 = **0,375**.\nA resolução oficial escreve responsabilidades com metade destes valores, mas os priors finais são os mesmos.',
  w: { 1: 'Somaste as verosimilhanças diretamente, sem as normalizar ponto a ponto.', 2: 'Isso são N₁ e N₂: falta dividir pelos 4 pontos.', 3: 'São os priors antigos: o passo M atualiza-os.' } },
{ id: 'x23b-pur', t: 'exam', l: 2, les: 'c-valid', card: 1, calc: true, src: 'Exame 2 2022/23, II.4.b', d: X23B_TBL,
  q: 'Um clustering deu {x₁, x₂} e {x₃, x₄}. Com a coluna z como verdade, qual é a pureza da solução?',
  o: ['0,75', '0,5', '1', '0,25'], a: 0,
  e: '**1. Classes de cada cluster:** {x₁, x₂} tem A e C; {x₃, x₄} tem B e B.\n**2. Classe mais comum de cada um:** no 1.º há empate, por isso conta 1; no 2.º conta 2.\n**3. Pureza** = (1 + 2)/4 = **0,75**.',
  w: { 1: 'Só contaste o 2.º cluster: o 1.º também contribui, com 1 ponto.', 2: 'O 1.º cluster mistura A com C: não é puro.' } },
{ id: 'x23b-ln', t: 'exam', l: 4, les: 'p-gd', card: 2, src: 'Exame 2 2022/23, III.6',
  q: 'Uma unidade tem o = ln(net² + 1), com net = wᵀx, e erro quadrático E = ½Σ(t − o)². Qual é a regra de treino Δwⱼ?',
  o: ['2η Σ (t − o)·net·xⱼ/(net² + 1)', 'η Σ (t − o)·xⱼ/(net² + 1)', '2η Σ (t − o)·net·xⱼ·ln(net² + 1)', '2η Σ (t − o)·net·xⱼ'], a: 0,
  e: 'Regra geral para uma ativação o = f(net): Δwⱼ = η Σ (t − o)·f′(net)·xⱼ. Só falta derivar f.\n**1. f(net) = ln(u)**, com u = net² + 1. A derivada de ln(u) é u′/u.\n**2. u′ = 2·net**, por isso f′(net) = 2·net/(net² + 1).\n**3. Juntar:** Δwⱼ = **2η Σ (t − o)·net·xⱼ/(net² + 1)**.',
  w: { 1: 'Faltou a derivada de dentro: net² dá 2·net.', 2: 'A derivada de ln(u) é u′/u: o logaritmo desaparece.', 3: 'Só derivaste a parte de dentro: falta dividir por net² + 1.' } },
{ id: 'x23b-nn-1', t: 'exam', l: 4, les: 'm-fwd', card: 2, calc: true, ch: 'x23b-nn', step: '1/2', src: 'Exame 2 2022/23, III.7.a',
  q: X23B_NN_TXT + '\nUsa σ(−1) = 0,27 e σ(2) = 0,88. O exemplo é bem classificado?',
  o: ['Não: sai (0,74; 0,16; 0,10)', 'Sim: sai (0,16; 0,74; 0,10)', 'Não: sai (0,10; 0,16; 0,74)', 'Sim: sai (0,10; 0,74; 0,16)'], a: 0,
  e: '**Dados:** x[0] = (2, −1, 1), t = (0, 1, 0): a classe certa é a 2.ª.\n**1. Camada 1:** z[1] = (−2 − 1 + 1 + 1; 2 − 1 + 1 + 0) = (−1; 2) → x[1] = (0,27; 0,88).\n**2. Camada 2:** z[2] = (0,27 + 0,88 + 1; −0,27 + 0,88 + 0; 0,27 + 0,88 − 1) = (2,15; 0,61; 0,15).\n**3. Softmax:** e^2,15 = 8,58; e^0,61 = 1,84; e^0,15 = 1,16; soma 11,58 → x[2] = (0,74; 0,16; 0,10).\n**4. Comparar:** a maior probabilidade é a da 1.ª classe, e a certa é a 2.ª → **não** é bem classificado.',
  w: { 1: 'Trocaste as duas primeiras saídas: z[2] = (2,15; 0,61; 0,15), por isso a 1.ª é a maior.', 2: 'A 3.ª saída tem o menor z (b = −1), não o maior.' } },
{ id: 'x23b-nn-2', t: 'exam', l: 4, les: 'm-bp', card: 1, calc: true, ch: 'x23b-nn', step: '2/2', src: 'Exame 2 2022/23, III.7.b',
  q: X23B_NN_TXT + '\nA forward dá x[2] = (0,74; 0,16; 0,10). Com um passo de descida do gradiente estocástica e η = 1, como fica b[2]?',
  o: ['(0,26; 0,84; −1,10)', '(1,74; −0,84; −0,90)', '(0,26; −0,16; −1,10)', '(0,74; −0,84; 0,10)'], a: 0,
  e: '**Dados:** x[2] = (0,74; 0,16; 0,10), t = (0, 1, 0), b[2] = (1, 0, −1), η = 1.\n**1. Delta da saída** (softmax com entropia cruzada): δ[2] = x[2] − t = (0,74; −0,84; 0,10).\n**2. Gradiente do bias:** ∂E/∂b[2] = δ[2].\n**3. Atualizar:** b[2] − η·δ[2] = (1 − 0,74; 0 + 0,84; −1 − 0,10) = **(0,26; 0,84; −1,10)**.\nO enunciado também pede a perda: L = −ln(0,16) ≈ 1,83.\nA resolução oficial tem dois enganos: dá −0,9 no último bias e 0,8 na perda (usou log₁₀ em vez de ln).',
  w: { 1: 'Sinal trocado: descer o gradiente é subtrair η·δ.', 2: 'Usaste δ = x[2], sem subtrair o alvo t.', 3: 'Isso é δ[2]: falta atualizar o bias com ele.' } },
]);
