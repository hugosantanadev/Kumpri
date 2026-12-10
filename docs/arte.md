# Kumpri: bíblia de arte

Tudo o que precisa ser desenhado, com tamanho exato em pixels, estilo, poses, físicos e os prompts para gerar rascunhos com IA. Quem desenhar (o Hugo, uma IA ou um artista contratado) segue este arquivo. A visão do jogo está em [game-design.md](game-design.md).

> **Para gerar a arte, siga [prompts-sprites.md](prompts-sprites.md).** É o passo a passo sem desenhar. Este arquivo é a referência completa por trás dele.
>
> **Plano sem desenho à mão (decisão D12, 10/12/2026).** Ele vale por cima do que este arquivo diz:
> - **1 quadro por sprite.** As animações (respirar, piscar, chama, rabo, Zzz) são feitas pelo código do app (T41), não por arquivos com vários quadros.
> - **Os brilhos da noite são feitos pelo código.** Não existem arquivos `_luz.png`.
> - **Os arquivos simples saem de um script** (T47, `npm run simples`): `noite_luz`, `sombra_objeto`, `lombadas`, `zzz` e os tons de pele.
> - **Sem retoque obrigatório.** O script reduz, força a paleta e põe cada imagem na pasta certa. Se o resultado ficar ruim, gere de novo no Gemini.
> - **Cabelos, roupas e itens de cabeça ou acessório** (seção 4.5) ficam para depois da Fase A, na decisão D13.

Situação: **planejado** (10/12/2026). A arte atual ainda é a de texto em `shared/src/game/pixel/art/`. A troca está nas tarefas T40 a T47 do `ORQUESTRACAO.md`.

---

## 1. Direção de arte

**Em uma frase:** pixel art com cara de anime, feita à mão, aconchegante: um quarto que começa vazio e vai ficando bonito conforme a pessoa evolui na vida real.

- **Referência de ideia** (não de desenho): jogos de "montar o quarto e evoluir o personagem", como o Vlogger Go Viral. Pegamos a ideia do quarto como placar do progresso. **Não copiamos** personagem, objeto, paleta nem enquadramento de nenhum jogo, e nunca citamos o nome de um jogo ou de um artista nos prompts.
- **Personagem:** proporção de anime jovem, um pouco "chibi", mas não bebê: cerca de **3,5 cabeças de altura**. Olhos grandes e expressivos, cabelo com volume e mechas, roupa com dobras simples. Tem que parecer desenhado por uma pessoa, não gerado.
- **O que faz parecer "feito por IA"** (e por isso é proibido):
  - pixels de tamanhos diferentes ou borrados (todo pixel é um quadrado inteiro do mesmo tamanho);
  - dezenas de tons quase iguais (só as cores da paleta, seção 2);
  - degradê suave e "brilho" espalhado;
  - ruído e pontilhado sem padrão;
  - contorno preto grosso em tudo;
  - luz vindo de lados diferentes em objetos diferentes;
  - detalhe demais em coisa pequena (um botão de 1 px não precisa de sombra).
- **O que faz parecer profissional:**
  - **contorno seletivo:** 1 px, na cor mais escura do próprio objeto, nunca preto puro, e mais claro do lado da luz;
  - **3 tons por material:** sombra, base e luz, mais 1 brilho só em metal, vidro, olhos e cabelo;
  - **luz sempre de cima à esquerda** (vem da janela);
  - **sombra no chão:** uma elipse achatada, em arquivo separado, com a cor da sombra a 40% de opacidade;
  - **formas legíveis em tamanho pequeno:** se não dá para saber o que é com a imagem em 1×, simplifique.

## 2. Regras técnicas (valem para todo arquivo)

