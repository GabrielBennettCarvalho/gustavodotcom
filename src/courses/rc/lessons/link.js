/* ===== RC lessons: link layer (T05) — services, multiple access, MAC/ARP, Ethernet, switches, STP, VLANs, data centers ===== */
STUDY.lessons('rc', [
{ id: 'l-serv', t: 'lan', title: 'Serviços da camada de ligação',
  html: `<p>Uma viagem Lisboa–Londres: limusine até ao aeroporto, avião até Heathrow, comboio até ao centro. O turista é o <b>datagrama</b>; cada troço é uma <b>ligação</b>, com o seu meio de transporte (o <b>protocolo de ligação</b>); o agente de viagens que planeou o percurso é o <b>algoritmo de encaminhamento</b>.</p>
  <p>A camada de ligação leva um datagrama de um nó até ao nó <b>adjacente</b>. O pacote desta camada é a <b>trama</b> (frame), que encapsula o datagrama. Cada ligação do caminho pode usar um protocolo diferente (Ethernet, Wi-Fi…), e cada um oferece serviços diferentes:</p>
  <ul><li><b>Enquadramento</b> (framing): junta um cabeçalho ao datagrama, com <b>endereços MAC</b> de origem e destino (diferentes dos endereços IP).</li>
  <li><b>Acesso ao meio</b>: se o canal é partilhado, um protocolo de acesso múltiplo decide quem transmite.</li>
  <li><b>Entrega fiável entre vizinhos</b>, como no TCP, mas só onde compensa: não se usa em ligações com poucos erros (fibra, cobre) e usa-se onde há muitos (sem fios).</li>
  <li><b>Controlo de fluxo</b> entre nós adjacentes e <b>deteção (ou correção) de erros</b>.</li></ul>
  <p>Nem todos os protocolos oferecem todos estes serviços. A camada existe em <b>todos</b> os nós (hosts, comutadores, encaminhadores) e é implementada sobretudo na <b>placa de rede</b> (NIC), em hardware, firmware e software.</p>
  <p>Ligações fiáveis não dispensam o TCP: um datagrama pode perder-se <b>dentro</b> de um encaminhador (fila cheia), e nenhuma ligação vê isso. A fiabilidade <b>fim a fim</b> continua a ser do transporte.</p>`,
  key: 'Trama = datagrama + cabeçalho de ligação, de um nó ao adjacente. Os serviços variam por protocolo; a fiabilidade na ligação só se usa onde há muitos erros (sem fios).' },
{ id: 'l-mac', t: 'lan', title: 'Acesso múltiplo: partilhar um canal',
  html: `<p>Numa festa, todos partilham o mesmo ar: se duas pessoas falam ao mesmo tempo, não se percebe nenhuma. Um canal partilhado é igual.</p>
  <ul><li><b>Ponto-a-ponto</b>: um emissor e um recetor (ex.: o PC e o comutador Ethernet).</li>
  <li><b>Difusão</b> (meio partilhado): a Ethernet antiga em barramento, as redes de cabo (HFC), o Wi-Fi, o satélite.</li></ul>
  <p>Num meio partilhado, duas transmissões ao mesmo tempo dão uma <b>colisão</b>: um nó recebe dois sinais em simultâneo e perde ambos. Um <b>protocolo de acesso múltiplo</b> (protocolo MAC) decide quando cada nó transmite, e essa coordenação tem de passar pelo próprio canal.</p>
  <p>O ideal, num canal de R bit/s: um nó sozinho transmite a <b>R</b>; M nós ativos, a <b>R/M</b> cada um em média; sem nó mestre nem relógios sincronizados; simples.</p>
  <p>Três famílias:</p>
  <ul><li><b>Particionamento do canal</b>: cada nó tem o seu pedaço. <b>TDMA</b>: rondas de N slots de tempo, um por nó. <b>FDMA</b>: uma banda de frequência por nó. Justo e sem colisões com muito tráfego; mas cada nó só tem R/N, e o pedaço de quem está calado é <b>desperdiçado</b>, mesmo que só haja um nó ativo.</li>
  <li><b>Acesso aleatório</b>: quem tem dados transmite à taxa toda, R. Há colisões, e depois recupera-se delas (ALOHA, CSMA…). Ótimo com pouco tráfego (tráfego em rajadas); com muito, as colisões desperdiçam o canal.</li>
  <li><b>À vez</b> (taking turns): tenta ter o melhor dos dois. <b>Polling</b>: um nó mestre convida cada um a transmitir. <b>Passagem de testemunho</b> (token): uma mensagem especial passa de nó em nó, e só transmite quem a tem. Problemas de ambos: o overhead, a latência e um <b>ponto único de falha</b> (o mestre, ou o token).</li></ul>`,
  key: 'Particionamento: sem colisões, mas R/N e slots desperdiçados. Aleatório: R inteiro, mas colisões com muito tráfego. À vez (polling, token): overhead, latência, ponto único de falha.' },
{ id: 'l-aloha', t: 'lan', title: 'ALOHA, CSMA e CSMA/CD',
  html: `<p>Acesso aleatório: quem tem uma trama envia-a à taxa toda do canal, sem combinar nada com os outros. O protocolo diz <b>como detetar</b> colisões e <b>como recuperar</b> delas (retransmitir mais tarde).</p>
  <ul><li><b>ALOHA</b>: transmite logo. Simples, sem sincronização, mas uma trama enviada em t₀ colide com qualquer outra que comece entre t₀ − 1 e t₀ + 1 (em tempos de trama): muitas colisões.</li>
  <li><b>Slotted ALOHA</b>: tramas do mesmo tamanho e tempo dividido em slots de uma trama; só se começa no início de um slot, por isso os nós têm de estar <b>sincronizados</b>. Se houver colisão, todos a detetam, e cada nó retransmite em cada slot seguinte com probabilidade <b>p</b>, até conseguir. Um nó sozinho usa o canal todo; mas há slots perdidos em colisões e slots vazios (por azar, ninguém tenta).</li>
  <li><b>CSMA</b> (carrier sense): <b>escuta antes de falar</b>. Canal livre → transmite; ocupado → adia. Ainda há colisões, por causa do <b>atraso de propagação</b>: B pode começar antes de o sinal de A lhe chegar. E quando há colisão, o tempo da trama toda é desperdiçado.</li>
  <li><b>CSMA/CD</b> (collision detection): continua a escutar <b>enquanto</b> transmite e aborta assim que deteta uma colisão, por isso desperdiça menos. Detetar é fácil com fios (compara o sinal enviado com o que está no fio) e difícil sem fios, onde o próprio sinal abafa os que chegam.</li></ul>
  <p><b>Porque há um tamanho mínimo de trama no CSMA/CD?</b> Para dar pela colisão, o emissor ainda tem de estar a transmitir quando o sinal dela lhe chega. No pior caso, o sinal vai até ao nó mais distante e volta: <b>L / R ≥ 2 × d / v</b>. Exemplo: a 100 Mbit/s, com 400 m e 2×10⁸ m/s, a ida e volta demora 4 µs, e a trama tem de ter pelo menos 400 bits.</p>`,
  key: 'ALOHA: transmite logo. Slotted: só no início de um slot, retransmite com probabilidade p. CSMA: escuta antes. CSMA/CD: também escuta enquanto transmite e aborta.' },
{ id: 'l-backoff', t: 'lan', title: 'O algoritmo da Ethernet: CSMA/CD e recuo exponencial',
  html: `<ol><li>A placa de rede recebe o datagrama da camada de rede e cria a trama.</li>
  <li>Escuta: canal livre → começa a transmitir; ocupado → espera que fique livre.</li>
  <li>Se enviou a trama toda sem detetar colisão: terminou.</li>
  <li>Se detetou uma colisão: aborta e envia um sinal de <b>jam</b>, para todos darem pela colisão mais depressa.</li>
  <li><b>Recuo exponencial binário</b> (binary exponential backoff): depois da <b>m-ésima</b> colisão desta trama, escolhe K ao acaso em <b>{0, 1, …, 2<sup>m</sup> − 1}</b>, espera <b>K × 512 tempos de bit</b> e volta ao passo 2.</li></ol>
  <p>As contas que aparecem:</p>
  <ul><li>1.ª colisão: K ∈ {0, 1}. 2.ª: {0, …, 3}. 3.ª: {0, …, 7}. Depois de m colisões há 2<sup>m</sup> valores possíveis.</li>
  <li>Um tempo de bit é 1/R. A 10 Mbit/s, 512 tempos de bit são <b>51,2 µs</b>; a 100 Mbit/s, 5,12 µs.</li>
  <li>Cada nó escolhe o seu K sozinho. Dois nós que colidiram pela 1.ª vez escolhem o mesmo K com probabilidade 1/2 e voltam a colidir; depois da 2.ª colisão, com 1/4.</li></ul>
  <p>Porquê exponencial? Muitas colisões seguidas indicam muitos nós ativos, e o intervalo cresce para os espalhar; com poucas colisões, a espera é curta. (A partir da 10.ª colisão, m deixa de crescer: K nunca passa de 1023.)</p>`,
  key: 'Depois da m-ésima colisão: K ao acaso em {0, …, 2^m − 1}; espera K × 512 tempos de bit (um tempo de bit = 1/R).' },
{ id: 'l-arp', t: 'lan', title: 'Endereços MAC e ARP',
  html: `<p>Cada interface tem dois endereços. O <b>IP</b> (32 bits) é da camada de rede e serve para encaminhar até à sub-rede certa. O <b>MAC</b> (48 bits, ex.: 1A-2F-BB-76-09-AD) é da camada de ligação e só serve <b>localmente</b>: levar a trama de uma interface a outra na mesma sub-rede. Ter dois endereços mantém as camadas independentes.</p>
  <ul><li>O MAC vem gravado na placa e é <b>único</b>: o IEEE gere o espaço e dá a cada fabricante um prefixo de 24 bits.</li>
  <li>Analogia: o MAC é como o número de identificação civil, que fica contigo para onde fores (é <b>plano</b> e portátil); o IP é a morada, que muda quando mudas de casa (é <b>hierárquico</b> e depende da sub-rede).</li></ul>
  <p><b>ARP</b> (Address Resolution Protocol): dado o IP de um nó da <b>mesma</b> LAN, qual é o seu MAC? Cada nó guarda uma <b>tabela ARP</b> com entradas &lt;IP, MAC, TTL&gt;; passado o TTL, a entrada é esquecida.</p>
  <ol><li>A quer enviar a B, mas o MAC de B não está na sua tabela.</li>
  <li>A envia um <b>pedido ARP em broadcast</b> (MAC de destino <b>FF-FF-FF-FF-FF-FF</b>) com o IP de B. Todos na LAN o recebem.</li>
  <li>Só B responde, em <b>unicast</b> para o MAC de A, que vinha no pedido.</li>
  <li>A guarda o par &lt;IP de B, MAC de B&gt; até o TTL expirar.</li></ol>
  <p>É <b>soft state</b> (desaparece se não for renovado) e <b>plug-and-play</b>: as tabelas enchem-se sem administrador.</p>
  <p>Para outra sub-rede, A não pergunta pelo destino: pergunta pelo <b>encaminhador</b> (default gateway). A trama A → R leva o MAC de R. R retira o datagrama, consulta a sua tabela e cria uma <b>trama nova</b>, com o MAC da sua interface do outro lado como origem e o MAC de B como destino (com outro ARP, se for preciso). Os IPs de origem e destino nunca mudam.</p>
  <p>Um portátil que chega a uma rede e abre uma página usa, por esta ordem: <b>DHCP</b> (o seu IP, o gateway e o servidor DNS; vai em broadcast, sem ARP), <b>ARP</b> (o MAC do gateway) e <b>DNS</b> (o IP do servidor web).</p>`,
  key: 'MAC: 48 bits, plano, só local. ARP: pedido em broadcast (FF-FF-FF-FF-FF-FF), resposta em unicast, tabela com TTL. Para outra sub-rede: ARP pelo gateway.' },
{ id: 'l-eth', t: 'lan', title: 'Ethernet: trama e serviço',
  html: `<p>A tecnologia de LAN com fios dominante: placas baratas, a primeira a ter grande aceitação, mais simples do que as alternativas (como as LANs com token), e foi acompanhando o aumento das velocidades.</p>
  <p>Topologia: <b>barramento</b> até meados dos anos 90, com todos os nós no mesmo <b>domínio de colisão</b>; hoje <b>estrela</b>, com um <b>comutador</b> ativo ao centro, e cada ligação corre a sua própria Ethernet, sem colisões entre nós.</p>
  <div class="tbl-wrap"><table><tr><th>Campo</th><th>Bytes</th><th>Para quê</th></tr>
  <tr><td>Preâmbulo</td><td>8</td><td>7 bytes 10101010 e 1 byte 10101011: sincroniza os relógios do emissor e do recetor</td></tr>
  <tr><td>MAC de destino</td><td>6</td><td>se é o da placa (ou broadcast), o datagrama sobe à camada de rede; senão, a trama é descartada</td></tr>
  <tr><td>MAC de origem</td><td>6</td><td>quem enviou (é o que os comutadores aprendem)</td></tr>
  <tr><td>Tipo</td><td>2</td><td>o protocolo da camada de cima (quase sempre IP; também ARP)</td></tr>
  <tr><td>Dados</td><td>46–1500</td><td>o datagrama (se tiver menos de 46 bytes, junta-se enchimento)</td></tr>
  <tr><td>CRC</td><td>4</td><td>deteção de erros no recetor: se falhar, a trama é descartada</td></tr></table></div>
  <p>Serviço: <b>sem ligação</b> (não há handshake) e <b>não fiável</b> (o recetor não envia ACK nem NAK). Uma trama descartada só é recuperada se a camada de cima (o TCP) retransmitir; com UDP, perde-se.</p>
  <p>Há muitas normas Ethernet (<b>802.3</b>): 100 Mbit/s, 1, 10, 40, 100, 400 Gbit/s…, em cobre ou fibra. Todas partilham o <b>protocolo MAC</b> (CSMA/CD) e o <b>formato da trama</b>.</p>`,
  key: 'Trama: preâmbulo, MAC destino, MAC origem, tipo, dados (46–1500 B), CRC. Sem ligação e sem ACKs: só o TCP recupera perdas.' },
{ id: 'l-switch', t: 'lan', title: 'Comutadores que aprendem sozinhos',
  html: `<p>Um comutador (switch) Ethernet é um dispositivo da camada de <b>ligação</b>:</p>
  <ul><li><b>Armazena e reencaminha</b> (store-and-forward) tramas: olha para o MAC de destino e envia-as só pela porta certa.</li>
  <li>É <b>transparente</b>: os hosts não sabem que ele existe, e ele não muda os MACs das tramas.</li>
  <li>É <b>plug-and-play</b> e <b>auto-aprendiz</b> (self-learning): não precisa de ser configurado.</li></ul>
  <p>Cada host tem uma ligação só sua ao comutador, em <b>full duplex</b>: não há colisões, e A → A' e B → B' podem acontecer <b>ao mesmo tempo</b>. A → A' e C → A' ao mesmo tempo já não: é a mesma porta de saída, e uma trama espera na fila.</p>
  <p>A tabela do comutador tem entradas &lt;MAC, interface, TTL&gt;. Quando chega uma trama:</p>
  <ol><li><b>Aprende</b>: guarda &lt;MAC de origem, interface de chegada&gt;.</li>
  <li>Procura o MAC de <b>destino</b> na tabela.</li>
  <li>Encontrou: se é a interface por onde a trama chegou, <b>descarta</b>; senão, envia só por essa interface.</li>
  <li>Não encontrou: <b>inunda</b> (flood), isto é, envia por todas as interfaces menos a de chegada.</li></ol>
  <p>Tramas para FF-FF-FF-FF-FF-FF (ARP, DHCP) são sempre inundadas. Comutadores ligados entre si aprendem da mesma forma: cada um associa à porta que dá para o vizinho todos os MACs que estão para lá dele.</p>
  <p><b>Comutadores vs encaminhadores</b>: ambos são store-and-forward e ambos têm tabelas de expedição. O encaminhador lê cabeçalhos da camada de <b>rede</b> e calcula a tabela com algoritmos de encaminhamento, sobre endereços <b>IP</b>. O comutador só lê a camada de <b>ligação</b> e enche a tabela por <b>inundação e auto-aprendizagem</b>, com endereços <b>MAC</b>.</p>`,
  key: 'Aprende a origem. Destino conhecido: envia por essa porta (ou descarta, se é a de chegada). Desconhecido: inunda todas menos a de chegada.' },
{ id: 'l-stp', t: 'lan', title: 'Ciclos e a árvore de cobertura (STP)',
  html: `<p>Inundar e aprender só funciona sem <b>ciclos</b>. Com um ciclo entre comutadores (muitas vezes posto de propósito, para redundância), uma trama inundada ou um broadcast dá voltas para sempre e multiplica-se, porque a trama Ethernet não tem TTL. E as tabelas baralham-se, porque o mesmo MAC chega por portas diferentes.</p>
  <p>O <b>Spanning Tree Protocol</b> (STP, IEEE 802.1D) bloqueia algumas portas até sobrar uma <b>árvore</b> que liga todos os comutadores sem ciclos:</p>
  <ol><li><b>Raiz</b>: o comutador com o <b>menor identificador</b>.</li>
  <li>Cada outro comutador escolhe a sua <b>porta raiz</b>: a de menor custo total até à raiz (em empate, a que dá para o vizinho de menor identificador; se houver duas ligações a esse vizinho, a que chega à porta dele com menor número).</li>
  <li>Em cada ligação há uma <b>porta designada</b>: a do comutador que está mais perto da raiz (em empate, o de menor identificador). Todas as portas da raiz são designadas.</li>
  <li>As portas que não são raiz nem designadas ficam <b>bloqueadas</b>: não reencaminham tramas, mas continuam a ouvir as mensagens do STP.</li></ol>
  <p>Os comutadores combinam isto com mensagens chamadas <b>BPDU</b>: (raiz, custo até à raiz, quem envia, porta de envio). No início cada um julga que é a raiz e anuncia (ele próprio, 0, ele próprio, porta). Quando ouve uma BPDU melhor (raiz menor; depois custo menor; depois emissor menor), atualiza a sua e passa a anunciá-la.</p>
  <p>Exemplo: o comutador 35 está a 1 salto da raiz 25. Pela sua porta 36 anuncia <b>(25, 1, 35, 36)</b>. O custo é o do próprio 35, não o de quem recebe. Se o vizinho dessa ligação anunciar algo melhor, a porta 36 bloqueia; se não, é a designada.</p>
  <p>Se uma ligação da árvore falhar, o protocolo volta a correr e desbloqueia uma porta: a ligação redundante passa a ser usada.</p>`,
  key: 'Raiz = menor ID. Porta raiz = menor custo até à raiz. Porta designada (uma por ligação) = lado mais perto da raiz. As restantes ficam bloqueadas.' },
{ id: 'l-vlan', t: 'lan', title: 'VLANs e virtualização de redes',
  html: `<p>Um docente do DEI muda de gabinete, para outro edifício, mas quer continuar na rede da Informática. Se tudo for uma só LAN, há um único <b>domínio de broadcast</b>: todo o tráfego em broadcast da camada de ligação (ARP, DHCP…) atravessa a LAN inteira, o que é mau para a <b>eficiência</b> e para a <b>segurança e privacidade</b>.</p>
  <p>Uma <b>VLAN</b> (Virtual LAN): comutadores configurados para definir várias LANs virtuais sobre a mesma infraestrutura física. Numa VLAN por portas, as portas de um comutador são agrupadas, e um comutador físico porta-se como vários comutadores virtuais.</p>
  <ul><li><b>Isolamento de tráfego</b>: tramas que entram por portas da VLAN da Química (ex.: portas 1–8) só saem por portas dessa VLAN. Também se pode definir a VLAN pelos <b>endereços MAC</b>, em vez das portas.</li>
  <li><b>Associação dinâmica</b>: uma porta pode ser posta noutra VLAN por configuração, sem mexer em cabos. É assim que o docente continua na rede da Informática no gabinete novo.</li>
  <li>Entre VLANs, o tráfego passa por <b>encaminhamento</b> (IP), tal como entre comutadores separados. Na prática, muitos comutadores também fazem algum encaminhamento.</li></ul>
  <p>VLANs e VPNs são exemplos de <b>virtualização de redes</b>. Uma VPN virtualiza só parte da rede (os endereços e as tabelas de expedição de cada cliente); uma rede totalmente virtualizada oferece todas as abstrações de uma rede física.</p>`,
  key: 'VLAN: vários domínios de broadcast no mesmo hardware, por portas (ou por MAC). Isola o tráfego; entre VLANs só com encaminhamento.' },
{ id: 'l-dc', t: 'lan', title: 'Redes de centros de dados',
  html: `<p>Centros de dados com centenas de milhares de servidores no mesmo edifício: comércio eletrónico (Amazon), conteúdos (YouTube, Akamai, Apple, Microsoft), pesquisa (Google). O desafio: muitas aplicações, cada uma a servir milhões de clientes, sem <b>gargalos</b> no processamento, no armazenamento ou na rede.</p>
  <p>De fora para dentro: encaminhador de fronteira (Internet) → encaminhador de acesso → <b>balanceador de carga</b> → comutadores de nível 2 → comutadores de nível 1 → comutadores <b>TOR</b> (top of rack, um por bastidor) → servidores.</p>
  <ul><li>O <b>balanceador de carga</b> faz encaminhamento ao nível da camada de <b>aplicação</b>: recebe os pedidos dos clientes, escolhe o servidor que os trata e devolve-lhes o resultado, escondendo os detalhes internos do centro de dados.</li>
  <li><b>Muitas ligações</b> entre níveis (rede tipo <b>Clos</b>): cada comutador liga-se a vários do nível de cima, por isso há <b>vários caminhos</b> entre dois bastidores. Ganha-se <b>débito</b> entre bastidores (caminhos usados em paralelo) e <b>fiabilidade</b> (se um comutador falha, há outro caminho).</li></ul>`,
  key: 'Balanceador de carga = encaminhamento na camada de aplicação. Rede tipo Clos: muitos caminhos entre bastidores → mais débito e mais fiabilidade.' },
]);
