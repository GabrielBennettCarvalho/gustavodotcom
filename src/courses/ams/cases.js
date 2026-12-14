/* ===== 2nd test: the cases of past tests, shared by lessons, questions and the diagram workshop =====
   TK: MAP 2 2022/23 (ticket booking), its use case diagram and domain model as given in the test (with its faults).
   GoKnow: Exame 1 2022/23, época normal (training packages). Top level on purpose: the later AMS files use CASES. */
const CASES = {
  // MAP 2 2022/23, requirements R1–R8 (as in the test)
  tkReq: [
    ['R1', 'Cada organizador de eventos previamente registado pode criar eventos para o qual pretende disponibilizar bilhetes.'],
    ['R2', 'Cada evento registado deve ter especificado o dia e hora do seu início, a sua duração, o dia e hora em que os seus bilhetes passam a estar disponíveis para reserva, e o dia e hora em que essa disponibilidade cessa.'],
    ['R3', 'Para cada evento são disponibilizados 50 bilhetes do tipo especial e 100 bilhetes do tipo normal, tendo cada tipo de bilhete um custo definido para cada evento.'],
    ['R4', 'Cada bilhete pode ser reservado por um comprador previamente registado no sistema, que recebe um identificador único para pagamento no sistema PG, informando o sistema TK de cada vez que um pagamento ocorrer.'],
    ['R5', 'Quando cessa a disponibilidade para reservar bilhetes para um evento o organizador é informado de todos os bilhetes desse evento que foram pagos.'],
    ['R6', 'Cada comprador recebe um aviso por email sempre que for registado um novo evento.'],
    ['R7', 'Para cada bilhete reservado e que não seja pago num intervalo de tempo definido pelo organizador, a reserva é anulada e o bilhete volta a estar disponível.'],
    ['R8', 'Quando uma reserva de bilhete é anulada, o comprador é informado disso, sendo mantido um registo histórico de todos esses casos.'],
  ],
  // the use case diagram of the MAP (UC5 is associated with A9, the organiser: the fault of R8)
  tkUC: { kind: 'uc', w: 560, h: 300, alt: 'Diagrama de casos de utilização do sistema TK (MAP 2)', sys: { x: 120, y: 10, w: 300, h: 280, lb: 'TK' }, nodes: [
    { id: 'A2', k: 'actor', x: 50, y: 70, lb: 'A2: Comprador' }, { id: 'A7', k: 'actor', x: 50, y: 225, lb: 'A7: PG' }, { id: 'A9', k: 'actor', x: 500, y: 150, lb: 'A9: Organizador' },
    { id: 'UC7', k: 'uc', x: 300, y: 60, lb: 'UC7: Criar evento' }, { id: 'UC1', k: 'uc', x: 215, y: 130, lb: 'UC1: Comprar bilhete' },
    { id: 'UC5', k: 'uc', x: 330, y: 190, lb: 'UC5: Ser informado de reserva anulada', w: 150, h: 40 }, { id: 'UC6', k: 'uc', x: 220, y: 250, lb: 'UC6: Informar de bilhete pago', w: 150, h: 40 } ],
    edges: [{ id: 'a1', a: 'A2', b: 'UC1' }, { id: 'a2', a: 'A9', b: 'UC7' }, { id: 'a3', a: 'A9', b: 'UC5' }, { id: 'a4', a: 'A7', b: 'UC6' }, { id: 'a5', a: 'A9', b: 'UC6' }] },
  // the domain model of the MAP, with its faults: inícioReservas as boolean, 50 normal tickets, C9–C3 multiplicities reversed
  tkDM: { kind: 'cls', w: 660, h: 400, alt: 'Modelo de domínio do sistema TK (MAP 2)', nodes: [
    { id: 'Est', lb: 'Estado', st: 'enumeration', x: 10, y: 10, lits: ['disponível', 'reservado', 'pago', 'indisponível'] },
    { id: 'C6', lb: 'C6: Evento', x: 150, y: 10, w: 200, attrs: ['inícioEvento: Data', 'duraçãoEvento: Duração', 'inícioReservas: boolean', 'duraçãoReserva: Duração', 'fimReservas: Data'] },
    { id: 'C5', lb: 'C5: Organizador', x: 470, y: 30 },
    { id: 'C8', lb: 'C8: Especial', x: 130, y: 170 }, { id: 'C1', lb: 'C1: Normal', x: 255, y: 170 },
    { id: 'C4', lb: 'C4: Reserva', x: 470, y: 140, attrs: ['data: Data', 'id: Identificador', 'pagamento: Data'] },
    { id: 'C9', lb: 'C9: Bilhete', x: 180, y: 255, attrs: ['custo: Custo', 'estado: Estado'] },
    { id: 'C3', lb: 'C3: Comprador', x: 470, y: 265, attrs: ['email: Email'] },
    { id: 'Dt', lb: 'Data', st: 'dataType', x: 10, y: 140, attrs: ['dia: Dia', 'hora: Hora'] },
    { id: 'Du', lb: 'Duração', st: 'dataType', x: 10, y: 225, w: 100 }, { id: 'Cu', lb: 'Custo', st: 'dataType', x: 10, y: 285, w: 100 },
    { id: 'Id', lb: 'Identificador', st: 'dataType', x: 10, y: 345, w: 100 }, { id: 'Em', lb: 'Email', st: 'dataType', x: 470, y: 345, w: 100 } ],
    edges: [{ id: 'o', k: 'aggr', a: 'C5', b: 'C6', ma: '1', mb: '*', as: 'l', bs: 'r', bo: -0.3 },
      { id: 'e8', k: 'aggr', a: 'C6', b: 'C8', mb: '50', as: 'b', ao: -0.2, bs: 't' }, { id: 'e1', k: 'aggr', a: 'C6', b: 'C1', mb: '50', as: 'b', ao: 0.2, bs: 't' },
      { id: 'g8', k: 'gen', a: 'C8', b: 'C9', as: 'b', bs: 't', bo: -0.25 }, { id: 'g1', k: 'gen', a: 'C1', b: 'C9', as: 'b', bs: 't', bo: 0.25 },
      { id: 'r', a: 'C9', b: 'C3', ma: '0..1', mb: '0..*', as: 'r', bs: 'l' }, { id: 'rc', k: 'aclass', of: 'r', b: 'C4' }] },
  // Exame 1 2022/23: the GoKnow case (UoD)
  goknow: [
    { h: 'Caso de estudo: GoKnow' },
    { id: 'g0', t: 'A empresa [[GoKnow|gk]] gere e comercializa [[pacotes de formação|pac]] para grupos restritos de [[alunos|alu]]. Para suportar o negócio é utilizado o sistema de informação [[GetKnowSoft|gks]].' },
    { id: 'g0b', t: 'A GoKnow encontra-se organizada num conjunto de [[centros de formação|cen]] e tem vários [[funcionários|fun]] com diferentes papéis: [[diretor|dir]], [[gestor|ges]], [[comercial|com]] e [[docente|doc]].' },
    { h: 'A. Processos de negócio e o sistema GetKnowSoft' },
    { id: 'a1', n: 'A1', t: 'Um [[cliente|cli]] apresenta-se num centro da GoKnow e pede para ser atendido por um comercial, e o comercial cria o registo de cliente no sistema GetKnowSoft.' },
    { id: 'a2', n: 'A2', t: 'Se o cliente decidir comprar um dos pacotes de formação, o comercial deve registar no GetKnowSoft a criação de um [[plano de formação|pla]], e pede depois ao cliente para realizar o respetivo [[pagamento|pag]].' },
    { id: 'a3', n: 'A3', t: 'O cliente deve realizar o pagamento no prazo de 48 horas. Caso o pagamento ocorra nesse período de tempo, o comercial regista esse pagamento no sistema GetKnowSoft, imprime o [[formulário do plano de formação|form]], assina e envia ao cliente, e o processo termina com sucesso.' },
    { id: 'a4', n: 'A4', t: 'Caso o pagamento não se tenha verificado no prazo de 48 horas, o comercial regista o plano de formação no estado suspenso e o processo termina.' },
    { h: 'B. Mais informações sobre o sistema GetKnowSoft' },
    { id: 'b1', n: 'B1', t: 'Permitir que qualquer gestor possa criar e alterar pacotes de formação. Cada pacote de formação deve ter nome e identificador único, data de início e de fim de validade, descrição dos temas de formação, preço por aluno, capacidade mínima e máxima (i.e., número mínimo e máximo de vagas por plano de formação).' },
    { id: 'b2', n: 'B2', t: 'Permitir que qualquer comercial possa criar registos de clientes.' },
    { id: 'b3', n: 'B3', t: 'Permitir que qualquer comercial possa criar planos de formação. O plano de formação inclui a seguinte informação: identificação do pacote de formação, identificação de cada um dos alunos indicados pelo cliente (que deverá consistir no nome, data de nascimento e número de passaporte), identificação do docente responsável, e [[custo total|custo]].' },
    { id: 'b3b', t: 'A criação de um plano de formação no GetKnowSoft consiste nos seguintes passos: o comercial seleciona o pacote de formação pretendido, indica a informação de cada aluno (nome, data de nascimento e número de passaporte), seleciona o docente responsável pela formação, e confirma as informações. O sistema realiza a validação, envia mensagem de confirmação via email para o cliente e para o docente associado, e confirma o sucesso da operação.' },
    { id: 'b4', n: 'B4', t: 'Um cliente quando é registado no GetKnowSoft fica automaticamente com uma [[conta de utilizador|conta]] identificada por email e senha.' },
    { id: 'b5', n: 'B5', t: 'Um cliente pode consultar os seus planos de formação e cancelar um plano de formação, caso o cancelamento seja realizado até 30 dias antes do seu início.' },
    { id: 'b6', n: 'B6', t: 'Cada registo de cliente inclui o nome do cliente, NIF (número de identificação fiscal), telefones e emails.' },
    { id: 'b7', n: 'B7', t: 'Um pacote de formação quando é criado no sistema por um gestor fica no estado pendente.' },
    { id: 'b8', n: 'B8', t: 'Compete exclusivamente ao diretor colocar um pacote de formação no estado ativo ou no estado cancelado.' },
    { id: 'b9', n: 'B9', t: 'Quando um pacote de formação se encontra no estado ativo, pode ser consultado e criado um plano de formação por qualquer comercial. Todavia, quando a data do fim de validade do pacote de formação é atingida, o pacote de formação passa automaticamente para o estado concluído.' },
    { id: 'b10', n: 'B10', t: 'No final de cada mês o sistema produz e envia para o gestor da GoKnow um [[relatório comercial|rel]], via email.' },
  ],
};
// the statement as lesson HTML (spans become plain text)
CASES.uodHtml = list => `<ol class="bd-text">${list.map(s => s.h ? `<li class="bd-h">${s.h}</li>` : `<li${s.n ? ` data-n="${s.n}"` : ''}>${s.t.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, '$1')}</li>`).join('')}</ol>`;