| Regra | Valor |
|---|---|
| Formato | PNG com transparência (RGBA), sem fundo |
| Escala | 1 pixel da arte = 1 pixel do arquivo. Nada de exportar ampliado. O app amplia sozinho, em números inteiros (×3, ×4) |
| Paleta | Uma só para o jogo inteiro. Recomendação: **Resurrect 64** (lospec.com/palette-list/resurrect-64). Decisão D10 no `ORQUESTRACAO.md`. Nenhuma cor fora dela |
| Transparência | Só pixel 100% opaco ou 100% transparente. Exceção: arquivos de luz e de sombra (`*_luz.png`, `*_sombra.png`), que podem ter opacidade |
| Animação | Faixa horizontal com os quadros lado a lado, todos do mesmo tamanho. Ex.: 2 quadros de 48×64 viram um PNG de 96×64 |
| Âncora | Todo objeto "pisa" na última linha do arquivo, e o centro horizontal do arquivo é o centro do objeto. Não deixe linha vazia embaixo |
| Pasta | `shared/assets/pixel/` (criada na T41), com as subpastas da seção 9 |
| Nome | Minúsculas, sem acento, separado por `_`, começando pelo `code` do item no banco. Ex.: `bed_cozy.png`, `hoodie_purple_frente_em_pe_fit.png` |

## 3. O quarto

**Tela:** 256 × 144 px (16:9). A parede vai da linha 0 à 95, e o piso da 96 à 143. A câmera é **frontal, levemente de cima**: vemos a parede do fundo reta e o piso em leve perspectiva, sem paredes laterais. Os móveis encostados na parede tocam o chão na linha **100**.

### 3.1 Base do quarto (arquivos de cenário)

| Arquivo | Tamanho | Descrição |
|---|---|---|
| `room/quarto_base.png` | 256×144 | Quarto vazio: parede lisa em tom pastel (pintura um pouco gasta), rodapé de 3 px, piso de tacos de madeira clara, uma tomada e um interruptor. Sem móveis |
| `room/janela_manha.png` | 56×40 | Janela de duas folhas com moldura branca, céu amarelo-claro de manhã, sol baixo à esquerda |
| `room/janela_tarde.png` | 56×40 | Céu azul, 2 nuvens |
| `room/janela_por_do_sol.png` | 56×40 | Céu laranja e rosa, sol meio escondido no horizonte de prédios |
| `room/janela_noite.png` | 56×40 | Céu azul-escuro, lua crescente, 4 estrelas, janelas acesas nos prédios |
| `room/noite_luz.png` | 256×144 | Camada de escuridão: azul-escuro a 55%, multiplicado por cima do quarto à noite. As luzes (seção 3.5) são desenhadas por cima dela |
| `room/sombra_objeto.png` | 32×6 | Elipse de sombra, reaproveitada embaixo de tudo o que fica no chão |

### 3.2 Onde cada coisa fica (posição sugerida)

`x` é a coluna da esquerda do sprite e `chão` é a linha em que ele pisa. A janela fica na parede, centralizada sobre a mesa (x 132, y 14).

| O quê | x | chão | Largura máxima |
|---|---|---|---|
| Cama | 2 | 100 | 76 |
| Organização (caixas → guarda-roupa) | 80 | 100 | 36 |
| Mesa (+ computador em cima) | 120 | 100 | 76 |
| Estante | 200 | 100 | 54 |
| Prateleira de parede (estante degrau 1) | 204 | 60 | 40 |
| Treino (na frente, à esquerda) | 6 | 140 | 52 |
| Cantinho de paz (na frente, à direita) | 204 | 140 | 48 |
| Tapete (decoração, no meio do piso) | 92 | 138 | 72 |
| Personagem em pé | 104 | 132 | 48 |

O orquestrador ajusta essas posições no `room.ts` (T41) depois de ver a arte junta. O importante para quem desenha é **respeitar a largura máxima**.

### 3.3 Melhorias (trilhas de equipamento)

Cada degrau substitui o anterior. O degrau 0 é o que a pessoa tem no começo. Tamanhos em largura × altura.

