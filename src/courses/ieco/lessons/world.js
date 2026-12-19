/* ===== Lessons: chapter 7, Economia Internacional (slides 2026/27 P2), and the digital economy (Caderno 2.10 to 2.13) ===== */
(() => {
const fig = d => `<div class="diagram">${ECD.render(d)}</div>`;
// importing country: D: P = 12 − Q, S: P = Q; world price 2, tariff 2
const tariff = { sd: { aria: 'Efeito de uma tarifa num país importador', r: [13, 13], a: [
  { p: [[0, 2], [2, 2], [4, 4], [0, 4]], c: 'ps', l: 'A' }, { p: [[2, 2], [4, 2], [4, 4]], c: 'dwl', l: 'B' }, { p: [[4, 2], [8, 2], [8, 4], [4, 4]], c: 'gov', l: 'C' }, { p: [[8, 2], [10, 2], [8, 4]], c: 'dwl', l: 'D' }],
  ln: [{ n: 'Procura', at: [3.6, 10.4], p: [[0, 12], [12, 0]], c: 'd' }, { n: 'Oferta', at: [8.6, 10.6], p: [[0, 0], [11, 11]], c: 's' }, { p: [[0, 2], [12.5, 2]], c: 'x' }, { p: [[0, 4], [12.5, 4]], c: 'x', dash: true }], g: [[2, 2], [4, 4], [8, 4], [10, 2]] } };
STUDY.lessons('ieco', [
{ id: 't-why', t: 'trade', title: 'Porque é que os países trocam: globalização e vantagem comparativa',
  html: `<p>As <b>exportações</b> (X) são produção nacional consumida lá fora; as <b>importações</b> (M) são produção estrangeira consumida cá. O peso do comércio mede-se com {f:open}. Pode passar de 100%: X + M não é uma fatia do PIB.</p>
  <p><b>Três razões para trocar</b>:</p>
  <ul><li><b>Vantagem comparativa e especialização</b>: cada país produz aquilo em que tem o <b>menor custo de oportunidade</b> e troca o resto. Vale a pena mesmo para quem é pior a produzir <b>tudo</b>.</li>
  <li><b>Abundância de recursos</b>: exporta-se o que usa muito o fator <b>abundante</b> no país. Os EUA (muito capital) exportam aviões; a China (muita mão de obra) exporta vestuário.</li>
  <li><b>Economias de escala e de aprendizagem</b>: vender para o mundo permite produzir mais, e o <b>custo médio desce</b>. E produzir muito ensina a produzir melhor (<i>learning by doing</i>).</li></ul>
  <p><b>Exemplo</b>: com uma hora, Portugal faz 4 garrafas de vinho ou 2 camisas; a Alemanha faz 5 garrafas ou 10 camisas. Em Portugal uma garrafa custa 0,5 camisas; na Alemanha custa 2. Portugal tem vantagem comparativa no <b>vinho</b>, embora a Alemanha faça mais de ambos.</p>
  <p><b>Globalização</b> é a integração crescente dos mercados de <b>bens, capitais e trabalho</b>. Uma consequência é a <b>lei do preço único</b>: sem custos de transporte nem barreiras, o mesmo bem tende a custar o mesmo em todo o lado, porque compensava comprar onde é barato para vender onde é caro.</p>`,
  key: 'Vantagem comparativa = menor custo de OPORTUNIDADE (não ser o melhor). Exporta-se o que usa o fator abundante. Lei do preço único: sem transporte nem barreiras, os preços igualam-se.' },
{ id: 't-who', t: 'trade', title: 'Quem ganha e quem perde com o comércio',
  html: `<p>O comércio aumenta o que cada <b>país</b> pode consumir. Mas o país ficar melhor não quer dizer que <b>todas as pessoas</b> fiquem.</p>
  <p><b>A regra dos fatores</b>: com a abertura, o preço de cada fator aproxima-se da <b>média mundial</b>.</p>
  <ul><li>O fator <b>abundante</b> no país era <b>barato</b>: o preço <b>sobe</b> e ele <b>ganha</b>.</li>
  <li>O fator <b>escasso</b> no país era <b>caro</b>: o preço <b>desce</b> e ele <b>perde</b>.</li></ul>
  <p><b>Exemplo</b>: num país rico em capital e com pouco trabalho não qualificado, abrir ao comércio é bom para quem tem capital e mau para os trabalhadores menos qualificados, que passam a competir com os de fora.</p>
  <p><b>Custos de ajustamento</b>: especializar-se destrói empregos num setor para criar noutro. Quem perde o emprego nem sempre consegue o novo, e o custo concentra-se em certas regiões.</p>
  <p>Entre países, os ganhos também não se repartem por igual, o que gera <b>tensão internacional</b>. Uma resposta é <b>compensar</b> quem perde (formação, proteção social) em vez de fechar a economia.</p>`,
  key: 'Com a abertura: fator abundante sobe de preço e ganha; fator escasso desce e perde. O país ganha, mas nem todos dentro dele.' },
{ id: 't-policy', t: 'trade', title: 'Política comercial: tarifas, quotas e guerras comerciais',
  html: `<ul><li><b>Tarifa</b>: um imposto sobre os produtos importados.</li>
  <li><b>Quota</b>: um limite à quantidade importada (a UE faz isso com o aço).</li>
  <li><b>Subsídios às exportações</b>.</li>
  <li><b>Barreiras não tarifárias</b>: normas, certificação, regras de origem.</li></ul>
  <p><b>O efeito de uma tarifa</b> (preço mundial 2, tarifa de 2 por unidade):</p>
  ${fig(tariff)}
  <p>Sem tarifa, o país produz 2, consome 10 e importa 8. Com ela o preço sobe para 4: produz 4, consome 8 e importa 4.</p>
  <ul><li><b>Consumidores</b> (−): pagam mais e compram menos. Perdem A + B + C + D.</li>
  <li><b>Produtores nacionais</b> (+): vendem mais e mais caro. Ganham A.</li>
  <li><b>Estado</b> (+): recebe 2 × 4 = 8. É a área C.</li>
  <li><b>Perda de eficiência</b> (DWL): B + D. Ninguém a recebe, e por isso o saldo é <b>negativo</b>.</li></ul>
  <p>Uma <b>quota</b> sobe o preço da mesma forma, mas não dá receita automática ao Estado: o ganho fica com quem tem a licença para importar.</p>
  <p><b>Retaliação</b>: os outros países respondem com as suas tarifas, e todos perdem: uma <b>guerra comercial</b>. Desde o Brexit, a Covid e a guerra na Ucrânia há mais protecionismo, subsídios à indústria e <i>nearshoring</i> (trazer fornecedores para perto).</p>`,
  key: 'Tarifa: consumidores perdem; produtores nacionais e Estado ganham; sobra uma perda de eficiência (dois triângulos). Quota: igual, mas sem receita automática. Risco: retaliação.' },
/* ---------------- CÂMBIO E CONTAS EXTERNAS ---------------- */
{ id: 'x-bop', t: 'fx', title: 'Balança de pagamentos: quem financia quem',
  html: `<p>A <b>balança de pagamentos</b> regista todas as transações entre os residentes do país e o resto do mundo:</p>
  <ul><li><b>Balança corrente</b> (BC): o que entra e sai “na economia real”. Inclui a <b>balança comercial</b> (X − M), os rendimentos líquidos e as transferências líquidas.</li>
  <li><b>Balança financeira</b> (BF): como o país se financia. Estrangeiros que compram obrigações ou ações do país, ou lhe emprestam.</li></ul>
  <p>Uma é o espelho da outra: <b>BC = − BF</b>.</p>
  <ul><li><b>BC &lt; 0</b>: o país gasta mais do que recebe do exterior, e alguém tem de financiar a diferença. <b>Pede emprestado</b> ao mundo.</li>
  <li><b>BC &gt; 0</b>: recebe mais do que gasta. <b>Empresta</b> ao mundo.</li></ul>
  <p>Liga-se à poupança do país: {f:ca}.</p>
  <ul><li>Se <b>I &gt; S</b>, falta poupança cá dentro: vai buscar-se fora, e BC &lt; 0.</li>
  <li>Se <b>S &gt; I</b>, sobra poupança: aplica-se lá fora, e BC &gt; 0.</li></ul>
  <p>Um <b>défice público</b> maior baixa a poupança do Estado, logo S desce, e a balança corrente tende a <b>piorar</b>.</p>`,
  key: 'BC = − BF e BC = S − I. BC negativa: o país pede emprestado ao exterior. Mais défice público → menos S → BC pior.' },
{ id: 'x-rate', t: 'fx', title: 'Taxa de câmbio: nominal, real e o que a move',
  html: `<p><b>Taxa de câmbio nominal (e)</b>: quantas unidades de moeda <b>nacional</b> valem <b>uma</b> unidade de moeda estrangeira. Para nós, euros por dólar.</p>
  <ul><li>e <b>sobe</b> (1 $ passa de 0,80 € para 0,90 €): o euro vale menos, <b>depreciou</b>.</li>
  <li>e <b>desce</b>: o euro <b>apreciou</b>.</li></ul>
  <p>Cuidado: as notícias dão muitas vezes ao contrário (“1 € = 1,15 $”). Aí, subir é o euro a <b>apreciar</b>.</p>
  <p><b>Taxa de câmbio real</b>: junta os preços dos dois países e mede a <b>competitividade</b>: {f:qreal}. Se q <b>sobe</b> (depreciação real), os nossos bens ficam <b>mais baratos</b> face aos de fora: exportamos mais e importamos menos.</p>
  <p><b>O que move o câmbio?</b> É um preço, por isso depende da procura e da oferta:</p>
  <ul><li><b>Comércio</b>: americanos compram mais pastéis de nata → precisam de euros → a procura de euros sobe → o euro <b>aprecia</b>.</li>
  <li><b>Juros</b>: o BCE sobe os juros → os depósitos em euros atraem investidores → entram capitais → o euro <b>aprecia</b>.</li></ul>
  <p>O câmbio é por isso um <b>canal da política monetária</b>: juros mais altos → euro mais forte → exportações mais caras lá fora → menos procura.</p>`,
  key: 'e = moeda nacional por 1 estrangeira: sobe = deprecia. q = e × P*/P: sobe = mais competitivo, mais X e menos M. Juros a subir → entram capitais → a moeda aprecia.' },
{ id: 'x-tri', t: 'fx', title: 'O trilema: só se pode escolher dois',
  html: `<p>Um país <b>não</b> consegue ter ao mesmo tempo estas três coisas (a <i>impossible trinity</i>):</p>
  <ul><li><b>câmbio fixo</b>;</li><li><b>livre circulação de capitais</b>;</li><li><b>política monetária independente</b>.</li></ul>
  <p><b>Porquê?</b> Imagina câmbio fixo e capitais livres. Se o país puser os juros <b>acima</b> dos de fora, entram capitais e a moeda quer <b>apreciar</b>. Como prometeu um câmbio fixo, o Banco Central tem de intervir, e acaba com os juros <b>iguais aos de fora</b>. Perdeu a política monetária.</p>
  <p><b>As três combinações possíveis</b>:</p>
  <div class="tbl-wrap"><table><thead><tr><th>Abdica de…</th><th>Fica com…</th><th>Exemplos</th></tr></thead><tbody>
  <tr><td><b>Política monetária</b></td><td>câmbio fixo e capitais livres</td><td>Hong Kong (dólar), Dinamarca (euro)</td></tr>
  <tr><td><b>Câmbio fixo</b></td><td>capitais livres e política monetária</td><td>EUA, Reino Unido, zona euro face ao resto do mundo</td></tr>
  <tr><td><b>Capitais livres</b></td><td>câmbio fixo e política monetária</td><td>países com controlos de capitais</td></tr></tbody></table></div>
  <p><b>Ler um caso</b>: a China segura o yuan face ao dólar. Se baixasse os juros para evitar a deflação, o yuan caía. Como não quer isso, abdica de parte da política monetária.</p>`,
  key: 'Câmbio fixo, capitais livres, política monetária própria: escolhe dois. Com câmbio fixo e capitais livres, os juros seguem os de fora.' },
/* ---------------- ECONOMIA DIGITAL (chapter 2) ---------------- */
{ id: 'w-digital', t: 'pow', title: 'Economia digital, dados e economia de partilha',
  html: `<p><b>Economia digital</b>: a que assenta em tecnologias digitais. Mudou setores inteiros: compras online no retalho, rastreio e rotas em tempo real nos transportes, pagamentos e análise nos serviços financeiros, telemedicina e registos eletrónicos na saúde.</p>
  <ul><li><b>A favor</b>: custos mais baixos, mais informação, serviços à medida, mais flexibilidade, chega a zonas isoladas (telemedicina, banca no telemóvel).</li>
  <li><b>Contra</b>: gigantes tecnológicos perto do <b>monopólio</b>, problemas de <b>privacidade</b>, empregos que desaparecem na economia tradicional, desinformação.</li></ul>
  <p><b>Os dados como “nova moeda”</b>: são um <b>ativo</b>. Usam-se para acertar melhor na publicidade e nos produtos, ou vendem-se a terceiros. Mas a troca é <b>unilateral</b>: damos dados sem saber quanto valem, ao contrário de uma compra normal.</p>
  <p><b>Economia de partilha</b> (<i>sharing economy</i>): pessoas dão acesso a bens que têm <b>pouco usados</b> (um quarto, um carro), de particular para particular, quase sempre através de uma <b>plataforma</b>. Exemplos: Airbnb e Uber.</p>`,
  key: 'Digital: custos baixos e alcance, mas risco de monopólio e de privacidade. Dados = ativo, numa troca unilateral. Partilha = acesso a bens pouco usados através de uma plataforma.' },
]);
})();