/* ===== Teste modelo 2 AMS 2026: the LFD case (3D printing lab), its UoD and the four diagrams as given in the test,
   each with the 4 faults of the official solution. CASES.lfdFixed holds the diagrams as the solution corrects them. ===== */
CASES.lfd = [
  { id: 'l1', t: 'A Universidade do Vale dispõe de um Laboratório de Fabrico Digital (LFD), que imprime em 3D modelos a pedido de estudantes e docentes, aqui designados por requerentes. O LFD tem um Portal, um responsável, que gere o catálogo de impressoras e de materiais, e uma equipa de técnicos. Cada pedido pertence a um único requerente.' },
  { id: 'l2', t: 'Quando o requerente submete no Portal um pedido de impressão, indica um ou mais ficheiros de modelo e, para cada ficheiro, o material a usar na impressão e o número de cópias. O Portal regista o pedido com a data de submissão, e o pedido fica disponível para a equipa de técnicos.' },
  { id: 'l3', t: 'Cada pedido é avaliado por um técnico. Se algum ficheiro tiver um problema que o requerente possa corrigir, o técnico pede-lhe essa correção através do Portal. O pedido fica então suspenso até o requerente submeter um novo ficheiro, e volta depois a ser avaliado.' },
  { id: 'l4', t: 'Se o pedido não puder ser impresso, o técnico recusa-o e o Portal informa o requerente. Nos outros casos, o técnico elabora um orçamento, com o valor e a data de emissão.' },
  { id: 'l5', t: 'Se o requerente é um estudante, o Portal informa-o do orçamento. Se o estudante aceitar, deve pagar o custo no Sistema de Pagamentos usando o código do orçamento, caso em que o Sistema de Pagamentos envia ao Portal uma confirmação disso, que o Portal regista com a data, e o Portal confirma ao estudante. A falta de pagamento no prazo de 10 dias após a notificação do orçamento cancela o pedido, e o Portal informa o estudante.' },
  { id: 'l6', t: 'Se o requerente é um docente, o Portal envia o orçamento ao ERP (Enterprise Resource Planning) da Universidade, com a identificação do docente, para cabimentação do pedido. O ERP confirma ou rejeita a cabimentação, e o Portal informa o docente. A rejeição da cabimentação cancela o pedido.' },
  { id: 'l7', t: 'O pedido entra em produção quando o Portal recebe uma dessas confirmações. Os ficheiros do pedido entram então numa fila de impressão gerida pelo Portal. Um técnico atribui no Portal cada ficheiro a uma impressora compatível com o material desse ficheiro, e o Portal envia o ficheiro para a impressora que produz todas as cópias pedidas.' },
  { id: 'l8', t: 'Cada impressora é de filamento ou de resina, e cada material só é compatível com um destes tipos. No fim de cada impressão, o técnico regista no Portal se esta foi concluída ou se falhou. Um ficheiro cuja impressão falhou volta à fila no Portal.' },
  { id: 'l9', t: 'Quando as impressões de todos os ficheiros do pedido estão concluídas, o técnico regista no Portal que o pedido fica pronto e o Portal notifica o requerente. No levantamento, um técnico entrega o trabalho e regista a data no Portal.' },
  { id: 'l10', t: 'Um pedido que não seja levantado no prazo de 30 dias após essa notificação é automaticamente dado pelo Portal como abandonado e o técnico é informado.' },
  { id: 'l11', t: 'O requerente pode consultar no Portal, em qualquer momento, o estado dos seus pedidos.' },
  { id: 'l12', t: 'Fica fora do âmbito tudo o que não é explícito no UoD, tal como o envio postal do trabalho, a faturação, a contabilidade, a manutenção das impressoras e a verificação de direitos sobre os modelos. A Universidade do Vale tem duas ideias em consideração para o futuro: o Portal sugerir o material mais económico e o requerente poder escolher a impressora.' },
];
// Parte 2: use cases until production starts. Faults: R05 (A), C10 + R07 (B), R15 (C), R90 Requerente–C11 missing (E)
CASES.lfdUC = { kind: 'uc', w: 720, h: 470, alt: 'Teste modelo 2, Parte 2: casos de utilização até à entrada em produção', sys: { x: 180, y: 10, w: 370, h: 450, lb: 'Portal do LFD' }, nodes: [
  { id: 'C01', k: 'actor', x: 70, y: 120, lb: 'C01: Requerente' }, { id: 'C03', k: 'actor', x: 125, y: 290, lb: 'C03: Docente' }, { id: 'C02', k: 'actor', x: 60, y: 410, lb: 'C02: Estudante' },
  { id: 'C04', k: 'actor', x: 655, y: 120, lb: 'C04: Técnico' }, { id: 'C06', k: 'actor', x: 655, y: 290, lb: 'C06: ERP' }, { id: 'C05', k: 'actor', x: 655, y: 410, lb: 'C05: Sistema de Pagamentos' },
  { id: 'C07', k: 'uc', x: 280, y: 60, w: 130, lb: 'C07: Submeter pedido' }, { id: 'C09', k: 'uc', x: 460, y: 60, w: 140, h: 44, lb: 'C09: Consultar estado dos pedidos' },
  { id: 'C08', k: 'uc', x: 400, y: 140, w: 130, lb: 'C08: Corrigir ficheiro' }, { id: 'C10', k: 'uc', x: 265, y: 230, w: 120, lb: 'C10: Cancelar pedido' },
  { id: 'C11', k: 'uc', x: 450, y: 230, w: 130, lb: 'C11: Avaliar pedido' }, { id: 'C13', k: 'uc', x: 420, y: 310, w: 150, h: 44, lb: 'C13: Confirmar cabimentação de pedido' },
  { id: 'C14', k: 'uc', x: 275, y: 380, w: 160, h: 54, lb: 'C14: Ser informado de pedido cancelado por falta de pagamento' }, { id: 'C12', k: 'uc', x: 450, y: 415, w: 140, lb: 'C12: Confirmar pagamento' } ],
  edges: [{ id: 'R01', a: 'C02', b: 'C01', k: 'gen', tag: 'R01', lx: -12 }, { id: 'R02', a: 'C03', b: 'C01', k: 'gen', tag: 'R02', lx: 12 },
    { id: 'R03', a: 'C01', b: 'C07', tag: 'R03' }, { id: 'R06', a: 'C01', b: 'C09', tag: 'R06' }, { id: 'R04', a: 'C01', b: 'C08', tag: 'R04' },
    { id: 'R07', a: 'C01', b: 'C10', tag: 'R07' }, { id: 'R05', a: 'C04', b: 'C08', tag: 'R05' }, { id: 'R09', a: 'C04', b: 'C11', tag: 'R09' },
    { id: 'R08', a: 'C08', b: 'C11', k: 'extend', lb: 'R08: ficheiro a corrigir' }, { id: 'R10', a: 'C06', b: 'C11', tag: 'R10' },
    { id: 'R13', a: 'C06', b: 'C13', tag: 'R13' }, { id: 'R14', a: 'C03', b: 'C13', tag: 'R14' }, { id: 'R15', a: 'C03', b: 'C14', tag: 'R15' },
    { id: 'R12', a: 'C02', b: 'C12', tag: 'R12', lx: -95 }, { id: 'R11', a: 'C05', b: 'C12', tag: 'R11' }] };