| Trilha | Degrau | code | Arquivo | Tamanho | Descrição |
|---|---|---|---|---|---|
| Computador | 0 | (início) | `equipment/computer_0_phone_setup.png` | 36×12 | Celular de pé num suporte barato, com teclado de plástico e mouse ao lado, tudo no chão |
| | 1 | `computer_old_laptop` | `equipment/computer_old_laptop.png` | 26×18 | Notebook grosso e velho, tela pequena e azulada, 2 adesivos na tampa, fita isolante na dobradiça |
| | 2 | `computer_new_laptop` | `equipment/computer_new_laptop.png` | 28×18 | Notebook fino prateado, tela maior com código colorido, apoiado num suporte |
| | 3 | `computer_desktop` | `equipment/computer_desktop.png` | 48×28 | Monitor widescreen, gabinete com lateral de vidro e luz RGB, teclado mecânico, mousepad grande. Tem `_luz.png` (brilho da tela e do RGB à noite) |
| Mesa | 1 | `desk_folding` | `equipment/desk_folding.png` | 44×26 | Mesa dobrável de plástico branco com pernas de metal, e um banquinho redondo |
| | 2 | `desk_simple` | `equipment/desk_simple.png` | 56×28 | Escrivaninha de madeira com uma gaveta, e uma cadeira simples de madeira |
| | 3 | `desk_l_shaped` | `equipment/desk_l_shaped.png` | 76×30 | Mesa em L de madeira escura com gaveteiro, e cadeira de escritório com rodinhas |
| Cama | 0 | (início) | `equipment/bed_0_mattress.png` | 64×12 | Colchão fino direto no chão, lençol amassado, travesseiro murcho |
| | 1 | `bed_single` | `equipment/bed_single.png` | 68×26 | Cama de solteiro de metal simples, lençol liso |
| | 2 | `bed_cozy` | `equipment/bed_cozy.png` | 72×30 | Cama de madeira com edredom grosso, 2 travesseiros e uma manta dobrada no pé |
| | 3 | `bed_headboard` | `equipment/bed_headboard.png` | 76×44 | Cama com cabeceira estofada alta, edredom bonito, almofadas decorativas, criado-mudo pequeno |
| Estante | 0 | (início) | `equipment/bookshelf_0_pile.png` | 14×14 | Pilha torta de 5 livros no chão |
| | 1 | `shelf_wall` | `equipment/shelf_wall.png` | 40×14 | Prateleira de madeira presa na parede com mão-francesa (os livros entram por cima, seção 3.6) |
| | 2 | `bookshelf_wood` | `equipment/bookshelf_wood.png` | 36×60 | Estante de madeira de 4 prateleiras, com alguns livros, uma planta pequena e um porta-retrato |
| | 3 | `bookshelf_double` | `equipment/bookshelf_double.png` | 54×64 | Estante dupla até quase o teto, cheia, com escada de mão encostada |
| Treino | 1 | `gym_dumbbells` | `equipment/gym_dumbbells.png` | 22×8 | Par de halteres no chão, sobre um tapetinho de EVA |
| | 2 | `gym_bench` | `equipment/gym_bench.png` | 46×22 | Banco de supino reto preto, halteres ao lado |
| | 3 | `gym_rack` | `equipment/gym_rack.png` | 52×60 | Rack com barra e anilhas coloridas, banco na frente |
| Cantinho de paz | 1 | `peace_cushion` | `equipment/peace_cushion.png` | 22×8 | Almofada redonda de meditação |
| | 2 | `peace_mat` | `equipment/peace_mat.png` | 40×12 | Tapete de yoga enrolado pela metade, almofada e vela acesa (chama em 2 quadros: `_f1`, `_f2`) |
| | 3 | `peace_corner` | `equipment/peace_corner.png` | 48×36 | Tapete, almofada, 2 vasos de plantas altas, incenso com fumaça (3 quadros) e um varal de luzinhas |
| Organização | 1 | `organizer_boxes` | `equipment/organizer_boxes.png` | 30×22 | 3 caixas de papelão empilhadas, uma aberta com roupa saindo |
| | 2 | `organizer_dresser` | `equipment/organizer_dresser.png` | 36×30 | Cômoda de 3 gavetas, com espelho pequeno e um perfume em cima |
| | 3 | `organizer_wardrobe` | `equipment/organizer_wardrobe.png` | 36×64 | Guarda-roupa de 2 portas, uma entreaberta mostrando cabides |

**Regra da mesa:** o tampo de toda mesa fica a **26 px do chão**. Assim, o personagem sentado e o computador encaixam em qualquer degrau.

