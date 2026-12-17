# Coworking dos crias

Salão 3D online pra galera: cada um escolhe um personagem e um pet, anda pelo salão, conversa no chat, senta nas cadeiras, pega café, prega post-it no mural e coloca links na TV ao vivo.

Feito com HTML + JS puro e Three.js, hospedado no **GitHub Pages**, usando o **Firebase** (login Google + Realtime Database) pra deixar tudo em tempo real.

## Configurar (uma vez só)

### 1. Firebase: dá pra usar o mesmo projeto do Gym Rats
O Gym Rats usa o **Firestore**. Este jogo usa o **Realtime Database**, que é outro banco com regras próprias, então um não mexe no outro. O login Google e o domínio `devtheodorich.github.io` já estão liberados lá.

1. Abra https://console.firebase.google.com e entre no projeto do Gym Rats.
2. **Build > Realtime Database > Create database**. Escolha a localização (pode ser `us-central1`) e comece em **modo bloqueado (locked mode)**.
3. Na aba **Rules** do Realtime Database, apague o que tiver, cole o conteúdo de `database.rules.json` e clique em **Publish**.
4. **Configurações do projeto (engrenagem) > Seus apps**: abra o app da Web que já existe e copie o `firebaseConfig`. Agora ele traz uma linha a mais, o `databaseURL`.
5. Cole esses valores em `firebase-config.js` e faça commit.

Se preferir um projeto separado, faça o mesmo num projeto novo e, antes, ative o login Google em **Authentication > Sign-in method > Google**.

### 2. GitHub Pages
1. Crie o repositório (ex.: `coworking-dos-crias`) e suba todos os arquivos desta pasta.
2. **Settings > Pages > Source: Deploy from a branch > main / (root)** e salve.
3. Em 1 ou 2 minutos o jogo fica em `https://devtheodorich.github.io/coworking-dos-crias/`.

### 3. Liberar o domínio no login (só se for um projeto novo)
No Firebase: **Authentication > Settings > Authorized domains > Add domain** e adicione `devtheodorich.github.io`.

### 4. Mandar pra galera
Mande o link. Cada um entra com a conta Google, escolhe apelido, personagem e pet, e pronto.

## Arquivos
- `index.html`: o jogo inteiro (mapa 3D, personagens, chat, mural, TV)
- `coworking-net.js`: login Google e a parte em tempo real (quem está no salão, mural e TV)
- `firebase-config.js`: as chaves públicas do seu projeto Firebase (não são senha)
- `database.rules.json`: regras de segurança. Só quem está logado lê e escreve, cada um só mexe na própria presença e só apaga os próprios recados.

## Mudar os móveis de lugar (só admin)
No **Painel do admin**, clique em **Mudar móveis de lugar**. Aí é só clicar numa mesa, cadeira, planta, no totem ou na placa do Escritório Central, levar até onde quiser (dá pra levar pra fora do prédio também) e clicar de novo pra soltar. **R** gira, **Esc** cancela e sai. A marca no chão fica verde onde cabe e vermelha onde não cabe. Todo mundo vê a mudança na hora, e o botão **Voltar tudo pro lugar original** desfaz tudo.

Pra isso funcionar, as regras do Firebase precisam ter o trecho `layout`: copie o `database.rules.json` inteiro de novo pra aba **Rules** do Realtime Database e clique em **Publish**.

## Voz
A voz é por proximidade: você ouve quem está a até 14 quadradinhos (mais alto quanto mais perto, e abafado entre térreo e subsolo). As duas pessoas precisam clicar em **Voz**. **N** muta e desmuta. A barra da voz mostra com quem conectou, quem está longe demais e com quem a rede bloqueou.
A conexão é direta entre as pessoas (WebRTC). Em 4G ou rede de empresa ela às vezes não passa: aí precisa de um servidor TURN. Crie uma conta grátis no Metered (Open Relay), pegue o link de credenciais e cole em `window.CW_TURN_URL` no `firebase-config.js`.

## Café japonês e Sala de chá (subsolo)
Onde ficavam o Stand de Tiro e a Arena PvP agora tem o **Kissa dos Crias**, um café-bar japonês: balcão de hinoki com banquetas, lanternas vermelhas, paredes de shoji, cerejeira, máquinas de bebida e mesas pra 4. Ao lado, a **Sala de chá** com tatame, mesinhas baixas e almofadas. Aperte **E** no balcão, nas mesas ou nas máquinas pra pedir café, chá, ramune, onigiri, dango... A bebida fica na mão do boneco por uns minutos.