// Parte 3: domain model. Faults: C10 + R08 (B), R07 multiplicity (C), C08 pagamento: boolean (D), R90 Impressão–Impressora missing (E)
CASES.lfdDM = { kind: 'cls', w: 780, h: 530, alt: 'Teste modelo 2, Parte 3: modelo de domínio', nodes: [
  { id: 'C01', lb: 'C01: Requerente', st: 'abstract', x: 30, y: 30, w: 150 },
  { id: 'C02', lb: 'C02: Estudante', x: 10, y: 125, w: 100 }, { id: 'C03', lb: 'C03: Docente', x: 125, y: 125, w: 100 },
  { id: 'C04', lb: 'C04: Pedido', x: 280, y: 10, w: 210, attrs: ['dataSubmissão: Data', 'estado: EstadoPedido', 'dataLevantamento: Data [0..1]'] },
  { id: 'C08', lb: 'C08: Orçamento', x: 590, y: 10, w: 180, attrs: ['código: Código', 'valor: Valor', 'dataEmissão: Data', 'pagamento: boolean'] },
  { id: 'C05', lb: 'C05: Ficheiro de Modelo', x: 300, y: 190, w: 170, attrs: ['númeroCópias: Integer'] },
  { id: 'C06', lb: 'C06: Material', x: 590, y: 190, w: 180, attrs: ['tipoCompatível: TipoImpressora'] },
  { id: 'C10', lb: 'C10: Envio de Trabalho', x: 110, y: 225, w: 150, attrs: ['dataEnvio: Data'] },
  { id: 'C09', lb: 'C09: Impressão', x: 270, y: 320, w: 220, attrs: ['resultado: ResultadoImpressão [0..1]'] },
  { id: 'C07', lb: 'C07: Impressora', x: 590, y: 320, w: 180, attrs: ['tipo: TipoImpressora'] },
  { id: 'C14', lb: 'C14: Data', st: 'dataType', x: 10, y: 330, w: 95 }, { id: 'C15', lb: 'C15: Valor', st: 'dataType', x: 10, y: 392, w: 95 }, { id: 'C16', lb: 'C16: Código', st: 'dataType', x: 10, y: 454, w: 95 },
  { id: 'C13', lb: 'C13: EstadoPedido', st: 'enumeration', x: 120, y: 330, w: 140, lits: ['emAvaliação', 'suspenso', 'aguardaPagamento', 'aguardaCabimentação', 'emProdução', 'pronto', 'levantado', 'abandonado', 'cancelado', 'recusado'] },
  { id: 'C12', lb: 'C12: ResultadoImpressão', st: 'enumeration', x: 300, y: 420, w: 170, lits: ['concluída', 'falhada'] },
  { id: 'C11', lb: 'C11: TipoImpressora', st: 'enumeration', x: 590, y: 420, w: 180, lits: ['filamento', 'resina'] } ],
  edges: [{ id: 'R01', k: 'gen', a: 'C02', b: 'C01', lb: 'R01', as: 't', bs: 'b', bo: -0.2 }, { id: 'R02', k: 'gen', a: 'C03', b: 'C01', lb: 'R02', as: 't', bs: 'b', bo: 0.2 },
    { id: 'R03', a: 'C01', b: 'C04', lb: 'R03', ma: '1', mb: '0..*', as: 'r', bs: 'l', bo: -0.2 },
    { id: 'R06', a: 'C04', b: 'C08', lb: 'R06', ma: '1', mb: '0..1', as: 'r', bs: 'l', bo: -0.2 },
    { id: 'R04', k: 'comp', a: 'C04', b: 'C05', lb: 'R04', ma: '1', mb: '1..*', as: 'b', bs: 't', lx: 18 },
    { id: 'R05', a: 'C05', b: 'C06', lb: 'R05', ma: '0..*', mb: '1', as: 'r', bs: 'l', bo: -0.1 },
    { id: 'R07', a: 'C05', b: 'C09', lb: 'R07', ma: '1', mb: '0..1', as: 'b', bs: 't', lx: 18 },
    { id: 'R08', a: 'C04', b: 'C10', lb: 'R08', ma: '1', mb: '0..1', as: 'b', ao: -0.42, bs: 't', bo: 0.2 }] };
