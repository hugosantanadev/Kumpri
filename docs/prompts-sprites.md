# Kumpri: como gerar todos os sprites sem desenhar

Você não precisa desenhar nada. O caminho é sempre o mesmo:

1. Copie um prompt deste arquivo e cole no Gemini.
2. Baixe a imagem de que gostou.
3. Salve com **o nome que está no título do item**, na pasta `tools\pixelize\entrada\`.
4. Quando quiser, rode um comando que transforma todas as imagens em pixel art no tamanho certo e coloca cada uma na pasta do app.

Os tamanhos, as pastas e a paleta ficam no script (`tools/pixelize/sprites.json`). Você não digita nenhum número.

> **Antes de usar:** a tarefa T47 (o script que processa tudo de uma vez) precisa estar pronta. Veja no `ORQUESTRACAO.md`.

---

## Passo 0: preparar (uma vez só)

No PowerShell:

```powershell
cd "D:\Projetos Pessoais\kumpri\tools\pixelize"
```
```powershell
npm install
```
```powershell
npm run simples
```

O `npm run simples` já cria 5 arquivos que não precisam de IA: a escuridão da noite, a sombra no chão, as lombadas dos livros, o "Zzz" e os tons de pele.

## O ciclo de cada imagem

1. Abra o Gemini e cole o prompt do item.
2. Se nenhuma das imagens ficou boa, peça de novo. **Não tente consertar a imagem.** Gerar outra é mais rápido.
3. Baixe a imagem (PNG ou JPG, tanto faz).
4. Renomeie para o nome do item, por exemplo `bed_cozy.png`, e salve em `tools\pixelize\entrada\`.

Quando tiver várias salvas, rode:

```powershell
npm run tudo
```

Para cada imagem, ele mostra:
- `OK`: deu certo, e o arquivo já está na pasta do app;
- `ERRO`: a imagem não serviu. Gere outra e salve com o mesmo nome;
- `IGNORADO`: o nome do arquivo está errado. Confira com o título do item.

No fim, ele diz quantas imagens estão prontas e quantas ainda faltam. Pode rodar quantas vezes quiser: ele refaz tudo o que estiver na pasta.

## Para a imagem sair boa

- **Uma coisa por imagem.** Se o Gemini colocar duas camas, peça de novo.
- **O fundo tem que ser magenta liso** (aquele rosa-roxo forte). Se vier outro fundo, responda no Gemini: `Make the background a flat solid magenta (#FF00FF).`
- **O objeto inteiro aparecendo**, sem pedaço cortado na borda.
- **Formas simples ficam melhores.** Na pixel art final, a cama tem só 72 pixels de largura e os detalhes pequenos somem.
- **Estilo igual em tudo:** gere os móveis na mesma conversa do Gemini, um atrás do outro. Ele tende a manter o estilo.

---

## Ordem

Comece pela **Fase A** (uns 25 arquivos). Com ela pronta, a arte nova já pode entrar no app. As Fases B e C vêm depois, sem pressa.

1. **Fase A:** A1 a A4 (personagem), depois A5 a A9 (quarto), depois A10 a A19 (móveis do começo).
2. **Fase B:** o resto do personagem, os móveis melhores, a decoração, os baús e os ícones.
3. **Fase C:** os itens de época e os pets.

---

# FASE A

## Personagem

Faça **primeiro** o A1. Ele é a "base", e todo o resto do personagem usa ela como referência.

### A1. `frente_em_pe_fit`
```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single character, full body visible from head to feet, centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
A young adult with anime proportions, about 3.5 heads tall. Standing straight, facing the viewer, arms relaxed close to the body. Big expressive eyes, small smile, messy short brown hair. Light blue t-shirt, dark blue jeans, grey sneakers. Average body.
```
Quando gostar de uma, **guarde essa imagem do Gemini**: você vai anexá-la nos próximos prompts de personagem.

### A2. `frente_em_pe_slim`
Anexe a imagem do A1 no Gemini e cole:
```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single character, full body visible from head to feet, centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
The same character as the attached image: same face, hair, clothes, height and pose. Only change the body: very skinny, narrow shoulders, thin arms, slightly hunched.
```

### A3. `frente_em_pe_athletic`
Anexe a imagem do A1 e cole:
```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single character, full body visible from head to feet, centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
The same character as the attached image: same face, hair, clothes, height and pose. Only change the body: athletic, wider shoulders, toned arms, standing tall.
```

### A4. `frente_em_pe_strong`
Anexe a imagem do A1 e cole:
```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single character, full body visible from head to feet, centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
The same character as the attached image: same face, hair, clothes, height and pose. Only change the body: strong and muscular, broad shoulders, big arms, thick neck. Same height.
```

### A4b. Sentado no chão com o celular (4 arquivos)
Faça 4 vezes, uma para cada físico. Em cada uma, anexe a imagem **em pé daquele físico** (A1, A2, A3 ou A4) e salve com o nome da tabela.

| Anexe | Salve como |
|---|---|
| A2 | `chao_celular_slim` |
| A1 | `chao_celular_fit` |
| A3 | `chao_celular_athletic` |
| A4 | `chao_celular_strong` |

```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single character, whole body visible, centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
The same character as the attached image: same face, hair, clothes and body. Now sitting cross-legged on the floor, facing the viewer, looking down at a phone held in both hands.
```

### A4c. `dormindo_fit`
Anexe a imagem do A1 e cole:
```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. Centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
The same character as the attached image, asleep: lying on their back, seen from the side, head on a white pillow, eyes closed, covered by a blue blanket up to the chest. Only the pillow, the head and the blanket. No bed.
```

## Quarto

### A5. `quarto_base`
Este é o único prompt **sem** fundo magenta: a imagem é o próprio fundo.
```
Pixel art game background with big chunky square pixels. Cozy anime style, simple flat colors with soft cel shading, light from the top left. No text.
An EMPTY small bedroom seen straight from the front. Only the back wall is visible, with no side walls. The wall fills the top two thirds of the image, painted a soft pastel color. A light wooden floor fills the bottom third. A thin baseboard between them, one power outlet on the wall. No furniture, no window, no people. Wide 16:9 image.
```

### A6 a A9. Janelas
Mesmo prompt para as 4. Troque só o final, conforme a tabela.

| Salve como | Troque o final por |
|---|---|
| `janela_manha` | `showing a pale yellow morning sky with a low sun.` |
| `janela_tarde` | `showing a clear blue sky with two small clouds.` |
| `janela_por_do_sol` | `showing an orange and pink sunset over city rooftops.` |
| `janela_noite` | `showing a dark blue night sky with a crescent moon and a few stars.` |

```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view. Plain solid magenta background (#FF00FF), no shadow, no text.
A small bedroom window with a white wooden frame and two glass panes, seen from inside, showing a pale yellow morning sky with a low sun.
```

## Móveis do começo

Todos usam o mesmo começo de prompt. Ele já está dentro de cada bloco: é só copiar o bloco inteiro.

### A10. `bed_0_mattress`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A thin single mattress lying on the floor, seen from the side, with a wrinkled white sheet and one flat pillow. Long and low.
```

### A11. `bed_single`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A simple single bed with a thin black metal frame, seen from the side, with a plain light blue sheet and one pillow. Long and low.
```

### A12. `computer_0_phone_setup`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A smartphone standing on a small black stand, with a cheap white keyboard and a small mouse next to it, all in one row. Wide and low.
```

### A13. `computer_old_laptop`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
An old, thick, open grey laptop with a small blue screen and two colorful stickers.
```

### A14. `desk_folding`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A small white plastic folding table with thin metal legs, nothing on top, and a small round stool in front of it.
```

### A15. `bookshelf_0_pile`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A small crooked pile of five books, each a different bright color.
```

### A16. `shelf_wall`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
An empty wooden wall shelf: one plank held by two small wooden brackets. Nothing on it.
```

### A17. `gym_dumbbells`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
Two small black dumbbells lying side by side on a thin green exercise mat. Wide and low.
```

### A18. `peace_cushion`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A round purple meditation cushion on the floor. Wide and low.
```

### A19. `organizer_boxes`
```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
Three brown cardboard boxes stacked, the top one open with a red shirt hanging out.
```

**Fase A pronta.** Rode `npm run tudo` e avise o orquestrador. A T41 coloca a arte no app.

---

# FASE B

## Personagem: outras poses (28 arquivos)

Cada pose é feita 4 vezes, uma por físico. Anexe sempre a imagem **em pé do mesmo físico** e salve como `pose_físico`. Exemplo: `lendo_slim` (anexando o A2), `lendo_fit` (anexando o A1), `lendo_athletic` (A3) e `lendo_strong` (A4).

Começo de todos (cole antes da frase da pose):
```
Pixel art game character with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single character, whole body visible, centered. Plain solid magenta background (#FF00FF), no shadow, no floor, no text.
The same character as the attached image: same face, hair, clothes and body.
```

| Nome (antes de `_físico`) | Frase da pose |
|---|---|
| `costas_mesa` | `Now seen from BEHIND, sitting, arms forward as if typing on a keyboard. Do not draw the chair or the desk.` |
| `lendo` | `Now sitting cross-legged on the floor, facing the viewer, reading an open book held in both hands.` |
| `treinando` | `Now standing, wearing a grey tank top and black shorts, lifting a dumbbell with the right arm bent. Arms close to the body.` |
| `meditando` | `Now sitting cross-legged on the floor, facing the viewer, hands on the knees, eyes closed, calm smile.` |
| `acordando` | `Now sitting with the legs straight forward, wearing a loose grey t-shirt, stretching both arms up, sleepy face. No bed.` |
| `comemorando` | `Now standing, facing the viewer, one fist raised above the head, big happy smile.` |

Se der `ERRO ... não cabe` no `npm run tudo`, gere de novo pedindo os braços mais junto ao corpo.

## Móveis melhores

Mesmo começo dos móveis da Fase A. Copie o bloco abaixo e troque só a última linha pela da tabela.

```
Pixel art game sprite with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. One single object, whole object visible, centered, front view slightly from above. Plain solid magenta background (#FF00FF), no shadow on the background, no floor, no text.
A wooden single bed seen from the side, with a thick white duvet, two pillows and a folded blanket at the foot. Long and low.
```

| Salve como | Última linha |
|---|---|
| `bed_cozy` | `A wooden single bed seen from the side, with a thick white duvet, two pillows and a folded blanket at the foot. Long and low.` |
| `bed_headboard` | `A bed seen from the side with a tall soft headboard, a nice blue duvet and two cushions. Long.` |
| `computer_new_laptop` | `A thin silver laptop, open, on a small stand, the screen showing colorful lines of code.` |
| `computer_desktop` | `A computer setup: a wide monitor, a PC tower with colorful lights, a keyboard and a mouse.` |
| `desk_simple` | `A simple wooden desk with one drawer, nothing on top, and a wooden chair in front of it.` |
| `desk_l_shaped` | `A large dark wooden desk with drawers, nothing on top, and a black office chair with wheels in front of it. Wide.` |
| `bookshelf_wood` | `A tall wooden bookcase with four shelves, some books and a small plant. Tall and narrow.` |
| `bookshelf_double` | `A wide, tall wooden bookcase completely full of colorful books.` |
| `gym_bench` | `A black flat weight bench seen from the side, with two dumbbells on the floor next to it.` |
| `gym_rack` | `A home gym squat rack with a barbell and colorful weight plates.` |
| `peace_mat` | `A half rolled-up purple yoga mat with a small lit candle next to it. Wide and low.` |
| `peace_corner` | `A meditation corner: a yoga mat, a round cushion and two tall potted plants.` |
| `organizer_dresser` | `A wooden chest of three drawers with a small mirror on top.` |
| `organizer_wardrobe` | `A tall two-door wooden wardrobe, doors closed. Tall and narrow.` |
| `prateleira_lidos` | `An empty long wooden wall shelf: one plank held by two small brackets. Nothing on it.` |

## Decoração

Mesmo bloco dos móveis, trocando a última linha.

| Salve como | Última linha |
|---|---|
| `mug_coffee` | `A white coffee mug with a little steam.` |
| `plant_small` | `A small terracotta pot with a small green monstera plant.` |
| `poster_space` | `A wall poster of a planet and a rocket, flat, seen straight from the front.` |
| `lamp_desk` | `A small black desk lamp, seen from the side.` |
| `rug_round` | `A round orange rug lying on the floor, seen from above at an angle so it looks like a flat oval. Wide and very low.` |
| `beanbag_purple` | `A squashed purple beanbag chair.` |
| `neon_sign` | `A wall neon sign shaped like a lightning bolt, pink and cyan tubes, turned off.` |
| `chair_gamer` | `A black and red gaming chair seen from behind.` |
| `aquarium_small` | `A small glass fish tank with two orange fish.` |

## Baús e ícones

Mesmo bloco dos móveis, trocando a última linha.

| Salve como | Última linha |
|---|---|
| `chest_wood_fechado` | `A closed wooden treasure chest with iron corners.` |
| `chest_wood_aberto` | `An open wooden treasure chest with iron corners, soft light coming out.` |
| `chest_silver_fechado` | `A closed silver treasure chest with cyan details.` |
| `chest_silver_aberto` | `An open silver treasure chest with cyan details, soft light coming out.` |
| `chest_gold_fechado` | `A closed golden treasure chest with white details.` |
| `chest_gold_aberto` | `An open golden treasure chest with white details, soft light coming out.` |
| `chest_legendary_fechado` | `A closed purple treasure chest with glowing runes.` |
| `chest_legendary_aberto` | `An open purple treasure chest with glowing runes, sparkles coming out.` |
| `icon_coin` | `A single gold coin, front view. Very simple.` |
| `icon_flame` | `A single orange flame. Very simple.` |
| `icon_gem` | `A single cut blue gem. Very simple.` |
| `icon_star` | `A single yellow star. Very simple.` |
| `icon_shield` | `A single blue shield. Very simple.` |

## Mascote: `mascote`
Anexe a imagem do A1 e cole:
```
Pixel art game icon with big chunky square pixels and a clean dark outline. Cozy anime style, simple flat colors with soft cel shading, light from the top left. Centered. Plain solid magenta background (#FF00FF), no shadow, no text.
The same character as the attached image, only the head and shoulders, facing the viewer with a warm smile.
```

---

# FASE C

Mesmo bloco dos móveis, trocando a última linha.

| Salve como | Última linha |
|---|---|
| `pet_cat` | `A tabby cat sitting, seen from the side.` |
| `pet_cat_dormindo` | `A tabby cat curled up asleep.` |
| `pet_dog` | `A caramel-colored dog lying down, seen from the side.` |
| `pet_dog_dormindo` | `A caramel-colored dog curled up asleep.` |
| `school_backpack` | `A new blue school backpack.` |
| `carnival_garland` | `A string of colorful triangle party flags, hanging flat. Wide and low.` |
| `pumpkin_lantern` | `A carved smiling pumpkin.` |
| `xmas_tree` | `A small christmas tree with colorful lights and a star on top.` |
| `coffee_ready` | `A takeaway coffee cup with a lid and a little steam.` |

---

## O que ainda não está aqui (de propósito)

- **Cabelos diferentes, roupas da loja, chapéus e acessórios:** eles vão em camadas por cima do personagem e precisam encaixar pixel por pixel, o que é difícil sem desenhar. A decisão de como fazer (D13 no `ORQUESTRACAO.md`) fica para depois da Fase A.
- **Animações e brilhos da noite:** não precisam de imagem. O app faz pelo código (T41).
