/* ===== ML lessons, part 3: clustering, PCA, DFT, SVM, deep learning and CNNs (lectures 10–15) ===== */
STUDY.lessons('ml', [
/* ---------------- CLUSTERING ---------------- */
{ id: 'c-kmeans', t: 'clust', title: 'k-means',
  html: `<p>Sem professor (não supervisionado), queremos agrupar pontos parecidos. O k-means representa cada grupo por um <b>centróide</b> e alterna dois passos até nada mudar:</p>
  <ol><li><b>Atribuição</b>: cada ponto vai para o centróide mais próximo.</li>
  <li><b>Atualização</b>: cada centróide passa a ser a média dos pontos do seu grupo.</li></ol>
  <!--card--><p>Notação dos slides: centróides c₁, …, c<sub>K</sub> e clusters C₁, …, C<sub>K</sub>; cada centróide é {f:kmc|c<sub>k</sub> = (1/|C<sub>k</sub>|) Σ<sub>x∈C<sub>k</sub></sub> x}. O k-means minimiza a soma das distâncias quadráticas aos centróides, {f:kmj|J = Σ<sub>k</sub> Σ<sub>x∈C<sub>k</sub></sub> ‖x − c<sub>k</sub>‖²}. Cada passo nunca aumenta J, por isso <b>converge</b>, mas para um ótimo <b>local</b>: depende da inicialização (por isso corre-se várias vezes ou usa-se k-means++).</p>
  <ul><li>k é escolhido por nós (método do cotovelo, índices de validação).</li>
  <li>Com distância Manhattan, o centro que minimiza a soma das distâncias é a <b>mediana</b> (k-medians), mas nos exames costuma pedir-se a média.</li>
  <li><b>Sequencial</b> (adaptativo): para cada ponto x<sub>η</sub>, só o centróide vencedor muda: c<sub>k</sub><sup>new</sup> = c<sub>k</sub><sup>old</sup> + (1/(|C<sub>k</sub><sup>old</sup>| + 1))·(x<sub>η</sub> − c<sub>k</sub><sup>old</sup>).</li></ul>
  <!--card--><p><b>Exemplo</b> (Exame 1 2024/25): pontos x₁ = (0, 1), x₂ = (1, 0), x₃ = (−1, −1), x₄ = (−2, −2); centros iniciais c₁ = (1, 1), c₂ = (−2, −2); distância euclidiana.</p>
  <ol><li><b>Atribuir</b> cada ponto ao centro mais perto:
  <ul><li>x₁: a c₁ = √(1 + 0) = 1; a c₂ = √(4 + 9) = √13 → C₁. x₂: o mesmo → C₁.</li>
  <li>x₃: a c₁ = √(4 + 4) = 2√2; a c₂ = √(1 + 1) = √2 → C₂. x₄ coincide com c₂ → C₂.</li></ul></li>
  <li><b>Atualizar</b>: c₁ = média de x₁ e x₂ = (0,5; 0,5); c₂ = média de x₃ e x₄ = (−1,5; −1,5).</li>
  <li><b>Repetir</b> até nenhum ponto mudar de cluster.</li></ol>`,
  key: 'k-means: atribui ao centróide mais próximo, centróide = média do grupo, repete. Converge para um ótimo local.' },
{ id: 'c-em', t: 'clust', title: 'Misturas de gaussianas e o algoritmo EM',
  html: `<p>O k-means dá atribuições “duras”. Numa <b>mistura de gaussianas</b>, cada cluster k é uma gaussiana N(μ<sub>k</sub>, Σ<sub>k</sub>) com um peso π<sub>k</sub> (prior, Σπ<sub>k</sub> = 1), e cada ponto pertence a todos com alguma probabilidade.</p>
  <p><b>Passo E</b> (expectation): a responsabilidade do cluster k pelo ponto n, pela regra de Bayes. Nos slides, c<sub>k</sub> = 1 quer dizer “pertence ao cluster k” e π<sub>k</sub> = p(c<sub>k</sub> = 1):</p>
  <p style="text-align:center"><b>γ(c<sub>nk</sub>) = p(c<sub>k</sub> = 1 | x<sub>n</sub>) = π<sub>k</sub> N(x<sub>n</sub> | μ<sub>k</sub>, Σ<sub>k</sub>) / Σ<sub>j</sub> π<sub>j</sub> N(x<sub>n</sub> | μ<sub>j</sub>, Σ<sub>j</sub>)</b></p>
  <p>Na prática: calcula p(c<sub>k</sub> = 1, x<sub>n</sub>) = π<sub>k</sub> N(x<sub>n</sub> | μ<sub>k</sub>, Σ<sub>k</sub>) para cada k, soma-os para obter p(x<sub>n</sub>) e divide.</p>
  <p><b>Passo M</b> (maximization), com N<sub>k</sub> = Σ<sub>n</sub> γ(c<sub>nk</sub>):</p>
  <ul><li>μ<sub>k</sub> = (1/N<sub>k</sub>) Σ<sub>n</sub> γ(c<sub>nk</sub>) x<sub>n</sub> (média pesada)</li>
  <li>Σ<sub>k</sub> = (1/N<sub>k</sub>) Σ<sub>n</sub> γ(c<sub>nk</sub>) (x<sub>n</sub> − μ<sub>k</sub>)(x<sub>n</sub> − μ<sub>k</sub>)ᵀ, já com a <b>nova</b> média</li>
  <li><b>π<sub>k</sub> = p(c<sub>k</sub> = 1) = N<sub>k</sub> / N</b></li></ul>
  <!--card--><p>Repete-se até a verosimilhança estabilizar. É o k-means “suave”: com covariâncias iguais e a tender para 0, o EM vira k-means. Problema: se uma gaussiana colapsa num único ponto, a variância vai a 0 e a verosimilhança explode (singularidade).</p>
  <p><b>Exemplo do passo E</b> para um ponto: dois clusters com π₁ = π₂ = 0,5; para o ponto x₁ as gaussianas dão p(x₁ | c₁ = 1) = 0,03 e p(x₁ | c₂ = 1) = 0,01.</p>
  <ol><li><b>Prior × verosimilhança</b>: cluster 1 → 0,5·0,03 = 0,015; cluster 2 → 0,5·0,01 = 0,005.</li>
  <li><b>Normalizar</b>: p(x₁) = 0,015 + 0,005 = 0,02; γ(c₁₁) = 0,015/0,02 = 0,75 e γ(c₁₂) = 0,25.</li></ol>
  <p><b>Exemplo do passo M</b>: pontos 1D x = (0, 2, 4) com responsabilidades do cluster 1 iguais a (1; 0,5; 0).</p>
  <ol><li><b>N₁</b> = 1 + 0,5 + 0 = 1,5 (quanto “pesa” o cluster).</li>
  <li><b>Média</b>: μ₁ = (1·0 + 0,5·2 + 0·4)/1,5 = 0,67.</li>
  <li><b>Variância</b>, com a média nova: σ₁² = (1·(0 − 0,67)² + 0,5·(2 − 0,67)² + 0)/1,5 = (0,444 + 0,889)/1,5 = 0,889.</li>
  <li><b>Prior</b>: π₁ = N₁/N = 1,5/3 = 0,5.</li></ol>`,
  key: 'E: {f:eme|γ(cₙₖ) = p(cₖ = 1|xₙ) ∝ πₖ N(xₙ|μₖ,Σₖ)}. M: μₖ média pesada, Σₖ covariância pesada, πₖ = Nₖ/N.' },
{ id: 'c-valid', t: 'clust', title: 'Validar clusters: pureza, silhueta, Dunn, Davies-Bouldin',
  html: `<p><b>Critérios externos</b> (há etiquetas verdadeiras): <b>pureza</b> = (1/N) Σ<sub>k</sub> max<sub>c</sub> |C<sub>k</sub> ∩ classe c|. Cada cluster conta os pontos da sua classe maioritária. Exemplo: clusters {A, C} e {B, B} → (1 + 2)/4 = 0,75.</p>
  <p><b>Critérios internos</b> (só os dados):</p>
  <ul><li><b>Silhueta</b> de um ponto i: a(i) = distância média aos outros pontos do <b>seu</b> cluster (divide por |C<sub>i</sub>| − 1); b(i) = a menor, entre os outros clusters, da distância média aos pontos desse cluster. <b>{f:sil|s(i) = 1 − a(i)/b(i)}</b> se a(i) &lt; b(i), 0 se forem iguais, b(i)/a(i) − 1 se a(i) &gt; b(i) (o mesmo que (b − a)/max(a, b)). s ∈ [−1, 1]: perto de 1 = bem agrupado; negativo = provavelmente no cluster errado. A silhueta de um cluster é a média dos seus pontos.</li>
  <li><b>Dunn</b>: menor distância entre clusters ÷ maior diâmetro de um cluster. Maior é melhor.</li>
  <li><b>Davies-Bouldin</b>: média, por cluster, do pior rácio (dispersão<sub>i</sub> + dispersão<sub>j</sub>)/distância(centros). Menor é melhor.</li></ul>
  <!--card--><p><b>Exemplo simples</b>: um ponto está, em média, a 4 dos pontos do seu cluster (a = 4) e a 7 dos do cluster vizinho mais próximo (b = 7). Como a &lt; b: s = 1 − 4/7 = 3/7 ≈ 0,43.</p>
  <p><b>Exemplo</b> (Exame 1 2024/25): C₁ = {(0, 1), (1, 0)}, C₂ = {x₃ = (−1, −1), x₄ = (−2, −2)}; silhueta de C₂, distância euclidiana.</p>
  <ol><li><b>x₃</b>: a = distância a x₄ = √(1 + 1) = √2; b = média das distâncias a (0, 1) e (1, 0) = (√5 + √5)/2 = √5 → s = 1 − √2/√5 = 0,368.</li>
  <li><b>x₄</b>: a = √2; b = (√13 + √13)/2 = √13 → s = 1 − √2/√13 = 0,608.</li>
  <li><b>Silhueta de C₂</b> = média dos seus pontos = (0,368 + 0,608)/2 = <b>0,488</b>.</li></ol>`,
  key: 'Silhueta s = 1 − a/b (a: próprio cluster, b: cluster vizinho). Pureza conta a classe maioritária. Dunn ↑, DB ↓.' },

/* ---------------- PCA ---------------- */
{ id: 'pc-cov', t: 'pca', title: 'Matriz de covariância e valores próprios (2 × 2)',
  html: `<p><b>Matriz de covariância</b> da amostra (nos slides, C ou Σ): c<sub>ij</sub> = Σ<sub>k=1</sub><sup>n</sup> (x<sub>k,i</sub> − x̄<sub>i</sub>)(x<sub>k,j</sub> − x̄<sub>j</sub>) / (n − 1), onde x<sub>k,i</sub> é o atributo i do exemplo k e x̄<sub>i</sub> a média do atributo i. É simétrica; na diagonal estão as variâncias.</p>
  <p><b>Receita</b> para uma matriz 2 × 2 C = [[a, b],[b, d]]:</p>
  <ol><li>Equação característica: det(C − λI) = 0 → λ² − (a + d)λ + (ad − b²) = 0.</li>
  <li>λ = [(a + d) ± √((a + d)² − 4(ad − b²))]/2. Soma dos λ = traço; produto = determinante.</li>
  <li>Vetor próprio de cada λ<sub>i</sub>: resolve (λ<sub>i</sub>I − C)u<sub>i</sub> = 0, ou seja C u<sub>i</sub> = λ<sub>i</sub> u<sub>i</sub>; um vetor que serve é u = (b, λ − a). Tanto u<sub>i</sub> como −u<sub>i</sub> servem.</li>
  <li><b>Normaliza</b>: divide pelo comprimento, para ‖u‖ = 1.</li></ol>
  <!--card--><p><b>Exemplo</b> (Exame 1 2025/26): X = {(0, 0), (4, 0), (1, 1)}, n = 3.</p>
  <ol><li><b>Média</b>: x̄ = ((0 + 4 + 1)/3, (0 + 0 + 1)/3) = (5/3, 1/3).</li>
  <li><b>Desvios</b>: (−5/3, −1/3), (7/3, −1/3), (−2/3, 2/3).</li>
  <li><b>Covariâncias</b> (÷ n − 1 = 2): c₁₁ = (25 + 49 + 4)/9/2 = 4,333; c₂₂ = (1 + 1 + 4)/9/2 = 0,333; c₁₂ = (5 − 7 − 4)/9/2 = −0,333.</li>
  <li><b>Valores próprios</b>: traço = 4,667, det = 4,333·0,333 − 0,333² = 1,333 → λ² − 4,667λ + 1,333 = 0 → λ = (4,667 ± 4,055)/2 = <b>4,361</b> e <b>0,306</b>.</li>
  <li><b>Vetor próprio de λ₁</b>: u = (b, λ₁ − a) = (−0,333; 4,361 − 4,333) = (−0,333; 0,028). Normalizado e com o sinal trocado (os dois servem): u₁ ≈ (0,997; −0,083).</li></ol>`,
  key: 'λ² − traço·λ + det = 0. Vetor próprio (b, λ − a), normalizado (C uᵢ = λᵢ uᵢ). Covariância amostral divide por n−1.' },
{ id: 'pc-pca', t: 'pca', title: 'PCA: projeção, reconstrução e quantas componentes',
  html: `<p>A PCA (transformada de Karhunen-Loève) roda os eixos para que fiquem alinhados com as direções de maior variância. Os novos eixos são os <b>vetores próprios</b> da matriz de covariância, ordenados pelos <b>valores próprios</b> (= variância ao longo de cada eixo). Na nova base a covariância é diagonal: as novas variáveis não estão correlacionadas.</p>
  <ul><li><b>Projeção</b> (como nos slides e nas resoluções oficiais): <b>{f:proj|y = Uᵀx}</b>, com os vetores próprios normalizados nas colunas de U. Na componente k: y<sub>k</sub> = u<sub>k</sub>ᵀx. Para reduzir a L dimensões usa-se só as primeiras L colunas, W: <b>{f:proj|z = Wᵀx}</b>. A média <b>não</b> se subtrai.</li>
  <li><b>Reconstrução</b> com as primeiras L componentes: x̂ = W z = Σ<sub>k≤L</sub> y<sub>k</sub> u<sub>k</sub>. O erro é a parte ao longo das componentes deitadas fora.</li>
  <li>Nos livros (e no scikit-learn) centra-se primeiro: y = u<sub>k</sub>ᵀ(x − x̄) e x̂ = x̄ + Σ y<sub>k</sub>u<sub>k</sub>. Só uses esta forma se o enunciado a pedir.</li>
  <li><b>Variância explicada</b> pelas primeiras L: Σ<sub>k≤L</sub> λ<sub>k</sub> / Σ λ.</li>
  <li><b>Critério de Kaiser</b>: fica com as componentes de λ &gt; 1 (pensado para dados normalizados) — ou com as de λ acima da média.</li></ul>
  <!--card--><p>Exemplo (Exame 1 2022/23): λ₁ = 2,6 e λ₂ = 0,32. Kaiser → só a 1.ª componente. 95% da variância? 2,6/2,92 = 89% &lt; 95% → são precisas as <b>duas</b>.</p>
  <p><b>Exemplo</b> (Exame 1 2025/26): x = (1, 1), u₁ = (0,997; −0,083).</p>
  <ol><li><b>Projeção</b>: y = u₁ᵀx = 0,997·1 + (−0,083)·1 = <b>0,914</b>.</li>
  <li><b>Reconstrução</b> com 1 componente: x̂ = y·u₁ = 0,914·(0,997; −0,083) = <b>(0,911; −0,076)</b>. O que se perdeu é a parte de x ao longo de u₂.</li></ol>`,
  key: 'Projeção y = Uᵀx (sem centrar, como nos slides); reconstrução x̂ = Σ yₖuₖ. Variância explicada = Σλ escolhidos / Σλ. Kaiser: λ > 1.' },
{ id: 'pc-ae', t: 'pca', title: 'SVD, autoencoders e tf-idf',
  html: `<p><b>SVD</b>: X = UΣVᵀ. As colunas de V (com dados centrados) são as componentes principais e os valores singulares ao quadrado/(n−1) são os valores próprios da covariância. É como se calcula a PCA na prática.</p>
  <p><b>Autoencoder</b>: rede treinada para reproduzir a entrada na saída, passando por uma camada estreita (o código). <b>Undercomplete</b>: código menor do que a entrada, obriga a comprimir. Com codificador e descodificador <b>lineares</b> e erro quadrático, aprende o mesmo subespaço que a PCA. Com ativações não lineares faz uma redução de dimensionalidade não linear.</p>
  <!--card--><p><b>Overcomplete</b> (código maior do que a entrada): pode aprender a identidade trivial; evita-se com regularização, por exemplo <b>sparse autoencoders</b> (castigam ativações do código).</p>
  <p><b>Texto</b>: cada documento vira um vetor de pesos por termo.</p>
  <ul><li><b>tf</b>: frequência do termo no documento (muitas vezes 1 + log tf).</li>
  <li><b>idf</b> = log(N / df): termos raros (em poucos documentos) pesam mais; um termo em todos os documentos tem idf = 0.</li>
  <li><b>tf-idf</b> = tf × idf. Compara-se documentos com a semelhança do cosseno.</li></ul>
  <p><b>Exemplo</b>: N = 1000 documentos, e o termo aparece em df = 10 deles.</p>
  <ol><li><b>idf</b> = log₁₀(N/df) = log₁₀(1000/10) = log₁₀ 100 = 2.</li>
  <li><b>tf-idf</b> num documento onde o termo aparece 3 vezes (tf = 3, bruto): 3·2 = 6.</li></ol>
  <p>Um termo que aparece nos 1000 documentos tem idf = log₁₀ 1 = 0: não distingue nada.</p>`,
  key: 'Autoencoder linear + MSE = PCA. idf = log(N/df): termos raros pesam mais. Documentos comparam-se pelo cosseno.' },

/* ---------------- DFT ---------------- */
{ id: 'f-dft', t: 'dft', title: 'Transformada de Fourier discreta',
  html: `<p>Um acorde é a soma de várias notas. A transformada de Fourier separa um sinal nas suas <b>frequências</b>, como um prisma separa a luz.</p>
  <ul><li><b>Período</b> T: duração de um ciclo; <b>frequência</b> f = 1/T (Hz).</li>
  <li><b>DFT</b> de N amostras: X<sub>k</sub> = Σ<sub>n=0</sub><sup>N−1</sup> x<sub>n</sub> · e<sup>−2πi kn/N</sup>, k = 0…N−1. É uma <b>transformação linear</b>: X = F x, com F a matriz das potências da raiz N-ésima da unidade ω = e<sup>−2πi/N</sup>.</li>
  <li>X₀ = Σ x<sub>n</sub> (componente contínua, a média vezes N). Para sinais reais, o espectro é simétrico: |X<sub>k</sub>| = |X<sub>N−k</sub>|.</li>
  <li>A FFT calcula a DFT em O(N log N) em vez de O(N²).</li></ul>
  <!--card--><p><b>Exemplo</b>: N = 4 e x = (1, 0, 1, 0).</p>
  <ol><li><b>ω</b> = e<sup>−2πi/4</sup> = −i, por isso as linhas de F são (1, 1, 1, 1), (1, −i, −1, i), (1, −1, 1, −1) e (1, i, −1, −i).</li>
  <li><b>X = F x</b>: como só x₀ = 1 e x₂ = 1, cada X<sub>k</sub> é a soma da 1.ª e da 3.ª entradas da linha k: X₀ = 1 + 1 = 2; X₁ = 1 + (−1) = 0; X₂ = 1 + 1 = 2; X₃ = 1 + (−1) = 0.</li>
  <li><b>Resultado</b>: X = (2, 0, 2, 0). O sinal repete-se a cada 2 amostras, por isso só aparecem a frequência 0 (a média) e a k = 2.</li></ol>
  <p><b>Ruído</b>: ruído gaussiano espalha-se por todas as frequências com pouca energia; o sinal concentra-se em poucas. Pôr a zero os coeficientes pequenos e inverter remove o ruído (filtro).</p>
  <p><b>STFT</b>: sinais não estacionários (fala, música) mudam de frequência no tempo. Aplica-se a DFT a janelas curtas (por exemplo Hamming) que deslizam → espectrograma. Janela curta = boa resolução no tempo, má em frequência, e vice-versa.</p>`,
  key: 'DFT: Xₖ = Σ xₙ e^(−2πikn/N), transformação linear. STFT = DFT em janelas deslizantes (espectrograma).' },

/* ---------------- SVM ---------------- */
{ id: 's-margin', t: 'svm', title: 'SVM: a margem máxima',
  html: `<p>Entre todas as retas que separam duas classes, qual escolher? A SVM escolhe a que deixa a <b>maior margem</b>: a maior “estrada” vazia entre as classes. Intuitivamente, é a que generaliza melhor.</p>
  <ul><li>Hiperplano: y(x) = wᵀx + b = 0 (nos slides também wᵀx + w₀). A distância (com sinal) de x ao hiperplano é r = y(x)/‖w‖.</li>
  <li>Exemplos {x<sub>i</sub>, t<sub>i</sub>} com t<sub>i</sub> ∈ {−1, +1}. Escalando w para que os pontos mais próximos tenham t<sub>i</sub>(wᵀx<sub>i</sub> + b) = 1, a margem vale <b>{f:margin}</b>.</li>
  <li>Problema: minimizar ½wᵀw sujeito a t<sub>i</sub>(wᵀx<sub>i</sub> + b) ≥ 1 para todos os i (otimização quadrática convexa: mínimo global).</li>
  <li><b>Vetores de suporte</b> x<sup>(s)</sup>: os pontos que ficam em cima da margem, wᵀx<sup>(s)</sup> + b = ±1. Só eles definem o hiperplano; os outros podiam ser removidos sem mudar nada.</li></ul>
  <p><b>Exemplo</b>: w = (3, 4) e b = −5, já escalados para os vetores de suporte darem ±1.</p>
  <ol><li>‖w‖ = √(9 + 16) = 5, por isso a margem é 2/5 = 0,4 (0,2 de cada lado).</li>
  <li>Para o ponto x = (1, 2): wᵀx + b = 3 + 8 − 5 = 6, e a distância ao hiperplano é 6/5 = 1,2, do lado positivo.</li></ol>
  <!--card--><p><b>Problema dual</b> (multiplicadores de Lagrange α<sub>i</sub> ≥ 0): maximiza Q(α) = Σ α<sub>i</sub> − ½ Σ<sub>i</sub> Σ<sub>j</sub> α<sub>i</sub>α<sub>j</sub>t<sub>i</sub>t<sub>j</sub> x<sub>i</sub>ᵀx<sub>j</sub>. Depois w = Σ α<sub>i</sub> t<sub>i</sub> x<sub>i</sub>, com α<sub>i</sub> &gt; 0 só nos vetores de suporte, e b = 1 − wᵀx<sup>(s)</sup> para um vetor de suporte com t<sup>(s)</sup> = 1. Os dados só aparecem em produtos internos x<sub>i</sub>ᵀx<sub>j</sub>, e isso abre a porta ao truque do kernel.</p>
  <p><b>Soft margin</b> (dados não separáveis): variáveis de folga ξ<sub>i</sub> ≥ 0, com t<sub>i</sub>(wᵀx<sub>i</sub> + b) ≥ 1 − ξ<sub>i</sub>, e minimiza-se Φ(ξ) = ½wᵀw + C Σ ξ<sub>i</sub>. C grande = poucos erros no treino (margem estreita); C pequeno = margem larga, tolera erros.</p>`,
  key: 'Margem ρ = 2/‖w‖ → minimizar ½wᵀw. Só os vetores de suporte contam. C troca margem por erros.' },
{ id: 's-kernel', t: 'svm', title: 'O truque do kernel',
  html: `<p>Dados que não se separam com uma reta podem separar-se num espaço de dimensão maior φ(x). Como o dual só usa produtos internos, basta saber calcular <b>k(x, x<sub>i</sub>) = Φ(x)ᵀΦ(x<sub>i</sub>)</b> sem nunca construir Φ explicitamente.</p>
  <ul><li><b>Polinomial</b>: k(x, x<sub>i</sub>) = (xᵀx<sub>i</sub> + 1)<sup>p</sup>. Com p = 2 em 2D corresponde a Φ(x) = (1, x₁², √2x₁x₂, x₂², √2x₁, √2x₂): 6 dimensões.</li>
  <li><b>Gaussiano / RBF</b>: k(x, x<sub>i</sub>) = exp(−‖x − x<sub>i</sub>‖²/(2σ²)). Corresponde a um espaço de dimensão infinita.</li>
  <li><b>Teorema de Mercer</b>: k é um kernel válido se a matriz de Gram K, com K<sub>ij</sub> = k(x<sub>i</sub>, x<sub>j</sub>), for sempre simétrica e semidefinida positiva.</li></ul>
  <!--card--><p>Classificar um ponto novo: <b>o = sgn(Σ<sub>i</sub> α<sub>i</sub> t<sub>i</sub> k(x, x<sub>i</sub>) + b)</b>, somando só sobre os vetores de suporte.</p>
  <p><b>Exemplo</b>: x = (1, 2) e x<sub>i</sub> = (3, 1).</p>
  <ul><li><b>Polinomial de grau 2</b>: xᵀx<sub>i</sub> = 1·3 + 2·1 = 5 → k = (5 + 1)² = <b>36</b>.</li>
  <li><b>Gaussiano</b> com σ = 1: ‖x − x<sub>i</sub>‖² = (1 − 3)² + (2 − 1)² = 5 → k = exp(−5/2) ≈ 0,082. Pontos longe dão perto de 0, iguais dão 1.</li></ul>
  <p>Uma SVM com kernel gaussiano parece uma rede RBF, e com kernel sigmoide uma rede de duas camadas, mas o número de “neurónios” (vetores de suporte) é decidido pelo treino.</p>`,
  key: 'k(x, xᵢ) = Φ(x)ᵀΦ(xᵢ) sem calcular Φ. Polinomial (xᵀxᵢ + 1)ᵖ, gaussiano exp(−‖x − xᵢ‖²/2σ²).' },
{ id: 's-rbf', t: 'svm', title: 'Redes RBF (matéria antiga)',
  html: `<p>As redes RBF saíram nos dois exames de 2021/22, mas os slides atuais só falam delas de passagem. Deixa esta lição para o fim.</p>
  <p>Uma rede RBF junta duas coisas que já conheces: o <b>k-means</b> escolhe os centros e uma unidade simples, como o <b>perceptrão</b>, decide.</p>
  <ol><li><b>Camada escondida</b>: uma unidade por cluster. Em vez de wᵀx, mede a proximidade ao centro: <b>φ<sub>k</sub>(x) = exp(−‖x − c<sub>k</sub>‖²/(2σ²))</b>. Vale 1 em cima do centro e cai para 0 ao afastar-se.</li>
  <li><b>Saída</b>: uma unidade normal, com bias, aplicada a (1, φ₁(x), φ₂(x), …).</li></ol>
  <p><b>Exemplo</b>: centros c₁ = (0, 0) e c₂ = (3, 0), σ = 1 e x = (1, 0).</p>
  <ul><li>‖x − c₁‖² = 1 → φ₁ = exp(−1/2) = 0,607.</li>
  <li>‖x − c₂‖² = 4 → φ₂ = exp(−4/2) = 0,135.</li>
  <li>A saída recebe (1; 0,607; 0,135): x está mais perto do 1.º centro.</li></ul>
  <p>Neste espaço novo, classes que não se separavam com uma reta podem passar a separar-se.</p>
  <!--card--><p><b>Treinar em duas fases.</b> Primeiro o k-means dá os centros, sem olhar para as classes. Depois os centros ficam fixos e treinam-se só os pesos da saída, com a regra do costume, mas usando φ(x) no lugar de x. Para o perceptrão: w ← w + η(t − o)·(1, φ₁, φ₂, …).</p>
  <p><b>Contar parâmetros</b>, com entradas de dimensão m e k clusters:</p>
  <ul><li>Cada unidade escondida tem o centro (m valores) e a variância (1 valor): m + 1. A camada tem <b>k(m + 1)</b>.</li>
  <li>Uma saída tem mais k pesos e 1 bias.</li></ul>
  <p>Mais clusters dão mais parâmetros, e por isso mais risco de overfitting.</p>`,
  key: 'φₖ(x) = exp(−‖x − cₖ‖²/(2σ²)), com os centros do k-means; a saída é uma unidade normal sobre (1, φ₁, φ₂, …).' },

/* ---------------- DEEP LEARNING ---------------- */
{ id: 'dl-why', t: 'deep', title: 'Redes profundas e o gradiente que desaparece',
  html: `<p>Uma rede com uma camada escondida já é universal, mas pode precisar de neurónios em número exponencial. Redes <b>profundas</b> (muitas camadas, “thin + tall”) reutilizam características intermédias (organização hierárquica: arestas → formas → objetos) e representam o mesmo com muito menos parâmetros.</p>
  <!--card--><p><b>Vanishing gradient</b>: no backprop, o delta de cada camada é multiplicado por f'(z). Com a sigmoide, σ' ≤ 0,25 (e ≈ 0 quando |z| é grande, na saturação): ao fim de muitas camadas o gradiente nas primeiras é quase zero e elas deixam de aprender. Com a tanh, tanh' ≤ 1, mas também satura.</p>
  <p><b>Exemplo</b>: com 10 camadas de sigmoides, as derivadas multiplicam o gradiente, no máximo, por 0,25¹⁰ ≈ 10⁻⁶: a 1.ª camada recebe um milionésimo do sinal.</p>
  <ul><li><b>ReLU</b> = max(0, z): derivada 1 para z &gt; 0, não satura. Problema: neurónios “mortos” (z &lt; 0 sempre → gradiente 0). <b>Leaky ReLU</b>: pequena inclinação (por exemplo 0,01z) para z &lt; 0.</li>
  <li><b>Redes residuais</b> (ResNet): ligações que saltam camadas (x + F(x)); o gradiente passa direto pelo atalho.</li>
  <li><b>Inicialização Xavier/Glorot</b>: pesos com variância ≈ 1/n<sub>in</sub> (ou 2/(n<sub>in</sub> + n<sub>out</sub>)), para os sinais não explodirem nem morrerem.</li>
  <li><b>Batch normalization</b>: normaliza as ativações de cada mini-batch (média 0, variância 1) antes da ativação.</li>
  <li>Normaliza também as entradas (média 0, variância 1).</li></ul>`,
  key: 'σ′ ≤ 0,25 → o gradiente encolhe em cada camada. ReLU, ResNet, Xavier e batch norm resolvem.' },
{ id: 'dl-reg', t: 'deep', title: 'Treinar bem: regularização e otimizadores',
  html: `<p><b>Contra o overfitting</b>:</p>
  <ul><li><b>Paragem antecipada</b> (early stopping): pára quando o erro no conjunto de <b>validação</b> começa a subir.</li>
  <li><b>l₂</b> (weight decay): E + (λ/2)‖w‖² → em cada passo os pesos encolhem: w ← (1 − ηλ)w − η∇E.</li>
  <li><b>l₁</b>: E + λΣ|w| → empurra pesos para exatamente 0 (esparsidade).</li>
  <li><b>Dropout</b>: em cada passo de treino, desliga cada neurónio com probabilidade p. A rede não pode depender de um neurónio só; é como treinar um ensemble. No teste usam-se todos (com os pesos escalados).</li>
  <li><b>Data augmentation</b>: rodar, cortar, espelhar imagens para ter mais exemplos.</li></ul>
  <!--card--><p><b>Otimizadores</b> (o gradiente estocástico puro ziguezagueia):</p>
  <ul><li><b>Mini-batch</b>: gradiente médio de um pequeno lote (compromisso entre batch e SGD).</li>
  <li><b>Momentum</b>: v ← βv − η∇E; w ← w + v. Acumula velocidade nas direções consistentes. <b>Nesterov</b> calcula o gradiente no ponto “à frente”.</li>
  <li><b>AdaGrad</b>: divide η pela raiz da soma dos gradientes ao quadrado (taxa por parâmetro, que só desce). <b>RMSProp</b>: usa uma média móvel em vez da soma. <b>Adam</b> = momentum + RMSProp (com correção de viés).</li></ul>
  <p><b>Transfer learning</b>: reutiliza uma rede pré-treinada num problema grande (ImageNet), congela as primeiras camadas e treina só as últimas com os teus dados.</p>`,
  key: 'Overfitting: validação/early stopping, l₂, l₁, dropout. Otimizadores: momentum, AdaGrad, RMSProp, Adam.' },
{ id: 'dl-cnn', t: 'deep', title: 'Redes convolucionais (CNN)',
  html: `<p>Inspiradas no córtex visual (Hubel e Wiesel: células simples detetam arestas, células complexas toleram deslocamentos; Neocognitron de Fukushima com camadas S e C), as CNN processam imagens com três ideias:</p>
  <ul><li><b>Conetividade esparsa</b>: cada neurónio só vê uma pequena janela (o seu campo recetivo), não a imagem toda. Camada a camada, o campo recetivo cresce.</li>
  <li><b>Partilha de parâmetros</b>: o mesmo filtro (kernel) desliza por toda a imagem. Um detetor de arestas serve em qualquer posição → muito menos parâmetros e equivariância à translação.</li>
  <li><b>Pooling</b> (por exemplo max pooling 2 × 2): resume uma vizinhança pelo máximo, reduzindo a resolução e dando alguma invariância a pequenas translações.</li></ul>
  <!--card--><p><b>Tamanho da saída</b> de uma convolução: (N − F + 2P)/S + 1, com entrada N × N, filtro F × F, padding P e stride S. Parâmetros de uma camada com K filtros F × F sobre C canais: K·(F·F·C + 1).</p>
  <p><b>Exemplo</b>: entrada 32 × 32 × 3 (imagem a cores), 10 filtros 5 × 5, stride 1, sem padding.</p>
  <ol><li><b>Tamanho da saída</b>: (N − F + 2P)/S + 1 = (32 − 5 + 0)/1 + 1 = 28 → 28 × 28 por filtro, e com 10 filtros a saída é 28 × 28 × 10.</li>
  <li><b>Parâmetros</b>: cada filtro vê 5 × 5 × 3 = 75 valores → 75 pesos + 1 bias = 76; com 10 filtros, 10·76 = <b>760</b>.</li></ol>
  <p>Arquitetura típica: [CONV → ReLU → POOL] repetido, e no fim camadas totalmente ligadas com softmax.</p>`,
  key: 'Saída = (N − F + 2P)/S + 1. Parâmetros = K·(F·F·C + 1). Partilha de pesos + pooling.' },
{ id: 'dl-rnn', t: 'deep', title: 'Redes recorrentes e LSTM',
  html: `<p>Para sequências (texto, fala) a rede precisa de memória. Uma <b>RNN</b> tem um estado escondido que passa de um instante para o seguinte:</p>
  <p style="text-align:center"><b>h<sub>t</sub> = f(W h<sub>t−1</sub> + U x<sub>t</sub> + b)</b>, &nbsp; y<sub>t</sub> = g(V h<sub>t</sub>)</p>
  <ul><li>Os mesmos pesos W, U, V são usados em todos os instantes (partilha de parâmetros no tempo).</li>
  <li>Desenrolando o grafo no tempo obtém-se uma rede profunda; treina-se com <b>backpropagation through time</b> (BPTT).</li>
  <li>Formatos: sequência → um (classificar uma frase), um → sequência, sequência → sequência (tradução automática, com codificador e descodificador).</li></ul>
  <!--card--><p>Problema: o gradiente é multiplicado por W em cada passo atrás, por isso em sequências longas desaparece (ou explode). As <b>LSTM</b> resolvem com uma <b>célula de memória</b> e <b>portas</b> (esquecimento, entrada, saída) que decidem o que guardar, apagar e mostrar; a célula é atualizada por soma, o que deixa o gradiente fluir por muitos passos.</p>
  <p>Teoricamente, as RNN com pesos reais são Turing-completas (Siegelmann e Sontag).</p>`,
  key: 'RNN: hₜ = f(Whₜ₋₁ + Uxₜ). Treino por BPTT; o gradiente desaparece → LSTM com portas.' },
]);