### 3.4 Decoração (sem bônus, só estilo)

| code | Tamanho | Onde | Descrição |
|---|---|---|---|
| `mug_coffee` | 8×8 | em cima da mesa | Caneca branca com estampa simples e fumacinha |
| `plant_small` | 16×24 | chão | Vaso de barro com costela-de-adão pequena |
| `poster_space` | 24×32 | parede | Pôster de planeta e foguete, cantos com fita crepe |
| `lamp_desk` | 12×18 | em cima da mesa | Luminária articulada. Tem `_luz.png` (cone de luz amarela, só à noite) |
| `rug_round` | 72×14 | piso (achatado) | Tapete redondo visto em perspectiva (vira elipse), com padrão simples |
| `beanbag_purple` | 30×22 | chão | Pufe roxo amassado |
| `neon_sign` | 44×16 | parede | Placa de neon com um raio. Tem `_luz.png` (brilho rosa e ciano) |
| `chair_gamer` | 24×38 | na frente da mesa | Cadeira gamer preta e vermelha. Substitui a cadeira da mesa |
| `aquarium_small` | 24×18 | em cima da organização | Aquário com 2 peixes (2 quadros) e bolhas |
| `pet_cat` | 20×14 | chão | Gato malhado sentado (2 quadros: rabo mexendo) e `_dormindo` (enrolado) |
| `pet_dog` | 28×18 | chão | Cachorro caramelo deitado (2 quadros: rabo) e `_dormindo` |
| `school_backpack` | 16×18 | chão | Mochila nova com chaveiro (época: volta às aulas) |
| `carnival_garland` | 72×18 | parede | Varal de bandeirinhas e serpentina (época: carnaval) |
| `pumpkin_lantern` | 16×16 | chão | Abóbora sorrindo. Tem `_luz.png` (época: Halloween) |
| `xmas_tree` | 30×48 | chão | Árvore pequena com pisca-pisca (2 quadros) e estrela (época: Natal) |
| (café pronto) | 8×14 | chão, ao lado do personagem | Copo de viagem com tampa e vapor (2 quadros) |

### 3.5 Dia, noite e sono

- **4 períodos:** o quarto muda só pela janela, mais a camada `noite_luz` quando é noite.
- **Luzes à noite:** luminária, neon, tela do computador, aquário, abóbora e pisca-pisca ganham o seu `_luz.png` por cima da escuridão. Uma luz é uma mancha suave na cor da fonte, com no máximo 3 níveis de opacidade (60%, 35%, 15%), sem degradê contínuo.
- **Hora de dormir** (padrão 22:00; regra em [game-design.md](game-design.md), seção 8): todas as luzes apagam, menos o neon a 30%. O personagem aparece na pose **Dormindo**, deitado na cama do degrau atual. No colchão do chão, ele fica no chão.
- **Alarme:** no horário do alarme a janela já está em "manhã", e o personagem toca a pose **Acordando** uma vez e depois fica em pé.

### 3.6 Livros lidos

Cada livro terminado vira uma lombada na prateleira de livros lidos: **3×12 px** cada, cores variadas da paleta, com alguns livros um pouco mais altos (3×13) ou deitados. A prateleira (`room/prateleira_lidos.png`, 60×14) cabe 18 lombadas. Arquivo das lombadas: `room/lombadas.png`, uma faixa de 8 lombadas diferentes que o código sorteia.

## 4. O personagem

### 4.1 Tela e proporções

