/* ===== RC lessons: wireless networks and Wi-Fi (T06) — elements and modes, link problems, 802.11, CSMA/CA, RTS/CTS ===== */
STUDY.lessons('rc', [
{ id: 'w-intro', t: 'wifi', title: 'Redes sem fios: elementos e modos',
  html: `<p>Há seis vezes mais telemóveis do que telefones fixos, e já se acede mais à Internet por dispositivos móveis do que por fixos. São dois desafios diferentes: a <b>comunicação sem fios</b> (interferência, atenuação forte, reflexões) e a <b>mobilidade</b> (utilizadores que vão mudando de ponto de acesso).</p>
  <ul><li><b>Terminais sem fios</b>: portátil, telemóvel. Sem fios não quer dizer móvel: podem estar parados.</li>
  <li><b>Estação base</b>: normalmente ligada à rede com fios; é o intermediário que envia pacotes entre a rede com fios e os terminais da sua área. Ex.: torres das redes celulares, pontos de acesso Wi-Fi (AP).</li>
  <li><b>Ligação sem fios</b>: liga os terminais à estação base (e também se usa no núcleo da rede). Um protocolo de acesso múltiplo coordena o acesso. Taxas e alcances muito variados: o Wi-Fi cobre dezenas de metros dentro de edifícios; as redes celulares, quilómetros.</li></ul>
  <p>Dois modos de operação:</p>
  <ul><li><b>Infraestrutura</b>: a estação base liga os terminais à rede com fios. <b>Handoff</b>: o mecanismo que entra em ação quando um terminal muda de estação base.</li>
  <li><b>Ad hoc</b>: não há estação base. Cada nó só transmite para os nós ao seu alcance, e os nós organizam-se em rede e encaminham pacotes uns pelos outros.</li></ul>`,
  key: 'Dois desafios: a ligação sem fios e a mobilidade. Infraestrutura: tudo passa pela estação base (handoff ao mudar). Ad hoc: sem estação base, os nós encaminham entre si.' },
{ id: 'w-link', t: 'wifi', title: 'O que torna a ligação sem fios difícil',
  html: `<ul><li><b>Atenuação</b>: a força do sinal rádio cai muito ao propagar-se (e ao atravessar obstáculos). Pesa sobretudo a <b>longas distâncias</b>.</li>
  <li><b>Interferência</b> de outros emissores: as frequências usadas (ex.: 2,4 GHz) são partilhadas com outros dispositivos (outras redes Wi-Fi, micro-ondas, Bluetooth…).</li>
  <li><b>Propagação multi-percurso</b>: o sinal reflete-se nos objetos à volta e chega ao destino por vários caminhos, em momentos diferentes. Pesa sobretudo onde há muitos obstáculos, como no meio de uma cidade.</li></ul>
  <p>Por isso há muito mais erros de bit do que num cabo, e o Wi-Fi confirma cada trama com um <b>ACK na própria ligação</b>.</p>
  <p>Além do acesso múltiplo, há um problema que os fios não têm: o <b>terminal escondido</b>. A e C transmitem ambos para B. A e B ouvem-se, B e C ouvem-se, mas A <b>não ouve</b> C, por causa de:</p>
  <ul><li>um <b>obstáculo</b> entre A e C (uma parede, um monte); ou</li>
  <li><b>atenuação</b>: A e C estão em lados opostos de B, longe demais um do outro.</li></ul>
  <p>A escuta o canal, acha-o livre e transmite; C faz o mesmo. Os sinais colidem <b>em B</b>, e nenhum dos dois emissores dá por isso.</p>`,
  key: 'Atenuação (longe), interferência (outros emissores), multi-percurso (reflexões). Terminal escondido: A e C não se ouvem e colidem em B sem saber.' },
{ id: 'w-80211', t: 'wifi', title: 'Wi-Fi (IEEE 802.11): normas e associação',
  html: `<ul><li><b>802.11b</b>: 2,4 GHz (espetro não licenciado), até 11 Mbit/s.</li>
  <li><b>802.11a</b>: 5 GHz, até 54 Mbit/s.</li>
  <li><b>802.11g</b>: 2,4 GHz, até 54 Mbit/s.</li>
  <li><b>802.11n</b>: várias antenas, 2,4 e 5 GHz, até 200 Mbit/s nos acetatos (o máximo da norma chega a 600).</li></ul>
  <p>Todas usam <b>CSMA/CA</b> como protocolo de acesso múltiplo e todas permitem os dois modos, infraestrutura e ad hoc.</p>
  <p><b>Canais</b>: no 802.11b, a banda de 2,4–2,485 GHz é dividida em canais de frequências diferentes. O administrador escolhe o canal do seu AP, com cuidado: um AP vizinho no mesmo canal (ou num canal sobreposto) interfere.</p>
  <p><b>Associação</b>: antes de enviar dados, um terminal tem de se associar a um AP.</p>
  <ol><li>Faz um <b>scan</b> dos canais, à escuta de <b>tramas beacon</b>, que cada AP envia periodicamente com o seu nome (<b>SSID</b>) e o seu endereço MAC.</li>
  <li>Escolhe o AP a que se quer associar.</li>
  <li>Pode haver uma fase de <b>autenticação</b>.</li>
  <li>Corre tipicamente <b>DHCP</b> para obter um endereço IP na sub-rede do AP.</li></ol>
  <p><b>Três endereços MAC</b>: numa trama de A para C através do AP vão o do AP (quem a recebe no ar), o de A (quem a envia) e o de C (o destino final). O AP usa este último na trama Ethernet que põe na rede com fios.</p>
  <p><b>O débito adapta-se ao sinal</b>: uma estação com sinal fraco recebe mais devagar e ocupa o canal mais tempo. Com tramas iguais para uma estação a 10 Mbit/s e outra a 2 Mbit/s, a média não é 6: é 2L / (L/10 + L/2) ≈ 3,3 Mbit/s.</p>`,
  key: 'Todas as 802.11 usam CSMA/CA e têm os dois modos. Associar: beacon (SSID e MAC) → escolher o AP → autenticação → DHCP.' },
{ id: 'w-csmaca', t: 'wifi', title: 'CSMA/CA: evitar colisões',
  html: `<p>No 802.11 também se <b>escuta antes de transmitir</b> (CSMA), mas não há deteção de colisões:</p>
  <ul><li>é difícil ouvir uma colisão enquanto se transmite, porque o próprio sinal é muito mais forte do que os que chegam, já fracos;</li>
  <li>em alguns casos é mesmo impossível: no <b>terminal escondido</b>, a colisão dá-se no recetor e o emissor nunca a ouve.</li></ul>
  <p>O objetivo passa a ser <b>evitar</b> colisões: <b>CSMA/CA</b> (collision avoidance).</p>
  <p><b>Emissor</b>:</p>
  <ol><li>Se o canal está livre durante <b>DIFS</b>, transmite a trama inteira (sem CD: nunca pára a meio).</li>
  <li>Se está ocupado, escolhe um <b>tempo de recuo aleatório</b>. O temporizador só desconta enquanto o canal está livre, e quando chega a zero transmite.</li>
  <li>Se não chegar o <b>ACK</b>, aumenta o intervalo do recuo aleatório e repete o passo 2.</li></ol>
  <p><b>Recetor</b>: se a trama chegou bem, envia um <b>ACK</b> depois de <b>SIFS</b>. SIFS é mais curto do que DIFS, por isso o ACK passa à frente de quem está à espera para transmitir.</p>
  <p>O ACK é preciso por causa do terminal escondido: o emissor não consegue ouvir se houve colisão, e sem ACK presume que a trama se perdeu.</p>
  <p><b>A conta do exame</b> (sem contar DIFS, SIFS e ACKs). O AP transmite dos 0 aos 100 µs. A tem uma trama aos 50, com recuo 80. B tem uma aos 150, que dura 150.</p>
  <ul><li>A encontra o canal ocupado: o recuo começa a contar aos 100.</li>
  <li>B, aos 150, encontra o canal <b>livre</b>: transmite logo, sem recuo, até aos 300.</li>
  <li>A já contou 50 e <b>pára</b>. Faltam 30, que conta a partir dos 300: começa aos 330.</li>
  <li>Se A e B não se ouvissem, A não parava: começava aos 180, por cima de B, e perdiam-se as duas tramas.</li></ul>
  <p>Diferença para a Ethernet: com o canal ocupado, no CSMA/CD o nó transmite assim que o canal fica livre; no CSMA/CA espera um tempo aleatório. Se vários nós esperassem pelo fim da mesma trama, começariam todos ao mesmo tempo, e sem CD cada colisão desperdiça tramas inteiras.</p>`,
  key: 'Livre durante DIFS → transmite a trama toda. Ocupado → recuo aleatório (só desconta com o canal livre). Recetor: ACK após SIFS. Sem ACK → recuo maior e repete.' },
{ id: 'w-rts', t: 'wifi', title: 'RTS/CTS: reservar o canal',
  html: `<p>Para tramas de dados <b>longas</b>, o emissor pode reservar o canal antes de as enviar:</p>
  <ol><li>Envia um <b>RTS</b> (request-to-send) curto à estação base, com CSMA. Os RTS podem colidir, mas são curtos: perde-se pouco.</li>
  <li>A estação base responde com um <b>CTS</b> (clear-to-send) em <b>broadcast</b>.</li>
  <li>O CTS é ouvido por <b>todos</b> os nós, incluindo os que estão escondidos do emissor. O emissor transmite a trama, e os outros <b>adiam</b> as suas transmissões.</li>
  <li>A trama de dados é confirmada com um ACK, como sempre.</li></ol>
  <p>Isto resolve o terminal escondido: A e C não se ouvem, mas ambos ouvem o AP, logo ambos ouvem o CTS. As colisões só acontecem entre RTS, que são curtos; as tramas longas quase nunca colidem.</p>
  <p>O custo: o RTS e o CTS são overhead e atraso. Por isso só compensa para tramas longas; com tramas curtas, mais vale arriscar a colisão.</p>`,
  key: 'RTS curto (pode colidir) → CTS em broadcast (todos ouvem, mesmo os escondidos) → dados → ACK. Só compensa com tramas longas.' },
]);
