/* ===== OC lessons for the 2nd test: virtual memory (extra), processor, pipelining, hazards, branches,
   ILP (slides 14), multiprocessors (slides 15-16) and I/O, disks and dependability (slides 17-18). ===== */
const PIPE = rows => `<div class="diagram">${OCD.render({ pipe: rows })}</div>`;
STUDY.lessons('oc', [
/* ---------------- VIRTUAL MEMORY: exam recipes ---------------- */
{ id: 'v-multi', t: 'vm', title: 'Tabelas multinível: quantos níveis e quantas páginas',
  html: `<p>Pensa numa lista telefónica dividida em volumes: um índice geral diz em que volume procurar, e só os volumes que usas têm de existir. É isto que fazem as tabelas de páginas hierárquicas.</p>
  <p><b>Quantos níveis?</b></p>
  <ul><li>Bits da VPN = bits do endereço virtual − bits de offset.</li>
  <li>Entradas por tabela = tamanho da página / tamanho da PTE (cada tabela ocupa uma página). Bits por nível = log₂ disso.</li>
  <li><b>Níveis = ⌈bits da VPN / bits por nível⌉</b>.</li></ul>
  <p>Exemplo: espaço de 2⁶³ B, páginas de 8 KB (offset 13), PTE de 8 B. VPN = 50 bits; 8 KB / 8 B = 1024 entradas = 10 bits. <b>50 / 10 = 5 níveis</b>.</p>
  <p><b>Quantas páginas de tabela usa um processo?</b> Com endereço 10 | 10 | 12, cada tabela de 2.º nível mapeia 2¹⁰ páginas de 4 KB = 4 MB.</p>
  <ul><li>Nível 1: <b>1</b> diretório.</li>
  <li>Nível 2: uma tabela <b>por cada zona de 4 MB tocada</b>. Regiões muito afastadas (código, dados, pilha) usam tabelas diferentes.</li></ul>
  <p>Exemplo: 10 MB de dados a partir do endereço 0 ocupam 3 zonas de 4 MB, e 2 MB de código no topo ocupam 1. Tabelas: 1 + 3 + 1 = <b>5 páginas</b>, mais as 3072 páginas de dados e código (12 MB / 4 KB).</p>
  <p><b>Número máximo de page faults num acesso, com 2 níveis:</b> o diretório está sempre na RAM, por isso são <b>2</b>: um pela tabela de 2.º nível e outro pela página do dado.</p>`,
  key: 'Níveis = ⌈VPN / log₂(PTEs por página)⌉. Nível 2: uma tabela por cada zona tocada.' },
{ id: 'v-vipt', t: 'vm', title: 'Cache VIPT: quantas vias para a TLB não pesar',
  html: `<p>Numa cache com tags físicas, é preciso o endereço físico para comparar a tag. Para não esperar pela TLB, a cache é <b>virtually indexed, physically tagged</b> (VIPT): o índice sai dos bits que <b>não mudam</b> com a tradução, os do offset da página.</p>
  <p>Assim TLB e cache trabalham <b>em paralelo</b>: a cache usa o índice virtual e, no fim, compara-se a tag física vinda da TLB.</p>
  <p>Condição: <b>índice + offset do bloco ≤ offset da página</b>. Ou seja, cada via pode ter no máximo o tamanho de uma página:</p>
  <p style="text-align:center"><b>vias mínimas = capacidade da cache / tamanho da página</b></p>
  <div class="tbl-wrap"><table><tr><th>Cache</th><th>Página</th><th>Vias mínimas</th></tr>
  <tr><td>128 KB</td><td>4 KB</td><td>32</td></tr><tr><td>64 KB</td><td>8 KB</td><td>8</td></tr><tr><td>8 KB</td><td>4 KB</td><td>2</td></tr></table></div>
  <p>Repara que o tamanho do bloco não entra nesta conta.</p>
  <p>Se a cache usasse só endereços <b>virtuais</b> (índice e tag), um hit nem precisava da tradução: a associatividade seria <b>irrelevante</b> para este efeito. O preço é o <b>aliasing</b>.</p>`,
  key: 'VIPT: cada via cabe numa página. Vias ≥ capacidade / página.' },
{ id: 'v-trace', t: 'vm', title: 'Seguir uma sequência de endereços',
  html: `<p>Para cada endereço virtual, faz sempre os mesmos passos:</p>
  <ol><li><b>Nº de página</b> = endereço / tamanho da página (parte inteira). <b>Offset</b> = o resto. Em hexadecimal basta cortar os bits do offset.</li>
  <li>Procura a página na <b>TLB</b>. Hit: acabou, e esta entrada passa a ser a usada mais recentemente.</li>
  <li>Miss: vai à <b>tabela de páginas</b>. Valid = 1: copia a tradução para a TLB.</li>
  <li>Valid = 0: <b>page fault</b>. Traz a página, atualiza a tabela e a TLB.</li>
  <li>Se a TLB estiver cheia, sai a entrada usada há mais tempo (LRU).</li></ol>
  <p>Exemplo com páginas de 4 KB: o endereço 34587 está na página 34587 / 4096 = <b>8</b>, com offset 34587 − 8 × 4096 = <b>1819</b>.</p>
  <p>Em hexadecimal: com páginas de 16 KB (offset 14 bits), 0x123456 tem VPN = 0x123456 >> 14 = <b>0x48</b>.</p>
  <p>Regra útil: o endereço físico tem de ter o <b>mesmo offset</b> do virtual. Com páginas de 4 KB, os 3 últimos dígitos hexadecimais são iguais.</p>`,
  key: 'Página = endereço / tamanho. TLB → tabela → page fault, e o offset nunca muda.' },

/* ---------------- THE PROCESSOR ---------------- */
{ id: 'pr-steps', t: 'proc', title: 'O que acontece em cada instrução',
  html: `<p>O tempo de CPU depende de três fatores: <b>IC</b> (nº de instruções), determinado pela ISA e pelo compilador, e <b>CPI</b> e <b>período do relógio</b>, determinados pelo hardware. Aqui olhamos para o hardware.</p>
  <p>Todas as instruções começam da mesma forma, como numa cozinha em que qualquer prato começa por ler a receita:</p>
  <ol><li><b>Fetch</b>: o PC dá o endereço; lê-se a instrução da memória de instruções; PC = PC + 4.</li>
  <li><b>Decode</b>: o opcode e os campos funct vão para o controlo; leem-se os registos indicados na instrução.</li>
  <li><b>Execute</b>: a ALU calcula. Depende da classe:
    <ul><li>aritmética/lógica → o resultado;</li><li>load/store → o endereço de memória (registo + offset);</li><li>branch → a comparação (subtração e sinal Zero).</li></ul></li>
  <li><b>Memória</b>: só loads e stores.</li>
  <li><b>Write-back</b>: escreve o resultado no banco de registos (aritméticas e loads).</li></ol>
  <p>Todas as instruções, exceto o <code>jal</code>, usam a ALU depois de lerem os registos.</p>`,
  key: 'Fetch, decode, execute, memória, write-back. IC vem da ISA; CPI e período vêm do hardware.' },
{ id: 'pr-logic', t: 'proc', title: 'Blocos do hardware: combinacional e sequencial',
  html: `<p>Há duas famílias de blocos:</p>
  <ul><li><b>Combinacionais</b>: a saída é função só das entradas atuais. Portas lógicas, somadores, multiplexers, ALU. Como uma calculadora sem memória.</li>
  <li><b>Sequenciais</b>: guardam estado. Registos, PC, banco de registos, memórias. Como um caderno.</li></ul>
  <p>Um registo atualiza-se na <b>transição do relógio</b> (0 → 1). Com sinal de escrita, só muda se o sinal <b>Write</b> estiver a 1.</p>
  <p><b>Regra do relógio</b>: entre duas transições a lógica combinacional calcula, sempre de um elemento de estado para outro. <b>O atraso mais longo determina o período</b>.</p>
  <p>Um <b>multiplexer</b> escolhe uma de várias entradas: não se podem simplesmente ligar dois fios, por isso é preciso um mux sempre que um valor pode vir de fontes diferentes (por exemplo, a 2.ª entrada da ALU vem de um registo ou do imediato).</p>`,
  key: 'Combinacional calcula, sequencial guarda. O caminho mais lento fixa o período.' },
{ id: 'pr-dp', t: 'proc', title: 'O datapath por classe de instrução',
  html: `<p>O datapath é o caminho dos dados. Cada classe usa partes diferentes:</p>
  <div class="tbl-wrap"><table><tr><th>Classe</th><th>Mem. instr.</th><th>Registos</th><th>ALU</th><th>Mem. dados</th><th>Escreve registo</th></tr>
  <tr><td>Tipo R</td><td>sim</td><td>lê 2</td><td>operação</td><td>não</td><td>sim</td></tr>
  <tr><td>lw</td><td>sim</td><td>lê 1</td><td>endereço</td><td>lê</td><td>sim</td></tr>
  <tr><td>sw</td><td>sim</td><td>lê 2</td><td>endereço</td><td>escreve</td><td>não</td></tr>
  <tr><td>beq</td><td>sim</td><td>lê 2</td><td>subtrai</td><td>não</td><td>não</td></tr></table></div>
  <p><b>Saltos condicionais</b>: compara-se com a ALU (subtração, sinal Zero). O destino é <b>PC + imediato × 2</b>: o imediato é estendido em sinal e deslocado 1 bit para a esquerda, porque os endereços de instrução são sempre pares.</p>
  <p>Na versão de ciclo único cada bloco só faz uma coisa por ciclo. Por isso são precisas <b>memórias de instruções e de dados separadas</b>: a mesma instrução tem de ler a instrução e aceder a um dado no mesmo ciclo.</p>`,
  key: 'Tipo R não usa a memória de dados; sw e beq não escrevem em registos.' },
{ id: 'pr-ctl', t: 'proc', title: 'O controlo e a ALU',
  html: `<p>O controlo é o maestro: lê o opcode e diz a cada bloco o que fazer. Gera sinais como RegWrite (escrever no registo), MemRead, MemWrite, ALUSrc (2.ª entrada da ALU: registo ou imediato), MemtoReg (o que se escreve: ALU ou memória) e Branch.</p>
  <p>A ALU recebe um código de 4 bits, em dois passos: o controlo principal gera um <b>ALUOp de 2 bits</b> a partir do opcode, e o controlo da ALU combina-o com funct3 e funct7.</p>
  <div class="tbl-wrap"><table><tr><th>Instrução</th><th>Operação na ALU</th><th>Controlo</th></tr>
  <tr><td>lw, sw</td><td>somar (endereço)</td><td>0010</td></tr><tr><td>beq</td><td>subtrair (comparar)</td><td>0110</td></tr>
  <tr><td>add</td><td>somar</td><td>0010</td></tr><tr><td>sub</td><td>subtrair</td><td>0110</td></tr><tr><td>and</td><td>E lógico</td><td>0000</td></tr><tr><td>or</td><td>OU lógico</td><td>0001</td></tr></table></div>
  <p>Exemplo: num <code>lw</code>, ALUSrc = 1 (imediato), MemRead = 1, MemtoReg = 1 (o que vem da memória), RegWrite = 1 e MemWrite = 0.</p>`,
  key: 'O opcode gera os sinais; ALUOp + funct dão a operação da ALU.' },
{ id: 'pr-single', t: 'proc', title: 'Porque o ciclo único não chega',
  html: `<p>No processador de <b>ciclo único</b>, cada instrução faz tudo num ciclo longo. O período tem de chegar para a instrução mais lenta, tal como um autocarro que só sai ao ritmo do passageiro mais lento.</p>
  <p>O <b>caminho crítico</b> é o do <code>lw</code>: memória de instruções → banco de registos → ALU → memória de dados → banco de registos.</p>
  <div class="tbl-wrap"><table><tr><th>Instrução</th><th>Fetch</th><th>Reg</th><th>ALU</th><th>Mem</th><th>Reg</th><th>Total</th></tr>
  <tr><td>lw</td><td>200</td><td>100</td><td>200</td><td>200</td><td>100</td><td>800 ps</td></tr>
  <tr><td>sw</td><td>200</td><td>100</td><td>200</td><td>200</td><td></td><td>700 ps</td></tr>
  <tr><td>Tipo R</td><td>200</td><td>100</td><td>200</td><td></td><td>100</td><td>600 ps</td></tr>
  <tr><td>beq</td><td>200</td><td>100</td><td>200</td><td></td><td></td><td>500 ps</td></tr></table></div>
  <p>Aqui o relógio tem de ser de 800 ps, mesmo para o <code>beq</code>, que só precisa de 500 ps. Não é viável variar o período por instrução, e isto viola o princípio de fazer depressa o caso comum. A solução é o <b>pipelining</b>.</p>`,
  key: 'Ciclo único: período = instrução mais lenta (o lw).' },

/* ---------------- PIPELINING ---------------- */
{ id: 'pi-idea', t: 'pipe', title: 'A ideia: uma linha de montagem',
  html: `<p>Numa lavandaria, não esperas que a roupa seque para começar a lavar a seguinte. O <b>pipelining</b> faz o mesmo: começa uma instrução antes de a anterior terminar.</p>
  <p>O RISC-V tem <b>5 andares</b>, um passo por ciclo:</p>
  <div class="tbl-wrap"><table><tr><th>Andar</th><th>O que faz</th></tr>
  <tr><td><b>F</b> (IF)</td><td>vai buscar a instrução à memória</td></tr><tr><td><b>D</b> (ID)</td><td>descodifica e lê os registos</td></tr>
  <tr><td><b>X</b> (EX)</td><td>executa ou calcula o endereço</td></tr><tr><td><b>M</b> (MEM)</td><td>acede à memória de dados</td></tr><tr><td><b>W</b> (WB)</td><td>escreve o resultado no registo</td></tr></table></div>
  ${PIPE([['Inst 1', 'FDXMW'], ['Inst 2', '.FDXMW'], ['Inst 3', '..FDXMW']])}
  <p>Melhora o <b>throughput</b> (instruções por unidade de tempo), mas <b>não reduz a latência</b> de cada instrução. Com o pipeline cheio termina uma instrução por ciclo: <b>CPI ideal = 1</b>.</p>`,
  key: 'Pipelining aumenta o throughput; a latência de cada instrução não baixa.' },
{ id: 'pi-time', t: 'pipe', title: 'As contas: período, latência e speedup',
  html: `<p>Dadas as latências de cada andar:</p>
  <ul><li><b>Sem pipeline</b>: período = <b>soma</b> de todas as latências.</li>
  <li><b>Com pipeline</b>: período = <b>a latência do andar mais lento</b>.</li>
  <li><b>Latência de uma instrução com pipeline</b> = nº de andares × período (todas passam pelos 5).</li>
  <li><b>Throughput</b> ≈ 1 instrução por período.</li></ul>
  <p>Exemplo: IF 250, ID 350, EX 150, MEM 300, WB 200 ps.</p>
  <ul><li>Sem pipeline: 1250 ps. Com pipeline: <b>350 ps</b>.</li>
  <li>Latência do lw: 1250 ps sem pipeline, 5 × 350 = <b>1750 ps</b> com pipeline. Piora!</li>
  <li>Throughput: 1 / 1250 ps = 800 MIPS sem pipeline, 1 / 350 ps ≈ 2857 MIPS com pipeline.</li>
  <li>Partir o andar mais lento (ID) em dois de 175 ps: o novo máximo é o <b>MEM</b>, 300 ps.</li></ul>
  <p><b>Speedup máximo = nº de andares</b>, só com andares equilibrados. Se não forem, é menor. Num programa curto, o tempo de encher o pipeline também pesa: n instruções demoram <b>(5 + n − 1)</b> ciclos.</p>`,
  key: 'Período com pipeline = andar mais lento. Latência = andares × período.' },
{ id: 'pi-isa', t: 'pipe', title: 'Registos de pipeline e porque o RISC-V encaixa',
  html: `<p>Entre andares existem <b>registos de pipeline</b> (IF/ID, ID/EX, EX/MEM, MEM/WB) que guardam o que o andar anterior produziu, como tabuleiros entre postos de uma linha de montagem. O controlo é gerado em D e viaja com a instrução.</p>
  <p>A ISA RISC-V foi pensada para isto:</p>
  <ul><li>todas as instruções têm <b>32 bits</b>: fácil de ir buscar e descodificar num ciclo (no x86 vão de 1 a 17 bytes);</li>
  <li><b>poucos formatos e regulares</b>: descodifica-se e leem-se os registos num só passo;</li>
  <li>a memória só é acedida em <b>loads e stores</b>: o andar X calcula o endereço;</li>
  <li>cada instrução escreve <b>no máximo um resultado</b>, nos últimos andares;</li>
  <li><b>operandos alinhados</b>: um acesso a dados só precisa de um acesso à memória.</li></ul>
  <p>Outras variantes: uma multiplicação lenta pode ocupar dois ciclos, em vez de tornar o relógio duas vezes mais lento; uma memória de dados lenta pode ser partida em DM1 e DM2.</p>`,
  key: 'Instruções de tamanho fixo e acesso à memória só em load/store tornam o pipeline simples.' },
{ id: 'pi-haz', t: 'pipe', title: 'Os três tipos de hazard',
  html: `<p>Um <b>hazard</b> é uma situação que impede a instrução seguinte de começar no ciclo seguinte. Há três:</p>
  <ul><li><b>Estrutural</b>: duas instruções querem o mesmo recurso ao mesmo tempo.</li>
  <li><b>De dados</b>: uma instrução precisa de um resultado que ainda não existe.</li>
  <li><b>De controlo</b>: não se sabe ainda qual é a instrução seguinte (saltos, exceções).</li></ul>
  <p>Podem sempre resolver-se <b>esperando</b> (stall), à custa do CPI.</p>
  <p>O caso clássico de hazard estrutural é ter <b>uma só memória</b> para instruções e dados. Cada load/store usa a memória em M, e nesse ciclo não se pode ir buscar outra instrução: uma <b>bolha</b> por load/store.</p>
  <p>Exemplo: 25% de loads e stores, sem dependências. CPI = 1 + 0,25 = <b>1,25</b>. Comparado com um processador sem pipeline (5 ciclos por instrução): speedup = 5 / 1,25 = <b>4</b>.</p>
  <p>Por isso o pipeline usa <b>caches separadas</b> de instruções e de dados.</p>`,
  key: 'Estrutural (recurso), dados (resultado), controlo (próxima instrução). Memória única = 1 bolha por load/store.' },
{ id: 'pi-diag', t: 'pipe', title: 'Como ler e desenhar o diagrama',
  html: `<p>O diagrama tem uma linha por instrução e uma coluna por ciclo. Regras para o desenhares no exame:</p>
  <ol><li>Cada instrução começa um ciclo depois da anterior.</li>
  <li>Se tiver de esperar, marca a espera (<b>–</b>) em D, a seguir ao ciclo em que descodificou.</li>
  <li>A instrução seguinte <b>fica presa em F</b> até D ficar livre.</li>
  <li>Só pode haver uma instrução em cada andar por ciclo.</li></ol>
  <p>Exemplo com uma bolha de 2 ciclos:</p>
  ${PIPE([['add x1, x2, x3', 'FDXMW'], ['sub x4, x1, x5', '.FD--XMW'], ['and x6, x7, x8', '..F--DXMW']])}
  <p><b>Tempos</b>:</p>
  <ul><li>Ciclos de uma <b>iteração</b> = distância, em ciclos, entre os dois F da mesma instrução em iterações seguidas. Analisa uma iteração do meio.</li>
  <li><b>CPI</b> = ciclos da iteração / instruções da iteração.</li>
  <li>Total com pipeline <b>vazio</b> no início: conta até ao <b>W da última instrução</b>.</li></ul>`,
  key: 'Espera em D; a seguinte fica presa em F. Ciclos da iteração = de F a F.' },

/* ---------------- DATA HAZARDS ---------------- */
{ id: 'h-deps', t: 'haz', title: 'Identificar dependências',
  html: `<p>Uma <b>dependência de dados (RAW)</b> existe quando uma instrução <b>lê</b> um registo que uma instrução anterior <b>escreve</b>. Olha para o registo de destino de cada instrução e procura-o nas fontes das seguintes.</p>
  <p>Fontes de cada instrução:</p>
  <div class="tbl-wrap"><table><tr><th>Instrução</th><th>Lê</th><th>Escreve</th></tr>
  <tr><td><code>add rd, rs1, rs2</code></td><td>rs1, rs2</td><td>rd</td></tr>
  <tr><td><code>lw rd, imm(rs1)</code></td><td>rs1</td><td>rd</td></tr>
  <tr><td><code>sw rs2, imm(rs1)</code></td><td>rs1, rs2</td><td>nada</td></tr>
  <tr><td><code>beq rs1, rs2, L</code></td><td>rs1, rs2</td><td>nada</td></tr></table></div>
  <p>Armadilhas: um <code>sw</code> <b>não escreve em registos</b>, por isso nunca é origem de dependência de registo. E num ciclo há dependências entre iterações: a primeira instrução pode ler o que a última escreveu.</p>
  <p><b>Dependência não é o mesmo que stall</b>: uma dependência só provoca bolhas se o valor não chegar a tempo. Com instruções afastadas, ou com forwarding, pode não custar nada.</p>`,
  key: 'RAW: ler o que outra acabou de escrever. Dependência ≠ stall.' },
{ id: 'h-stall', t: 'haz', title: 'Sem forwarding: esperar pelo registo',
  html: `<p>Sem forwarding, o valor só existe no banco de registos depois do <b>W</b> de quem o produz. Como o banco pode ser escrito e lido no mesmo ciclo, o consumidor pode estar em <b>D</b> no ciclo do <b>W</b> do produtor.</p>
  <p>Distância entre as duas instruções e bolhas necessárias:</p>
  <div class="tbl-wrap"><table><tr><th>Distância</th><th>Bolhas</th></tr><tr><td>1 (seguidas)</td><td>2</td></tr><tr><td>2 (uma no meio)</td><td>1</td></tr><tr><td>3 ou mais</td><td>0</td></tr></table></div>
  ${PIPE([['add x1, x2, x3', 'FDXMW'], ['sub x4, x1, x5', '.FD--XMW']])}
  <p>O D do <code>sub</code> só termina no ciclo 5, o W do <code>add</code>.</p>
  <p>Como se faz uma bolha em hardware? Põem-se a 0 os sinais de controlo em ID/EX (X, M e W não fazem nada, como um <b>nop</b>) e impede-se a atualização do PC e de IF/ID.</p>
  <p>Podem resolver-se também com instruções <b>nop</b> colocadas pelo compilador: funciona, mas degrada o desempenho.</p>`,
  key: 'Sem forwarding: seguidas 2 bolhas, com uma no meio 1, distância 3 nenhuma.' },
{ id: 'h-fwd', t: 'haz', title: 'Forwarding: usar o valor assim que existe',
  html: `<p>O resultado de uma soma existe no fim de <b>X</b>, muito antes de W. O <b>forwarding</b> (bypass) leva-o diretamente de um registo de pipeline à entrada onde é preciso, como passar um prato à mão em vez de o pousar e voltar a buscar.</p>
  <p>Caminhos, com os nomes usados nos exames:</p>
  <div class="tbl-wrap"><table><tr><th>Nome</th><th>De → para</th><th>Serve para</th></tr>
  <tr><td><b>ALU-ALU</b></td><td>EX/MEM → X</td><td>ALU seguida de quem usa o valor em X</td></tr>
  <tr><td><b>MEM-ALU</b></td><td>MEM/WB → X</td><td>load (depois de 1 bolha), ou ALU a 2 de distância</td></tr>
  <tr><td><b>ALU-MEM</b></td><td>MEM/WB → M</td><td>ALU seguida de <code>sw</code> que guarda esse valor</td></tr>
  <tr><td><b>MEM-MEM</b></td><td>MEM/WB → M</td><td><code>lw</code> seguido de <code>sw</code> que copia o valor</td></tr></table></div>
  ${PIPE([['add x1, x2, x3', 'FDXMW'], ['sub x4, x1, x5', '.FDXMW'], ['and x6, x1, x7', '..FDXMW']])}
  <p>Com full forwarding, instruções ALU encadeadas não têm bolhas e o CPI fica 1.</p>
  <p>Se dois produtores estiverem no pipeline, encaminha-se o <b>mais recente</b>. Atenção: forwarding <b>tem custo em hardware</b> e pode aumentar o período. Pode haver um slowdown mesmo poupando ciclos.</p>
  <p>ALU-MEM e MEM-MEM saem os dois de MEM/WB, mas de campos diferentes: o resultado da ALU num caso, o valor lido da memória no outro. Por isso são caminhos distintos e um enunciado pode dar só um deles.</p>
  <p>Ter só ALU-ALU significa que uma ALU a distância 2 ainda precisa de 1 bolha, porque não existe MEM → X.</p>`,
  key: 'ALU-ALU resolve o caso seguido. Atenção a que caminhos o enunciado dá.' },
{ id: 'h-load', t: 'haz', title: 'O load-use: a bolha que o forwarding não apaga',
  html: `<p>Um <code>lw</code> só tem o valor no fim de <b>M</b>. A instrução seguinte precisa dele no início de <b>X</b>: já seria tarde. Não dá para viajar no tempo, por isso há sempre <b>1 bolha</b>, mesmo com forwarding total.</p>
  ${PIPE([['lw x1, 0(x2)', 'FDXMW'], ['add x3, x1, x4', '.FD-XMW']])}
  <p>Exceções e variações, com full forwarding:</p>
  <ul><li><code>lw x1</code> seguido de <code>sw x1, …</code> (guardar o valor lido): <b>0 bolhas</b>, com o caminho MEM-MEM, porque o valor só é preciso em M.</li>
  <li><code>lw x1</code> seguido de <code>sw x5, 4(x1)</code> (o registo é a <b>base</b>): <b>1 bolha</b>, porque o endereço é calculado em X.</li>
  <li><code>lw x1</code>, outra instrução, e depois quem usa x1: <b>0 bolhas</b>.</li></ul>
  <p>Sem o caminho MEM-ALU (só ALU-ALU), o load-use custa <b>2 bolhas</b>, como se não houvesse forwarding.</p>`,
  key: 'Load seguido de uso em X: 1 bolha com full forwarding. Para sw do valor: 0.' },
{ id: 'h-sched', t: 'haz', title: 'Reordenar o código para evitar bolhas',
  html: `<p>O compilador pode trocar instruções desde que o resultado seja o mesmo. Mete entre um <code>lw</code> e quem o usa uma instrução que não dependa dele.</p>
  <p>Exemplo de <code>A = B + E; C = B + F;</code> com full forwarding:</p>
  <div class="tbl-wrap"><table><tr><th>Original (13 ciclos)</th><th>Reordenado (11 ciclos)</th></tr>
  <tr><td><code>lw t1, 0(t0)<br>lw t2, 4(t0)<br>add t3, t1, t2<br>sw t3, 12(t0)<br>lw t4, 8(t0)<br>add t5, t1, t4<br>sw t5, 16(t0)</code></td><td><code>lw t1, 0(t0)<br>lw t2, 4(t0)<br>lw t4, 8(t0)<br>add t3, t1, t2<br>sw t3, 12(t0)<br>add t5, t1, t4<br>sw t5, 16(t0)</code></td></tr></table></div>
  <p>Como avaliar uma reordenação:</p>
  <ol><li>Respeita as dependências? Quem lê um registo tem de ver o mesmo valor que via antes.</li>
  <li>Altera o valor de um <code>sw</code> ou o endereço? Se mudares um <code>addi</code> de sítio, pode ser preciso acertar um offset.</li>
  <li>Conta as bolhas que sobram.</li></ol>
  <p>Mover <code>addi x2, x2, 4</code> para cima de <code>sw x1, 0(x2)</code> só é válido se o offset passar a −4.</p>`,
  key: 'Separa o lw de quem o usa, sem mudar o que cada instrução lê.' },
{ id: 'h-count', t: 'haz', title: 'Receita: ciclos e CPI de uma iteração',
  html: `<p>A pergunta que sai sempre. Lê primeiro as condições: que forwarding, em que andar se resolvem os saltos, se há predição.</p>
  <ol><li>Conta as instruções da iteração, n.</li>
  <li>Soma as <b>bolhas de dados</b> de cada par com dependência.</li>
  <li>Soma as <b>bolhas do salto</b>: resolvido em D = 1, X = 2, M = 3, W = 4, sem predição.</li>
  <li><b>Ciclos = n + bolhas</b>. <b>CPI = ciclos / n</b>.</li></ol>
  <p>Exemplo com full forwarding e saltos resolvidos em X:</p>
  ${PIPE([['lw s4, 0(s6)', 'FDXMW'], ['add s5, s5, s4', '.FD-XMW'], ['sw s5, 0(s6)', '..F-DXMW'], ['sll s6, s5, 4', '....FDXMW'], ['bne s2, s5, L', '.....FDXMW'], ['lw s4, 0(s6)', '........FDXMW']])}
  <p>5 instruções + 1 bolha (load-use) + 2 do salto = <b>8 ciclos</b>, CPI = 8/5 = <b>1,6</b>.</p>
  <p><b>Atenção a um salto resolvido em D</b>: lê os registos em D, por isso uma instrução ALU imediatamente antes custa <b>1 bolha</b> mesmo com full forwarding. Um <code>lw</code> imediatamente antes custa 2.</p>`,
  key: 'Ciclos = instruções + bolhas de dados + bolhas do salto.' },

/* ---------------- CONTROL HAZARDS ---------------- */
{ id: 'bc-cost', t: 'ctl', title: 'O custo de um salto',
  html: `<p>Só se sabe a próxima instrução quando o salto for <b>resolvido</b>. Até lá ou se espera, ou se adivinha. É como chegar a um cruzamento sem saber se vais virar.</p>
  <p>Sem predição, o número de bolhas depende do andar onde o salto se resolve:</p>
  <div class="tbl-wrap"><table><tr><th>Resolvido em</th><th>Bolhas</th><th>CPI do salto</th></tr>
  <tr><td>D</td><td>1</td><td>2</td></tr><tr><td>X</td><td>2</td><td>3</td></tr><tr><td>M</td><td>3</td><td>4</td></tr><tr><td>W</td><td>4</td><td>5</td></tr></table></div>
  ${PIPE([['bne s2, s5, L', 'FDXMW'], ['alvo', '...FDXMW']])}
  <p>Acima, resolvido em X: o alvo só é buscado no ciclo 4, a seguir ao X. Os hazards de controlo são menos frequentes do que os de dados, mas não há nada tão eficaz contra eles como o forwarding é contra os de dados.</p>`,
  key: 'Bolhas do salto: D = 1, X = 2, M = 3, W = 4.' },
{ id: 'bc-flush', t: 'ctl', title: 'Flush não é o mesmo que nop',
  html: `<p>Quando as instruções erradas já entraram no pipeline, é preciso eliminá-las: <b>flush</b> (ou squashing). Zeram-se os bits de controlo dessas instruções, para não mudarem nada.</p>
  <div class="tbl-wrap"><table><tr><th></th><th>NOP</th><th>Flush</th></tr>
  <tr><td>O que é</td><td>uma operação vazia posta no pipeline</td><td>remover instruções que já entraram</td></tr>
  <tr><td>Efeito</td><td>só atrasa</td><td>impede que instruções erradas terminem e volta ao caminho certo</td></tr></table></div>
  <p>Isto só é seguro porque as instruções descartadas ainda <b>não alteraram o estado</b> da máquina: registos e memória só mudam em M e W.</p>`,
  key: 'Flush elimina instruções erradas; nop é só uma operação vazia.' },
{ id: 'bc-early', t: 'ctl', title: 'Resolver mais cedo: o salto em D',
  html: `<p>Mover a decisão para o andar <b>D</b> reduz o custo para <b>1 bolha</b>. É preciso hardware extra: um somador para o destino e um comparador em D, além de forwarding para D.</p>
  <p>Em pipelines mais profundos, a decisão fica ainda mais tarde e o custo aumenta.</p>
  <p>Mas repara na troca:</p>
  <ul><li>O salto lê os registos em D, por isso a dependência de uma instrução imediatamente anterior custa mais uma bolha.</li>
  <li>O hardware extra pode tornar o <b>período maior</b>.</li></ul>
  <p>Exemplo do MAP de 2025/26: passar os saltos de X para D reduz as 10 iterações de 80 para 70 ciclos, mas aumenta o período 1,1×. Speedup = 80 / (70 × 1,1) = <b>80/77</b>, quase nada.</p>`,
  key: 'Salto em D custa 1 bolha, mas pode alongar o período.' },
{ id: 'bc-static', t: 'ctl', title: 'Predição estática',
  html: `<p>Em vez de esperar, adivinha-se e continua-se. Só há custo quando se <b>erra</b>.</p>
  <ul><li><b>Predict not taken</b>: continua-se na sequência. Se o salto se realizar, faz-se flush. Funciona bem em saltos no <b>topo</b> de um ciclo; mal nos do <b>fundo</b>, porque quase sempre saltam.</li>
  <li><b>Predict taken</b>: assume que salta. Com o destino calculado em D, custa sempre <b>1 bolha</b>, porque só em D se conhece o endereço.</li>
  <li><b>Regra típica</b>: saltos <b>para trás</b> preveem-se tomados (ciclos); <b>para a frente</b>, não tomados (ifs).</li></ul>
  <p><b>CPI do salto com predição</b> = CPI ao acertar × taxa de acerto + CPI ao errar × taxa de erro.</p>
  <p>Exemplo: 90% de acerto, salto resolvido em X (errar custa 2 bolhas): CPI = 1 × 0,9 + 3 × 0,1 = <b>1,2</b>.</p>`,
  key: 'Só se paga ao errar. CPI = 1 × acerto + (1 + bolhas) × erro.' },
{ id: 'bc-dyn', t: 'ctl', title: 'Predição dinâmica',
  html: `<p>O hardware mede o comportamento real de cada salto e assume que continua igual. Uma <b>Branch History Table (BHT)</b>, indexada pelos bits baixos do PC, guarda o que aconteceu da última vez.</p>
  <p><b>Preditor de 1 bit</b>: guarda só o último resultado. Num ciclo interno erra <b>2 vezes</b>: na última iteração (prevê tomado e não é) e na primeira da vez seguinte (prevê não tomado e é).</p>
  <p><b>Preditor de 2 bits</b>: só muda de previsão ao fim de <b>duas falhas seguidas</b>, por isso o ciclo interno erra só na saída.</p>
  <p>Um bit da BHT pode pertencer a outro salto com os mesmos bits baixos no PC. Isso só afeta o <b>desempenho</b>, nunca a correção.</p>
  <p>Mesmo a prever bem, é preciso saber o <b>endereço de destino</b>. O <b>Branch Target Buffer (BTB)</b> é uma cache de destinos indexada pelo PC, consultada em F: em caso de hit e de salto previsto tomado, o destino é buscado logo.</p>`,
  key: 'Bit: erra 2× por ciclo. 2 bits: muda só após 2 falhas. BTB guarda destinos.' },
{ id: 'bc-delay', t: 'ctl', title: 'Delay slot: aproveitar a bolha',
  html: `<p>Com <b>delayed branch</b>, a instrução a seguir ao salto executa <b>sempre</b>, salte ou não. O compilador tenta lá colocar algo útil.</p>
  <p>Como escolher (com delay slot de uma instrução):</p>
  <ol><li>Uma instrução <b>anterior ao salto</b> que o salto não leia e que possa ir para depois dele. É a melhor opção, sempre útil.</li>
  <li>Instrução vinda do destino, ajustando o endereço do salto. Só é útil se saltar.</li>
  <li>Se nada servir, um <code>nop</code>.</li></ol>
  <p>Exemplo:</p>
  <div class="tbl-wrap"><table><tr><th>Sem delay slot</th><th>Com delay slot</th></tr>
  <tr><td><code>L: lw t2, 0(t2)<br>or t2, t2, t3<br>addi t6, t6, 1<br>beq t6, t4, L</code></td><td><code>L: lw t2, 0(t2)<br>addi t6, t6, 1<br>beq t6, t4, L<br>or t2, t2, t3</code></td></tr></table></div>
  <p>O <code>or</code> pode ir para o slot porque o <code>beq</code> não lê t2. O <code>addi</code> não podia: o <code>beq</code> depende de t6.</p>`,
  key: 'Instrução do slot executa sempre. Escolhe uma de antes de que o salto não dependa.' },
{ id: 'bc-exc', t: 'ctl', title: 'Exceções e interrupções',
  html: `<p>São mudanças inesperadas no fluxo de controlo. A diferença está na origem:</p>
  <ul><li><b>Exceção</b>: nasce <b>dentro</b> do CPU (opcode indefinido, overflow, ecall).</li>
  <li><b>Interrupção</b>: vem de um <b>controlador de I/O</b> externo.</li></ul>
  <p>No RISC-V o <b>SEPC</b> guarda o PC da instrução causadora, o <b>SCAUSE</b> guarda o motivo, e salta-se para o handler. Com ponto de entrada único, o SO descodifica o SCAUSE. Com <b>interrupções vetorizadas</b>, o endereço depende da causa: PC = base + 4 × causa. É mais rápido e comum em sistemas de tempo real.</p>
  <p>No pipeline, uma exceção é outra forma de hazard de controlo: impede-se a escrita da instrução (por exemplo o registo do <code>add</code>), <b>completam-se as anteriores</b>, faz-se flush dela e das seguintes, guardam-se SEPC e SCAUSE e salta-se para o handler.</p>
  <p><b>Precisa</b>: trata-se a exceção da instrução mais antiga, como se fosse a única. <b>Imprecisa</b>: para-se o pipeline e deixa-se o handler decidir; simplifica o hardware e complica o software, e é inviável em pipelines com multiple issue e execução fora de ordem.</p>`,
  key: 'Exceção é interna; interrupção é externa. Precisa: completa as anteriores, descarta as seguintes.' },

/* ---------------- ILP: slides 14 ---------------- */
{ id: 'a-vliw', t: 'adv', title: 'VLIW e superescalar',
  html: `<p>Há duas formas de aumentar o paralelismo entre instruções (ILP):</p>
  <ul><li><b>Pipeline mais profundo</b>: menos trabalho por andar, período mais curto.</li>
  <li><b>Multiple issue</b>: replicam-se andares e emitem-se várias instruções por ciclo. O CPI fica abaixo de 1, por isso usa-se o <b>IPC</b> (instruções por ciclo) = 1 / CPI.</li></ul>
  <p>Um processador 4-way tem IPC de pico 4 (CPI 0,25). Na prática as dependências baixam este valor.</p>
  <div class="tbl-wrap"><table><tr><th></th><th>VLIW (static)</th><th>Superescalar (dynamic)</th></tr>
  <tr><td>Quem decide o paralelismo</td><td>o <b>compilador</b>, que agrupa as instruções em pacotes</td><td>o <b>hardware</b>, em cada ciclo</td></tr>
  <tr><td>Hazards</td><td>o compilador evita-os; preenche com <code>nop</code></td><td>o CPU resolve-os em execução</td></tr>
  <tr><td>Ordem</td><td>em ordem</td><td>pode executar fora de ordem</td></tr></table></div>
  <p><b>RISC-V dual-issue estático</b>: cada pacote leva uma instrução ALU/salto e uma load/store. As duas instruções de um pacote <b>leem os valores antigos</b>, porque arrancam ao mesmo tempo:</p>
  <div class="tbl-wrap"><table><tr><td><code>Loop: &lt; addi x6, x6, 4 ; lw x5, 0(x6) &gt;<br>&lt; add x7, x7, x5 ; blt x6, x8, Loop &gt;</code></td></tr></table></div>
  <p>Aqui o <code>lw</code> lê o x6 anterior ao <code>addi</code>, tal como no código original. São dois pacotes em vez de quatro instruções. Este é o agrupamento que os exames pedem.</p>
  <p>Hazards novos com dois por ciclo:</p>
  <ul><li>Um resultado da ALU <b>não serve ao load/store do mesmo pacote</b>, nem com forwarding: <code>add x5, …</code> e <code>lw x8, 0(x5)</code> vão em pacotes diferentes.</li>
  <li>O load continua com 1 ciclo de latência, mas agora isso pode custar <b>duas</b> instruções.</li></ul>
  <p>Exemplo dos slides, a contar ciclos (<code>ld</code>, <code>add</code>, <code>sd</code>, <code>addi</code>, <code>blt</code>):</p>
  <ul><li>Ciclo 1: <code>ld x31, 0(x20)</code>.</li>
  <li>Ciclo 2: <code>addi x20, x20, -8</code>. O <code>add</code> ainda não pode, por causa da latência do load.</li>
  <li>Ciclo 3: <code>add x31, x31, x21</code>.</li>
  <li>Ciclo 4: <code>blt</code> e <code>sd x31, 8(x20)</code>. O offset passa a 8 porque o x20 já foi decrementado.</li></ul>
  <p>São 5 instruções em 4 ciclos: <b>IPC = 1,25</b>, contra um pico de 2.</p>
  <p>Nos exercícios de exame que pedem só o agrupamento (com scheduling ideal), basta que quem usa um resultado vá num pacote posterior. A latência do load conta quando se pedem ciclos.</p>`,
  key: 'VLIW: o compilador agrupa. Superescalar: o hardware decide. IPC = 1 / CPI, pode passar de 1.' },
{ id: 'a-unroll', t: 'adv', title: 'Desenrolar ciclos',
  html: `<p><b>Loop unrolling</b>: repete-se o corpo do ciclo para fazer menos saltos e criar mais oportunidades de escalonamento.</p>
  <p>Ao desenrolar por 2:</p>
  <ul><li>O salto fica <b>só no fim</b>: um por cada duas iterações originais.</li>
  <li>Junta-se o incremento do ponteiro: dois <code>addi x, x, 4</code> viram um <code>addi x, x, 8</code>, e ajustam-se os offsets.</li>
  <li>Usa-se um <b>registo diferente em cada cópia</b> (register renaming).</li></ul>
  <p>Porquê registos novos? Se todas as cópias usassem o x31, a segunda cópia não podia escrever no x31 antes de a primeira o usar. Isso é uma <b>antidependência</b> (ou dependência de nome): só se reutiliza o nome do registo, não há dados a passar. Mudar o nome elimina-a. Uma dependência <b>verdadeira</b> (um <code>add</code> que usa o valor do <code>lw</code>) não se elimina assim.</p>
  <p>Exemplo: de <code>lw, add, addi, bne</code> para:</p>
  <div class="tbl-wrap"><table><tr><td><code>Loop: lw s2, 0(s5)<br>lw s3, 4(s5)<br>add s1, s1, s2<br>addi s5, s5, 8<br>add s1, s1, s3<br>bne s5, s6, Loop</code></td></tr></table></div>
  <p>Sem forwarding e com salto em D, isto dá 9 ciclos para as 2 iterações, contra 18 no código original. O ponteiro pode ser acertado cedo porque os <code>lw</code> já leram.</p>
  <p>No dual-issue dos slides, desenrolar 4 vezes dá 14 instruções em 8 ciclos: <b>IPC = 1,75</b>, contra 1,25 sem desenrolar. O preço: <b>mais registos e código maior</b>.</p>`,
  key: 'Desenrolar corta saltos; registos novos eliminam antidependências. Paga-se em registos e código.' },
{ id: 'a-dyn', t: 'adv', title: 'Escalonamento dinâmico e especulação',
  html: `<p>Um <b>superescalar</b> decide em cada ciclo se emite 0, 1, 2 ou mais instruções. O compilador pode ajudar a reordenar, mas o CPU garante que o resultado é o do código original.</p>
  <p><b>Execução fora de ordem</b>: uma instrução que espera não trava as seguintes que não dependem dela. Mas os resultados são escritos nos registos (<b>commit</b>) <b>por ordem</b>.</p>
  <div class="tbl-wrap"><table><tr><td><code>ld   x31, 20(x21)<br>add  x1, x31, x2<br>sub  x23, x23, x3<br>andi x5, x23, 20</code></td></tr></table></div>
  <p>Se o <code>ld</code> demora (miss na cache), o <code>add</code> espera por ele, mas o <code>sub</code> e o <code>andi</code> não dependem do x31 e podem avançar.</p>
  <ul><li><b>Estações de reserva</b>: guardam as instruções emitidas até terem os operandos.</li>
  <li><b>Reorder buffer</b>: guarda os resultados até poderem ser escritos por ordem. Pode também fornecer operandos às instruções que esperam.</li></ul>
  <p>Os operandos são copiados para a estação de reserva, por isso o registo pode ser reescrito logo: estas estruturas fazem <b>register renaming</b> em hardware.</p>
  <p><b>Especulação</b>: adivinha-se (o resultado de um salto, o endereço ou valor de um load), executa-se logo, e confirma-se depois. Se acertou, faz-se commit. Se falhou, <b>descartam-se os resultados</b> e segue-se o caminho certo. Nada especulativo faz commit antes de a dúvida ficar resolvida.</p>
  <p>Uma instrução especulativa pode causar uma exceção (um load posto antes do teste de ponteiro nulo). Na especulação dinâmica, a exceção fica <b>guardada até ao commit</b>, que pode nunca acontecer. Na estática, a ISA pode ter suporte para adiar exceções.</p>
  <p><b>Porque não deixar tudo ao compilador?</b> Há stalls imprevisíveis (misses na cache), saltos que só se conhecem em execução, e cada implementação da ISA tem latências diferentes.</p>
  <p><b>Limites</b>: dependências verdadeiras, aliasing de ponteiros, janela de instruções limitada e atrasos de memória. Esta complexidade gasta muita energia, por isso hoje preferem-se <b>vários cores mais simples</b>.</p>`,
  key: 'Executa fora de ordem, faz commit por ordem. Especula e, se errar, descarta.' },
/* ---------------- MULTIPROCESSORS: slides 15 (thread-level parallelism) and 16 (message passing), problem set IX ---------------- */
{ id: 'a-mp', t: 'mp', title: 'Memória partilhada: UMA, NUMA e sincronização',
  html: `<p>O ILP agressivo (escalonamento dinâmico, especulação) gasta muita <b>energia</b>. A alternativa é pôr vários processadores (cores) no mesmo chip: um <b>multicore</b>.</p>
  <p>Um multiprocessador serve para duas coisas:</p>
  <ul><li><b>Throughput</b>: correr muitos programas independentes ao mesmo tempo (job-level parallelism).</li>
  <li><b>Tempo de um só programa</b>: se o programa for escrito para correr em paralelo.</li></ul>
  <p><b>Shared Memory Multiprocessor (SMP)</b>: todos os processadores veem <b>um só espaço de endereços</b> e comunicam por <b>loads e stores</b> em variáveis partilhadas. Como dois podem mexer no mesmo dado, o acesso coordena-se com <b>locks</b> (sincronização).</p>
  <div class="tbl-wrap"><table><tr><th></th><th>UMA</th><th>NUMA</th></tr>
  <tr><td>Memória</td><td>uma memória ligada a todos pela rede</td><td>cada processador tem uma parte; o conjunto é partilhado</td></tr>
  <tr><td>Tempo de acesso</td><td><b>igual</b> para qualquer endereço</td><td>a memória <b>local</b> é mais rápida do que a remota</td></tr>
  <tr><td>Prós e contras</td><td>mais fácil de programar</td><td>escala para mais processadores, mas programa-se pior</td></tr></table></div>
  <p><b>Exemplo dos slides</b>: somar 100 000 números com 100 processadores UMA. Cada um soma 1000 (<code>sum[Pn]</code>). Depois faz-se uma <b>redução</b>: metade dos processadores soma pares de resultados, depois um quarto, e assim por diante (log₂ 100 ≈ 7 passos). Entre passos chama-se <code>synch()</code>: quem lê <code>sum[Pn + half]</code> tem de esperar que o outro o tenha escrito.</p>
  <p><code>synch()</code> é uma <b>barreira</b>: cada processador para ali até <b>todos</b> lá chegarem. Nos slides faz-se com dois spin-locks: <code>arrive</code> conta quem chega; o último abre <code>depart</code>; o último a sair volta a abrir <code>arrive</code>, para a barreira poder ser usada outra vez.</p>
  <p>Para os locks funcionarem o hardware dá:</p>
  <ul><li><b>Arbitragem</b>: só um processador acede a uma palavra de cada vez; o barramento decide quem ganha.</li>
  <li><b>Operações atómicas</b>: ler e modificar uma posição sem que outro se meta pelo meio (no RISC-V, a extensão A).</li></ul>`,
  key: 'SMP: um espaço de endereços e locks. UMA: tempo igual. NUMA: a memória local é mais rápida.' },
{ id: 'a-par', t: 'mp', title: 'Paralelizar: speedup, Amdahl e balanceamento',
  html: `<p>Escrever programas paralelos é difícil: é preciso <b>dividir</b> o trabalho, <b>coordenar</b> as tarefas e pagar a <b>comunicação</b>. Se o ganho for pequeno, mais vale um processador mais rápido.</p>
  <p><b>Lei de Amdahl</b> com P processadores e uma fração f paralelizável: speedup = 1 / ((1 − f) + f / P). A parte sequencial manda:</p>
  <ul><li>Para speedup 90 com 100 processadores, a parte sequencial tem de ser ≤ 0,1 %.</li>
  <li>Somar 10 escalares (sequencial) e duas matrizes 10×10 (100 somas, paralelas): com 10 processadores, 110 / (10 + 10) = <b>5,5</b>; com 100, só 10.</li>
  <li>Com matrizes 100×100 (10 000 somas): 10 processadores dão 9,9 e 100 dão <b>91</b>.</li></ul>
  <ul><li><b>Strong scaling</b>: speedup com o problema do <b>mesmo tamanho</b>. É o mais difícil.</li>
  <li><b>Weak scaling</b>: o problema cresce <b>na proporção</b> do número de processadores. Por isso é falso dizer que Amdahl não se aplica a computadores paralelos: o speedup linear só aparece com weak scaling.</li></ul>
  <p><b>O tempo paralelo é o da thread mais lenta</b>, mais a sincronização e o que for sequencial. Dividir N elementos por P threads: <b>RANGE = N / P</b>, e a thread k faz de k × RANGE até (k + 1) × RANGE − 1.</p>
  <p>Exemplo: soma de 1000 elementos em 10 threads, cada soma T, <code>synch</code> 11T. Sequencial = 1000T. Paralelo: 100T (somas) + 11T (synch) + 9T (a thread 0 junta as outras 9 somas) = 120T. Speedup = 1000 / 120 ≈ <b>8</b>.</p>
  <p><b>Balanceamento</b>: um só processador com o dobro do trabalho quase corta o speedup a meio. 400 números por 4 processos, um com o dobro: x + x + x + 2x = 400, x = 80, o mais lento faz 160. Speedup = 400 / 160 = <b>2,5</b> em vez de 4.</p>
  <p><b>Caches</b>: cada thread deve trabalhar numa <b>zona contínua e sua</b> (fatias, não intercalado), para cada bloco ficar numa só cache e não haver tráfego de coerência. Acumula numa variável <b>local</b> e escreve na partilhada só no fim.</p>
  <p><b>Barramento partilhado</b> (Ficha IX, 3): uma iteração demora 65 ns num core. Cada bloco de 16 B tem 4 floats, por isso cada vetor dá 1 miss em 4 acessos (hit rate 75 %): por iteração lê-se 1 bloco e escreve-se de volta ¼ de bloco do <code>a</code>, 1,25 × 20 ns = 25 ns de transferências. Com muitos cores o cálculo divide-se mas o barramento não: no máximo uma iteração a cada 25 ns, speedup ≤ 65 / 25 = <b>2,6</b>, mesmo com 4 cores.</p>`,
  key: 'Speedup = sequencial / (thread mais lenta + sincronização + parte sequencial).' },
{ id: 'a-coh', t: 'mp', title: 'Coerência de caches: snooping',
  html: `<p>Com caches privadas, dois cores podem ter <b>cópias do mesmo bloco</b>. Se o core 1 escreve X = 1, o core 2 continua a ler X = 0 da sua cache: é o problema da <b>coerência</b>.</p>
  <ul><li><b>Coerência</b>: <b>que valor</b> um load devolve. Uma leitura devolve o valor escrito mais recentemente, e as escritas na mesma posição são vistas por todos <b>pela mesma ordem</b> (serialização).</li>
  <li><b>Consistência</b>: <b>quando</b> uma escrita fica visível aos outros, e em que ordem relativa a outras posições.</li></ul>
  <p>Replicar e migrar dados para as caches reduz latência e tráfego, mas é exatamente isso que complica a coerência.</p>
  <p><b>Snooping</b>: cada controlador de cache espia o barramento para saber se tem uma cópia do bloco pedido. Se dois escrevem ao mesmo tempo, o árbitro do barramento escolhe um: isso dá a serialização. Há duas formas de tratar uma escrita:</p>
  <div class="tbl-wrap"><table><tr><th>Write-invalidate</th><th>Write-update (broadcast)</th></tr>
  <tr><td>Quem escreve manda invalidar; as outras caches marcam a cópia como inválida</td><td>Quem escreve envia o valor novo; todas as cópias são atualizadas</td></tr>
  <tr><td>Usa o barramento só na <b>1.ª escrita</b>: menos tráfego</td><td><b>Todas</b> as escritas vão ao barramento: mais tráfego</td></tr>
  <tr><td>Vários leitores, um só escritor</td><td>Os valores novos chegam mais cedo às outras caches</td></tr></table></div>
  <p><b>Exemplo dos slides</b> (write-invalidate): os dois cores leem X = 0. O core 1 escreve X = 1 e a cópia do core 2 fica inválida. Quando o core 2 lê X tem um <b>miss</b>, e é o core 1 que responde com X = 1 (e atualiza a L2).</p>
  <p><b>Contar misses</b> (Ficha IX, 1.1): P1 faz <code>X[0]++; Y = X[0]; X[1] = Y + 2;</code> e P2 faz <code>X[0] = 5; X[1] += 2;</code>, tudo no mesmo bloco. No melhor caso um corre todo antes do outro: <b>2 misses</b>, um por processador. No pior caso alternam, e cada escrita de um invalida a cópia do outro: <b>5 misses</b>.</p>
  <p><b>Consistência</b> (Ficha IX, 1.2): P1 faz <code>A = 1; if (B == 0) X++;</code> e P2 faz <code>B = 1; if (A == 0) X++;</code>. Se cada um faz os acessos por ordem e as escritas ficam logo visíveis, quem lê por último já vê um 1: X fica 0 ou 1. Se uma escrita pode ficar atrasada (por exemplo num buffer), os dois leem 0 e X chega a <b>2</b>.</p>`,
  key: 'Coerência: que valor se lê. Consistência: quando a escrita se vê. Write-invalidate invalida as outras cópias.' },
{ id: 'a-mt', t: 'mp', title: 'Multithreading: coarse, fine e SMT',
  html: `<p><b>Hardware multithreading</b>: várias threads partilham as unidades funcionais de <b>um só processador</b>. Quando uma está parada (dependência, miss, salto), outra usa o pipeline.</p>
  <ul><li><b>Duplica-se</b> o estado de cada thread: banco de registos, PC, buffer de instruções e de stores.</li>
  <li><b>Partilham-se</b> as caches e a TLB (os miss rates podem subir) e a memória, através da memória virtual.</li>
  <li>Trocar de thread tem de ser <b>barato</b>.</li></ul>
  <div class="tbl-wrap"><table><tr><th></th><th>Coarse-grain</th><th>Fine-grain</th><th>SMT</th></tr>
  <tr><td>Quando troca</td><td>só em stalls <b>longos</b> (miss na L2)</td><td><b>a cada ciclo</b>, em round-robin, saltando as paradas</td><td>não troca: emite de <b>várias</b> no mesmo ciclo</td></tr>
  <tr><td>Vantagem</td><td>a troca não tem de ser grátis; uma thread sozinha quase não abranda</td><td>esconde stalls curtos e longos</td><td>aproveita os slots vazios de um superescalar</td></tr>
  <tr><td>Desvantagem</td><td>a cada troca o pipeline esvazia e volta a encher</td><td>uma thread pronta espera pelas outras</td><td>precisa de renaming por thread e commit de várias threads</td></tr></table></div>
  <p>No fine-grain, instruções vizinhas no pipeline são de <b>threads diferentes</b> e não dependem umas das outras: precisa-se de menos forwarding.</p>
  <p><b>SMT</b> (simultaneous multithreading) usa um processador superescalar com escalonamento dinâmico: há mais unidades funcionais do que o ILP de uma thread consegue usar, por isso enchem-se com instruções de outras. O hyperthreading da Intel é SMT com 2 threads.</p>
  <p>O Niagara (UltraSPARC T2) tem 8 cores simples, de emissão única e em ordem, cada um fine-grain com 8 threads.</p>
  <p><b>Contar ciclos</b> (Ficha IX, 2): duas threads com 6 ciclos de trabalho cada (A1 demora 3, B1 e B4 demoram 2) e 2 unidades funcionais. Em SMT, se nunca houver slots vazios, 12 / 2 = <b>6 ciclos</b> é o mínimo, e a ficha mostra que se consegue. Em fine-grain, em cada ciclo só emite uma thread: a outra unidade fica vazia sempre que essa thread não tem duas instruções prontas.</p>`,
  key: 'Coarse: troca em stalls longos. Fine: troca a cada ciclo. SMT: várias threads no mesmo ciclo.' },
{ id: 'a-msg', t: 'mp', title: 'Message passing, clusters e cloud',
  html: `<p><b>Message Passing Multiprocessor (MPP)</b>: cada processador tem o seu <b>espaço de endereços privado</b> e partilha dados <b>enviando e recebendo mensagens</b> (<code>send</code> e <code>receive</code>), que também servem de sincronização.</p>
  <ul><li><b>Cluster</b>: computadores independentes, cada um com a sua memória e o seu SO, ligados pela rede (Ethernet). Bom para tarefas independentes (servidores web, bases de dados). Disponível, escalável e barato, mas custa a administrar e a rede é lenta comparada com o barramento de um SMP.</li>
  <li><b>Grid</b>: computadores ligados por redes de longa distância (Internet); distribuem-se unidades de trabalho e recolhem-se os resultados.</li>
  <li><b>Cloud</b>: o centro de dados como um computador (Warehouse-Scale Computer): centenas de milhares de servidores, rede privada, uma só organização.</li></ul>
  <p><b>Soma de 100 000 números em 100 nós</b>: distribui-se 1000 a cada um e cada um soma os seus. Depois, em cada passo, a metade de cima <b>envia</b> a sua soma e a metade de baixo <b>recebe e soma</b>. Com 10 nós: P5..P9 enviam a P0..P4; P3 e P4 enviam a P0 e P1; P2 envia a P0; P1 envia a P0. São ⌈log₂ 10⌉ = <b>4 passos</b>.</p>
  <div class="tbl-wrap"><table><tr><th>Message passing: a favor</th><th>Contra</th></tr>
  <tr><td>Hardware mais simples: não há coerência de caches</td><td>Enviar e receber é muito mais lento do que uma soma</td></tr>
  <tr><td>Comunicação <b>explícita</b>: menos surpresas de desempenho</td><td>Difícil portar um programa sequencial: cada comunicação tem de ser prevista</td></tr></table></div>
  <p>Com memória partilhada coerente é o hardware que descobre o que tem de ser comunicado.</p>
  <p>Interfaces: <b>MPI</b> (biblioteca de troca de mensagens, a norma na computação científica) e <b>MapReduce</b>/Hadoop nos centros de dados (Map aplica uma função e devolve pares chave-valor; Reduce junta-os).</p>
  <p><b>Armadilha</b>: não pensar o software para o multiprocessador, por exemplo um único lock para um recurso composto, que serializa acessos que podiam ser paralelos. Usam-se locks mais finos. O mesmo acontece com as <b>Domain-Specific Architectures</b> (hardware especializado, por exemplo para redes neuronais): sem software que as aproveite, não servem.</p>`,
  key: 'MPP: memória privada e send/receive. Sem coerência, comunicação explícita, mas difícil de portar.' },
{ id: 'a-net', t: 'mp', title: 'Redes de interligação: topologias',
  html: `<p>A rede liga processadores, switches e links. Mede-se por <b>latência</b> por mensagem (rede vazia), <b>débito</b> e congestão, e também por custo, energia e facilidade de encaminhar.</p>
  <ul><li><b>Largura de banda da rede (NB)</b>: soma da largura de banda de todos os links (todas as transferências possíveis ao mesmo tempo).</li>
  <li><b>Largura de banda de bisseção (BB)</b>: corta-se a rede em duas metades iguais e somam-se os links que atravessam o corte. É o pior caso.</li></ul>
  <p>Com N nós e links de largura de banda L:</p>
  <div class="tbl-wrap"><table><tr><th>Topologia</th><th>Links</th><th>NB</th><th>BB</th></tr>
  <tr><td>Barramento</td><td>1</td><td>L</td><td>L</td></tr>
  <tr><td>Anel</td><td>N</td><td>N × L</td><td>2 × L</td></tr>
  <tr><td>Totalmente ligada</td><td>N(N − 1) / 2</td><td>N(N − 1) / 2 × L</td><td>(N/2)² × L</td></tr></table></div>
  <p>Se um link for tão rápido como o barramento, o anel é só 2 vezes mais rápido no pior caso (BB), mas N vezes no melhor (NB).</p>
  <p>Exemplo: 8 nós totalmente ligados têm 8 × 7 / 2 = <b>28 links</b> e BB = 4² = <b>16 links</b>; em anel, 8 links e BB = 2.</p>
  <p>Outras: malha 2D, n-cubo, árvore. Numa <b>árvore</b> simples a bisseção é 1 link (A a falar com C bloqueia B e D). A <b>fat tree</b> engrossa os links perto da raiz e sobe a bisseção; é a rede típica dos centros de dados.</p>
  <p><b>Falácia</b>: o desempenho de pico acompanha o observado. Há sempre gargalos.</p>`,
  key: 'NB soma todos os links; BB só os que cruzam o corte ao meio. Anel: BB = 2. Totalmente ligada: BB = (N/2)².' },
/* ---------------- I/O, DISKS, DEPENDABILITY: slides 17 and 18, problem set X ---------------- */
{ id: 'a-io', t: 'io', title: 'Entradas/saídas: polling, interrupções e DMA',
  html: `<p>Um dispositivo de I/O caracteriza-se pelo <b>comportamento</b> (entrada, saída, armazenamento), pelo <b>parceiro</b> (pessoa ou máquina) e pelo <b>débito</b> (bytes/s ou transferências/s). Num sistema de I/O contam o desempenho, a expansibilidade, a <b>fiabilidade</b> (sobretudo no armazenamento), o custo e a segurança.</p>
  <p>O I/O é gerido pelo <b>SO</b>: vários programas partilham os dispositivos (proteção e escalonamento), e o SO esconde os pormenores. Um processo em modo utilizador não acede diretamente ao I/O.</p>
  <p>Cada dispositivo tem um <b>controlador</b> com registos de <b>comando</b> (mandar fazer), de <b>estado</b> (o que está a fazer, erros) e de <b>dados</b>. O CPU chega a eles de duas formas:</p>
  <ul><li><b>Memory-mapped I/O</b>: os registos têm endereços no mesmo espaço da memória; a tradução de endereços impede o acesso fora do kernel.</li>
  <li><b>Instruções de I/O</b> próprias, que só correm em modo kernel (x86).</li></ul>
  <div class="tbl-wrap"><table><tr><th>Polling</th><th>Interrupções</th><th>DMA</th></tr>
  <tr><td>O CPU lê o registo de estado <b>periodicamente</b></td><td>O controlador <b>avisa</b> o CPU quando está pronto ou há erro</td><td>O controlador transfere <b>blocos</b> para a memória sozinho</td></tr>
  <tr><td>Tempo previsível, hardware barato: sistemas embebidos simples ou de tempo real. Noutros casos desperdiça CPU.</td><td>Como uma exceção, mas <b>assíncrona</b>: atende-se entre instruções; a causa identifica o dispositivo</td><td>O SO dá o endereço inicial; o controlador interrompe <b>só no fim</b> ou num erro</td></tr></table></div>
  <p>Com polling e interrupções é o <b>CPU</b> que copia os dados entre a memória e os registos do dispositivo: caro em dispositivos rápidos. O DMA compensa quando cada transferência leva muitos dados (disco, placa gráfica), não num rato.</p>
  <p>Exemplo: um termóstato pode fazer polling, porque a temperatura muda devagar. Um piloto automático precisa de interrupções: um sensor que deteta uma mudança não pode esperar pela próxima verificação.</p>
  <p><b>Prioridades</b>: dispositivos mais urgentes têm prioridade maior e podem interromper o tratamento de uma menos prioritária. Ao atender uma interrupção guarda-se o registo Status e desativam-se as de <b>prioridade mais baixa</b>; ao repor o Status, as pendentes são atendidas.</p>
  <p><b>DMA e cache</b>: se o DMA escreve num bloco que está em cache, a cópia fica desatualizada; se a cache é write-back e tem o bloco dirty, o DMA lê da memória um valor velho. Resolve-se com flush desses blocos ou usando zonas não cacheáveis para I/O.</p>
  <p><b>DMA e memória virtual</b>: o DMA usa endereços <b>físicos</b> (senão o controlador teria de traduzir). Como páginas seguidas na memória virtual podem não o ser na física, parte-se a transferência em pedaços do tamanho de uma página, encadeiam-se várias, ou reservam-se páginas físicas contíguas.</p>`,
  key: 'Polling pergunta, interrupção avisa, DMA transfere blocos e só avisa no fim.' },
{ id: 'a-bus', t: 'io', title: 'Barramentos e débito de I/O',
  html: `<p>Um <b>barramento</b> é um conjunto de fios partilhado por vários subsistemas.</p>
  <ul><li>A favor: <b>versátil</b> (juntar dispositivos é fácil) e <b>barato</b>.</li>
  <li>Contra: é um <b>gargalo</b>: a sua largura de banda limita o débito de I/O. A velocidade máxima cai com o <b>comprimento</b> e o <b>número de dispositivos</b>.</li></ul>
  <p>Tem linhas de <b>dados</b> (endereços e dados) e de <b>controlo</b>. É <b>síncrono</b> se usa um relógio, <b>assíncrono</b> se usa pedido/confirmação (handshaking).</p>
  <ul><li><b>Processador-memória</b> (Front Side Bus): curto e rápido, feito à medida da memória.</li>
  <li><b>Barramento de I/O</b> (SATA, USB): mais longo e lento, aceita muitos dispositivos diferentes, liga-se ao outro por uma ponte.</li>
  <li><b>Backplane</b> (PCI Express): intermediário onde coexistem processador, memória e I/O.</li></ul>
  <p><b>Projetar</b>: para a <b>latência</b> de uma operação crítica, com o sistema vazio, somam-se as latências dos componentes. Para o <b>débito</b>, procura-se o <b>elo mais fraco</b>, põe-se a trabalhar no máximo e equilibra-se o resto. Com o sistema carregado é preciso teoria de filas ou simulação.</p>
  <p><b>Receita</b> (Ficha X, 3): cada leitura de 64 KB gasta 100 000 + 150 000 instruções (programa e SO) num CPU de 2 × 10⁹ instruções/s; cada disco transfere 112 MB/s.</p>
  <ul><li>CPU: 2 × 10⁹ / 250 000 = <b>8000</b> leituras/s.</li>
  <li>Cada disco: 112 MB/s / 64 KB = <b>1750</b> leituras/s.</li>
  <li>RAID 0 com 4 discos: 7000/s, os discos limitam. Com 8: 14 000/s, o CPU limita, a 8000/s.</li></ul>
  <p><b>Armadilhas</b>: o débito de pico quase nunca se atinge (o PCI tem pico de 133 MB/s e sustenta ~80); e passar trabalho para um processador de I/O pode custar mais do que fazê-lo no CPU, porque ele é mais lento.</p>
  <p>Nos sistemas de <b>tempo real hard</b> o que importa é cumprir <b>sempre</b> o prazo, não a média nem o throughput.</p>`,
  key: 'Latência: soma-se o caminho. Débito: manda o elo mais fraco.' },
{ id: 'a-disk', t: 'io', title: 'Discos magnéticos e flash',
  html: `<p>O disco é o nível mais baixo da hierarquia de memória: <b>não volátil</b>, grande, barato e lento. Tem pratos com superfícies magnéticas, divididas em <b>pistas</b> e estas em <b>setores</b> (a unidade mínima, tipicamente 512 B). Um <b>cilindro</b> são as pistas sob as cabeças em todas as superfícies.</p>
  <p><b>Tempo de acesso = seek + latência rotacional + transferência + controlador</b>:</p>
  <ul><li><b>Seek</b>: pôr a cabeça na pista (3 a 13 ms em média). O valor do fabricante conta todos os seeks possíveis; com localidade o real é menor.</li>
  <li><b>Latência rotacional</b>: esperar que o setor passe debaixo da cabeça. Em média <b>meia volta</b>: 0,5 × 60 / rpm. A 15 000 rpm, uma volta dura 4 ms, a média é 2 ms; a 5400 rpm é 5,6 ms.</li>
  <li><b>Transferência</b>: tamanho / débito (70 a 125 MB/s).</li>
  <li><b>Controlador</b>: o overhead do controlador (menos de 0,2 ms).</li></ul>
  <p>Exemplo (Ficha X, 4): 15 000 rpm, seek 2,9 ms, 112 MB/s, leituras aleatórias de 64 KB: 2,9 + 2 + 0,57 ≈ 5,5 ms, cerca de 182 leituras/s por disco. Em leituras <b>sequenciais</b> não há seek nem rotação: 112 MB/s / 64 KB ≈ 1750 por disco.</p>
  <p>O controlador tem uma <b>cache</b> que lê setores adiantados (localidade espacial) e evita seeks e rotações. Os discos expõem <b>blocos lógicos</b>: o SO não sabe onde ficam fisicamente, por isso reordenar os pedidos no SO pode até piorar.</p>
  <p>Quando a largura de banda duplica, a latência só melhora 1,2 a 1,4 vezes.</p>
  <p><b>Flash</b>: memória semicondutora não volátil, 100 a 1000 vezes mais rápida do que o disco, mais pequena, gasta menos e aguenta choques, mas custa mais por GB (entre o disco e a DRAM).</p>
  <ul><li><b>NOR</b>: acesso aleatório; código em sistemas embebidos.</li>
  <li><b>NAND</b>: mais densa e barata, mas acede-se a um bloco de cada vez; pens USB, SSD.</li>
  <li>Cada célula aguenta um número limitado de escritas: o <b>wear leveling</b> espalha as escritas pelos blocos menos usados.</li></ul>
  <p><b>Falácia</b>: em débitos usa-se 1 GB = 10⁹ B; em capacidades, 1 GiB = 2³⁰ B ≈ 1,075 × 10⁹ B. A diferença é de cerca de 7 %.</p>`,
  key: 'Acesso = seek + meia volta + transferência + controlador. Sequencial não tem seek nem rotação.' },
{ id: 'a-dep', t: 'io', title: 'Fiabilidade: MTTF, AFR e disponibilidade',
  html: `<p>Um serviço está ou a <b>funcionar como especificado</b> ou <b>interrompido</b>: passa ao segundo por uma <b>falha</b> e volta ao primeiro pela <b>reparação</b>. Uma <b>avaria</b> (fault) é a falha de um componente; pode ou não derrubar o sistema.</p>
  <ul><li><b>MTTF</b> (Mean Time To Failure): mede a fiabilidade.</li>
  <li><b>MTTR</b> (Mean Time To Repair): quanto dura a interrupção.</li>
  <li><b>MTBF</b> = MTTF + MTTR.</li>
  <li><b>Disponibilidade = MTTF / (MTTF + MTTR)</b>.</li></ul>
  <p>Exemplo: MTTF 999 h e MTTR 1 h dão 999 / 1000 = <b>99,9 %</b> de disponibilidade.</p>
  <p><b>Falácia</b>: um MTTF de 1 200 000 h (≈ 140 anos) não quer dizer que um disco dure 140 anos. É uma média sobre muitos discos:</p>
  <ul><li><b>AFR</b> (taxa anual de falhas) = horas por ano / MTTF = 8760 / 1 200 000 = <b>0,73 %</b>.</li>
  <li>Com 1000 discos: 1000 × 8760 / 1 200 000 = <b>7,3 falhas por ano</b>.</li></ul>
  <p>Em geral, <b>falhas esperadas = discos × horas de funcionamento / MTTF</b>. Exemplo: 4000 discos, MTTF 10⁶ h, ano de 9000 h: 4000 × 9000 / 10⁶ = <b>36</b>.</p>
  <p>Na prática as taxas medidas são maiores do que as anunciadas (2 % a 4 % contra 0,6 % a 0,8 %).</p>
  <p>Subir a disponibilidade:</p>
  <ul><li>Aumentar o MTTF: <b>evitar</b> avarias (componentes melhores), <b>tolerá-las</b> com redundância (detetar ou corrigir; permanentes ou transitórias) e <b>prevê-las</b>.</li>
  <li>Baixar o MTTR: melhores ferramentas de diagnóstico e reparação.</li></ul>`,
  key: 'Disponibilidade = MTTF / (MTTF + MTTR). Falhas = discos × horas / MTTF.' },
{ id: 'a-raid', t: 'io', title: 'RAID: níveis 0 a 6',
  html: `<p><b>RAID</b>: vários discos baratos vistos como um só, para ganhar <b>desempenho</b> (vários discos a trabalhar em paralelo) e <b>disponibilidade</b> (redundância). Supõe que os discos falham de forma independente (não protege de um incêndio) e, para alta disponibilidade, que se trocam discos a quente.</p>
  <div class="tbl-wrap"><table><tr><th>Nível</th><th>Como funciona</th><th>Discos</th><th>Falha de um disco</th></tr>
  <tr><td><b>0</b></td><td>striping, sem redundância</td><td>N</td><td>perde dados; MTTF = MTTF do disco / N</td></tr>
  <tr><td><b>1</b></td><td>espelho: escreve nos dois, lê do espelho se um falhar</td><td>N + N</td><td>continua</td></tr>
  <tr><td><b>2</b></td><td>bits espalhados e código corretor (ECC); complexo, não se usa</td><td>N + E</td><td>continua (falhas limitadas)</td></tr>
  <tr><td><b>3</b></td><td>striping ao byte, um disco de paridade</td><td>N + 1</td><td>reconstrói com a paridade</td></tr>
  <tr><td><b>4</b></td><td>striping ao bloco, um disco de paridade</td><td>N + 1</td><td>reconstrói com a paridade</td></tr>
  <tr><td><b>5</b></td><td>como o 4, com a paridade <b>distribuída</b> por todos</td><td>N + 1</td><td>reconstrói; o mais usado</td></tr>
  <tr><td><b>6</b></td><td>duas paridades (P + Q)</td><td>N + 2</td><td>aguenta <b>duas</b> falhas</td></tr></table></div>
  <p><b>Capacidade útil</b> de n discos: RAID 0 = n, RAID 1 = n / 2, RAID 5 = n − 1, RAID 6 = n − 2.</p>
  <p><b>RAID 3 contra RAID 4</b>, numa escrita pequena (um bloco, 4 discos de dados):</p>
  <ul><li><b>RAID 3</b>: lê os outros 3 discos de dados, calcula a paridade nova com XOR e escreve o dado e a paridade: <b>3 leituras e 2 escritas</b>, usando <b>todos</b> os discos.</li>
  <li><b>RAID 4</b>: lê só o dado antigo e a paridade antiga. Paridade nova = paridade antiga ⊕ dado antigo ⊕ dado novo. <b>2 leituras e 2 escritas</b>, em <b>2 discos</b>. Uma leitura só lê o disco do bloco.</li></ul>
  <p>No RAID 4 todas as escritas passam pelo disco de paridade, que vira <b>gargalo</b>. O <b>RAID 5</b> espalha a paridade: escritas em blocos diferentes podem ir em paralelo.</p>
  <p>Há ainda RAID encaixados (01, 10), com tolerância parecida e melhor desempenho.</p>
  <p>Desempenho puro (streaming): RAID 0. Disponibilidade (backup): RAID 1 ou 5. Atenção ao custo: na Ficha X, 2, um RAID que custa 1,6 vezes mais só compensa se o que melhora (débito ou disponibilidade) for o que dá dinheiro.</p>`,
  key: 'RAID 0 divide o MTTF por n. RAID 5: paridade distribuída, perde um disco. RAID 4: escrita pequena = 2 leituras + 2 escritas.' },
{ id: 'a-ecc', t: 'io', title: 'Paridade e códigos de Hamming',
  html: `<p>Códigos de deteção e correção de erros estão em todo o lado: CDs, RAID, memória ECC, códigos QR, telemóveis, satélites.</p>
  <p><b>Bit de paridade</b>: junta-se p = m₁ ⊕ m₂ ⊕ … ⊕ mₖ, para que o número de 1s seja par. Um erro num bit dá paridade ímpar: <b>deteta 1 erro</b>, mas <b>não o corrige</b>, porque não diz qual bit trocou (a palavra errada está à mesma distância de k + 1 palavras válidas).</p>
  <p><b>Distância de Hamming</b>: o número de bits diferentes. Faz-se o XOR e contam-se os 1s.</p>
  <ul><li>d(000, 011) = 2, porque 000 ⊕ 011 = 011.</li>
  <li>d(10101, 11110) = 3, porque o XOR é 01011.</li></ul>
  <p>Para <b>corrigir t erros</b> em qualquer caso, as palavras válidas têm de estar a uma distância mínima <b>d<sub>min</sub> = 2t + 1</b>: cada uma tem à volta um raio t que não toca no das outras. Com distância d corrigem-se ⌊(d − 1) / 2⌋ erros.</p>
  <p><b>Hamming (7,4)</b>: 4 bits de dados (d₃ d₂ d₁ d₀) e 3 de paridade (p₂ p₁ p₀), cada um sobre um subconjunto dos dados. Ao ler calcula-se o <b>síndrome</b>:</p>
  <ul><li>s₂ = d₃ ⊕ d₂ ⊕ d₁ ⊕ p₂</li>
  <li>s₁ = d₃ ⊕ d₁ ⊕ d₀ ⊕ p₁</li>
  <li>s₀ = d₂ ⊕ d₁ ⊕ d₀ ⊕ p₀</li></ul>
  <div class="tbl-wrap"><table><tr><th>s₂s₁s₀</th><td>000</td><td>001</td><td>010</td><td>011</td><td>100</td><td>101</td><td>110</td><td>111</td></tr>
  <tr><th>Bit errado</th><td>nenhum</td><td>p₀</td><td>p₁</td><td>d₀</td><td>p₂</td><td>d₂</td><td>d₃</td><td>d₁</td></tr></table></div>
  <p>Cada bit aparece num conjunto diferente de equações, por isso o síndrome aponta o bit a trocar: <b>corrige qualquer erro de 1 bit</b>. 3 bits de paridade para 4 de dados é muito, mas melhora com palavras maiores: (15, 11), (31, 26), (63, 57).</p>
  <p><b>Reed-Muller / Hadamard</b>: mais redundância para corrigir mais erros. No exemplo dos slides, 3 bits viram 8 com distância 4 entre palavras: corrige ⌊3 / 2⌋ = 1 erro. Para descodificar escolhe-se a palavra válida <b>mais próxima</b>: 0101 1101 está a 1 bit de 0100 1101, que é o 110.</p>`,
  key: 'Paridade deteta 1 erro. Corrigir t exige distância 2t + 1. O síndrome de Hamming aponta o bit errado.' },
]);
