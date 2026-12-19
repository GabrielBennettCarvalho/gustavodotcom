/* ===== IEco exam readiness: the types of question the sample exams ask =====
   seen: the sample exams where the type came up; core: base matter neither of them asked (chapters 1 to 7 all count for the exam).
   Every lesson belongs to exactly one type. The summary (sheet) is the key line of its lessons: this file comes after them. */
(() => {
const A = 'Exame Tipo 1', B = 'Exame Tipo 2';
const keys = les => les.map(id => { const L = STUDY.courses.ieco.lessons.find(l => l.id === id); return L && L.key ? `<p><b>${L.title}.</b> ${L.key.replace(/</g, '&lt;')}</p>` : ''; }).join('');
const S = (id, t, les, label, seen) => Object.assign({ id, t, les, label, sheet: keys(les) }, seen ? { seen } : { core: true });
STUDY.course({
  id: 'ieco',
  typesLate: true,   // mock exams done before this file existed have their themes under the topic (app-exams.js)
  skills: [
    /* 1. Mercados e papel do Governo */
    S('ie-market', 'mkt', ['m-econ', 'm-market', 'm-firms', 'm-limits'], 'Economia de mercado e o que é uma empresa'),
    S('ie-eq', 'sd', ['s-demand', 's-supply', 's-eq'], 'Equilíbrio, excesso e escassez'),
    S('ie-shift', 'sd', ['s-shift'], 'O que desloca a procura e a oferta', [A]),
    S('ie-surplus', 'surp', ['p-surplus', 'p-profit'], 'Excedentes e lucro'),
    S('ie-tax', 'tax', ['x-tax', 'x-welfare', 'x-use'], 'Efeitos de um imposto'),
    S('ie-elastic', 'tax', ['x-elastic'], 'Elasticidade e quem paga o imposto', [B]),
    /* 2. Falhas de mercado e ambiente */
    S('ie-goods', 'pub', ['f-fail', 'f-goods', 'f-free'], 'Classificar bens: rival e exclusivo', [A, B]),
    S('ie-info', 'info', ['i-lemons', 'i-banks'], 'Informação assimétrica'),
    S('ie-power', 'pow', ['w-power', 'w-struct', 'w-network'], 'Poder de mercado e efeitos de rede'),
    S('ie-match', 'pow', ['w-matching', 'w-digital'], 'Mercados de matching e economia digital', [A, B]),
    S('ie-cms', 'ext', ['e-def', 'e-cms'], 'Externalidades: custo privado, externo e social', [A]),
    S('ie-coase', 'ext', ['e-coase'], 'Negociação e direitos de propriedade', [B]),
    S('ie-pigou', 'ext', ['e-gov'], 'Impostos e regras contra a poluição', [B]),
    S('ie-abate', 'env', ['a-abate', 'a-polluter', 'a-policies'], 'Custos e políticas de abatimento', [A, B]),
    S('ie-climate', 'env', ['a-cap', 'a-challenges', 'a-dilemma'], 'Cap and trade e dilema do prisioneiro', [A]),
    /* 3. Crescimento e progresso tecnológico */
    S('ie-gdp', 'gdp', ['g-gdp', 'g-three', 'g-comp'], 'O que entra no PIB', [A, B]),
    S('ie-cycle', 'cyc', ['c-cycle', 'c-smooth', 'c-invest'], 'Ciclos e componentes do PIB', [A, B]),
    S('ie-prod', 'grow', ['y-prod', 'y-tech'], 'Função de produção e escolha da tecnologia'),
    S('ie-growth', 'grow', ['y-growth'], 'Tecnologia, crescimento e emprego', [A]),
    S('ie-innov', 'inov', ['n-innov', 'n-patent'], 'Inovação e patentes', [B]),
    /* 4. Desemprego e desigualdade */
    S('ie-rates', 'work', ['u-rates'], 'Taxas do mercado de trabalho', [B]),
    S('ie-labour', 'work', ['u-market'], 'Salário de reserva e políticas de emprego', [B]),
    S('ie-gini', 'ineq', ['q-gini', 'q-policy'], 'Lorenz, Gini e redistribuição'),
    /* 5. Inflação, moeda e bancos */
    S('ie-infl', 'infl', ['v-def'], 'Inflação, deflação e desinflação', [A, B]),
    S('ie-measure', 'infl', ['v-measure'], 'Medir a inflação: IPC, deflator e taxas', [A, B]),
    S('ie-cost', 'infc', ['v-cost'], 'Quem perde com a inflação e poder de compra', [A]),
    S('ie-cause', 'infc', ['v-cause'], 'Causas da inflação', [B]),
    S('ie-money', 'money', ['j-money', 'j-interest'], 'Moeda, juro e consumo no tempo'),
    S('ie-bank', 'bank', ['b-bank', 'b-risk'], 'O que fazem os bancos e os seus riscos', [B]),
    S('ie-credit', 'bank', ['b-credit'], 'Principal-agente e racionamento de crédito', [A, B]),
    /* 6. Política económica */
    S('ie-central', 'monp', ['k-central', 'k-policy'], 'Banco Central e política monetária', [A, B]),
    S('ie-target', 'monp', ['k-target'], 'Metas de inflação e custo de desinflacionar', [B]),
    S('ie-mult', 'fisc', ['o-mult'], 'Propensão a consumir e multiplicador', [A, B]),
    S('ie-stab', 'fisc', ['o-stab'], 'Política orçamental e estabilizadores automáticos', [A]),
    S('ie-debt', 'debt', ['d-budget', 'd-gov'], 'Défice, dívida e papel do Governo', [B]),
    /* 7. Economia internacional */
    S('ie-trade', 'trade', ['t-why', 't-who'], 'Globalização: porque se troca e quem ganha', [A]),
    S('ie-tariff', 'trade', ['t-policy'], 'Tarifas e quotas'),
    S('ie-fx', 'fx', ['x-bop', 'x-rate', 'x-tri'], 'Contas externas, câmbio e trilema'),
  ],
});
})();
