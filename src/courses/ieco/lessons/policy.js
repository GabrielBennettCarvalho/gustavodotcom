/* ===== Lessons: chapter 6, Política Económica (slides 2026/27 P2) ===== */
(() => {
const fig = d => `<div class="diagram">${ECD.render(d)}</div>`;
STUDY.lessons('ieco', [
/* ---------------- POLÍTICA MONETÁRIA ---------------- */
{ id: 'k-central', t: 'monp', title: 'O Banco Central e as taxas de juro',
  html: `<p>O PIB oscila com as decisões de consumo e investimento. Para o estabilizar há duas políticas principais:</p>
  <ul><li><b>Política monetária</b>: do <b>Banco Central</b> (juros e liquidez).</li>
  <li><b>Política orçamental</b>: do <b>Governo</b> (gastos e impostos).</li></ul>
  <p>O <b>Banco Central</b>:</p>
  <ul><li>é o único que cria <b>base monetária</b>: moeda legal (<i>legal tender</i>), que tem de ser aceite por lei;</li>
  <li>é o <b>banco dos bancos comerciais</b>, que têm lá as suas contas. Cria moeda ao creditar essas contas;</li>
  <li><b>não</b> empresta às famílias nem às empresas: isso fazem os bancos comerciais.</li></ul>
  <p><b>Que taxa é de quem?</b></p>
  <ul><li><b>Taxa de política monetária</b> (<i>policy rate</i>, taxa de referência ou diretora): definida pelo <b>Banco Central</b>.</li>
  <li><b>Taxa do mercado monetário</b>: a que os bancos usam para emprestar <b>entre si</b> a curto prazo. Na zona euro, a <b>Euribor</b>. Segue de perto a de referência.</li>
  <li><b>Taxa de empréstimos</b>: definida pelos <b>bancos comerciais</b>, para famílias e empresas. É mais alta.</li></ul>
  <p><b>Na prática</b>: o BCE sobe a taxa → a Euribor sobe → a prestação da casa de quem tem taxa <b>variável</b> sobe → sobra menos para consumir.</p>`,
  key: 'Banco Central: cria a base monetária, é banco dos bancos, define a taxa de referência. Não empresta às famílias. Os bancos comerciais definem a taxa dos empréstimos.' },
{ id: 'k-policy', t: 'monp', title: 'Política monetária: como funciona e onde falha',
  html: `<p>Regra base: <b>juros mais altos → menos despesa hoje</b>, porque famílias e empresas pedem emprestado para consumir e investir.</p>
  <ul><li><b>Expansionista</b> (economia fraca): <b>descer</b> a taxa de juro ou injetar liquidez → mais consumo e investimento → o PIB sobe.</li>
  <li><b>Restritiva</b> (inflação alta): <b>subir</b> a taxa de juro → menos procura → os preços sobem mais devagar.</li></ul>
  <p>Contra a inflação, subir a taxa atua por <b>dois caminhos</b>:</p>
  <ul><li><b>a procura</b>: o crédito fica mais caro e poupar compensa mais;</li>
  <li><b>as expectativas</b>: todos contam com menos inflação, e por isso trabalhadores e empresas pedem aumentos mais pequenos. Evita a espiral salários-preços.</li></ul>
  <p><b>Limite 1: o zero.</b> A taxa nominal de curto prazo não pode descer (muito) abaixo de zero: o <i>zero lower bound</i>. Se nem com juros a zero a economia reage, está na <b>armadilha da liquidez</b>. Nesse caso o Banco Central usa <b>Quantitative Easing</b> (QE): <b>compra ativos financeiros</b> para injetar liquidez e baixar os juros de prazos mais longos.</p>
  <p><b>Limite 2: sem moeda própria não há política monetária própria.</b> Portugal não decide a sua taxa: decide o BCE, para toda a zona euro.</p>`,
  key: 'Economia fraca: descer juros. Inflação alta: subir juros (procura e expectativas). Juros a zero e sem efeito = armadilha da liquidez → QE, comprar ativos. País do euro: sem política monetária própria.' },
{ id: 'k-target', t: 'monp', title: 'Metas de inflação, independência e o custo de desinflacionar',
  html: `<p><b>Metas de inflação</b> (<i>inflation targeting</i>): o Banco Central usa os seus instrumentos para manter a inflação perto de uma meta, normalmente <b>2%</b>. Nem 0% (perto demais da deflação), nem 4%.</p>
  <p>Para a meta ser levada a sério é precisa <b>credibilidade</b>:</p>
  <ul><li><b>Independência</b> do Governo: ninguém o obriga a imprimir moeda para pagar despesa. Isso <b>fixa as expectativas</b> e evita a espiral inflacionista.</li>
  <li><b>Comunicação</b>: no <i>forward guidance</i> o Banco Central <b>anuncia</b> o que quer atingir e o que vai fazer. Só o anúncio já pode levar as empresas a investir e as famílias a consumir.</li></ul>
  <p><b>Baixar a inflação custa produção.</b> O <b>sacrifice ratio</b> diz que percentagem do <b>PIB anual</b> se perde por cada <b>ponto percentual</b> a menos de inflação: {f:sacr}. Estimativa típica: <b>5</b>. Descer a inflação 2 p.p. custa cerca de 10% de um PIB anual. É o <b>nível</b> do PIB, não a taxa de crescimento.</p>
  <p><b>Sem confiança: a hiperinflação, passo a passo</b> (Argentina, Zimbabué, Venezuela):</p>
  <ul><li>O Governo tem défices grandes e persistentes.</li><li>Ninguém os quer financiar, e o Banco Central <b>imprime moeda</b>.</li>
  <li>Há mais moeda para a mesma produção: os preços sobem.</li><li>As pessoas fogem da moeda (compram dólares e bens), e ela <b>desvaloriza</b>.</li>
  <li>As importações encarecem, os preços sobem mais, e o ciclo acelera.</li></ul>`,
  key: 'Meta: cerca de 2%, com banco central independente e boa comunicação (forward guidance). Sacrifice ratio = % do PIB anual perdida por cada p.p. a menos de inflação (típico: 5).' },

/* ---------------- POLÍTICA ORÇAMENTAL ---------------- */
{ id: 'o-mult', t: 'fisc', title: 'Propensão marginal a consumir e efeito multiplicador',
  html: `<p>A <b>propensão marginal a consumir</b> (PMC, ou c) é quanto sobe o consumo por cada euro <b>a mais</b> de rendimento disponível: {f:pmc}.</p>
  <ul><li>É normalmente <b>menor do que 1</b>: parte do euro é poupada.</li>
  <li>É <b>mais alta</b> nas famílias de <b>rendimento baixo</b>: têm necessidades por satisfazer e gastam quase tudo o que recebem a mais.</li>
  <li>Não é C / Y. Isso é a fração <b>média</b> do rendimento que se gasta.</li></ul>
  <p><b>Efeito multiplicador</b>: o Estado gasta mais 1 €. Alguém o recebe, gasta uma parte, que é rendimento de outro, que gasta uma parte… A produção acaba por subir <b>mais do que 1 €</b>. Em cada ronda há <b>fugas</b>: poupança, impostos e importações.</p>
  <p>{f:mult}</p>
  ${fig({ sd: { aria: 'Despesa agregada e rendimento: o aumento de G sobe a despesa e o rendimento sobe mais', r: [100, 100], ax: ['Y', 'AE'], ln: [{ n: 'Y = AE', at: [80, 93], p: [[0, 0], [100, 100]], c: 'x' }, { n: 'AE', at: [94, 60], p: [[0, 20], [100, 70]], c: 'm' }, { n: 'AE′', at: [14, 50], p: [[0, 35], [100, 85]], c: 'm', dash: true }], g: [[40, 40], [70, 70]], pt: [{ q: 40, p: 40, l: 'A' }, { q: 70, p: 70, l: 'A′' }] } })}
  <p>No gráfico, a despesa sobe 15 (de AE para AE′) e o rendimento sobe de 40 para 70, isto é, <b>30</b>: o multiplicador é 2.</p>
  <p><b>O multiplicador é maior quando</b>:</p>
  <ul><li>a PMC é alta (famílias sem poupança nem crédito);</li><li>os impostos são baixos e importa-se pouco;</li><li>há <b>desemprego alto</b> (recursos parados para produzir mais);</li><li>a taxa de juro <b>não sobe</b>: se o Banco Central a subir, anula parte do efeito.</li></ul>
  <p><b>Exemplo</b>: c = 0,8, t = 0,25 e m = 0,1 → 1 / (1 − 0,8 × 0,75 + 0,1) = 1 / 0,5 = <b>2</b>.</p>`,
  key: 'PMC < 1 e maior em quem ganha pouco. Multiplicador = 1 / (1 − c(1 − t) + m): sobe com c, desce com impostos, importações e juros altos.' },
{ id: 'o-stab', t: 'fisc', title: 'Estabilizar: estímulos, austeridade e estabilizadores automáticos',
  html: `<p><b>Política orçamental deliberada</b>: o Governo <b>decide</b> agir.</p>
  <ul><li><b>Expansionista</b> (estímulo): mais gastos (G) ou menos impostos → mais procura. G atua <b>diretamente</b>; uma descida de impostos só atua na parte que as pessoas gastarem.</li>
  <li><b>Contracionista</b> (<b>austeridade</b>): menos gastos ou mais impostos, para baixar o défice. <b>Contrai</b> a procura: numa recessão, pode agravá-la.</li></ul>
  <p><b>Estabilizadores automáticos</b>: amortecem o ciclo <b>sem ninguém decidir nada</b>.</p>
  <ul><li><b>Subsídio de desemprego</b>: numa recessão há mais gente a recebê-lo, e o consumo cai menos.</li>
  <li><b>Impostos progressivos</b>: numa recessão o rendimento cai e cobra-se menos. Numa expansão cobra-se mais, e isso trava a procura.</li></ul>
  <p>Um plano de recuperação aprovado em Conselho de Ministros <b>não</b> é automático. As famílias suavizarem o consumo também não é um estabilizador automático.</p>
  <p><b>Paradoxo da parcimónia</b>: se numa recessão <b>todos</b> cortarem gastos para poupar mais, a procura cai e o rendimento de todos também. O Governo faz o mesmo erro se tentar <b>equilibrar o orçamento</b> a meio da recessão.</p>
  <p><b>As duas políticas juntas</b>:</p>
  <ul><li>No <b>mesmo sentido</b> (gastos a subir, juros a descer), uma <b>reforça</b> a outra.</li>
  <li>Em <b>sentidos contrários</b> (o Governo dá dinheiro, o Banco Central sobe juros), uma <b>anula</b> parte da outra, e o ajustamento demora mais. Distribuir dinheiro com inflação alta é política orçamental expansionista, e <b>agrava a inflação</b>.</li></ul>`,
  key: 'Dar dinheiro às famílias = política ORÇAMENTAL expansionista. Automático = acontece sem decisão (subsídio de desemprego, impostos progressivos). Austeridade contrai a procura. Políticas opostas: ajuste mais lento.' },

/* ---------------- DÍVIDA E GOVERNO ---------------- */
{ id: 'd-budget', t: 'debt', title: 'Défice, saldo e dívida pública',
  html: `<ul><li><b>Défice primário</b> = G − T: gastos menos receitas, <b>sem</b> contar os juros da dívida.</li>
  <li><b>Saldo primário</b> = T − G: o mesmo com o sinal trocado.</li>
  <li><b>Saldo orçamental</b>: junta os juros. É o saldo primário <b>menos os juros</b> da dívida; negativo = défice. Com um saldo primário de +1% do PIB e juros de 3%, o saldo orçamental é <b>−2%</b>. (Os slides escrevem T − G sem falar dos juros.)</li>
  <li><b>Dívida pública</b>: a soma dos títulos emitidos para pagar os défices, menos os já reembolsados.</li></ul>
  <p><b>Fluxo ou stock?</b> O <b>défice</b> mede-se por ano: é um <b>fluxo</b>. A <b>dívida</b> é o que se acumulou até hoje: é um <b>stock</b>. Um défice mais pequeno <b>ainda faz subir</b> a dívida. Só um excedente a baixa.</p>
  <p><b>Com o ciclo</b>: numa recessão os impostos caem e os subsídios sobem.</p>
  <ul><li>O <b>défice</b> é <b>contra-cíclico</b>: sobe quando o PIB desce.</li><li>O <b>saldo</b> é <b>pró-cíclico</b>: sobe quando o PIB sobe.</li></ul>
  <p>O <b>endividamento</b> mede-se em relação à economia: {f:debt}. O rácio desce se</p>
  <ul><li>o <b>PIB crescer mais</b> do que a dívida (mesmo com a dívida em euros a subir);</li><li>houver <b>saldo primário positivo</b> que chegue para abater dívida.</li></ul>
  <p><b>É preciso pagar tudo?</b> Não há um dia em que o Estado tenha de pagar a dívida toda: paga a que vence emitindo títulos novos. O problema é pagar <b>juros</b>, e um rácio sempre a subir é <b>insustentável</b>.</p>
  <p><b>Crise da dívida soberana</b>: os investidores acham que os títulos têm risco de <b>incumprimento</b>, pedem juros mais altos, e os juros altos tornam o incumprimento ainda mais provável. Um credor forte, como o BCE, pode quebrar este ciclo.</p>`,
  key: 'Défice = fluxo e contra-cíclico; dívida = stock. Saldo orçamental = saldo primário − juros. Défice menor ainda aumenta a dívida. Dívida/PIB desce se o PIB crescer mais do que a dívida.' },
{ id: 'd-gov', t: 'debt', title: 'O Governo: parte da solução e parte do problema',
  html: `<p>O Governo é o único agente que pode <b>obrigar</b>: cobrar impostos, proibir, usar a força de forma legítima. Com esse poder corrige ineficiências e injustiças que o mercado deixa:</p>
  <ul><li><b>Incentivos</b>: impostos, subsídios e outras despesas mudam custos e benefícios.</li>
  <li><b>Regulação</b>: regras, como a política da concorrência.</li>
  <li><b>Persuasão ou informação</b>: muda o que as pessoas sabem ou esperam (rótulos, campanhas).</li>
  <li><b>Provisão pública</b>: bens e transferências dados pelo Estado (escolas, saúde, pensões).</li></ul>
  <p>Mas quem tem poder para resolver também o tem para <b>causar danos</b>: calar opositores, dar rendimentos altos aos seus. Por isso as sociedades bem governadas <b>limitam</b> o Governo:</p>
  <ul><li><b>Eleições</b> democráticas: um mau Governo pode ser despedido.</li>
  <li><b>Restrições constitucionais</b>: há coisas que nenhum Governo pode fazer.</li>
  <li><b>Concorrência política</b>: quem governa mal arrisca perder a eleição seguinte.</li></ul>
  <p>O Governo é, por isso, um agente económico <b>com restrições</b>, como os outros.</p>`,
  key: 'Quatro instrumentos: incentivos, regulação, informação, provisão pública. Limites: eleições, constituição, concorrência política.' },
]);
})();
