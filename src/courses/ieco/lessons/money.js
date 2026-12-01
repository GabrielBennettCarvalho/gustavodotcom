/* ===== Lessons: chapter 5, Inflação, Moeda e Bancos ===== */
STUDY.lessons('ieco', [
/* ---------------- INFLAÇÃO: MEDIR E DEFINIR ---------------- */
{ id: 'v-def', t: 'infl', title: 'Inflação e os conceitos-chave',
  html: `<ul><li><b>Inflação</b>: subida <b>generalizada</b> do nível de preços.</li>
  <li><b>Inflação zero</b>: nível de preços constante de um período para o outro.</li>
  <li><b>Deflação</b>: descida generalizada do nível de preços (inflação negativa).</li>
  <li><b>Desinflação</b>: a <b>taxa</b> de inflação desce, mas continua <b>positiva</b>: os preços sobem, só que mais devagar.</li>
  <li><b>Hiperinflação</b>: inflação acima de <b>50% por mês</b>.</li>
  <li><b>Estagflação</b>: inflação com <b>estagnação</b> do crescimento económico.</li></ul>
  <p><b>Nível de preços vs inflação</b>: o nível é o índice (IPC = 120); a inflação é a sua <b>variação</b> ({f:infl}). Inflação de 2% todos os anos quer dizer preços sempre a subir, não constantes.</p>
  <p><b>Ler uma tabela de inflação</b> (ex.: Japão −1,9%, −1,7%, −0,8%, −0,3%):</p>
  <ul><li>Valores negativos → <b>deflação</b>, mesmo que se aproximem de zero. Não é desinflação.</li>
  <li>China 8,2% → 2,4% → 2,2% → <b>desinflação</b>: positiva e a descer.</li>
  <li>Para comparar o nível de preços entre dois anos afastados, <b>multiplica</b> os fatores: +18% e depois −22% dá 1,18 × 0,78 ≈ 0,92, isto é, um nível 8% mais baixo.</li></ul>
  <p>A inflação tende a ser <b>menor nas recessões</b> (desemprego alto) e <b>maior</b> nos países de rendimento baixo.</p>`,
  key: 'Deflação: inflação < 0. Desinflação: inflação > 0 mas a descer. Hiperinflação > 50%/mês. Estagflação = inflação + estagnação.' },
{ id: 'v-measure', t: 'infl', title: 'Medir: IPC, deflator do PIB e inflação subjacente',
  html: `<p>O <b>Índice de Preços no Consumidor</b> (IPC) mede o nível de preços que os consumidores pagam, <b>com</b> os impostos sobre o consumo. Usa um <b>cabaz representativo</b> de bens de consumo: é o “custo de vida”. {f:ipc}</p>
  <p>A medida mais comum de inflação é a variação do IPC: {f:infl}. Na zona euro usa-se o IHPC, a versão harmonizada para comparar países.</p>
  <p>O <b>deflator do PIB</b> mede o nível de preços da <b>produção doméstica</b>: {f:defl}.</p>
  <ul><li><b>PIB nominal</b>: produção a preços <b>correntes</b>.</li>
  <li><b>PIB real</b>: produção a preços <b>constantes</b> do ano base. No ano base, nominal = real e o deflator é 100.</li>
  <li>O IPC e o deflator medem o <b>mesmo fenómeno</b> (o nível de preços), com cabazes diferentes: o IPC inclui bens de consumo importados; o deflator inclui toda a produção nacional, investimento incluído.</li></ul>
  <p><b>Inflação subjacente</b> (<i>core</i>): exclui as componentes mais <b>voláteis</b> (alguns alimentos, energia). Mostra a <b>tendência</b>, sem os choques temporários, e por isso oscila menos.</p>
  <p><b>Que taxa?</b> A mesma inflação lê-se de três formas (nas notícias e no exame):</p>
  <ul><li><b>Homóloga</b>: este mês face ao <b>mesmo mês do ano anterior</b> (dezembro de 2022 face a dezembro de 2021).</li>
  <li><b>Média</b> (dos últimos 12 meses): o ano todo face ao ano anterior. É mais <b>suave</b> e dá a visão de mais longo prazo, mas reage com atraso.</li>
  <li><b>Em cadeia</b>: face ao <b>mês anterior</b>. Dá números pequenos, porque é só um mês.</li></ul>
  <p>Comparar duas taxas faz-se em <b>pontos percentuais</b> (p.p.): passar de 7,3% para 23,7% é acelerar 16,4 p.p., não 16,4%.</p>
  <p><b>Exemplo</b> (Camboja, ano base 2015): em 2019 o PIB nominal foi 27 089 M$ e o deflator 114,01, logo o PIB real foi 27 089 / 1,1401 ≈ <b>23 760 M$</b>.</p>`,
  key: 'IPC = cabaz do consumidor. Deflator = nominal / real × 100. Inflação = variação do índice. Core = sem alimentos e energia voláteis.' },

/* ---------------- CUSTOS E CAUSAS ---------------- */
{ id: 'v-cost', t: 'infc', title: 'Porque é que a inflação (e a deflação) são um problema',
  html: `<ul><li>Quem tem <b>rendimentos nominais fixos</b> (pensionistas, bolseiros) perde <b>poder de compra</b>: o mesmo dinheiro compra menos.</li>
  <li>A inflação reduz o <b>valor real das dívidas</b>: é boa para quem <b>deve</b> e má para quem <b>emprestou</b>.</li></ul>
  <p>Uma inflação <b>alta</b> faz a economia funcionar pior:</p>
  <ul><li>costuma ser <b>volátil</b>, o que cria <b>incerteza</b>;</li>
  <li>os produtores têm dificuldade em distinguir uma mudança de <b>preços relativos</b> (o meu produto ficou mais procurado) da inflação geral;</li>
  <li>há <b>custos de menu</b>: as empresas têm de mudar os preços mais vezes.</li></ul>
  <p>A <b>deflação</b> pode ser ainda pior. Se os preços caem, as famílias <b>adiam</b> as compras (sobretudo de bens duradouros) à espera de preços mais baixos. É como um <b>choque negativo na procura</b>.</p>
  <p><b>Poder de compra</b> = {f:realw}. Baixar a inflação não sobe por si só o poder de compra: evita que caia. Ele só sobe se os salários crescerem <b>mais</b> do que os preços.</p>`,
  key: 'Inflação: perdem os rendimentos fixos e os credores; ganham os devedores. Alta = incerteza e custos de menu. Deflação = adiar consumo.' },
{ id: 'v-cause', t: 'infc', title: 'As causas da inflação',
  html: `<p>Os preços e os salários (o preço do trabalho) resultam da interação entre empresas, consumidores e trabalhadores.</p>
  <p><b>Lado da procura</b>: um ciclo económico melhor anda muitas vezes com mais inflação. Procura agregada mais alta → mais emprego → salários mais altos → custos mais altos → <b>preços mais altos</b>. Salários e preços podem subir juntos sem que o salário real suba.</p>
  <p><b>Lado da oferta</b>: a inflação pode vir de</p>
  <ul><li>mais <b>poder negocial das empresas</b> sobre os consumidores (menos concorrência);</li>
  <li>mais <b>poder negocial dos trabalhadores</b> sobre as empresas (perto do pleno emprego);</li>
  <li>um aumento dos <b>custos de produção</b>.</li></ul>
  <p><b>Inflação e desemprego</b>: os preços são estáveis quando o mercado de trabalho está em <b>equilíbrio</b>. Desemprego <b>abaixo</b> do equilíbrio → pressão para subir salários e preços; acima, o contrário. Este trade-off (<b>curva de Phillips</b>) não é estável: muda com o tempo, e manter o desemprego “baixo demais” leva a mais inflação.</p>
  <p><b>Choques na oferta</b>: uma mudança inesperada na oferta agregada (o petróleo nos anos 70) sobe <b>ao mesmo tempo</b> o desemprego e os preços.</p>
  <p><b>De temporária a permanente</b>: começa nas matérias-primas, passa aos bens intermédios, depois aos <b>salários</b> e por fim às <b>expectativas</b>. Fica permanente quando os agentes a incorporam nas expectativas (nas negociações salariais). Em Portugal, a subida de 2021–22 veio sobretudo de componentes <b>importadas</b>, como a energia.</p>
  <p>A <b>hiperinflação</b> surge quase sempre quando o Governo paga a despesa imprimindo moeda. Por isso é rara onde o banco central é <b>independente</b> do Governo.</p>`,
  key: 'Procura: mais emprego → salários → preços. Oferta: poder negocial, custos, choques (petróleo). Permanente quando entra nas expectativas.' },

/* ---------------- MOEDA E JURO ---------------- */
{ id: 'j-money', t: 'money', title: 'Moeda e consumo ao longo do tempo',
  html: `<p><b>Moeda</b>: meio de troca usado para comprar bens e serviços. Permite transferir <b>poder de compra</b> entre agentes. Só funciona se todos <b>confiarem</b> que será aceite por todos.</p>
  <ul><li><b>Moeda-mercadoria</b>: tem valor próprio (o ouro).</li>
  <li><b>Moeda fiduciária</b>: não tem valor próprio; vale porque o Estado a declara e todos a aceitam. É a que usamos (notas, moedas, depósitos).</li>
  <li>A moeda não é só o numerário: os <b>depósitos</b> bancários também servem para pagar.</li></ul>
  <p>Há um trade-off entre consumir <b>hoje</b> ou no <b>futuro</b>: o custo de oportunidade de ter mais agora é ter menos depois. Pedir emprestado e emprestar permite <b>reorganizar</b> o consumo no tempo.</p>
  <p>O quanto alguém quer antecipar o consumo depende de:</p>
  <ul><li><b>suavização do consumo</b>: evitar consumir muito num período e pouco noutro;</li>
  <li><b>impaciência</b>, por <b>miopia</b> (valorizar mais a satisfação de agora) ou por <b>prudência</b> (posso não estar cá no futuro).</li></ul>
  <p><b>Riqueza e rendimento</b>: a riqueza é um <b>stock</b> (casa, depósitos, menos dívidas); o rendimento é um <b>fluxo</b>. Rendimento líquido = rendimento bruto − depreciação: é o máximo que se pode consumir <b>sem reduzir a riqueza</b>. A depreciação é a perda de valor de um bem com o <b>tempo</b> e o uso.</p>`,
  key: 'Moeda = meio de troca, assente na confiança. Fiduciária (a nossa) vs mercadoria (ouro). Emprestar/pedir emprestado suaviza o consumo.' },
{ id: 'j-interest', t: 'money', title: 'Juro, taxa de desconto e pedir emprestado',
  html: `<p>A <b>taxa de juro (r)</b> é o preço de <b>antecipar</b> poder de compra no tempo. É o que se paga por um empréstimo e o que se recebe por um depósito.</p>
  <ul><li>Pedir 1 000 € hoje a r = 10% obriga a pagar 1 100 € daqui a um ano: <b>mais 1 000 € agora custam 1 100 € depois</b>.</li>
  <li>Quanto <b>mais alto r</b>, de mais consumo futuro é preciso abdicar para consumir agora.</li></ul>
  <p>A <b>taxa de desconto (ρ)</b> mede a <b>impaciência</b>: quanto se valoriza mais ter um bem agora do que mais tarde.</p>
  <p><b>Decisão ótima</b>: {f:borrow}. É onde o benefício marginal de antecipar (ρ) iguala o custo marginal (r).</p>
  <ul><li>ρ &gt; r → vale a pena pedir <b>mais</b> emprestado.</li>
  <li>ρ &lt; r → pedir <b>menos</b> (ou poupar).</li></ul>
  <p>Quem <b>poupa</b> adia o consumo. Emprestar com juros (um depósito) <b>alarga</b> as possibilidades de consumo futuro face a guardar o dinheiro em casa.</p>
  <p><b>Exemplo</b>: a Júlia quer uma casa, mas só terá o dinheiro daqui a 5 anos. Pode comprá-la <b>já</b> com um empréstimo (pagando juros), ou esperar, <b>depositar</b> o dinheiro a render juros e comprá-la depois, correndo o risco de o preço da casa mudar.</p>`,
  key: 'r = preço de antecipar consumo. ρ = impaciência. Pede-se emprestado até ρ = r: se ρ > r, pede mais.' },

/* ---------------- BANCOS ---------------- */
{ id: 'b-bank', t: 'bank', title: 'Bancos e a moeda que criam',
  html: `<p>Um <b>banco</b> é uma empresa que lucra a <b>pedir emprestado</b> e a <b>emprestar</b>. Pede emprestado às famílias (os <b>depósitos</b>), a outros bancos e ao <b>banco central</b>.</p>
  <ul><li>A taxa que paga nos depósitos (<b>taxa passiva</b>) é <b>menor</b> do que a que cobra nos empréstimos (<b>taxa ativa</b>). A diferença é o lucro do banco.</li>
  <li>Os bancos comerciais fixam a taxa dos seus empréstimos, acima da taxa de referência do banco central, e cobram <b>mais</b> a quem tem mais <b>risco de incumprimento</b>.</li></ul>
  <p><b>Moeda bancária</b> (<i>bank money</i>): os bancos comerciais <b>criam moeda ao conceder empréstimos</b>: o empréstimo aparece como um depósito novo na conta de quem o pediu.</p>
  <p>{f:broad}. A <b>base monetária</b> (notas, moedas e reservas dos bancos) é criada pelo <b>banco central</b>, não pela procura dos bancos comerciais.</p>
  <p><b>Porque não guardam os bancos 100% dos depósitos?</b> Porque o lucro vem de emprestar, e normalmente só uma pequena parte dos depositantes levanta o dinheiro ao mesmo tempo.</p>`,
  key: 'Banco: taxa ativa > taxa passiva. Os empréstimos criam moeda bancária. Moeda lata = base monetária + moeda bancária.' },
{ id: 'b-risk', t: 'bank', title: 'Liquidez, maturidades e corridas aos bancos',
  html: `<p>Os bancos prestam dois serviços:</p>
  <ul><li><b>Transformação de maturidades</b>: os depósitos podem ser levantados <b>a qualquer momento</b>, mas os empréstimos só são reembolsados <b>ao fim de um prazo</b>.</li>
  <li><b>Transformação de liquidez</b>: os depósitos são <b>líquidos</b>, mas os empréstimos são <b>ilíquidos</b> para o banco. Transforma depósitos líquidos em empréstimos ilíquidos, não o contrário. (Liquidez = facilidade de converter em meio de pagamento sem perder valor.)</li></ul>
  <p>Isto traz dois riscos: <b>risco de incumprimento</b> (default: o empréstimo não é pago) e <b>risco de liquidez</b> (os depositantes querem o dinheiro antes de os empréstimos serem pagos).</p>
  <p><b>Crises bancárias</b>: os bancos emprestam muito mais do que têm em notas e moedas.</p>
  <ul><li><b>Corrida aos bancos</b>: <b>todos</b> os depositantes querem levantar o dinheiro de uma só vez. Pode nascer de um rumor (um problema de <b>informação</b>) e levar à falência um banco que estava são. Com a banca digital, as corridas são mais rápidas.</li>
  <li>Os bancos também podem falir por <b>maus investimentos</b> (empréstimos que não são pagos).</li></ul>
  <p>O <b>Governo intervém</b> porque, ao contrário da falência de uma empresa, uma crise bancária pode derrubar <b>todo o sistema financeiro</b>.</p>`,
  key: 'Depósitos líquidos e de curto prazo → empréstimos ilíquidos e de longo prazo. Riscos: default e liquidez. Corrida = todos levantam ao mesmo tempo.' },
{ id: 'b-credit', t: 'bank', title: 'Principal-agente e racionamento de crédito',
  html: `<p><b>Problema principal-agente</b>: conflito de interesses entre o <b>principal</b> e o <b>agente</b> sobre uma ação ou característica <b>oculta</b> do agente, que <b>não pode</b> ser garantida por um contrato vinculativo.</p>
  <p>No crédito: o <b>credor</b> (principal, quem empresta) não sabe se o projeto vai correr bem nem quanto <b>esforço</b> o <b>mutuário</b> (agente, quem pede) vai fazer. Não há contrato que garanta o sucesso.</p>
  <p><b>Soluções</b>:</p>
  <ul><li><b>Capital próprio</b>: o credor exige que o mutuário ponha parte da sua riqueza no projeto (assim perde se falhar e esforça-se mais).</li>
  <li><b>Colateral</b>: o mutuário dá uma <b>garantia</b>, bens que passam para o credor se não pagar.</li></ul>
  <p><b>Racionamento de crédito</b>: quem tem <b>menos riqueza</b> não consegue pôr capital próprio nem dar garantias, e por isso</p>
  <ul><li>recebe empréstimos em <b>piores condições</b> (fica <b>credit-constrained</b>), ou</li>
  <li>vê o empréstimo <b>recusado</b> (fica <b>credit-excluded</b>).</li></ul>
  <p>Isto <b>aumenta a desigualdade</b>: quem tem pouco não aproveita oportunidades de investimento ao alcance de quem tem mais.</p>
  <p><b>Limites legais aos juros</b> protegem quem pede emprestado, mas podem levar os credores a deixar de emprestar aos mais arriscados, aumentando a exclusão a longo prazo.</p>`,
  key: 'Principal = credor, agente = mutuário; esforço oculto, sem contrato possível. Soluções: capital próprio e colateral. Quem tem pouco fica racionado.' },
]);
