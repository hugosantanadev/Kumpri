# Kumpri

App de produtividade com cara de jogo, para celular: tarefas da vida real (estudar, ler, treinar, dormir no horário) viram XP, moedas, elo ranqueado e dias seguidos, e o personagem sai de um colchão no chão até um quarto montado em pixel art. O app vai para a Google Play e a App Store; o site só divulga e guarda os textos legais.

Como publicar, passo a passo: [docs/deploy.md](docs/deploy.md). O design do jogo e as ideias guardadas: [docs/game-design.md](docs/game-design.md). A direção de arte e tudo o que precisa ser desenhado: [docs/arte.md](docs/arte.md).

**A ideia em poucas linhas:** o personagem começa sentado no chão de um quarto vazio, mexendo no celular. Cada tarefa real cumprida rende moedas e XP: ele compra coisas para o quarto, fica mais forte conforme treina, sobe de cargo conforme estuda, dorme às 22:00 e acorda no alarme. O quarto é o placar da vida da pessoa, em pixel art com cara de anime feita à mão.

## O que dá para fazer

- **Planejar:** missões com dias fixos e horário, ou **metas da semana** ("Java 3x, eu escolho o dia", com "Fazer hoje"), opções dentro da missão ("Treino: academia ou cardio"), plano da semana atual e da próxima, extras e **trilhas prontas** para começar (Ficar forte, Passar na prova, Ler 12 livros…).
- **Cumprir:** tela Hoje com o quarto do personagem no topo, a próxima tarefa, conclusão com foto (câmera ou galeria), bônus por fazer no horário e sequência de dias cumpridos.
- **Evoluir:** elo de Ferro a Lenda, atributos de RPG por categoria, títulos, corpo que fica forte com a Força, **carreira** com salário por dia cumprido, baú da semana e **saída da noite** com história e presente.
- **Montar o quarto:** melhorias em degraus (cama, mesa, computador, estante…) que rendem moedas a mais, decoração, roupas, **pet por indicação** e itens de época.
- **Ler:** livro atual (busca na Open Library), página, "terminei", estante que enche no quarto e dicas de livro com link de loja (tag de afiliado opcional).
- **Acompanhar:** estatísticas, evolução por missão (separada por opção), resumo da semana, ranking, conquistas e lembretes agendados no próprio celular.
- **Cuidar da conta:** modo claro, escuro ou automático; baixar todos os dados; excluir a conta.

## Stack

| Parte | Tecnologias |
|---|---|
| API | Java 25, Spring Boot 4.1 (Web MVC, Data JPA, Security com OAuth2 Resource Server, Validation, Actuator), Flyway, PostgreSQL, springdoc-openapi, Maven |
| App do celular | React Native 0.86 com Expo SDK 57 (Expo Router, SecureStore, Notifications, ImagePicker), TypeScript, TanStack Query 5, pixel art em react-native-svg |
| Código comum | `shared/`: tipos da API, regras, textos e a arte em pixel, em TypeScript puro (usado pelo app e pelo site) |
| Site | React 19, Vite 8, React Router: página inicial, privacidade, termos e exclusão de conta |
| Testes | JUnit, AssertJ, MockMvc e PostgreSQL embutido (sem Docker); Vitest no `shared/`; Jest no app |
| Publicação | Imagem única (API + site) no Railway; app montado e enviado pelo EAS |

## Rodar no computador

Pré-requisitos: JDK 25, Node 22 ou mais novo e um PostgreSQL 17 ou mais novo (instalado na máquina ou com `docker compose up -d db`).

Banco instalado na máquina, uma vez (com o `psql` do usuário `postgres`):

```sql
CREATE USER gasmtask WITH PASSWORD 'gasmtask';
CREATE DATABASE gasmtask OWNER gasmtask;
```

Depois:

```bash
cp .env.example .env          # preencha JWT_SECRET (no Windows: copy .env.example .env)

cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev     # Windows: mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

O backend lê o `.env` da raiz, roda as migrations sozinho e, com o perfil `dev`, cria a conta **demo@kumpri.app** (senha **demo1234**) com seis semanas de histórico e rivais no ranking. Se a porta 8080 estiver ocupada, defina `SERVER_PORT` no `.env`. Nunca use o perfil `dev` num servidor aberto.

### App do celular

```bash
cd mobile
npm install
npx expo start               # leia o QR code com o Expo Go (mesma rede Wi-Fi)
```

O app procura a API no computador que roda o Expo, na porta `EXPO_PUBLIC_API_PORT` (padrão 8080; veja `mobile/.env.example`). Para ver no navegador do computador: `npm run web` (porta 8083; libere a origem em `CORS_ALLOWED_ORIGINS` no `.env` da raiz e defina `EXPO_PUBLIC_API_URL`).

### Site

```bash
cd site
npm install
npm run dev                  # http://localhost:5173
```

### Testes

```bash
cd backend && ./mvnw verify          # unitários + integração (PostgreSQL embutido)
cd shared  && npx vitest run         # regras, textos, arte e comemorações
cd mobile  && npm test && npm run typecheck && npm run lint
cd site    && npm run build && npm run lint
```

### Docker (opcional)

`docker compose up --build` sobe o PostgreSQL, a API (porta 8080) e o site (porta 3000), com o `.env` da raiz.

## Arquitetura

```
Celular (app Expo) ──HTTPS──▶ Spring Boot (API + site de divulgação) ──▶ PostgreSQL
Navegador ─────────────────▶ (mesmo endereço: /, /privacidade, /termos, /excluir-conta)
```

- **Backend:** monólito modular, um pacote por funcionalidade (`auth`, `user`, `task`, `planning`, `completion`, `economy`, `streak`, `today`, `store`, `room`, `character`, `achievement`, `stats`, `ranking`, `progression`, `challenge`, `chest`, `outing`, `books`, `journey`, `spice`, `notification`, `gamestate`, `demo`), cada um com controller, service, repository, domain, dto e mapper. Regras em entidades com comportamento e políticas puras, testáveis sem Spring. Moedas e XP seguem extratos com índice único por origem: cada recompensa é paga uma vez, mesmo com cliques simultâneos.
- **App:** telas no Expo Router (abas Hoje, Evolução, Loja, Ranking e Perfil, mais as telas empilhadas), dados com TanStack Query, sessão com o refresh token no cofre do aparelho (cabeçalho `X-Client: mobile`), lembretes agendados como notificações locais para a semana.
- **Erros:** Problem Details (RFC 9457) com um `code` estável, que o app traduz em mensagem.

Detalhes: [docs/architecture.md](docs/architecture.md) (requisitos, regras, endpoints e decisões), [docs/domain-model.md](docs/domain-model.md) (tabelas) e [docs/api-examples.http](docs/api-examples.http) (requisições prontas). Com a API rodando no perfil `dev` (ou com `API_DOCS_ENABLED=true`), o Swagger fica em `/swagger-ui.html`.

## Sessão e privacidade

- **Access token:** JWT de 15 minutos, só em memória.
- **Refresh token:** opaco, de 30 dias, rotativo (reusar um token já trocado revoga a sessão). No app fica no SecureStore; no navegador, num cookie `HttpOnly`. O banco guarda só o hash.
- **Senha:** BCrypt; o login leva o mesmo tempo para e-mail inexistente e senha errada.
- **Dados:** nada é vendido nem compartilhado para publicidade; fotos de prova só para o dono; exportar e excluir a conta pelo app (LGPD). Textos em `/privacidade`, `/termos` e `/excluir-conta`.

## Estrutura do repositório

```
gasmtask/
├── backend/        # API Spring Boot (migrations em src/main/resources/db/migration)
├── mobile/         # app do celular (Expo): src/app (telas), src/features, src/components, src/game
├── shared/         # TypeScript comum: api/types, lib (regras e textos), game (pixel art e quarto)
├── site/           # site de divulgação e textos legais
├── docs/           # arquitetura, modelo de dados, design do jogo, publicação e exemplos de API
├── Dockerfile      # imagem única: API + site
└── docker-compose.yml
```

## Identidade visual

Pixel art original sobre fundo de papel, com paleta sóbria (inspirada na Sweetie 16) e cor viva só nos destaques: azul nas ações, verde de feito, amarelo de moeda, laranja de sequência. Fontes Pixelify Sans (títulos e números) e Atkinson Hyperlegible (texto). Cada sprite é uma grade de letras em `shared/src/game/pixel/art/`, desenhada como retângulos nítidos em SVG; o quarto posiciona cada item pelo `code` (`shared/src/game/pixel/room.ts`). Os ícones e a splash do app saem do mascote: `npm run icons` na pasta `mobile`.

**Próxima arte (planejada):** quarto de 256×144 e personagem de 48×64, desenhados à mão em PNG com cara de anime, quatro físicos pela Força e dia, noite e sono. Especificação completa em [docs/arte.md](docs/arte.md).