- **Tela de cada quadro:** 48 × 64 px. O personagem em pé ocupa ~56 px de altura (os pés na linha 63, o topo do cabelo na linha ~7). As 7 linhas de cima ficam livres para chapéu, coroa e o "Zzz".
- **Âncora:** o meio dos pés fica na coluna 24, linha 63.
- **Cabeça:** 18×18 px, entre as linhas 7 e 24. **A cabeça é idêntica em todos os físicos e em todas as poses de frente**: assim, chapéu, fone, óculos e coroa servem para todos.
- **Olhos de anime:** cada um com 3 px de largura e 4 de altura, separados por 4 px. Íris na cor do olho, pupila escura e 1 px de brilho branco no alto à esquerda. Sobrancelha de 3 px. Boca de 2 a 3 px, que muda com a expressão.
- **Pele:** 4 tons (escolha no perfil, T44): clara, média, morena e negra. Cada tom tem 3 cores: sombra, base e luz. Desenhe o corpo **uma vez** e troque as cores pelo código.
- **Cabelo:** camada própria, em 2 partes: `cabelo_topo` (some quando há chapéu) e `cabelo_lados` (sempre aparece). Para começar: 4 estilos (curto bagunçado, liso com franja, cacheado, preso) e 6 cores por troca de paleta.

### 4.2 Físicos (evoluem com a Força)

O físico vem do nível de Força (academia) e **nunca regride**. A altura, a cabeça e as pernas são iguais em todos; mudam ombro, braço, peito e postura. Medidas da vista de frente, em pé:

| Físico | Força | Ombro a ombro | Braço | Pescoço | Cintura | O que mostra |
|---|---|---|---|---|---|---|
| Magrinho (`slim`) | 1–2 | 14 px | 3 px | 4 px | 11 px | Postura levemente curvada (cabeça 1 px à frente), peito reto, roupa sobrando um pouco |
| Em forma (`fit`) | 3–5 | 16 px | 4 px | 4 px | 12 px | Postura reta, corpo normal |
| Atlético (`athletic`) | 6–9 | 18 px | 5 px | 5 px | 12 px | Ombro arredondado, 1 px de luz no bíceps, linha de sombra no peitoral, trapézio de 1 px |
| Forte (`strong`) | 10+ | 21 px | 6 px | 6 px | 13 px | Ombro largo, bíceps e antebraço marcados, peitoral e trapézio de 2 px. Na pose Treinando, o abdômen aparece |

A diferença tem que ser **visível em tamanho normal**. Teste: os 4 lado a lado em 1×, e dá para ordenar do mais fraco ao mais forte sem pensar.

### 4.3 Poses

| Pose | Quando aparece | Quadros | Físicos | Roupa da loja |
|---|---|---|---|---|
| `frente_em_pe` | Parado (IDLE), comemorações | 2 (respiração) + 1 piscando | 4 | sim |
| `chao_celular` | Começo do jogo: sentado no chão, de pernas cruzadas, mexendo no celular (sem mesa ainda) | 2 (polegar) | 4 | sim |
| `costas_mesa` | Estudando ou no computador, sentado à mesa, visto de costas | 2 (digitando) | 4 | sim (vista de costas) |
| `lendo` | Lendo, sentado de pernas cruzadas com livro aberto | 2 (virando a página) | 4 | sim (reusa `chao_celular` sem o celular) |
| `treinando` | Concluiu uma tarefa de Exercício: rosca com halter | 4 | 4 | **não**: roupa de treino fixa (regata cinza e short preto), para mostrar o músculo |
| `meditando` | Cantinho de paz: pernas cruzadas, mãos nos joelhos, olhos fechados | 2 | 4 | sim (reusa `chao_celular`) |
| `dormindo` | Entre a hora de dormir e o alarme: deitado, coberto até o peito | 2 (respiração) + "Zzz" (`zzz.png`, 12×10, 3 quadros) | 1 | não (só a cabeça aparece) |
| `acordando` | No alarme: sentado na cama, espreguiça e levanta | 4, toca uma vez | 4 | não (pijama fixo: camiseta larga cinza) |
| `comemorando` | Subiu de nível, elo ou cargo: pulo com braço para cima | 3 | 4 | sim (reusa `frente_em_pe`) |

Nome do arquivo do corpo: `character/body/{pose}_{fisico}.png`, por exemplo `character/body/frente_em_pe_athletic.png` (uma faixa com os quadros).

### 4.4 Ordem das camadas (de trás para a frente)

1. capa (só `rank_master_cape`, atrás do corpo)
2. corpo (pele, rosto e roupa de baixo)
3. roupa padrão (camiseta azul lisa, calça jeans escura e tênis cinza) ou a roupa da loja (OUTFIT)
4. acessório (cachecol, corrente, óculos)
5. `cabelo_lados`
6. `cabelo_topo` (some se houver item de cabeça)
7. item de cabeça (HEAD)
8. efeitos (brilho da coroa, "Zzz")

