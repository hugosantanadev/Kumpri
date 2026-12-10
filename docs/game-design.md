# Kumpri: documento de design do jogo

O Kumpri é um app de produtividade com cara de jogo. Este documento descreve o jogo que fica em volta das tarefas: o que a pessoa vê, o que ela ganha e por que volta no dia seguinte. As regras de negócio e a arquitetura estão em [architecture.md](architecture.md).

## Situação

Feito: quarto como tela inicial com melhorias e decoração, modo noturno (1); metas da semana com "Fazer hoje", opções e cobrança no domingo (1b); corpo pela Força e carreira com salário (2); saída da noite (3); trilhas prontas (4); leitura com estante no quarto e dicas de livro com tag de afiliado opcional (5); categoria em alta, café no quarto, pet por indicação e itens de época (6); tela Hoje reorganizada, sorteio dos dias das metas, desafios de hábito e diário de fotos (7).

Para depois: o escritório como segundo cenário (depois do Júnior), o tutorial opcional e a monetização (plano Pro com teste grátis).

## Referências

- **Vlogger Go Viral** (Tapps Games): o estúdio é a tela principal e o retrato do progresso; o equipamento tem função (melhora o vídeo) e a decoração é estilo; o assunto em alta rende mais; um café voador dá um impulso curto.
- **Finch**: o bichinho cresce em fases conforme a pessoa se cuida; com o dia completo ele sai numa aventura e volta com uma história; jornadas prontas tiram a pessoa da tela vazia; o tom é gentil, nada morre.

**Direção de arte** (decidida pelo Hugo em 10/12/2026): pixel art com cara de anime, feita à mão, bonita e caprichada, como de um artista profissional. Nada de visual genérico ou com cara de IA, e nada copiado do Vlogger Go Viral: pegamos a ideia, não o desenho. Tamanhos, poses, físicos e a lista de tudo o que precisa ser desenhado: [arte.md](arte.md).

O que não copiamos: pagar para avançar (multiplicadores, toque automático, moedas à venda) e moeda por toque. Moeda e XP só vêm de tarefa real; dinheiro compra estilo, nunca progresso. E, ao contrário do Finch, o Kumpri mantém estatísticas fortes.

## O loop

```
tarefa real ──▶ moedas + XP por atributo
                 │
                 ├─▶ melhorias do quarto (bônus) e decoração (estilo)
                 ├─▶ corpo e carreira evoluem
                 └─▶ dia cumprido ──▶ salário + saída da noite (história, presente, dica de livro)
semana ──▶ baú e elo          estação ──▶ eventos com itens que só existem naquela época
```

## 1. O quarto como tela inicial

A tela Hoje abre com o quarto do personagem. Ele é o menu e o placar ao mesmo tempo: quem abre o app vê de cara o quanto já evoluiu.

**Começar do zero.** No primeiro dia o quarto tem um colchão no chão e um celular com teclado e mouse. Mais nada. O personagem começa **sentado no chão, mexendo no celular**; conforme a pessoa evolui, o quarto se enche e ele muda junto (corpo, roupa, o que faz no quarto).

**Melhorias** (equipamento) são trilhas de três degraus. Cada degrau substitui o anterior e rende moedas a mais em toda tarefa concluída da categoria ligada a ele: +1 no primeiro degrau, +2 no segundo, +3 no terceiro. Só dá para comprar o próximo degrau.

| Trilha | Categoria | Degraus |
|---|---|---|
| Computador | Projeto | celular com teclado e mouse (início) → notebook velho → notebook novo → PC completo |
| Mesa | Estudo | chão (início) → mesa dobrável → escrivaninha → escrivaninha em L |
| Cama | Sono | colchão no chão (início) → cama de solteiro → cama aconchegante → cama com cabeceira |
| Estante | Leitura | pilha de livros (início) → prateleira → estante de madeira → estante dupla |
| Treino | Exercício | — → halteres → banco com halteres → rack com barra |
| Cantinho de paz | Espiritualidade | — → almofada → tapete com vela → cantinho com plantas |
| Organização | Casa e Outros | — → caixas → cômoda → guarda-roupa |

**Decoração** (pôster, planta, tapete, neon, aquário, pufe, cadeira, luminária, caneca) não dá bônus: é estilo, e a pessoa escolhe o que vai para o quarto.

**Hora do dia.** A janela mostra o céu do período e, à noite, o quarto escurece e a luminária acende. Na hora de dormir o personagem deita, e no alarme ele acorda (seção 8).

**Visual.** Paleta mais sóbria, com cor viva só nos destaques (moedas, sequência, ação principal), e **modo noturno**: automático (segue o sistema), claro ou escuro, escolhido no perfil.

## 1b. Metas da semana (planejamento flexível)

Exemplo real: três frentes de estudo (faculdade, vibecoding para vender sites, Java para emprego), academia 5x e folga na segunda, que pode receber mais coisas.

- **Dias fixos ou meta da semana.** Ao criar a missão, uma escolha só: dias fixos (com horário) ou "N vezes por semana, eu escolho os dias".
- **Fazer hoje.** A tela Hoje mostra um painel compacto "Metas da semana" (Java 1/3, Academia 2/5) com o botão "Hoje", que põe a meta no dia.
- **Sortear minha semana.** Para a lista não crescer com cada meta, um botão espalha as vezes que faltam em dias livres até domingo (um por dia, sem passar do limite do dia); daí em diante elas aparecem no caderno de cada dia.
- **"Ou" dentro da meta.** Uma meta pode ter opções (Treino: academia ou cardio); ao concluir, a pessoa diz qual fez, e as estatísticas separam por opção.
- **Sequência sem armadilha.** O dia continua sendo cumprido pelas obrigatórias de dia fixo. A meta flexível é cobrada no fim da semana: bateu, ganha bônus; ficou abaixo, perde um pouco de XP, como uma obrigatória perdida. O que passa da meta conta como extra, com recompensa menor.