## PvP opcional
O PvP não tem mais sala própria: cada pessoa liga ou desliga o seu no botão **⚔️ PvP** da tela (ou tecla **P**). Só quem está com PvP ligado atira e leva tiro, em qualquer lugar. 1/2/3 trocam de arma (Blaster, Repetidora, Escopeta de plasma) e R recarrega.

## Gráficos e versão nova
No **Menu → Qualidade** tem três níveis: **Alto**, **Leve** e **Super leve** (sem sombras e efeitos, imagem um pouco menos nítida e no máximo 30 quadros por segundo, bom pra celular e PC fraco). Se o jogo ficar travando, ele mesmo desce de nível e avisa no chat.

Cada publicação grava um número de versão em `version.json`. Se o navegador abrir uma cópia velha da página, ela pula direto pra nova sem mostrar a antiga; e se sair versão nova com o jogo aberto, aparece um aviso com o botão **Atualizar**. Antes de publicar, rode o carimbo de versão (ele atualiza `window.CW_BUILD`, o `?v=` dos scripts e o `version.json`).

## Amigos e mensagens privadas
Clique no boneco de alguém (ou no nome na lista de online, no canto de cima) pra abrir o perfil. Lá tem **💬 Mensagem privada**, **➕ Adicionar amigo** e a rinha de pets. O botão **👥 Amigos** (embaixo de PvP e Voz) abre as conversas, a lista de amigos e os pedidos; a bolinha vermelha mostra o que tem de novo. Usa os nós `amigos`, `pedidos`, `aceitos`, `dm` e `dmi` do Realtime Database (regras em `database.rules.json`).

## Sinuca

A física é do APA Pool (MIT): a bola desliza e depois rola, tem efeito alto (a branca segue), baixo (a branca volta) e lateral (muda o ângulo na tabela), tabelas que amortecem conforme a força e caçapas com boca de verdade. A tacada é sincronizada (ângulo, força e efeito), e todo mundo simula igual. Escolha o efeito na bolinha branca do canto (ou W/S, Q/E, X pra centralizar).

## Moderação: Sala de Custódia e palavrões
- **Palavras que dão prisão sozinhas** (lista do dono): macaco, negro, neguin, negão, nordestino, paraíba, criolo, escravo/escravinho, estupro/estuprador (e estrupo/estrupador), pedófilo/pedo e Epstein, também disfarçadas com número, espaço ou letra repetida.
- **Racismo e xenofobia dão prisão.** Ofensa racista ou xenofóbica no chat ou em mensagem privada não é enviada, e quem escreveu vai pra **Sala de Custódia** (subsolo) por 10 minutos: fica dentro da cela, sem chat, sem voz, sem PvP e sem mensagem privada. O relógio da parede mostra o tempo. A lista (`js/moderacao.js`) pega escrita disfarçada (acento, número no lugar de letra, letra repetida ou separada) e termos que também têm sentido comum (preto, baiano...) só contam junto com ofensa.
- **Admin:** a estrela ⭐ do lado do Menu abre o painel. Lá aparecem os presos, o que escreveram, e os botões Soltar e +10 min; em "Na sala agora" dá pra prender alguém na mão. "Ir pra Sala de Custódia" teleporta o admin pra lá.
- **Palavrões** aparecem como ★★★★. Cada um pode ligar o **Modo sem restrição** no Menu → Chat pra ver do jeito que foi escrito.
- O Firebase também segura: preso só consegue ficar dentro da cela, não manda chat nem mensagem privada, e não consegue apagar a própria pena (nós `custodia` e `custodiaMotivo`).

## Celular
No celular o jogo ocupa a tela toda, em pé ou deitado. O chat começa fechado (botão 💬 Chat no canto de cima) e abre flutuando por cima do jogo. Pra andar tem um analógico no canto de baixo: arraste a bolinha pra direção que quer ir.