### 4.5 Roupas e itens (recompensas da loja e do elo)

- **Roupa (OUTFIT)** muda com o físico, então cada uma precisa de **12 arquivos**: 4 físicos × 3 poses (`frente_em_pe`, `chao_celular` e `costas_mesa`). Nome: `character/outfit/{code}_{pose}_{fisico}.png`.
- **Cabeça (HEAD) e acessório (ACCESSORY)** não mudam com o físico: **2 arquivos** cada, um de frente e um de costas. Nome: `character/head/{code}_frente.png` e `character/head/{code}_costas.png` (o mesmo vale para `accessory/`).

| Slot | code | Origem | Descrição |
|---|---|---|---|
| HEAD | `cap_red` | loja | Boné vermelho, aba curva para a frente, logo branco pequeno |
| HEAD | `headphones_basic` | loja | Fone grande cinza com arco por cima do cabelo |
| HEAD | `rank_bronze_headband` | elo Bronze | Faixa esportiva cor de bronze na testa, com as pontas soltas atrás |
| HEAD | `rank_platinum_visor` | elo Platina | Viseira futurista translúcida em ciano claro, com borda platina |
| HEAD | `rank_legend_crown` | elo Lenda | Coroa pequena dourada com gema roxa; brilho em 2 quadros |
| OUTFIT | `tshirt_stripes` | loja | Camiseta listrada azul-marinho e branca |
| OUTFIT | `hoodie_purple` | loja | Moletom roxo com capuz caído e bolso canguru |
| OUTFIT | `rank_silver_jacket` | elo Prata | Jaqueta de time prateada com zíper e gola alta |
| OUTFIT | `rank_diamond_armor` | elo Diamante | Armadura leve de cristal azul-diamante estilo anime, ombreiras e peitoral facetado |
| ACCESSORY | `scarf_knit` | loja | Cachecol de tricô mostarda com franjas |
| ACCESSORY | `glasses_round` | loja | Óculos redondos de aro fino escuro |
| ACCESSORY | `rank_gold_chain` | elo Ouro | Corrente dourada com pingente de estrela |
| ACCESSORY | `rank_master_cape` | elo Mestre | Capa vinho com borda dourada, atrás do corpo; 2 quadros ao vento |

## 5. Outras recompensas e telas

| O quê | Arquivo | Tamanho | Descrição |
|---|---|---|---|
| Baú de madeira, fechado e aberto | `ui/chest_wood_fechado.png`, `_aberto` | 24×20 | Baú de madeira com ferragens de ferro |
| Baú de prata | `ui/chest_silver_*` | 24×20 | Prata com detalhes em ciano |
| Baú de ouro | `ui/chest_gold_*` | 24×20 | Dourado com detalhes em branco |
| Baú lendário | `ui/chest_legendary_*` | 24×20 | Roxo com runas e brilho; o aberto solta faíscas (3 quadros) |
| Abrindo o baú | `ui/chest_{nivel}_abrindo.png` | 24×20 × 4 quadros | Tampa abrindo com luz saindo |
| Ícones | `ui/icon_{coin,flame,gem,star,shield}.png` | 16×16 | Moeda, chama da sequência, gema, estrela de XP e escudo do protetor |
| Mascote | `brand/mascote.png` | 32×32 | O personagem base, rosto de frente sorrindo (ícone do app e splash) |

**Para depois (Fase C):**
- **Saída da noite:** cenas de 256×144 dos 8 destinos (biblioteca, academia, livraria, parque, terraço, escritório, mercado, praça).
- **Carreira:** um objeto na parede por cargo (crachá de estagiário, diploma, quadro de "funcionário do mês"…), de 16×12. Depende da decisão D11.

## 6. Ordem para desenhar (do mais importante ao menos)