// Parte 4: from the quote to production, success only. Faults: X07 + X13 (B), X17 to the student (C), X09 par (D), X90 missing (E)
CASES.lfdSD = { kind: 'seq', w: 920, alt: 'Teste modelo 2, Parte 4: do orçamento à entrada em produção', lines: [
  { id: 'X01', lb: 'X01: Técnico' }, { id: 'X02', lb: 'X02: Portal do LFD' }, { id: 'X03', lb: 'X03: Estudante' }, { id: 'X04', lb: 'X04: Docente' },
  { id: 'X05', lb: 'X05: Sist. Pagamentos' }, { id: 'X06', lb: 'X06: ERP' }, { id: 'X07', lb: 'X07: Impressora' } ],
  msgs: [{ id: 'X08', a: 'X01', b: 'X02', lb: 'X08: emitirOrçamento(pedido, valor)' },
    { id: 'X11', a: 'X02', b: 'X03', k: 'async', lb: 'X11: notificarOrçamento(código, valor)' },
    { id: 'X12', a: 'X05', b: 'X02', k: 'async', lb: 'X12: confirmarPagamento(código)' },
    { id: 'X13', a: 'X02', b: 'X07', k: 'async', lb: 'X13: enviarFicheiro(ficheiro)' },
    { id: 'X15', a: 'X02', b: 'X06', k: 'async', lb: 'X15: pedirCabimentação(código, valor, docente)' },
    { id: 'X16', a: 'X06', b: 'X02', k: 'async', lb: 'X16: responderCabimentação(código, decisão)' },
    { id: 'X17', a: 'X02', b: 'X03', k: 'async', lb: 'X17: informarDecisão(pedido, decisão)' }],
  frags: [{ id: 'X09', op: 'par X09', from: 'X11', to: 'X17', g: '[X10: requerente é estudante]', l: 'X01', r: 'X07', else: [{ at: 'X15', g: '[X14: requerente é docente]' }] }] };