## Nome definido por admin
No painel do admin (⭐), em "Na sala agora", o botão **Renomear** troca o nome da pessoa. A partir daí ela não consegue mudar o próprio nome (o campo fica travado e o Firebase recusa outro nome), só um admin. **Liberar nome** devolve a escolha pra pessoa. Fica no nó `nomes`.

## Cinema
Sala no estilo de cinema de verdade: paredes de cortina vermelha com pilares e arandelas, forro de placas escuro, tela grande sem moldura e 5 fileiras de poltronas grafite em degraus ocupando a sala toda (a de trás é a mais alta), com luzinha de degrau. Dentro da sala aparece o botão **Luz** (embaixo do Menu) (ou tecla **L**) com dois modos: **Ambiente** (luz quente acesa) e **Sessão** (mais escuro, mas dá pra ver a sala). Cada pessoa escolhe o seu.

## Admins
O dono (a conta migueldietrich@gmail.com) abre o **Painel do admin** e, em **Na sala agora**, clica em **Tornar admin** em quem estiver online. A lista **Administradores** mostra todo mundo que é admin, com o botão **Tirar admin**. Admins podem expulsar, banir, limpar o mural, mudar os móveis e usar a biblioteca. Só o dono nomeia e tira admins, admin não consegue expulsar nem banir outro admin, e ninguém expulsa ou bane o dono. Quem é nomeado com o jogo aberto recebe um aviso pra recarregar a página. As regras ficam em `admins/` e `dono/` no `database.rules.json`.

## Biblioteca de móveis (só admin)
No modo decoração tem o botão **📚 Biblioteca de móveis**: 142 móveis pra colocar onde quiser (assentos, mesas, camas, armários, luz, tapetes, plantas, decoração e natureza). Clique no móvel, leve até o lugar e clique pra soltar; **R** gira, **Delete** apaga. Cadeiras, sofás e poltronas dão pra sentar, camas dão pra deitar e tapetes podem ficar por baixo dos outros móveis. Os móveis novos ficam salvos em `layout/extra` no Firebase (limite de 200).
Fontes: KayKit Furniture Bits (`assets/catalogo/kaykit-moveis.glb`), Kenney Furniture Kit e Nature Kit (já no `props.bin`) e modelos do Poly Haven. Tudo CC0.

## Personagens e gestos
Cada jogador escolhe um dos 9 bonecos do KayKit (Cavaleiro, Bárbaro, Mago, Ladino, Ladino de capuz e 4 esqueletos) e um pet. Quem já tinha um boneco montado no editor antigo ganha um KayKit automático até escolher o seu. A tecla **G** (ou o botão 🙌 no celular) abre os gestos: comemorar, pular, provocar, magia, soco, pegar algo, defender, sentar no chão e deitar. Todo mundo vê.

## Limites
- O chat não fica salvo: quem chega depois só vê as mensagens a partir daí. O mural e a TV ficam salvos.
- O plano grátis do Firebase (Spark) aceita até 100 pessoas conectadas ao mesmo tempo, mais que suficiente pra galera.

## Créditos dos gráficos (licenças livres)
- Árvores, plantas, flores, cogumelos e pedras: **Kenney Nature Kit** (www.kenney.nl), licença CC0.
- Cadeiras, sofá, poltronas do cinema, mesas, estante, luminária, cactos, tapetes e quadros: **KayKit Furniture Bits**, de Kay Lousberg (www.kaylousberg.com), licença CC0.
- Cozinha do café (balcão, cafeteira, micro-ondas), bancos do parque e do Cine Livre, espreguiçadeiras, lixeiras, vasos e cadeira gamer: **Kenney Furniture Kit** (www.kenney.nl), licença CC0.
- Física da sinuca: solver do **APA Pool** (github.com/bryankeeling06-eng/apa-pool), licença MIT, adaptado em `js/sinuca-fisica.js`. Licença em `js/LICENSE-apa-pool.txt`.
- Pets animados (Shiba Inu, Husky, Raposa ruiva, Lobo, Alpaca, Cervo, Galinha, Porco e Ovelha): **Quaternius – Animated Animal Pack e Farm Animals** (quaternius.com), licença CC0. Licenças em `assets/pets/`.
- Blasters do PvP: **Kenney Starter Kit FPS / Blaster Kit**, de Kenney (www.kenney.nl), licença MIT/CC0.
- Potes, tigelas e panelas do café: **KayKit Restaurant Bits**, de Kay Lousberg, licença CC0.
- Personagens, animações e a caneca de café: **KayKit Character Pack: Adventurers** e **KayKit Character Pack: Skeletons**, de Kay Lousberg (www.kaylousberg.com), licença CC0. Convertidos e comprimidos pra web em `assets/kaykit/`.
- Motor 3D: **three.js** (MIT). Efeitos de tela: **pmndrs/postprocessing** (zlib) e **N8AO** (CC0), empacotados em `vendor/three-bundle.js`.