## Princípios de interface

- **Tela limpa.** Inspirado no jogo, mas sem poluição: pouca informação por cima do quarto, um bloco por assunto, separados por título e linha fina (Hoje, Metas da semana, Desafios do dia).
- **Progresso na frente.** No caderno do dia, o que já foi feito vem primeiro, riscado, com a barra do dia em cima.
- **Cada número no seu lugar.** Elo, sequência, protetores e o baú da semana ficam na aba Ranking; a tela Hoje fica com o que é para fazer.
- **Abas claras:** Hoje, Evolução, Loja, Ranking e Perfil, com o mesmo propósito de sempre.
- **Tutorial** (para depois de começar a vender): um passo a passo opcional na primeira vez, que pode ser pulado.

## 2. Corpo e carreira

**Corpo.** O personagem muda de físico com o nível de Força (academia): magrinho (níveis 1 e 2), em forma (3 a 5), atlético (6 a 9) e forte (10 em diante). O corpo nunca regride; quem sobe e desce é o elo.

**Carreira.** Sobe com o nível de Inteligência (estudo):

| Cargo | Inteligência | Salário por dia cumprido |
|---|---|---|
| Estudante | 1 | — |
| Estagiário | 3 | 3 moedas |
| Júnior | 5 | 6 moedas |
| Pleno | 7 | 10 moedas |
| Sênior | 10 | 15 moedas |

O salário entra na virada do dia, só se o dia foi cumprido: renda passiva que não substitui a tarefa. Cada promoção ganha comemoração. Depois do Júnior, o escritório (um segundo cenário) entra como compra grande.

## 3. Saída da noite

Quando o dia é cumprido, o personagem sai à noite e volta de manhã com uma história e um presente para pegar na tela Hoje. O destino vem do que mais foi feito no dia: academia (Exercício), biblioteca (Estudo), livraria (Leitura), estágio ou trabalho (Projeto), parque (Espiritualidade) e assim por diante. O presente é um punhado de moedas e, às vezes, uma decoração barata ou uma dica de livro.

## 4. Trilhas prontas

No primeiro acesso (e na tela de missões), pacotes que criam as missões sozinhos: Ficar forte, Passar na prova, Ler 12 livros no ano, Dormir melhor, Paz interior. Resolvem a tela vazia do dia 1.

## 5. Livros

- **Leitura atual:** busca do livro (Open Library), página atual e "terminei".
- **Estante que enche:** cada livro terminado vira uma lombada na estante do quarto.
- **Dicas de livro:** uma a cada nível de Sabedoria e nas saídas da noite, pelo assunto do que a pessoa lê e treina. O link de compra pode levar a tag de afiliado (configuração), que é uma das fontes de receita.

O Kindle não tem API pública de progresso de leitura; o registro é feito pela pessoa (página ou porcentagem), com foto opcional.

## 6. Temperos

- **Categoria em alta:** uma categoria por dia rende moedas a mais.
- **Café no quarto:** concluir no horário faz aparecer um café; tocar nele dá um bônus pequeno na próxima tarefa da hora seguinte.
- **Pet por indicação:** quem convida um amigo que cumpre o primeiro dia ganha um gato ou cachorro no quarto.
- **Eventos sazonais:** volta às aulas, Halloween, Natal, Carnaval, com itens que só existem naquela época.

## 7. Hábitos e diário de fotos

- **Desafios de hábito.** Dos três desafios do dia, dois são hábitos simples que a pessoa marca com "Fiz": ficar 15 minutos sem celular, uma pausa em silêncio, ler um versículo, beber água, aprender algo novo, caminhar, anotar uma gratidão. O terceiro continua vindo das tarefas e se cumpre sozinho.
- **Diário de fotos.** Toda foto de prova fica num diário dia a dia (o treino, o estudo, a leitura), para ver a evolução ao longo do tempo. As três últimas aparecem no topo da Evolução.

## 8. Dia, noite e sono (planejado)

Ideia do Hugo (10/12/2026): o quarto vive no relógio da pessoa.

- **Dormir:** às **22:00** (padrão, que a pessoa pode mudar no perfil) as luzes apagam e o personagem deita na cama do degrau atual, ou no colchão do chão no começo do jogo.
- **Acordar:** no **horário do alarme** que a pessoa escolher, a janela mostra a manhã, o personagem se espreguiça e levanta.
- **Entre um e outro:** abrir o app mostra o quarto escuro com ele dormindo. As tarefas continuam funcionando normalmente; o sono é só visual.
- **Com a saída da noite:** se o dia foi cumprido antes da hora de dormir, o personagem sai e o quarto fica vazio, com um bilhete na mesa ("Fui à biblioteca"). Na hora de dormir ele já está de volta na cama, e o presente aparece de manhã, como hoje.
- **Treino:** quando a pessoa conclui uma tarefa de Exercício, o personagem aparece treinando por alguns segundos, com a roupa de treino que mostra o físico (seção 2).

A decisão D9 do `ORQUESTRACAO.md` define se o alarme é só visual ou também toca uma notificação no celular. As tarefas são a T45 e a T45b.

## Monetização (depois)

Freemium com teste do Pro. O grátis tem o loop inteiro; o Pro traz profundidade e estilo (temas de quarto, escritório, roupas exclusivas, histórico longo, temporadas). Afiliados de livros entram pelas dicas. Nunca vender moedas, XP ou dados.