// Parte 5: the request's life cycle. Faults: T14 from S05 (C), S05 composite (D), T90 S02→S01 missing (E), S90 Recusado + T91 missing (F)
CASES.lfdSM = { kind: 'stm', w: 780, h: 610, title: 'P5: Pedido', alt: 'Teste modelo 2, Parte 5: máquina de estados do Pedido', nodes: [
  { id: 'S12', k: 'init', x: 210, y: 70, lb: 'S12', ly: 18 }, { id: 'S01', k: 'state', x: 390, y: 70, w: 170, h: 40, lb: 'S01: Em avaliação' },
  { id: 'S02', k: 'state', x: 670, y: 70, w: 170, h: 40, lb: 'S02: Suspenso de novo ficheiro' },
  { id: 'S03', k: 'state', x: 140, y: 225, w: 210, lb: 'S03: Aguarda pagamento', acts: ['entry / notificar requerente'] },
  { id: 'S04', k: 'state', x: 640, y: 225, w: 230, lb: 'S04: Aguarda cabimentação', acts: ['entry / pedir cabimentação ao ERP'] },
  { id: 'S11', k: 'state', x: 390, y: 270, w: 130, h: 36, lb: 'S11: Cancelado' },
  { id: 'S05', k: 'comp', x: 390, y: 410, w: 400, h: 120, lb: 'S05: Em produção' },
  { id: 'S13', k: 'init', x: 225, y: 395, lb: 'S13', ly: -16 }, { id: 'S06', k: 'state', x: 290, y: 440, w: 110, h: 34, lb: 'S06: Em fila' },
  { id: 'S07', k: 'state', x: 500, y: 400, w: 140, h: 34, lb: 'S07: Em impressão' },
  { id: 'S08', k: 'state', x: 390, y: 530, w: 200, lb: 'S08: Pronto', acts: ['entry / notificar requerente'] },
  { id: 'S09', k: 'state', x: 120, y: 580, w: 130, h: 36, lb: 'S09: Levantado' }, { id: 'S10', k: 'state', x: 660, y: 580, w: 140, h: 36, lb: 'S10: Abandonado' } ],
  edges: [{ id: 'T01', a: 'S12', b: 'S01', lb: 'T01' },
    { id: 'T02', a: 'S01', b: 'S02', lb: 'T02: pedirCorreçãoFicheiro', lx: 530, ly: 92 },
    { id: 'T03', a: 'S01', b: 'S03', lb: 'T03: emitirOrçamento\n[requerente é estudante]', lx: 215, ly: 140 },
    { id: 'T04', a: 'S01', b: 'S04', lb: 'T04: emitirOrçamento\n[requerente é docente]', lx: 600, ly: 140 },
    { id: 'T05', a: 'S03', b: 'S05', lb: 'T05: confirmarPagamento /\ninformar estudante', lx: 120, ly: 310, as: 'b', bs: 'l', bo: -0.25 },
    { id: 'T06', a: 'S03', b: 'S11', lb: 'T06: after(10 dias) /\ninformar estudante', lx: 300, ly: 232 },
    { id: 'T07', a: 'S04', b: 'S05', lb: 'T07: responderCabimentação\n[decisão = confirmada] /\ninformar docente', lx: 685, ly: 330, as: 'b', bs: 'r', bo: -0.25 },
    { id: 'T08', a: 'S04', b: 'S11', lb: 'T08: responderCabimentação\n[decisão = rejeitada] /\ninformar docente', lx: 548, ly: 300 },
    { id: 'T09', a: 'S13', b: 'S06', lb: 'T09', lx: 248, ly: 412 },
    { id: 'T10', a: 'S06', b: 'S07', lb: 'T10: iniciarImpressão', as: 'r', ao: 0.2, bs: 'l', bo: 0.3, lx: 445, ly: 452 },
    { id: 'T11', a: 'S07', b: 'S06', lb: 'T11: registarFalha', as: 'l', ao: -0.25, bs: 'r', bo: -0.3, lx: 380, ly: 400 },
    { id: 'T12', a: 'S05', b: 'S08', lb: 'T12: registarPronto', lx: 450, ly: 485 },
    { id: 'T13', a: 'S08', b: 'S09', lb: 'T13: entregarTrabalho', lx: 220, ly: 535 },
    { id: 'T14', a: 'S05', b: 'S10', lb: 'T14: after(30 dias) /\ninformar técnico', as: 'r', ao: 0.3, lx: 690, ly: 495 }] };