### Móveis e objetos realistas (texturas de verdade)
Modelos convertidos e comprimidos pra web em `assets/real/`:
- **Poly Haven** (polyhaven.com, licença CC0), a partir do espelho em USD `minami110/usd-polyhaven`: cadeira de madeira, mesinhas, aparador, cristaleira, vaso com planta, jarra, panela de cobre, vaso de cerâmica, elefante entalhado, balde, caixote e banca de madeira.
- **Khronos glTF Sample Assets** (github.com/KhronosGroup/glTF-Sample-Assets):
  - CC BY 4.0, por Eric Chadwick: sofá de veludo (Glam Velvet Sofa) e pufe de seda (Specular Silk Pouf).
  - CC BY 4.0, por Eric Chadwick e Sean Thomas: geladeira de bebidas (Commercial Refrigerator).
  - CC0: vaso de flores (Eric Chadwick e Rico Cilliers), xícara (Poly Haven e Eric Chadwick), lampião (sbtron e Frank Galligan), abacate, peixe, garrafa d'água e rádio (Microsoft).

## Todos que já entraram (painel do admin)

No **Painel do admin**, a seção **Todos que já entraram** lista todo mundo que já logou, com busca, quando foi visto e os botões **Renomear**, **Liberar nome**, **Banir/Desbanir** e (só o dono) **Tornar/Tirar admin**. Cada jogador grava o próprio registro em `jogadores/` ao entrar, e o admin também lê `perfis/` pra achar quem entrou antes disso. Pra funcionar, publique o `database.rules.json` de novo na aba **Rules** do Realtime Database.

## Voz em qualquer rede: TURN protegido (Metered + Cloudflare Worker)

Sem TURN, quem está no 4G ou em rede de empresa às vezes fica sem voz e sem tela compartilhada. A franquia grátis da Metered é de 20 GB/mês, então a chave dela **não pode** ficar no site. Quem guarda a chave é um "porteiro" (`turn-worker/worker.js`) que roda grátis na Cloudflare: ele só entrega credencial pra quem está logado no jogo e não está banido, e cada credencial é da pessoa (etiqueta `cw-<uid>`) e morre sozinha em 4 horas.

1. **Metered**: crie a conta grátis em https://dashboard.metered.ca/signup. Anote o domínio do app (algo como `seuapp.metered.live`) e copie a **Secret Key** em Dashboard → Developers.
2. **Cloudflare**: crie a conta grátis em https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Create Worker** → dê o nome `cw-turn` → **Deploy** → **Edit code**. Apague tudo, cole o conteúdo de `turn-worker/worker.js` e clique em **Deploy**.
3. No Worker, vá em **Settings → Variables and Secrets** e adicione:
   - `METERED_SECRET_KEY` (tipo **Secret**): a Secret Key da Metered
   - `METERED_DOMAIN`: `seuapp.metered.live`
   - `FIREBASE_PROJECT_ID`: `gym-rats-f893c`
   - `FIREBASE_DB_URL`: `https://gym-rats-f893c-default-rtdb.firebaseio.com`
   - `ALLOWED_ORIGINS`: `https://devtheodorich.github.io`
4. Copie o endereço do Worker (`https://cw-turn.SEU-USUARIO.workers.dev`) e cole em `window.CW_TURN_URL` no `firebase-config.js`.

Pra conferir: abra o jogo, aperte F12 e rode `cwTurnStatus()` no console. Depois de entrar na voz, deve mostrar `ativo: true`.

Se alguém copiar a credencial do navegador pra usar fora do jogo, ela dura no máximo 4 horas. Pra cortar na hora, apague as credenciais com a etiqueta `cw-<uid>` da pessoa no painel da Metered e bana ela no jogo: banido não recebe credencial nova.