1. **Fase A, a primeira impressão:** `quarto_base`, as 4 janelas, `noite_luz`. O personagem em `frente_em_pe`, `chao_celular` e `dormindo`, nos 4 físicos. Os degraus 0 (colchão, celular e pilha de livros) e o degrau 1 de cada trilha. **Só troque a arte no app quando a Fase A inteira estiver pronta**: misturar o estilo novo com o antigo fica pior do que manter o antigo.
2. **Fase B, as recompensas:** degraus 2 e 3, decoração, `costas_mesa`, `lendo`, `treinando`, `meditando`, `acordando`, `comemorando`, roupas e itens de elo, baús e ícones.
3. **Fase C, o capricho:** animações extras, itens de época, pets, cenas de saída da noite e objetos de carreira.

## 7. Como gerar com IA (Gemini) sem parecer IA

**Deep Research serve para pesquisar, não para desenhar.** Use-o para achar referências, paletas e tutoriais (prompt na seção 7.1). Para gerar as imagens, use o gerador de imagens do Gemini (prompts nas seções 7.2 e 7.3).

O caminho de cada sprite:
1. Gere 4 a 8 opções com o prompt do item e escolha 1.
2. Passe a imagem no script de limpeza (T46). Ele acha a grade, reduz para o tamanho exato da tabela, força a paleta e apaga o fundo magenta.
3. Ajuste à mão no LibreSprite ou no Aseprite, seguindo a seção 1: contorno, 3 tons e luz de cima à esquerda.
4. Confira com a lista da seção 8 e salve na pasta certa.

Sobre o personagem: a IA quase nunca mantém o mesmo rosto entre poses. Faça assim:
- Gere e limpe **primeiro o corpo base `frente_em_pe_fit`** até ficar perfeito.
- Depois, **anexe essa imagem em todo prompt** de pose e roupa, com "use the attached character as the exact reference".
- Se mesmo assim o rosto variar, desenhe as outras poses à mão por cima da base. Ou contrate um pixel artist só para o personagem, que é onde a qualidade mais aparece; móveis e objetos a IA resolve bem.

### 7.1 Prompt para o Deep Research (referências)

```
Quero referências para a direção de arte de um jogo mobile de pixel art (quarto do personagem que evolui com hábitos reais). Pesquise e organize:
1. Exemplos de pixel art de quartos aconchegantes em vista frontal levemente de cima, com personagem de proporção anime (cerca de 3,5 cabeças), feitos por artistas humanos. Para cada um: link, autor, o que ele faz bem (luz, contorno, paleta, leitura em tamanho pequeno).
2. Paletas do Lospec boas para esse estilo (quente, aconchegante, com tons de pele variados), comparando Resurrect 64, Endesga 64, Apollo e outras 2 que você achar. Mostre as cores e explique os prós e contras.
3. Tutoriais de: contorno seletivo (sel-out), sombreamento em 3 tons, olhos de anime em pixel art pequeno, músculos em sprites pequenos e evolução de físico.
4. Tamanhos usados em jogos comerciais para personagens entre 32 e 64 px de altura, e como eles resolvem roupas em camadas.
5. Regras de uso comercial das imagens geradas pelo Gemini e cuidados para não copiar estilo protegido.
Não inclua arte de jogos famosos como algo a copiar: quero princípios e técnicas.
```

### 7.2 Prompt-mestre (vai no começo de todo pedido de imagem)

Escreva em inglês, porque o gerador entende melhor:

```
Hand-crafted pixel art game asset, cozy anime-inspired style, made by a professional pixel artist.
Strict rules: a visible square pixel grid with every pixel the same size, a limited palette of about 16 colors in this image, flat colors with 3-tone cel shading (shadow, base, light) and a single highlight, light coming from the top-left, a 1-pixel selective outline in a darker shade of each object's own color (no pure black outline), no gradients, no blur, no anti-aliasing, no noise, no dithering, no text, no watermark.
Front view with a slight top-down angle. A single object, centered, with empty space around it, on a flat solid magenta background (#FF00FF) with no shadow on the background.
```

### 7.3 Modelos de prompt por tipo