// The four diagrams as the official solution corrects them (shown in the lesson with the solution; the changes are highlighted)
CASES.lfdFixed = (() => {
  // drop: removed; set: what the solution changes (highlighted); lay: a label or position only (not highlighted)
  const edit = (d, { drop = [], set = {}, lay = {}, nodes = [], edges = [], msgs = [] }) => {
    const out = JSON.parse(JSON.stringify(d)), keep = x => !drop.includes(x.id), fix = x => Object.assign(x, set[x.id] || {}, lay[x.id] || {});
    ['nodes', 'edges', 'lines', 'msgs', 'frags'].forEach(k => { if (out[k]) out[k] = out[k].filter(keep).map(fix); });
    out.nodes && out.nodes.push(...nodes); out.edges && out.edges.push(...edges);
    msgs.forEach(([after, m]) => out.msgs.splice(out.msgs.findIndex(x => x.id === after) + 1, 0, m));
    out.alt = out.alt.replace(':', ' (corrigido):');
    out.hi = [...Object.keys(set), ...nodes.map(n => n.id), ...edges.map(e => e.id), ...msgs.map(m => m[1].id)];
    return out; };
  return {
    uc: edit(CASES.lfdUC, { drop: ['R05', 'C10', 'R07'], set: { R15: { a: 'C02' } }, edges: [{ id: 'R90', a: 'C01', b: 'C11', tag: 'R90' }] }),
    dm: edit(CASES.lfdDM, { drop: ['C10', 'R08'], set: { R07: { mb: '0..*' }, C08: { attrs: ['código: Código', 'valor: Valor', 'dataEmissão: Data', 'pagamento: Data [0..1]'] } },
      edges: [{ id: 'R90', a: 'C09', b: 'C07', lb: 'R90', ma: '0..*', mb: '1', as: 'r', bs: 'l' }] }),
    sd: edit(CASES.lfdSD, { drop: ['X07', 'X13'], set: { X09: { op: 'alt X09', r: 'X06' }, X17: { b: 'X04' } },
      msgs: [['X12', { id: 'X90', a: 'X02', b: 'X03', k: 'async', lb: 'X90: informarConfirmação(pedido)' }]] }),
    sm: edit(CASES.lfdSM, { drop: ['S06', 'S07', 'S13', 'T09', 'T10', 'T11'], set: { S05: { k: 'state', w: 160, h: 40 }, T14: { a: 'S08', ao: 0, lx: 600, ly: 528 } }, lay: { T12: { ly: 470 } },
      nodes: [{ id: 'S90', k: 'state', x: 90, y: 150, w: 100, h: 36, lb: 'S90: Recusado' }],
      edges: [{ id: 'T90', a: 'S02', b: 'S01', lb: 'T90: submeterNovoFicheiro', as: 't', bs: 't', via: [[670, 32], [390, 32]], lx: 530, ly: 25 },
        { id: 'T91', a: 'S01', b: 'S90', lb: 'T91: recusarPedido /\ninformar requerente', as: 'l', bs: 't', lx: 125, ly: 92 }] }),
  };
})();
