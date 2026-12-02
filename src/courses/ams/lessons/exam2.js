/* ===== 2nd test: how the test is, the past cases and checking requirements against diagrams ===== */
(() => {
const U = d => `<div class="diagram">${UML.render(d)}</div>`;
const req = CASES.tkReq.map(([n, t]) => `<li data-n="${n}">${t}</li>`).join('');
STUDY.lessons('ams', [
{ id: 'exam2-format', t: 'exam2', title: 'Como é o 2.º teste',
  html: `<p>O <b>teste modelo de 2026</b> (o mais parecido com o teste a sério) tem o formato do 1.º teste, agora com diagramas UML, todos sobre um só UoD (o <b>LFD</b>, um laboratório de impressão 3D):</p>
  <div class="tbl-wrap"><table><tr><th>Parte</th><th>O que pede</th><th>Valores</th></tr>
  <tr><td><b>1</b></td><td>16 frases a completar com o número da opção certa, de uma lista de 22 (uma opção pode servir a várias frases; a 22 é “nenhuma das anteriores”). Casos de utilização e a sua descrição, modelo de domínio, sequência e máquinas de estados.</td><td>0,25 por certa; errada ou em branco vale 0</td></tr>
  <tr><td><b>2</b></td><td>Diagrama de <b>casos de utilização</b> com 4 falhas</td><td>1 por falha</td></tr>
  <tr><td><b>3</b></td><td><b>Modelo de domínio</b> (classes) com 4 falhas</td><td>1 por falha</td></tr>
  <tr><td><b>4</b></td><td>Diagrama de <b>sequência</b> com 4 falhas</td><td>1 por falha</td></tr>
  <tr><td><b>5</b></td><td><b>Máquina de estados</b> de uma classe com 4 falhas</td><td>1 por falha</td></tr></table></div>
  <p>As falhas são as mesmas letras <b>A–F</b> do 1.º teste: A/B excesso (relação/conceito), C/D erro (relação/conceito), E/F omissão (relação/conceito). Para um excesso ou erro circunda-se o ID; para uma omissão acrescenta-se o elemento com o prefixo do diagrama e um número de 90 a 99 (R90, X90, T90, S90…), e explica-se cada falha numa tabela.</p>
  <p>Os testes de anos anteriores pediam outras coisas, ainda úteis como treino:</p>
  <div class="tbl-wrap"><table><tr><th>Teste</th><th>Grupo I: termos</th><th>Grupo II: diagramas</th></tr>
  <tr><td><b>MAP 2 2022/23</b></td><td>8 frases a completar com o número do termo UML certo (8 valores, 1 por certa, 0 se errada ou em branco)</td><td>Requisitos R1–R8 de um sistema de bilhetes (TK) com um diagrama de casos de uso e um modelo de domínio. 2.1: dizer para cada requisito se está realizado, onde, e o que falta ou está errado (9 valores). 2.2: produzir a máquina de estados do Bilhete (3 valores).</td></tr>
  <tr><td><b>Exame 1 2022/23</b> (1,5 h, uma folha A4 de notas)</td><td>15 termos: ArchiMate, Requisitos (Pohl) e SysML, 0,5 cada</td><td>Sobre o UoD da GoKnow: completar o diagrama de casos de uso com pelo menos um include e um extend (3,5); diagrama de sequência de um caso (3); modelo de domínio com atributos, sem operações, com os enumerados (4); completar a máquina de estados de uma classe (2,5).</td></tr></table></div>
  <p><b>Como preparar com a app</b>:</p>
  <ul><li><b>Parte 1</b>: as 16 frases do teste modelo (tema de cada diagrama), as perguntas “Completa…” de cada tema e o exame simulado do 2.º teste, com as mesmas regras (sem desconto).</li>
  <li><b>Partes 2–5</b>: as perguntas do caso LFD (tema Teste 2), a lição “Falhas A–F nos diagramas UML” e a solução oficial comentada.</li>
  <li><b>Desenhar</b> cada diagrama (para saber o que <i>devia</i> lá estar): a <b>Oficina de diagramas</b>, em três voltas (construir, no papel no dia seguinte, revisão uma semana depois).</li>
  <li><b>Verificar requisitos</b> (MAP 2, 2.1): a lição e as perguntas do caso TK.</li></ul>`,
  key: 'Parte 1: 16 frases a completar (0,25 cada, sem desconto). Partes 2–5: casos de uso, modelo de domínio, sequência e máquina de estados, cada um com 4 falhas A–F a circundar ou acrescentar (IDs 90–99).' },
{ id: 'exam2-lfd', t: 'exam2', title: 'Caso do teste modelo: Laboratório de Fabrico Digital',
  html: `<p>O UoD do teste modelo de 2026 do 2.º teste. Os quatro diagramas (Partes 2–5) e várias frases da Parte 1 são sobre ele.</p>${CASES.uodHtml(CASES.lfd)}
  <p class="muted">As palavras do UoD que decidem cada falha estão na lição com a solução oficial: lê-a depois de treinares as perguntas deste caso.</p>`,
  key: 'Requerentes (estudantes e docentes) pedem impressões 3D no Portal; um técnico avalia, há orçamento, pagamento ou cabimentação, produção e levantamento. Envio postal e faturação: fora do âmbito.' },
{ id: 'exam2-faults', t: 'exam2', title: 'Falhas A–F nos diagramas UML',
  html: `<p>O método é o do 1.º teste (<b>âmbito → tipo → falta</b>), mas cada diagrama UML tem os seus sítios típicos para as falhas:</p>
  <div class="tbl-wrap"><table><tr><th>Diagrama</th><th>Onde procurar</th><th>Exemplo de falha</th></tr>
  <tr><td><b>Casos de utilização</b></td><td>Cada associação liga o ator <b>que participa</b> mesmo? Cada caso está no UoD? Os atores secundários estão ligados aos casos onde recebem algo?</td><td>Numa biblioteca, “Ser avisado de multa” ligado ao Bibliotecário quando só o leitor paga multas (C).</td></tr>
  <tr><td><b>Modelo de domínio</b></td><td>Classes fora do âmbito; multiplicidades (o que pode <b>repetir</b>?); tipo de cada atributo (o UoD diz “regista a data”?); classes <b>isoladas</b>.</td><td>Um empréstimo que pode ser renovado várias vezes, com Renovação 0..1 em vez de 0..* (C).</td></tr>
  <tr><td><b>Sequência</b></td><td>Lifelines e mensagens fora do intervalo do viewpoint; operador do fragmento (alt, opt, par, loop); <b>destino</b> de cada mensagem; mensagens que o UoD diz e faltam.</td><td>“Se o cliente é empresa… se é particular…” num fragmento opt em vez de alt (D).</td></tr>
  <tr><td><b>Máquina de estados</b></td><td>De <b>que estado</b> sai cada transição (de onde conta o prazo?); subestados que são de <b>outro objeto</b>; estados sem saída que deviam ter; desfechos do UoD sem estado.</td><td>“Sem resposta 5 dias depois do envio da proposta” com after(5 dias) a sair do estado anterior ao envio (C).</td></tr></table></div>
  <p><b>Armadilhas que não contam como falha</b> (não gastes linhas da tabela com elas):</p>
  <ul><li>Um caso de utilização tem o nome do seu <b>cenário principal</b> (“Aprovar pedido”, mesmo que também possa rejeitar); a rejeição é um cenário alternativo.</li>
  <li>Um caso desencadeado por um <b>prazo</b> (“Ser avisado de reserva expirada”) pode ser um caso próprio.</li>
  <li>Um viewpoint “com sucesso” não mostra os cancelamentos nem as rejeições: estão na máquina de estados.</li></ul>
  <p><b>Atenção ao C</b>: neste teste a definição de C inclui a relação errada no <b>tipo</b>, no <b>sentido</b>, nos <b>elementos que liga</b> ou nas <b>propriedades</b> (multiplicidade, evento, guarda, ação). Uma associação ao ator errado, uma multiplicidade errada ou uma transição a sair do estado errado são C.</p>`,
  key: 'Casos de uso: ator certo em cada caso. Domínio: âmbito, multiplicidades, tipos, classes isoladas. Sequência: viewpoint, operador, destino. Estados: estado de origem, objeto certo, regressos, desfechos.' },
{ id: 'exam2-oficial2', t: 'exam2', title: 'Solução oficial do teste modelo do 2.º teste',
  html: `<p><b>Parte 1</b>: 1→1 · 2→4 · 3→3 · 4→8 · 5→7 · 6→5 · 7→9 · 8→10 · 9→12 · 10→14 · 11→16 · <b>12→22</b> (nenhuma: a ordem é a posição vertical) · 13→18 · 14→19 · 15→20 · 16→21.</p>
  <div class="tbl-wrap"><table><tr><th>Parte</th><th>Falhas oficiais</th></tr>
  <tr><td>2</td><td><b>A</b> R05 · <b>B</b> C10 (+R07) · <b>C</b> R15 (→ Estudante) · <b>E</b> R90 Requerente — C11</td></tr>
  <tr><td>3</td><td><b>B</b> C10 (+R08) · <b>C</b> R07 (0..1 → 0..*) · <b>D</b> C08 (pagamento: Data [0..1]) · <b>E</b> R90 Impressão 0..* — 1 Impressora</td></tr>
  <tr><td>4</td><td><b>B</b> X07 (+X13) · <b>C</b> X17 (→ Docente) · <b>D</b> X09 (par → alt) · <b>E</b> X90 informarConfirmação(pedido) ao Estudante, a seguir a X12</td></tr>
  <tr><td>5</td><td><b>C</b> T14 (sai de Pronto) · <b>D</b> S05 (estado simples) · <b>E</b> T90 submeterNovoFicheiro, de S02 para S01 · <b>F</b> S90 Recusado + T91 recusarPedido / informar requerente</td></tr></table></div>
  <p>Os diagramas corrigidos (a cor, o que mudou; o que estava a mais já não aparece):</p>
  ${U(CASES.lfdFixed.uc)}${U(CASES.lfdFixed.dm)}${U(CASES.lfdFixed.sd)}${U(CASES.lfdFixed.sm)}
  <p><b>Palavras do UoD que valiam pontos:</b> “estudantes e docentes, aqui designados por requerentes” → generalização (ator geral nos casos de uso, superclasse abstrata no domínio); “cada pedido pertence a um único requerente” → multiplicidade 1 do lado do Requerente; “volta à fila” → várias impressões por ficheiro (0..*); “regista com a data” → atributo do tipo Data, não boolean; “no prazo de 10 / 30 dias após…” → <code>after(…)</code> a sair do estado onde o prazo começa; “o pedido fica suspenso até… e volta a ser avaliado” → transição de regresso; “recusa-o” → um desfecho com estado próprio; “fora do âmbito” e “ideias para o futuro” → não modelar.</p>
  <p><b>O que isto ensina:</b> cada parte teve uma omissão (E ou F) e quase sempre um excesso fora do âmbito ou do viewpoint (B). Antes de olhar para o diagrama, lê o <b>viewpoint</b> (o intervalo: “até à entrada em produção”, “com sucesso”) e a lista do que está <b>fora do âmbito</b>.</p>`,
  key: 'P2: R05 A, C10 B, R15 C, R90 E. P3: C10 B, R07 C, C08 D, R90 E. P4: X07 B, X17 C, X09 D, X90 E. P5: T14 C, S05 D, T90 E, S90/T91 F.' },
{ id: 'exam2-trace', t: 'exam2', title: 'Verificar requisitos contra os diagramas',
  html: `<p>No MAP 2 (2.1) dá-se uma lista de requisitos e dois diagramas, e pergunta-se para cada requisito se está <b>totalmente</b> ou <b>parcialmente</b> realizado, por que <b>elementos</b>, e como corrigir o que falta. Método para cada requisito:</p>
  <ol><li>Parte o requisito em <b>quem faz o quê</b> (→ caso de uso e ator), <b>que dados</b> (→ classes, atributos, tipos, multiplicidades) e <b>o que muda com o tempo</b> (→ estados, enumerados, eventos).</li>
  <li>Procura cada parte nos diagramas e escreve os <b>IDs</b> (UC7, A9, C5, C6).</li>
  <li>Para cada parte que encontras, confirma o <b>tipo</b> (boolean ou Data?), o <b>número</b> (50 ou 100?), o <b>sentido</b> das multiplicidades e o <b>ator</b> certo.</li>
  <li>Responde: <b>Sim</b> (OK: os elementos) ou <b>Falta algo</b> (OK: o que modela; Falta/Errado: o que falta e como corrigir).</li></ol>
  <div class="tbl-wrap"><table><tr><th>Req.</th><th>Solução oficial</th></tr>
  <tr><td>R1</td><td>Sim. OK: UC7 e A9; C5 e C6.</td></tr>
  <tr><td>R2</td><td>Falta algo. OK: atributos de C6. Mas “inícioReservas” devia ser Data em vez de boolean.</td></tr>
  <tr><td>R3</td><td>Falta algo. OK: C1, C8 e C9. Errado: a multiplicidade C1–C6 devia ser 100 e não 50.</td></tr>
  <tr><td>R4</td><td>Falta algo. OK: A7 e UC6, e C4 (atributo id e associação entre C9 e C3). Errado: multiplicidades de C9–C3 ao contrário.</td></tr>
  <tr><td>R5</td><td>Falta algo. Se a intenção é que UC6 o faça, está errado.</td></tr>
  <tr><td>R6</td><td>Falta algo. Nada o modela: devia existir um caso de uso.</td></tr>
  <tr><td>R7</td><td>Sim. OK: o atributo de duração em C6 e o enumerado Estado.</td></tr>
  <tr><td>R8</td><td>Falta algo. UC5 devia estar associado a A2 e não a A9. OK: C4 mantém o registo histórico.</td></tr></table></div>`,
  key: 'Para cada requisito: quem faz o quê, que dados, o que muda. Procura pelos IDs, confirma tipo, número, sentido e ator. Sim, ou Falta algo com o que corrigir.' },
{ id: 'exam2-tk', t: 'exam2', title: 'Caso do MAP 2: o sistema de bilhetes TK',
  html: `<p>Requisitos do sistema de reserva de bilhetes <b>TK</b> (MAP 2 2022/23):</p><ol class="bd-text">${req}</ol>
  <p>Diagrama de casos de utilização proposto:</p>${U(CASES.tkUC)}
  <p>Modelo de domínio proposto:</p>${U(CASES.tkDM)}
  <p class="muted">Os diagramas estão como no teste, com as falhas que a solução aponta. As perguntas deste caso pedem-te para as encontrar.</p>`,
  key: 'O TK tem 4 casos de uso e 3 atores; no modelo de domínio, Bilhete (Especial, Normal) tem um estado enumerado e a Reserva é a classe-associação Bilhete–Comprador.' },
{ id: 'exam2-goknow', t: 'exam2', title: 'Caso do Exame 1 2022/23: a GoKnow',
  html: `<p>O UoD do Grupo II do Exame 1 2022/23, a partir do qual se fazem os quatro diagramas (casos de uso, sequência, classes e máquina de estados):</p>${CASES.uodHtml(CASES.goknow)}`,
  key: 'Atores: comercial, gestor, diretor, cliente (e docente, que recebe emails). Classes: cliente, pacote, plano, aluno, funcionário… Estados do pacote: pendente, ativo, cancelado, concluído.' },
]);
})();
