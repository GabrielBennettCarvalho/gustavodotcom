/* ===== Lessons: chapter 4, Desemprego e Desigualdade =====
   No slides for this chapter: checked against the Caderno 4.x, the sample exams and the LEIC notes (resumos.leic.pt/ieco). */
(() => {
const fig = d => `<div class="diagram">${ECD.render(d)}</div>`;
const eq = { n: 'igualdade', at: [40, 52], p: [[0, 0], [100, 100]], c: 'x', dash: true };
const lor = e => Array.from({ length: 21 }, (_, i) => [i * 5, 100 * Math.pow(i / 20, e)]);
STUDY.lessons('ieco', [
{ id: 'u-rates', t: 'work', title: 'Quem conta como desempregado: as três taxas',
  html: `<p>As pessoas dividem-se assim:</p>
  <ul><li><b>População em idade ativa</b>: quem tem idade para trabalhar. Divide-se em ativos e inativos.</li>
  <li><b>População ativa</b> = <b>empregados + desempregados</b>. Um desempregado não tem trabalho, <b>quer trabalhar e procura</b>.</li>
  <li><b>Inativos</b>: têm idade, mas nem trabalham nem procuram (estudantes, reformados antecipados, quem cuida da casa, quem desistiu de procurar).</li></ul>
  <p>Cada taxa tem o seu <b>denominador</b>, e é aí que o exame apanha:</p>
  <ul><li>{f:ativ}</li><li>{f:empr}</li><li>{f:dese}</li></ul>
  <p>Só a taxa de <b>desemprego</b> divide pela população <b>ativa</b>. As outras duas dividem por toda a população em idade ativa. Por isso <b>emprego + desemprego ≠ 100%</b>.</p>
  <p><b>Exemplo</b>: 1 000 pessoas em idade ativa, 570 empregadas, 30 à procura e 400 inativas.</p>
  <ul><li>Atividade: 600 / 1 000 = <b>60%</b>.</li><li>Emprego: 570 / 1 000 = <b>57%</b>.</li><li>Desemprego: 30 / 600 = <b>5%</b>.</li></ul>
  <p><b>A armadilha do desanimado</b>: se um desempregado <b>desiste de procurar</b>, passa a inativo. A taxa de desemprego <b>desce</b> sem que ninguém tenha arranjado trabalho.</p>`,
  key: 'Desemprego = desempregados / população ATIVA. Emprego e atividade = / população em IDADE ativa. As duas primeiras não somam 100%. A taxa de desemprego ignora os inativos.' },
{ id: 'u-market', t: 'work', title: 'Porque há desemprego e o que as políticas fazem',
  html: `<p>O desemprego é um <b>excesso de oferta de trabalho</b>: há mais gente a querer trabalhar ao salário atual do que vagas. Existe mesmo com o mercado de trabalho em equilíbrio, porque funciona como <b>incentivo</b>: sem desemprego, perder o emprego não custava nada e havia menos esforço.</p>
  <p>No mercado de trabalho, as famílias <b>oferecem</b> trabalho e as empresas <b>procuram-no</b>.</p>
  <p>O <b>salário de reserva</b> é o salário <b>mais baixo</b> que leva a pessoa a aceitar trabalhar. Sobe com o que ela tem se não trabalhar (subsídio) e com o que lhe custa trabalhar (creche, deslocações).</p>
  <ul><li><b>Creches gratuitas</b>: trabalhar custa menos → o salário de reserva <b>desce</b> → mais gente <b>entra</b> na população ativa. A taxa de desemprego pode <b>subir ou descer</b>: depende de quantos dos que entram arranjam trabalho.</li>
  <li><b>Subsídio de desemprego mais alto</b>: sobe o salário de reserva, mas protege o consumo de quem perde o emprego.</li>
  <li><b>Educação e formação</b>: sobem a produtividade, e as empresas contratam mais ao mesmo salário.</li>
  <li><b>Imigração</b>: aumenta a <b>oferta</b> de trabalho.</li></ul>
  <p><b>Com o ciclo</b>: quando o PIB cai, as empresas vendem menos e despedem, por isso o desemprego sobe nas recessões.</p>`,
  key: 'Salário de reserva = o mínimo para aceitar trabalhar. Creches grátis: desce, mais participação, e a taxa de desemprego pode subir ou descer.' },
{ id: 'q-gini', t: 'ineq', title: 'Curva de Lorenz e coeficiente de Gini',
  html: `<p>A <b>curva de Lorenz</b> ordena a população do mais pobre ao mais rico e mostra que <b>percentagem do rendimento</b> total recebe cada percentagem acumulada da população.</p>
  ${fig({ sd: { aria: 'Curvas de Lorenz de dois países e a linha de igualdade', r: [100, 100], ax: ['% da população', '% do rendimento'], ln: [eq, { n: 'A', at: [56, 34], p: lor(1.5), c: 'g' }, { n: 'B', at: [86, 38], p: lor(4), c: 's' }], g: [[50, 6.25]] } })}
  <ul><li><b>Linha de igualdade</b> (diagonal): os 50% mais pobres têm 50% do rendimento.</li>
  <li>Quanto mais a curva se <b>afasta</b> da diagonal, maior a desigualdade. O país B é mais desigual do que o A: em B os 50% mais pobres têm só cerca de 6% do rendimento.</li></ul>
  <p>O <b>coeficiente de Gini</b> resume a curva num número: {f:gini}.</p>
  <ul><li><b>0</b>: igualdade perfeita. <b>1</b> (ou 100): uma só pessoa fica com tudo.</li>
  <li>Pode vir de 0 a 100: um Gini de <b>25</b> é 0,25, uma desigualdade <b>baixa</b>.</li></ul>
  <p><b>O Gini de quê?</b> Há três, e dão respostas diferentes:</p>
  <ul><li>da <b>riqueza</b>, quase sempre o mais alto;</li><li>das <b>remunerações</b>, antes de impostos;</li><li>do <b>rendimento disponível</b>, depois de impostos e transferências. A diferença para o anterior mostra quanto o Estado <b>redistribui</b>.</li></ul>`,
  key: 'Lorenz mais longe da diagonal = mais desigual. Gini = área entre as duas / área debaixo da diagonal: 0 igualdade, 1 desigualdade máxima. Vê sempre de quê: riqueza, salários ou rendimento disponível.' },
{ id: 'q-policy', t: 'ineq', title: 'Riqueza, rendimento e políticas contra a desigualdade',
  html: `<ul><li><b>Riqueza</b>: tudo o que se possui menos o que se deve. É um <b>stock</b>: mede-se num instante.</li>
  <li><b>Rendimento</b>: o que se recebe num período. É um <b>fluxo</b>: mede-se por mês ou por ano.</li>
  <li><b>Depreciação</b>: a perda de valor da riqueza com o tempo e o uso.</li></ul>
  <p><b>O que aumenta a desigualdade</b> do rendimento: mais desemprego, salários reais mais baixos e margens de lucro mais altas (a fatia dos donos das empresas cresce).</p>
  <p><b>Que desigualdade é injusta?</b> Há acordo largo em que a <b>desigualdade categórica</b> (por género, etnia, religião…) é injusta. A que vem do esforço ou do risco assumido é mais aceite.</p>
  <p><b>O que pode fazer o Governo</b>:</p>
  <ul><li><b>Redistribuição</b>: mexe no rendimento <b>depois</b> de ganho. Impostos progressivos, transferências, serviços públicos gratuitos.</li>
  <li><b>Pré-distribuição</b>: mexe no que cada um consegue ganhar <b>antes</b> de impostos. Educação para todos, salário mínimo, combate à discriminação.</li></ul>
  <p><b>Automação</b>: a curto prazo substitui trabalho rotineiro e tende a <b>aumentar</b> a desigualdade (ganha quem trabalha com as máquinas). A longo prazo a produtividade cria empregos novos e pode reduzi-la.</p>`,
  key: 'Riqueza = stock, rendimento = fluxo. Redistribuição atua depois (impostos, transferências); pré-distribuição atua antes (educação, salário mínimo).' },
]);
})();