**Móvel ou objeto** (troque o que está entre `< >` pelo texto da tabela):
```
<prompt-mestre>
Subject: <descrição da tabela, em inglês>. It must read clearly at a final size of <largura>x<altura> pixels, so keep shapes simple and bold. Draw it as if each final pixel is an 8x8 block.
```
Exemplo para a `bed_cozy`: "Subject: a wooden single bed with a thick puffy duvet, two pillows and a folded blanket at the foot. It must read clearly at a final size of 72x30 pixels…".

**Personagem base** (uma vez só):
```
<prompt-mestre>
Subject: full-body young adult character, anime-inspired proportions (about 3.5 heads tall), standing relaxed, facing the viewer. Big expressive eyes with one white highlight, messy short brown hair with clear locks, plain light-blue t-shirt, dark jeans, grey sneakers. Average build. Friendly, slightly shy expression. Final size 48x64 pixels, so the head is about 18x18 pixels.
```

**Físico** (anexe a base aprovada):
```
<prompt-mestre>
Use the attached character as the exact reference: same face, hair, height, head size and clothes. Change ONLY the body build to: <magrinho: "skinny, narrow shoulders, thin arms, slightly hunched posture" | atlético: "athletic, rounded shoulders, defined arms, visible chest line" | forte: "strong and muscular, broad shoulders, big defined arms, thick neck, still the same height">.
```

**Pose** (anexe a base aprovada do mesmo físico):
```
<prompt-mestre>
Use the attached character as the exact reference (same face, hair, build and clothes). New pose: <descrição da pose da seção 4.3, em inglês>. Same scale: final frame 48x64 pixels, feet at the bottom edge.
```

**Roupa ou item** (anexe a base no físico e na pose certos):
```
<prompt-mestre>
Use the attached character as the exact reference (same face, body, pose and scale). Dress them in: <descrição da tabela 4.5, em inglês>. Keep everything else identical.
```
Depois de limpar, **recorte só a roupa ou o item** numa camada própria, porque o app empilha as camadas.

**Janela e céu:**
```
<prompt-mestre>
Subject: a two-pane window with a white frame seen from inside a bedroom, showing <morning sky with a low sun | blue afternoon sky with two clouds | orange and pink sunset over city rooftops | dark blue night sky with a crescent moon, a few stars and lit windows in distant buildings>. Final size 56x40 pixels.
```

## 8. Lista de conferência (cada arquivo)

- [ ] Tamanho exato da tabela, sem linha vazia embaixo.
- [ ] Fundo transparente, sem nenhum pixel magenta sobrando.
- [ ] Só cores da paleta e só pixel 100% opaco (fora os arquivos `_luz` e `_sombra`).
- [ ] Contorno de 1 px na cor escura do objeto, sem preto puro em volta de tudo.
- [ ] Luz de cima à esquerda, 3 tons por material.
- [ ] Em 1× (tamanho real), dá para saber o que é.
- [ ] Ao lado de 2 outros itens já aprovados, parece do mesmo jogo.
- [ ] Personagem: a cabeça cai exatamente nas linhas 7 a 24, e os pés na linha 63.
- [ ] Nome e pasta seguem a seção 9.

## 9. Pastas e quantidade de arquivos

```
shared/assets/pixel/
├── room/          quarto_base, janelas (4), noite_luz, sombra_objeto, prateleira_lidos, lombadas
├── equipment/     24 arquivos (3 degraus 0 + 21 degraus de 1 a 3), mais os _luz
├── decor/         16 arquivos, mais animações e _luz
├── character/
│   ├── body/      9 poses × 4 físicos (dormindo: 1)  ≈ 33 faixas
│   ├── skin/      paleta dos 4 tons (um .png de 3×4 px com as cores)
│   ├── hair/      4 estilos × 2 partes × 3 vistas
│   ├── outfit/    4 roupas × 12  = 48
│   ├── head/      5 itens × 2    = 10
│   └── accessory/ 4 itens × 2    = 8
├── ui/            baús (4 níveis × 3), ícones (5)
└── brand/         mascote
```

São cerca de **190 arquivos** no total, e a Fase A são uns **30**. Desenhar tudo é um projeto de semanas: comece pela Fase A e troque a arte no app quando ela estiver pronta.
