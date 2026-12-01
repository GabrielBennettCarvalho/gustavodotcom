/* ===== Lessons: chapter 3, Crescimento Económico e Progresso Tecnológico ===== */
(() => {
// Production function of a student: hours of study → exam mark (our own numbers; concave = diminishing marginal product).
const study = { sd: { r: [6, 20], ax: ['horas', 'nota'], ln: [{ n: 'f(h)', p: [[0, 0], [1, 6], [2, 10], [3, 13], [4, 15], [5, 16], [6, 16.5]], c: 'g' }], g: [[2, 10], [4, 15]], pt: [{ q: 2, p: 10 }, { q: 4, p: 15 }] } };
STUDY.lessons('ieco', [
/* ---------------- PIB ---------------- */
{ id: 'g-gdp', t: 'gdp', title: 'PIB: o que mede e como comparar',
  html: `<p>O <b>Produto Interno Bruto</b> (PIB) mede o <b>valor de todos os bens e serviços finais</b> produzidos numa região (país, cidade) num determinado período.</p>
  <ul><li><b>Só bens finais</b>: o trigo que o padeiro compra já está dentro do preço do pão. Somar os dois seria <b>dupla contagem</b>.</li>
  <li>O <b>nível</b> do PIB mede a produção total, e também o rendimento total da economia. A <b>taxa de crescimento</b> mede a rapidez com que esse valor muda: {f:growth}.</li></ul>
  <p><b>Como comparar?</b></p>
  <ul><li><b>PIB per capita</b> = PIB / população. Compara países de tamanhos diferentes: um país grande tem PIB alto sem que cada pessoa tenha muito.</li>
  <li><b>Nominal vs real</b>: o nominal usa os preços de cada ano; o real usa os preços <b>constantes</b> de um ano base. Só o real diz se se produziu <b>mais</b> (e não apenas mais caro).</li>
  <li><b>PPP</b> (paridade de poder de compra): corrige as diferenças de preços entre países, para comparar o que o rendimento compra de facto.</li></ul>
  <p><b>Limitações</b>: o PIB não conta o <b>tempo livre</b>, o <b>ambiente</b>, o trabalho doméstico nem a <b>desigualdade</b>. Uma cheia ou um terramoto até podem <b>subir</b> o PIB (reconstrução) enquanto o bem-estar desce.</p>
  <p>Duas questões centrais da macroeconomia: como garantir <b>crescimento sustentado</b> (longo prazo) e como reagir às <b>flutuações do ciclo</b> (curto prazo).</p>`,
  key: 'PIB = valor dos bens e serviços FINAIS. Per capita para comparar países; real para comparar anos; não mede lazer, ambiente nem desigualdade.' },
{ id: 'g-three', t: 'gdp', title: 'As três óticas: produção, rendimento e despesa',
  html: `<p>As <b>Contas Nacionais</b> medem a produção e a despesa de um país. Há três métodos, que dão a <b>mesma grandeza</b> vista de lados diferentes:</p>
  <ul><li><b>Produção</b>: o valor do que foi produzido, somando o valor acrescentado de cada empresa: {f:vab}.</li>
  <li><b>Rendimento</b>: o que recebeu quem produziu: PIB = W + J + L + R (salários, juros, lucros e rendas).</li>
  <li><b>Despesa</b>: o que gastou quem obteve rendimento: {f:gdp}.</li></ul>
  <p><b>Porque é que o rendimento é igual à despesa?</b> Cada euro gasto num bem é receita de uma empresa, que o usa para pagar salários, rendas, juros e lucros. Toda a despesa acaba como rendimento de alguém.</p>
  <p><b>Exemplo</b>: um agricultor vende trigo a um padeiro por 2 €, e o padeiro vende o pão por 3 €.</p>
  <ul><li>Valor acrescentado do agricultor: 2 €. Do padeiro: 3 − 2 = 1 €.</li>
  <li>PIB = 2 + 1 = <b>3 €</b>, que é o valor do bem final (o pão). Não é 5 €: o trigo é um bem intermédio.</li></ul>`,
  key: 'Produção (Σ VAB) = Rendimento (W + J + L + R) = Despesa (C + I + G + X − M). Trigo a 2 € + pão a 3 € → PIB = 3 €.' },
{ id: 'g-comp', t: 'gdp', title: 'As componentes da despesa: C, I, G e X − M',
  html: `<ul><li><b>Consumo (C)</b>: despesa das famílias em bens e serviços. Em quase todos os países é a <b>maior fatia</b> do PIB (EUA ≈ 68%, zona euro ≈ 56%).</li>
  <li><b>Investimento (I)</b>: despesa em <b>novos bens de capital</b>: equipamentos, edifícios, habitação nova comprada pelas famílias e <b>inventários</b> (produção ainda não vendida). Comprar ações <b>não</b> é investimento no PIB: é só trocar ativos financeiros.</li>
  <li><b>Gastos do Governo (G)</b>: compras de bens e serviços pelo Estado. <b>Excluem as transferências</b> (pensões, subsídios), para não contar duas vezes: o dinheiro transferido já aparece quando quem o recebe o gasta. Os serviços públicos (escolas, hospitais) <b>contam</b>, avaliados pelo seu <b>custo</b>, porque não se vendem no mercado.</li>
  <li><b>Exportações líquidas (X − M)</b> = balança comercial. As exportações entram; as importações saem, para o PIB contar só a produção <b>nacional</b> (as importações já estavam dentro de C, I e G).</li></ul>
  <p><b>Casos que confundem</b>:</p>
  <ul><li>Menos importações, com o resto igual → o PIB <b>sobe</b>. Menos exportações → <b>desce</b>.</li>
  <li>Remessas de emigrantes para as famílias são <b>transferências</b>: sobem o rendimento de quem as recebe, mas não são produção, por isso não sobem o PIB diretamente.</li>
  <li>A China é uma exceção: o investimento (≈ 47%) é maior do que o consumo (≈ 37%).</li></ul>`,
  key: 'C maior fatia; I = novos bens de capital + inventários (não ações); G sem transferências; X entra, M sai.' },

/* ---------------- CICLOS ---------------- */
{ id: 'c-cycle', t: 'cyc', title: 'Ciclos económicos, recessões e choques',
  html: `<p>O crescimento económico <b>não é suave</b>.</p>
  <ul><li><b>Ciclos económicos</b>: períodos alternados de taxas de crescimento positivas e negativas.</li>
  <li><b>Recessão</b>: período em que a produção está a diminuir. Por convenção, <b>dois trimestres consecutivos</b> de crescimento negativo.</li>
  <li>As variações do crescimento do PIB estão <b>negativamente</b> relacionadas com o <b>desemprego</b>: a produção desce → o desemprego sobe → o bem-estar desce.</li></ul>
  <p><b>Choque</b>: um evento <b>inesperado</b> (seca extrema, pandemia, guerra, choque petrolífero) que faz o PIB oscilar com mais força. Mas as economias também flutuam <b>por si mesmas</b> (endogenamente), de forma mais suave. Acontece tanto nas sociedades agrárias como nas industrializadas.</p>`,
  key: 'Recessão = 2 trimestres seguidos de crescimento negativo. PIB desce ↔ desemprego sobe. Choque = evento inesperado.' },
{ id: 'c-smooth', t: 'cyc', title: 'Famílias perante choques: suavizar o consumo',
  html: `<p>As famílias preferem um consumo <b>estável</b> (<i>consumption smoothing</i>). Perante um choque no seu agregado (perder o emprego, uma doença) podem usar:</p>
  <ol><li><b>Auto-seguro</b> (<i>self-insurance</i>): poupar nos anos bons, ou pedir emprestado nos maus.</li>
  <li><b>Co-seguro</b> (<i>co-insurance</i>): apoio da família, dos amigos, da segurança social ou do Governo.</li></ol>
  <p>O co-seguro funciona <b>pior</b> quando o choque atinge <b>todos ao mesmo tempo</b> (uma pandemia): ninguém pode ajudar ninguém. E é precisamente aí que o seguro faz mais falta.</p>
  <p>Como o consumo pesa mais de metade do PIB, suavizá-lo é uma fonte básica de <b>estabilização</b>. Mas nem sempre estabiliza: se todos poupam mais ao mesmo tempo, a procura cai e os rendimentos também, e o choque <b>amplia-se</b> (<b>paradoxo da parcimónia</b>).</p>`,
  key: 'Auto-seguro (poupar/pedir emprestado) e co-seguro (SS, Governo). Choque geral = co-seguro falha. Paradoxo da parcimónia.' },
{ id: 'c-invest', t: 'cyc', title: 'O investimento é volátil; G, X e M',
  html: `<p>As empresas <b>não</b> querem estabilizar o investimento como as famílias estabilizam o consumo: ajustam-no aos choques para <b>maximizar o lucro</b>.</p>
  <ul><li>Procura alta → capacidade produtiva muito usada → as empresas investem → <b>ainda mais procura</b>.</li>
  <li>O investimento depende sobretudo das <b>expectativas</b> sobre a procura futura. Reflete a <b>variação esperada</b> do PIB, não o seu nível: só se investe para aumentar a capacidade, e isso só faz sentido quando a procura está a crescer.</li>
  <li>A <b>confiança empresarial</b> leva as empresas a investir <b>ao mesmo tempo</b>. Essa coordenação <b>reforça os ciclos</b>, e é por isso que o investimento é <b>mais volátil do que o PIB</b>.</li></ul>
  <p><b>As outras componentes</b>:</p>
  <ul><li><b>G</b> é menos volátil do que o investimento: não depende da confiança empresarial.</li>
  <li><b>X</b> depende da procura dos <b>outros países</b>: segue os ciclos dos principais mercados de exportação.</li>
  <li><b>M</b> depende do ciclo da economia <b>que importa</b>.</li></ul>`,
  key: 'Investimento: expectativas + confiança → todos ao mesmo tempo → mais volátil que o PIB. G estável; X segue os outros países.' },

/* ---------------- PRODUÇÃO E CRESCIMENTO ---------------- */
{ id: 'y-prod', t: 'grow', title: 'Custo de oportunidade e função de produção',
  html: `<p>As escolhas têm restrições e <b>trade-offs</b> (notas altas vs mais tempo livre). O <b>custo de oportunidade</b> de uma ação é o benefício da <b>melhor alternativa</b> de que se abdica.</p>
  <p><b>Custo económico</b> = custo monetário (explícito) + custo de oportunidade (implícito). Uma ação vale a pena se o benefício for maior do que o custo económico.</p>
  <p>A <b>função de produção</b> mostra como os <b>inputs</b> (horas de estudo, trabalho) se transformam em <b>outputs</b> (a nota, bens), com o resto constante. Dá o <b>máximo</b> de output possível para cada combinação de inputs.</p>
  <ul><li><b>Produto marginal</b>: {f:pmg}. É a <b>inclinação</b> da curva nesse ponto.</li>
  <li><b>Produto médio</b>: {f:pme}. É a inclinação da reta da origem até ao ponto.</li></ul>
  <p>No gráfico: com 2 horas a nota é 10 (produto médio 5 valores/hora); com 4 horas é 15 (produto médio 3,75). A curva fica cada vez mais plana: o <b>produto marginal é decrescente</b>, e estudar mais uma hora rende cada vez menos.</p>
  <p>Com um input <b>fixo</b> (a terra) e mais do outro (trabalhadores), a produção por trabalhador <b>desce</b>: lei dos rendimentos médios decrescentes.</p>`,
  d: study,
  key: 'Custo económico = monetário + oportunidade. Pmg = inclinação da curva; Pme = Y/L. Curva côncava = produto marginal decrescente.' },
{ id: 'y-tech', t: 'grow', title: 'Tecnologias: dominadas e a mais barata',
  html: `<p><b>Tecnologia</b> = processo que usa inputs para produzir outputs. Para fazer 100 m de tecido, uma empresa pode escolher entre várias combinações de trabalhadores e carvão (exemplo nosso):</p>
  <div class="tbl-wrap"><table><tr><th>Tecnologia</th><th class="num">Trabalhadores</th><th class="num">Carvão (t)</th></tr>
  <tr><td>A (intensiva em energia)</td><td class="num">1</td><td class="num">8</td></tr>
  <tr><td>B</td><td class="num">4</td><td class="num">3</td></tr>
  <tr><td>D</td><td class="num">5</td><td class="num">4</td></tr>
  <tr><td>E (intensiva em trabalho)</td><td class="num">8</td><td class="num">1</td></tr></table></div>
  <p>D é <b>dominada</b> por B: usa mais dos dois inputs para o mesmo output. Nunca se escolhe.</p>
  <p>Entre as outras, a escolha depende dos <b>preços relativos dos inputs</b>, ligados à sua <b>escassez relativa</b>:</p>
  <ul><li>Salário 10 €, carvão 5 €/t: A custa 10 + 40 = <b>50 €</b>, B custa 40 + 15 = 55 €, E custa 80 + 5 = 85 €. Escolhe-se A.</li>
  <li>Salário 2 €, carvão 20 €/t: A custa 2 + 160 = 162 €, B custa 8 + 60 = 68 €, E custa 16 + 20 = <b>36 €</b>. Escolhe-se E.</li></ul>
  <p>Onde o trabalho é barato usam-se tecnologias intensivas em trabalho; onde a energia é barata, intensivas em energia.</p>`,
  key: 'Dominada = mais de todos os inputs para o mesmo output. Entre as restantes, escolhe a mais barata aos preços relativos dos inputs.' },
{ id: 'y-growth', t: 'grow', title: 'O que faz crescer uma economia',
  html: `<p>O crescimento depende da função de produção da economia: {f:prodfn}.</p>
  <ul><li><b>L</b>: trabalho (a mão de obra, não a população toda).</li>
  <li><b>K</b>: capital (infraestruturas e equipamento).</li>
  <li><b>A</b>: tecnologia, a produtividade da economia.</li></ul>
  <p>Os países hoje ricos tiveram um <b>aumento da produtividade do trabalho</b> à medida que se tornaram mais <b>intensivos em capital</b> (mais K por trabalhador) e com melhor tecnologia.</p>
  <p>O <b>progresso tecnológico</b> (A sobe) desloca a função de produção para <b>cima</b>: para o <b>mesmo</b> capital por trabalhador, sobem o produto médio e o produto marginal.</p>
  <ul><li>Melhora os padrões de vida a <b>longo prazo</b>, mas pode causar <b>desemprego a curto prazo</b> quando substitui trabalho.</li>
  <li>O ganho pode ser usado para <b>consumir mais</b> ou para <b>trabalhar menos horas</b>. A França produz menos por pessoa do que os EUA em parte porque usou a produtividade para ter mais tempo livre; qual dos dois vive melhor depende das preferências.</li></ul>`,
  key: 'Y = A·f(K, L). Mais K por trabalhador e melhor A → mais produtividade. Progresso tecnológico: bom a longo prazo, desemprego a curto.' },

/* ---------------- INOVAÇÃO ---------------- */
{ id: 'n-innov', t: 'inov', title: 'Inovação: processo, produto e rendas',
  html: `<p><b>Inovação</b> = <b>invenção</b> e <b>difusão</b> de novos produtos ou métodos de produção. A difusão também faz parte da inovação.</p>
  <ul><li><b>Inovação do processo</b>: produzir um bem que <b>já existe</b> a um <b>custo inferior</b>.</li>
  <li><b>Inovação do produto</b>: produzir um bem <b>novo</b> a um preço que atrai compradores.</li>
  <li>As invenções podem ser <b>radicais</b> (muito diferentes do que existe) ou <b>incrementais</b> (melhoram o que existe).</li></ul>
  <p><b>Porque inovam as empresas?</b> Lucro = receitas − custos. Quando os preços relativos dos inputs mudam, a empresa que adota primeiro a nova tecnologia minimizadora de custos ganha vantagem: o lucro sobe tanto quanto o custo desce. Esse ganho é a <b>renda da inovação</b>.</p>
  <ul><li>As rendas <b>desaparecem</b> quando a inovação é <b>copiada</b>.</li>
  <li>As outras empresas ou <b>acompanham</b> a inovação ou <b>saem</b> do mercado.</li></ul>`,
  key: 'Inovação = invenção + difusão. Processo: o mesmo bem mais barato. Produto: bem novo. Renda da inovação dura até ser copiada.' },
{ id: 'n-patent', t: 'inov', title: 'Patentes e política de inovação',
  html: `<p>Há um <b>trade-off</b> entre <b>incentivar a inovação</b> (dar rendas ao inventor) e permitir a <b>difusão</b> do conhecimento (os benefícios para a sociedade). Exemplo: as vacinas da COVID-19.</p>
  <ul><li>Uma <b>patente</b> protege as rendas: mais duração → mais incentivo a inventar.</li>
  <li>Mas impede outros de usar esse conhecimento: menos difusão e menos benefícios para os outros. Para lá de uma certa duração, até a probabilidade de inovar <b>desce</b>, porque os outros inovadores não podem partir dessa ideia.</li>
  <li><b>Patente longa</b>: favorece a invenção. <b>Patente curta</b>: favorece a imitação rápida (difusão). A duração ótima depende da tecnologia.</li></ul>
  <p>O conhecimento é <b>não-rival</b> (capítulo 2): usá-lo não o gasta. Por isso a inovação tem algo de bem público e de efeito externo, e o mercado sozinho não a faz no ponto ótimo.</p>
  <p><b>As políticas de inovação</b> visam:</p>
  <ul><li><b>aumentar o ritmo</b> da inovação (financiar ciência e infraestruturas, patentes e direitos de autor);</li>
  <li><b>influenciar a direção</b>, para ideias de maior valor social: financiar investigação inicial, prémios por resolver um problema social. A investigação pública contribuiu para a internet, o GPS e os ecrãs táteis.</li></ul>`,
  key: 'Patente: incentivo a inventar vs difusão. Longa = mais invenção; curta = mais difusão. Política: mais ritmo e melhor direção.' },
]);
})();
