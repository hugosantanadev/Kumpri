# Orquestração do Kumpri

Lista única do que fazer no projeto, em ordem, com passos prontos. Foi escrita para que qualquer pessoa ou modelo de IA consiga executar sem precisar redesenhar nada.

Última atualização: 08/12/2026 (análise completa do repositório; nenhuma linha de código mudou nessa análise).

---

## 1. Regras para quem for executar (leia antes de tudo)

1. Pegue a **primeira tarefa `[ ]`** da seção 5 cuja coluna "Depende de" já esteja `[x]`. Faça **uma tarefa por vez**.
2. Tarefas marcadas **🧑 HUGO** são de aprendizado: o Hugo escreve o código. O agente só explica, revisa ou mostra o próximo passo quando ele pedir. **Não implemente essas tarefas por conta própria.**
3. Tarefas marcadas **❓ DECISÃO** só começam depois que o Hugo responder a pergunta da seção 4. Não escolha por ele.
4. Siga os passos ao pé da letra. Não acrescente funcionalidade, refatoração ou "melhoria" que não esteja escrita na tarefa.
5. Ao terminar uma tarefa:
   - rode a verificação indicada nela e confira que passou;
   - troque `[ ]` por `[x]` e escreva a data;
   - acrescente uma linha no **Registro** (seção 7): data, id da tarefa, o que mudou, arquivos.
6. Se um passo não bater com o código (arquivo mudou, nome diferente), **pare**, anote no Registro o que encontrou e pergunte ao Hugo. Não improvise.
7. Nunca edite uma migration que já existe (`V1` a `V17`). Mudança no banco é sempre um arquivo novo.
8. Nunca faça commit, push ou deploy sem o Hugo pedir.
9. Toda mudança feita, e todo plano novo que surgir, entra neste arquivo.
10. Ideias do jogo (como ele funciona, o que o personagem faz, o visual) vão para `docs/game-design.md`, e tudo sobre desenho vai para `docs/arte.md`. Este arquivo só aponta para eles e guarda as tarefas.

### 1.1 Fluxo com 3 agentes (orquestrador, executor, QA)

| Papel | Onde está | Modelo | O que faz |
|---|---|---|---|
| Orquestrador | a sessão principal + comando `/tarefa` (`.claude/skills/tarefa/SKILL.md`) | o mais forte (Opus) | escolhe a tarefa, confere se os passos batem com o código, reescreve o que estiver vago, chama os outros dois, marca `[x]` e escreve o Registro |
| Executor | `.claude/agents/executor.md` | Sonnet (barato) | faz os passos ao pé da letra; para e avisa se algo não bater; não edita este arquivo |
| QA | `.claude/agents/qa.md` | Opus | lê o diff, roda os testes ele mesmo e dá APROVADO ou REPROVADO com a correção exata; não edita nada |

Como usar:
- `/tarefa T01` → orquestra a T01. `/tarefa` sozinho → pega a próxima disponível.
- Tarefas 🧑 HUGO não vão para o executor: o orquestrador explica, o Hugo faz, e `/tarefa T10 revisar` chama o QA para revisar o código do Hugo.
- Se o QA reprovar, o executor corrige e o QA revisa de novo, no máximo 2 voltas. Depois disso, o Hugo decide.
- Neste fluxo, quem segue a regra 5 (marcar `[x]` e escrever o Registro) é o orquestrador, só depois do QA aprovar.

---

## 2. Contexto rápido do projeto

| Parte | Onde | Como verificar |
|---|---|---|
| API (Java 25, Spring Boot 4.1, PostgreSQL, Flyway) | `backend/` | `cd backend` e `.\mvnw.cmd verify` (Windows) ou `./mvnw verify` |
| App do celular (Expo SDK 57, React Native, TanStack Query) | `mobile/` | `cd mobile` e `npm run typecheck`, `npm run lint`, `npm test` |
| Código comum (tipos, regras, pixel art) | `shared/` | `cd shared` e `npx vitest run` |
| Site de divulgação | `site/` | `cd site` e `npm run build`, `npm run lint` |

**Convenções que já existem e devem ser seguidas:**
- Código, nomes de classe e de variável em inglês; textos de tela, comentários e documentação em português.
- Backend: um pacote por funcionalidade (`controller`, `service`, `repository`, `domain`, `dto`, `mapper`). DTOs são `record`. Entidades com `@Getter` e construtor protegido, sem setters; mudança de estado por método de negócio.
- Erros de negócio: adicionar o código em `backend/src/main/java/com/kumpri/shared/exception/ErrorCode.java` **e** a mensagem em `mobile/src/api/errors.ts` (objeto `MESSAGES`).
- Migrations: `backend/src/main/resources/db/migration/V{n}__descricao_em_ingles.sql`. **A próxima livre é `V18`** (a `V17` foi usada na T04).
- Relógio: sempre o `Clock` injetado (`clock.instant()`), nunca `Instant.now()`. Nos testes de integração existe `TestClock`.
- Testes de integração estendem `com.kumpri.support.IntegrationTest` (PostgreSQL embutido, sem Docker). Use `AuthFlowIT` e `MobileAuthIT` como modelo para testes de login.
- App: telas em `mobile/src/app/` (Expo Router), lógica e componentes em `mobile/src/features/`. Para instalar pacote no app, **sempre** `npx expo install <pacote>`. O Expo muda a API a cada versão: antes de usar um módulo do Expo, leia a documentação da versão 57 (`https://docs.expo.dev/versions/v57.0.0/`), como manda `mobile/AGENTS.md`.

**Ambiente desta máquina (08/12/2026):**
- Java 27 instalado; `.\mvnw.cmd verify` no `backend/` **passa** (todos os testes verdes).
- Node.js v26.15.0 e npm 11.21.3 instalados (09/12/2026). Instale dependências com `npm ci` (não altera o lockfile). Todas as verificações de `mobile/`, `shared/` e `site/` **passam**.
- Terminal aberto antes da instalação não enxerga o Node: reabra, ou rode antes `$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')`.
- O `npm ci` do `mobile/` avisa que o script de pós-instalação do `unrs-resolver` não rodou (regra `allowScripts` do npm 11). O lint passa mesmo assim; só investigue se o `expo lint` começar a falhar ao resolver imports.

---

## 3. Fotografia do estado atual (para quem chegar agora)

- O backend está bem feito: login com JWT, refresh token rotativo, regras de negócio em classes puras, testes de integração contra PostgreSQL real.
- **O login com JWT já está implementado e funcionando** (backend e app). O que falta é o que está na Fase 2: limite de tentativas, "esqueci minha senha", "sair de todos os aparelhos".
- O problema principal do app **não é técnico, é de excesso**: a tela Hoje mostra até 8 blocos, e o jogo tem uns 20 sistemas (pontos, moedas, XP, elo, atributos, títulos, sequência, protetor, baú, carreira, salário, saída da noite, café, categoria em alta, desafios, hábitos, metas, trilhas, livros, pet, itens de época, conquistas). Três "moedas" diferentes (pontos, moedas e XP) confundem. Ver Fase 4.
- A pixel art é desenhada como texto (grade de letras) em `shared/src/game/pixel/art/` e vira SVG. O quarto tem 128×72 pixels e o personagem 16×20. O Hugo quer arte maior e desenhada por ele. Ver Fase 5.

### Como o login funciona hoje (resumo para estudo)

Ordem de leitura sugerida:

1. `mobile/src/app/(auth)/entrar.tsx` → chama `login` do `mobile/src/auth/AuthProvider.tsx`.
2. `mobile/src/api/client.ts` → manda `POST /api/v1/auth/login` com o cabeçalho `X-Client: mobile`.
3. `backend/.../auth/controller/AuthController.java` → recebe e chama o serviço.
4. `backend/.../auth/service/AuthService.java` → confere a senha com BCrypt. Se o e-mail não existe, confere contra um hash falso para a resposta levar o mesmo tempo (assim ninguém descobre quais e-mails têm conta).
5. `backend/.../shared/security/AccessTokenService.java` → cria o **JWT** (access token): `sub` = id do usuário, `iss` = kumpri, `iat`, `exp` (15 min), `jti`. Assinado com HS256 usando a variável `JWT_SECRET`.
6. `backend/.../auth/service/RefreshTokenService.java` → cria o **refresh token**: 32 bytes aleatórios. O banco guarda só o SHA-256 dele (tabela `refresh_tokens`). Vale 30 dias.
7. O app guarda o refresh token no cofre do celular (`mobile/src/lib/storage.ts`, SecureStore) e o access token só na memória.
8. Em toda requisição o app manda `Authorization: Bearer <jwt>`. Quem confere é o próprio Spring Security (`SecurityConfig.java` + `JwtConfig.java`): assinatura, validade e emissor. Não existe filtro escrito à mão. `AuthenticatedUserConverter.java` transforma o JWT no usuário logado.
9. Quando o access token vence, a API responde 401; o `client.ts` chama `/auth/refresh` **uma vez só** (mesmo com várias requisições ao mesmo tempo), recebe um par novo e repete a requisição.
10. Rotação: cada refresh troca o token por outro da mesma "família" (uma família = um login). Se um token já trocado aparecer de novo depois de 10 segundos, alguém o copiou: a família inteira é revogada e a pessoa precisa entrar de novo.

Conceitos-chave:
- JWT = `cabeçalho.conteúdo.assinatura`, cada parte em base64url. **Não é criptografado**: qualquer um lê o conteúdo. A assinatura só garante que ninguém alterou. Por isso nunca se põe dado sensível nele.
- JWT não dá para "cancelar" antes de vencer (o servidor não guarda). Por isso ele dura pouco (15 min) e o refresh token, que fica no banco e pode ser revogado, é quem mantém a sessão.
- Para ver um token por dentro, cole um token **de desenvolvimento** em jwt.io. Nunca cole um token de produção em site de terceiros.

---

## 4. Decisões pendentes do Hugo

Responda escrevendo a escolha ao lado. Cada uma destrava tarefas da seção 5.

| Id | Pergunta | Recomendação | Escolha do Hugo |
|---|---|---|---|
| D1 | Juntar **pontos** e **XP** num número só? (hoje: pontos para ranking/estatística, XP para elo; na prática quase iguais) | Sim: ficar só com **XP** (evolução) e **moedas** (loja) | |
| D2 | Liberar os sistemas aos poucos (desbloqueio por dias/nível) em vez de mostrar tudo no dia 1? | Sim | |
| D3 | Tela Hoje: quarto grande em cima e tarefas numa folha que sobe de baixo (estilo Finch), ou manter a rolagem atual com blocos recolhidos? | Começar recolhendo blocos (T30–T34, barato); folha de baixo só junto com a arte nova (Fase 5) | |
| D4 | Pixel art: tamanho novo do quarto e do personagem | **Revisada em 10/12/2026:** quarto 256×144 e personagem em tela de 48×64. O estilo anime pede cabeça e olhos maiores, e os músculos precisam aparecer; por isso o layout do `room.ts` é novo, e não só o dobro do atual (`docs/arte.md`, seção 3.2) | |
| D5 | Programa de desenho | Aseprite (pago, o melhor), LibreSprite ou Pixelorama (grátis) | |
| D6 | "Esqueci a senha" por **código de 6 dígitos no e-mail** (sem link) ou por link? | Código de 6 dígitos: não precisa de deep link nem de página no site | |
| D7 | Serviço de e-mail (SMTP) para o "esqueci a senha" | Qualquer um com plano grátis e SMTP (ex.: Brevo, Resend) | |
| D8 | Desafios do dia: manter 3 (1 de tarefa + 2 hábitos), reduzir para 1, ou transformar hábitos em tarefas comuns? | Reduzir para 1 por dia, recolhido | |
| D9 | Alarme de acordar: só visual (o personagem acorda no horário) ou também uma notificação no celular? | Visual + notificação local opcional (o app já usa `expo-notifications` para lembretes) | |
| D10 | Paleta única da arte nova | Resurrect 64 (Lospec): quente, com bons tons de pele | **Resurrect 64** (Hugo, 10/12/2026) |
| D11 | Mostrar a carreira no quarto (crachá, diploma, quadro na parede por cargo)? | Sim, na Fase C da arte | |
| D12 | Arte sem desenhar à mão (o Hugo não desenha pixel art) | 1 quadro por sprite e animação feita pelo código (T41); brilhos da noite feitos pelo código; arquivos simples gerados por script (T47); sem retoque obrigatório: se ficar ruim, gera de novo no Gemini | **Aceito** (Hugo, 10/12/2026) |
| D13 | Cabelo, roupas e itens de cabeça/acessório em camadas exigem recorte e alinhamento à mão. Como fazer? | Decidir depois da Fase A pronta: contratar um pixel artist só para o personagem e as roupas, ou trocar as camadas por sprites inteiros | |

---

## 5. Tarefas

Legenda: 🤖 pode delegar a um agente · 🧑 HUGO faz (aprendizado) · ❓ depende de decisão · prioridade P1 (fazer já) a P3 (depois).

### Fase 0 — Preparação

#### [x] T00 · 🧑 HUGO · P1 · Instalar o Node e tirar a "foto" dos testes (feito em 09/12/2026)
- Instalar Node.js 22 LTS (ou mais novo) pelo site oficial ou `winget install OpenJS.NodeJS.LTS`. Fechar e abrir o terminal.
- Rodar, cada um na sua pasta: `npm install` e as verificações da tabela da seção 2 (mobile, shared, site).
- Anotar no Registro o que passou e o que falhou. Se algo falhar, vira tarefa nova na Fase 1.

### Fase 1 — Correções pequenas (bugs e riscos)

#### [x] T01 · 🤖 · P1 · Cancelar a foto não deve mostrar aviso de permissão (feito em 09/12/2026)
- Depende de: T00
- Problema: em `mobile/src/features/today/CompleteSheet.tsx`, `pickPhoto` devolve `null` tanto quando a pessoa **cancela** quanto quando **nega a permissão**. Nos dois casos aparece "Sem foto: se o app não pediu permissão, libere a câmera…", o que está errado quando ela só cancelou.
- Passos:
  1. Mudar o retorno de `pickPhoto` para `Promise<{ kind: 'photo'; photo: ProofPhoto } | { kind: 'denied' } | { kind: 'canceled' }>`.
     - permissão negada → `{ kind: 'denied' }`
     - `result.canceled` ou sem asset → `{ kind: 'canceled' }`
     - sucesso → `{ kind: 'photo', photo: { uri, mimeType, fileName } }`
  2. Em `withPhoto`: se `canceled`, só `return` (sem mexer em `denied`); se `denied`, `setDenied(true)` e `return`; se `photo`, `setDenied(false)` e segue como hoje.
- Verificação: `npm run typecheck` e `npm run lint` no `mobile/`. Teste manual: abrir uma tarefa, tocar "Tirar foto", cancelar → nenhum aviso aparece.

#### [ ] T02 · 🤖 · P2 · Vibração sem tratamento de erro
- Depende de: T00
- Em `mobile/src/features/today/todayApi.ts`, dentro de `useDoToday`, a linha `void Haptics.selectionAsync()` não tem `.catch`. Trocar por `void Haptics.selectionAsync().catch(() => undefined)`, igual às outras do arquivo.
- Verificação: `npm run lint` e `npm run typecheck` no `mobile/`.

#### [ ] T03 · 🤖 · P1 · Diminuir a foto antes de enviar
- Depende de: T01
- Problema: a foto vai com a resolução da câmera (`quality: 0.6`, sem redimensionar). Celulares com câmera de 48 MP ou mais podem passar do limite de 5 MB do servidor, e a conclusão falha com "A foto passou de 5 MB".
- Passos:
  1. `cd mobile` e `npx expo install expo-image-manipulator`.
  2. Ler a documentação do `expo-image-manipulator` da **versão 57** (a API mudou nas versões recentes; não use `manipulateAsync` se a doc disser que foi substituída).
  3. Em `mobile/src/lib/proofPhoto.ts`, criar `export async function shrinkPhoto(photo: ProofPhoto & { width?: number }): Promise<ProofPhoto>` que, se `width` for maior que 1600, redimensiona para largura 1600 (altura proporcional) e salva como JPEG com compressão 0.7; devolve `{ uri: novoUri, mimeType: 'image/jpeg', fileName: 'prova.jpg' }`. Se for menor, devolve a foto como está.
  4. Em `pickPhoto` (`CompleteSheet.tsx`), passar `asset.width` e chamar `shrinkPhoto` antes de devolver a foto.
  5. No navegador (`Platform.OS === 'web'`), pular o redimensionamento (é só para teste).
- Verificação: typecheck, lint e teste manual com uma foto grande da galeria.

#### [x] T04 · 🤖 · P2 · Índice para o diário de fotos (feito em 08/12/2026)
- Depende de: nada
- Problema: a consulta do diário (`ProofRepository.feed`) filtra `proofs.user_id`, mas a tabela `proofs` não tem índice nessa coluna. Com muitas fotos, fica lenta; e excluir uma conta varre a tabela inteira.
- Passos: criar `backend/src/main/resources/db/migration/V17__add_proofs_user_index.sql` com:
  ```sql
  -- Diário de fotos e exclusão da conta filtram as provas pelo dono
  CREATE INDEX ix_proofs_user ON proofs (user_id);
  ```
- Verificação: `.\mvnw.cmd verify` no `backend/`.

#### [x] T05 · 🤖 · P1 · Desligar o Swagger em produção (feito em 09/12/2026)
- Depende de: nada
- Problema: `/swagger-ui.html` e `/v3/api-docs` ficam abertos para qualquer um em produção (o próprio Spring avisa isso no log dos testes). Mostram todas as rotas da API.
- Passos:
  1. Em `backend/src/main/resources/application.yml`, no nível raiz, acrescentar:
     ```yaml
     springdoc:
       api-docs:
         enabled: ${API_DOCS_ENABLED:false}
       swagger-ui:
         enabled: ${API_DOCS_ENABLED:false}
     ```
  2. Em `backend/src/main/resources/application-dev.yml`, acrescentar:
     ```yaml
     springdoc:
       api-docs:
         enabled: true
       swagger-ui:
         enabled: true
     ```
  3. Em `backend/src/test/resources/application-test.yml`, acrescentar o mesmo bloco do passo 2 (o teste `ErrorHandlingIT` acessa `/v3/api-docs` e quebraria).
  4. No `README.md`, na frase "Com a API no ar, o Swagger fica em `/swagger-ui.html`", trocar por "Com a API rodando no perfil `dev` (ou com `API_DOCS_ENABLED=true`), o Swagger fica em `/swagger-ui.html`".
  5. No `.env.example` da raiz, no **final** do arquivo, acrescentar uma linha em branco e depois:
     ```
     # Liga o Swagger (/swagger-ui.html e /v3/api-docs) fora do perfil dev. Em produção, deixe desligado.
     # API_DOCS_ENABLED=false
     ```
  6. No `docker-compose.yml`, no serviço `backend`, bloco `environment`, logo depois da linha `STORAGE_DIR: /app/data`, acrescentar `API_DOCS_ENABLED: ${API_DOCS_ENABLED:-false}` (mesma indentação). Na linha `- "8080:8080" # API e Swagger direto, sem passar pelo Nginx`, trocar o comentário por `# API direto, sem passar pelo Nginx (Swagger só com API_DOCS_ENABLED=true)`.
- Atenção: `.env.example`, `README.md` e `docker-compose.yml` estão em UTF-8 com acentos. Edite com a ferramenta de edição de arquivo; **não** use `Set-Content`/`Out-File` do PowerShell (estraga os acentos).
- Não mexer: `SecurityConfig` (continua liberando as rotas de docs; desligadas, elas só respondem 404), `site/nginx.conf`, `ErrorHandlingIT`.
- Verificação: `.\mvnw.cmd verify` no `backend/` (o `ErrorHandlingIT.apiDocsArePublic` tem que continuar passando, porque o perfil `test` liga o Swagger).

#### [ ] T06 · 🤖 · P3 · Restos do nome antigo na documentação
- Depende de: nada
- Passos:
  1. `docs/architecture.md`, linha 3: o link `../README.md#fases` aponta para uma seção que não existe. Trocar a frase final por "O status de cada fase está no fim deste documento, em "Plano de implementação"."
  2. `README.md`, bloco "Estrutura do repositório": trocar `gasmtask/` por `kumpri/`. Fazer o mesmo no bloco de pastas de `docs/architecture.md`.
  3. **Não** renomear o banco `gasmtask` nem o cookie `gt_refresh`: mudar quebraria o banco local de quem já tem e deslogaria quem usa o navegador. Só deixar anotado aqui.
- Verificação: ler os arquivos e conferir que os links abrem.

#### [ ] T07 · 🤖 · P3 · Erro ao abrir a câmera ou a galeria não aparece para a pessoa
- Depende de: T03 (as duas mexem em `pickPhoto`; fazer depois para não conflitar)
- Origem: observação do QA na T01 (09/12/2026).
- Problema: em `mobile/src/features/today/CompleteSheet.tsx`, se `launchCameraAsync` ou `launchImageLibraryAsync` lançar exceção (câmera indisponível, emulador sem câmera), a promessa de `withPhoto` é rejeitada sem tratamento: o botão não faz nada e nenhuma mensagem aparece.
- Passos: **o orquestrador detalha antes de delegar** (conferir como ficou `pickPhoto` depois da T03). Ideia: em `pickPhoto`, envolver a abertura em `try/catch` e devolver `{ kind: 'failed' }`; em `withPhoto`, mostrar "Não deu para abrir a câmera ou a galeria. Tente de novo." no lugar do aviso de permissão.
- Verificação: typecheck, lint e testes do `mobile/`.

### Fase 2 — Segurança do login (aprendizado de JWT e tokens)

Todas são 🧑 HUGO. A ordem foi pensada para ensinar: cada uma usa o que a anterior ensinou.

#### [ ] T10 · 🧑 HUGO · P1 · Limitar tentativas de login, cadastro e renovação
- Depende de: nada
- Por quê: hoje dá para tentar senhas sem limite em `/auth/login` e criar contas em série em `/auth/register`.
- Especificação:
  1. `ErrorCode.java`: novo `TOO_MANY_REQUESTS(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas. Espere alguns minutos e tente de novo.")`. No `fromStatus`, mapear `429 -> TOO_MANY_REQUESTS`.
  2. `mobile/src/api/errors.ts`: `TOO_MANY_REQUESTS: 'Muitas tentativas. Espere alguns minutos e tente de novo.'`.
  3. Novo serviço `com.kumpri.auth.service.AttemptLimiter` (em memória): janela deslizante com `ConcurrentHashMap<String, Deque<Instant>>` e o `Clock` injetado. Método `void check(String key, int max, Duration window)` que lança `BusinessException(ErrorCode.TOO_MANY_REQUESTS)` quando estourar, e registra a tentativa quando não.
  4. Limites (colocar em `application.yml`, em `app.security.attempts`): login 10 por e-mail e 30 por IP a cada 15 min; cadastro 5 por IP por hora; refresh 60 por IP a cada 15 min.
  5. Chamar no `AuthController` antes de cada operação. IP = `request.getRemoteAddr()` (o `server.forward-headers-strategy: native` já faz o IP real chegar atrás do proxy). E-mail sempre em minúsculas e sem espaços.
  6. Limpeza: um `@Scheduled` a cada 10 min que remove chaves sem tentativa recente, para a memória não crescer.
  7. Teste de integração `AttemptLimitIT`: 10 logins errados para o mesmo e-mail → o 11º responde 429 com `code = TOO_MANY_REQUESTS`; depois de avançar o `TestClock` 15 min, volta a responder 401.
- Limitação conhecida (anotar no código): em memória funciona com **uma** instância do servidor. Com várias, trocar por Bucket4j com PostgreSQL ou Redis.

#### [ ] T11 · 🧑 HUGO · P2 · "Sair de todos os aparelhos"
- Depende de: nada
- Especificação:
  1. `RevocationReason.java`: novos valores `LOGOUT_ALL` e `PASSWORD_RESET` (o segundo será usado na T12). A coluna `revoked_reason` é `varchar(20)` sem lista fixa, então **não precisa de migration**.
  2. `RefreshTokenRepository`: novo `revokeAllForUser(UUID userId, RevocationReason reason, Instant now)`, igual ao `revokeFamily`, mas filtrando por `t.userId`.
  3. `RefreshTokenService`: método `endAllSessions(UUID userId)` com `@Transactional`.
  4. Rota autenticada `POST /api/v1/me/sessions/revoke-all` → 204. **Não** pôr dentro de `/api/v1/auth/`: ali o `SecurityConfig` ignora o cabeçalho `Authorization` e a rota ficaria sem usuário.
  5. App: em `mobile/src/app/(app)/(tabs)/perfil.tsx`, na seção Conta, botão "Sair de todos os aparelhos" logo abaixo de "Sair da conta": chama a rota e depois `logout()`.
  6. Teste: logar duas vezes (duas famílias), chamar a rota com o access token de uma, conferir que o refresh das duas responde 401.
- O que se aprende: por que o access token continua valendo até 15 min mesmo depois disso (JWT não se cancela) e por que isso é aceitável.

#### [ ] T12 · 🧑 HUGO · ❓ D6 D7 · P1 · "Esqueci minha senha"
- Depende de: T10, T11, D6, D7
- Por quê: sem isso, quem esquece a senha perde a conta. É obrigatório antes de publicar nas lojas.
- Especificação (versão com código de 6 dígitos, se D6 = código):
  1. Migration `V18__create_password_reset_codes.sql`:
     ```sql
     CREATE TABLE password_reset_codes (
         id          UUID        PRIMARY KEY,
         user_id     UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
         code_hash   VARCHAR(64) NOT NULL,
         attempts    INTEGER     NOT NULL DEFAULT 0,
         created_at  TIMESTAMPTZ NOT NULL,
         expires_at  TIMESTAMPTZ NOT NULL,
         used_at     TIMESTAMPTZ
     );
     CREATE INDEX ix_password_reset_codes_user ON password_reset_codes (user_id, created_at DESC);
     ```
  2. Extrair o `hash` de `RefreshTokenService` para uma classe utilitária `com.kumpri.shared.security.TokenHasher` (SHA-256 em hex) e usar nos dois lugares.
  3. E-mail: dependência `spring-boot-starter-mail`. Interface `com.kumpri.shared.mail.EmailSender` com duas implementações: `LogEmailSender` (escreve o código no log; usada quando `spring.mail.host` não está definido, ou seja, em dev e nos testes) e `SmtpEmailSender` (usa `JavaMailSender`). Variáveis: `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`. Acrescentar ao `.env.example` comentadas.
  4. `POST /api/v1/auth/password/forgot` com `{ "email" }` → **sempre 204**, exista ou não a conta (para não revelar quais e-mails têm cadastro). Se existir: invalida códigos anteriores não usados, gera 6 dígitos com `SecureRandom`, guarda só o hash, validade 15 min, manda o e-mail. Passa pelo `AttemptLimiter` da T10 (3 por e-mail por hora).
  5. `POST /api/v1/auth/password/reset` com `{ "email", "code", "newPassword" }` (mesmas validações de senha do `RegisterRequest`). Regras: pega o código mais recente não usado e não vencido; cada tentativa errada soma `attempts`; com 5 erros o código morre. Certo: troca o `password_hash`, marca `used_at`, revoga **todas** as sessões (`revokeAllForUser(..., PASSWORD_RESET, ...)`), responde 204. Errado, vencido ou inexistente: `INVALID_RESET_CODE` (novo `ErrorCode`, 422, "Código inválido ou vencido. Peça outro.") e mensagem no `errors.ts`.
  6. App: em `entrar.tsx`, botão `variant="quiet"` "Esqueci minha senha" → nova tela `mobile/src/app/(auth)/esqueci-senha.tsx` em dois passos: (1) e-mail → "Se houver conta com esse e-mail, mandamos um código"; (2) código + nova senha → ao dar certo, volta para `entrar` com o aviso "Senha trocada. Entre com a nova senha."
  7. Testes de integração: e-mail inexistente → 204 e nenhum e-mail; código certo troca a senha e derruba o refresh antigo; código errado 5 vezes mata o código; código vencido (avançar o `TestClock`) falha; código usado não serve de novo.
  8. Atualizar `docs/architecture.md` (endpoints e RF02) e o texto de privacidade do site se ele falar dos dados guardados.

#### [ ] T13 · 🧑 HUGO · P3 · Confirmar e-mail no cadastro
- Depende de: T12
- Reaproveita a infraestrutura da T12 (código de 6 dígitos). Coluna nova `users.email_verified_at`. Uso principal: o **pet por indicação** só conta quando o convidado confirmou o e-mail; hoje dá para ganhar pets criando contas falsas.

#### [ ] T14 · 🧑 HUGO · P3 · Entrar com Google e Apple
- Depende de: T12
- Ótimo exercício de JWT: o Google e a Apple devolvem um **ID token** (um JWT assinado com chave pública deles). O backend confere com `NimbusJwtDecoder.withJwkSetUri(...)` (chaves públicas do provedor), valida `iss`, `aud` e `exp`, e liga a conta por uma tabela `user_identities (provider, subject, user_id)`.
- Regra da App Store: quem oferece login com Google no iPhone precisa oferecer também "Entrar com a Apple".

### Fase 3 — Banco de dados e desempenho

#### [ ] T20 · 🤖 · P2 · Fechamento do dia só para quem precisa
- Depende de: nada
- Problema: `DayClosingJob` (a cada 10 min) carrega **todos** os usuários e abre transações para cada um, mesmo quem já está com o dia fechado. Com milhares de contas fica pesado.
- Passos:
  1. Em `UserRepository`, nova consulta nativa:
     ```java
     @Query(value = """
             SELECT u.id FROM users u
             LEFT JOIN streaks s ON s.user_id = u.id
             WHERE s.user_id IS NULL
                OR COALESCE(s.last_closed_date + 1, s.tracking_start_date)
                   <= (CAST(:now AS timestamptz) AT TIME ZONE u.time_zone)::date - 1
             """, nativeQuery = true)
     List<UUID> findIdsWithDaysToClose(@Param("now") Instant now);
     ```
     (A regra espelha `Streak.firstOpenDate()` e o `yesterday` de `DayClosingService.closePendingDays`. O `:now` vem do `Clock` para os testes com `TestClock` continuarem valendo.)
  2. Em `UserService`, `public List<UUID> idsWithDaysToClose()` que chama a consulta com `clock.instant()` (injetar o `Clock` se ainda não tiver).
  3. Em `DayClosingJob.run()`, trocar `users.allIds()` por `users.idsWithDaysToClose()`. Manter `planning.ensureUpcomingWeeks(userId)` no mesmo laço (a semana só vira quando o domingo fecha, então quem precisa de semana nova está na lista).
  4. Atualizar `DayClosingJobTest` (ele simula `users.allIds()`) para simular `idsWithDaysToClose()`.
  5. Novo teste de integração: usuário com dia já fechado **não** aparece na consulta; depois de avançar o relógio um dia, aparece.
- Verificação: `.\mvnw.cmd verify`.

#### [ ] T21 · 🤖 · P2 · Achar chaves estrangeiras sem índice
- Depende de: T04
- O PostgreSQL não cria índice sozinho em chave estrangeira. Sem índice, apagar uma conta (cascata) e alguns filtros ficam lentos.
- Passos:
  1. Subir o backend no perfil `dev` (cria o banco com todas as migrations) e rodar no `psql`:
     ```sql
     SELECT c.conrelid::regclass AS tabela, a.attname AS coluna
     FROM pg_constraint c
     JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
     WHERE c.contype = 'f'
       AND NOT EXISTS (
         SELECT 1 FROM pg_index i
         WHERE i.indrelid = c.conrelid AND a.attnum = i.indkey[0]
       )
     ORDER BY 1, 2;
     ```
  2. Para cada linha cuja tabela tem `user_id` ou é filha de `users`/`task_occurrences`, criar o índice numa migration nova (`V{próximo}__add_missing_fk_indexes.sql`), um `CREATE INDEX ix_<tabela>_<coluna> ON <tabela> (<coluna>);` por linha. Pular colunas que já são a primeira coluna de algum índice único ou parcial.
  3. Anotar no Registro a lista encontrada.

#### [ ] T22 · ❓ · P3 · Simplificar o extrato de moedas e de XP
- Depende de: decisão do Hugo (anotar aqui)
- Situação: `coin_transactions` e `xp_events` ganham uma coluna nova (`chest_id`, `challenge_id`, `goal_result_id`, `outing_id`…) e um `DROP CONSTRAINT` na lista de motivos a cada funcionalidade nova (já foram 7 vezes).
- Alternativa: uma coluna `idempotency_key VARCHAR(100)` com índice único por usuário (ex.: `occurrence:<id>:TASK_REWARD`, `chest:<id>`), e o motivo sem `CHECK` de lista. Funcionalidade nova deixa de precisar de migration nessas tabelas.
- Custo: perde-se a chave estrangeira para cada origem. Só fazer se o Hugo aprovar; é uma mudança grande e o modelo atual funciona.

### Fase 4 — Tela mais leve (o cérebro não cansar)

Princípio: **uma coisa principal por tela**. Na Hoje, a principal é "qual a próxima tarefa e marcar como feita". O resto fica recolhido, dentro do quarto ou em outra aba.

#### [ ] T30 · 🤖 · P1 · Concluir com um toque no quadradinho
- Depende de: T00
- Hoje são dois toques (abrir a folha, tocar "Concluir").
- Passos: em `mobile/src/features/today/OccurrenceRow.tsx`, transformar o quadradinho da direita (`styles.mark`) num `Pressable` próprio, com `hitSlop={8}` e `accessibilityLabel={`Concluir ${occurrence.title}`}`. Ao tocar:
  - se a tarefa está pendente, **não** pede foto e **não** tem opções (`occurrence.options.length === 0`): conclui direto com `useCompleteOccurrence` (passar uma função `onQuickComplete` por props a partir da `Agenda`, que recebe do `index.tsx`);
  - em qualquer outro caso: abre a folha, como tocar na linha.
  - Enquanto conclui, o quadradinho mostra um estado de carregando e não aceita outro toque.
- Verificação: typecheck, lint e teste manual.

#### [ ] T31 · 🤖 · P1 · "Feitas" recolhido
- Depende de: T00
- Em `mobile/src/features/today/TodayParts.tsx`, o bloco "Feitas" começa recolhido: uma linha "N feitas" com uma seta; tocar abre e fecha (`useState(false)`). A barra de progresso continua em cima.

#### [ ] T32 · 🤖 · P1 · Menos etiquetas por tarefa
- Depende de: T00
- Em `OccurrenceRow.tsx`: tirar as etiquetas de texto "extra" e "meta da semana" e o nome da categoria (a fita colorida da esquerda já indica a categoria). "Pede foto" vira só o ícone `camera` pequeno ao lado do título. "Próxima" continua. Essas informações já aparecem na folha (`CompleteSheet`). O `accessibilityLabel` da linha continua dizendo tudo.

#### [ ] T33 · 🤖 · ❓ D8 · P2 · Desafios recolhidos
- Depende de: D8
- Na `index.tsx`, a seção "Desafios do dia" vira uma linha só ("Desafios 1 de 3", com seta) que abre o `ChallengesPanel`. Se D8 = "reduzir para 1", mudar `app.challenges.per-day` para 1 e `habits-per-day` para 0 ou 1 conforme a decisão, e ajustar os testes `ChallengeIT`/`ChallengeTest`.

#### [ ] T34 · 🤖 · P2 · Metas da semana mais curtas
- Depende de: T00
- Em `WeeklyGoals.tsx`: mostrar no máximo 3 metas; se houver mais, linha "ver todas (N)" que abre a lista completa. O botão "Sortear minha semana" só aparece quando a lista está aberta.

#### [ ] T35 · 🤖 · ❓ D2 · P2 · Liberar os sistemas aos poucos
- Depende de: D2
- Backend: campo novo `unlocked: string[]` em `TodayResponse`, calculado num serviço `FeatureUnlockService` a partir de dias cumpridos e nível. Proposta de escada (ajustar com o Hugo):
  | Quando | Libera |
  |---|---|
  | Dia 1 | tarefas, quarto, loja |
  | 1º dia cumprido | saída da noite, sequência |
  | 3 dias cumpridos | metas da semana, desafios |
  | 1ª semana | baú, elo e ranking |
  | Inteligência nível 3 | carreira e salário |
  | Sabedoria nível 2 | livros e dicas |
  | 2ª semana | café, categoria em alta, itens de época |
- App: cada bloco da Hoje, cada aba e cada atalho do Perfil só aparece se o código estiver em `unlocked`. Cada liberação nova dispara uma comemoração curta ("Novo: metas da semana") pelo `publishReward`.
- Contas antigas (e a conta demo) recebem tudo liberado.

#### [ ] T36 · ❓ D1 · P2 · Juntar pontos e XP
- Depende de: D1
- Só planejamento até o Hugo decidir. Envolve `RewardPolicy`, ranking (`RankingMetric.POINTS`), estatísticas, telas de Evolução e Ranking, textos do `CompleteSheet` e os docs. Quando D1 for "sim", escrever aqui os passos detalhados antes de começar.

#### [ ] T37 · 🤖 · P2 · Tela Hoje com uma requisição só
- Depende de: T35 (para não fazer duas vezes)
- Problema: a Hoje faz 6 chamadas (`/today`, `/character`, `/room`, `/equipment`, `/books`, `/tasks`), embora o documento de arquitetura prometa uma (RNF07). Em 4G lento o quarto demora a aparecer.
- Passos: acrescentar ao `TodayResponse` o que o topo precisa: códigos vestidos, estado do personagem, nível de Força, degraus das melhorias, códigos da decoração do quarto, quantidade de livros na estante e `hasMissions`. O `RoomHero` e o `StartCard` passam a usar só `useToday()`. Manter as outras rotas (outras telas usam).

### Fase 5 — Pixel art maior (o Hugo desenha, o agente integra)

#### [ ] T40 · 🧑 HUGO · ❓ D4 D5 D10 · P2 · Desenhar a arte nova
- Depende de: D4, D10, T46, T47
- **Caminho sem desenhar (D12):** seguir `docs/prompts-sprites.md` do começo ao fim. Gerar no Gemini, salvar com o nome indicado em `tools/pixelize/entrada/` e rodar `npm run tudo`.
- **Especificação completa em `docs/arte.md`:** estilo, paleta, tamanho exato de cada arquivo, poses, físicos, camadas, nomes, pastas, prompts para o Gemini e a lista de conferência. Siga a ordem da seção 6 (Fase A primeiro).
- A arte só entra no app (T41) quando a **Fase A inteira** estiver pronta: misturar o estilo novo com o antigo fica pior.
- Se for comprar um pacote pronto (itch.io) ou contratar um artista, confira na licença que permite uso comercial em app.

#### [ ] T41 · 🤖 · P2 · Desenhar PNG com pixels nítidos no app
- Depende de: T40
- Problema técnico: `<Image>` do React Native amplia imagem com borrão (filtro bilinear), o que estraga pixel art.
- Passos:
  1. `npx expo install @shopify/react-native-skia` e ler a doc da versão compatível com o SDK 57.
  2. Componente `mobile/src/game/PixelImage.tsx` que desenha um PNG com Skia usando amostragem **nearest** (`FilterMode.Nearest`, `MipmapMode.None`), recebendo `source`, `scale`.
  3. Arte em `shared/assets/pixel/`; um mapa `code → arquivo + âncora (x, y)` em `shared/src/game/pixel/atlas.ts`.
  4. `RoomScene` passa a desenhar com Skia: primeiro o PNG do item, se existir no atlas; senão o sprite de texto atual (assim dá para trocar a arte aos poucos).
  5. Escala: arredondar para um número inteiro de pixels físicos (`PixelRatio.get()`) para todos os pixels da arte ficarem do mesmo tamanho.
  6. Trocar as constantes e as posições de `shared/src/game/pixel/room.ts` pelas da seção 3.2 de `docs/arte.md` (quarto de 256×144, piso na linha 96, móveis encostados na linha 100) e ajustar `room.test.ts`.
  7. Personagem: empilhar as camadas na ordem da seção 4.4 de `docs/arte.md`. Escolher o arquivo do corpo por pose e por físico (`buildFor`), e trocar a cor da pele pela paleta da T44.
  8. **Animação pelo código (D12):** cada sprite tem 1 quadro só. Respiração: o personagem sobe 1 px e volta a cada 1,2 s. Comemorando: pulo de 6 px de altura, 0,5 s. Chama, rabo, peixe e pisca-pisca: balanço de 1 px para os lados a cada 0,6 s. Zzz: sobe 4 px e some, em loop de 2 s. Acordando: a pose aparece 1,5 s e depois troca para `frente_em_pe`.
  9. **Brilhos da noite pelo código (D12):** no lugar dos `_luz.png`, desenhar com Skia 3 círculos concêntricos na cor da fonte (opacidade 15%, 35% e 60%, raios 24, 14 e 6 px da arte). Fonte e cor: luminária (`fbb954`, na ponta da lâmpada), neon (`f04f78`, no centro da placa), tela do computador (`8fd3ff`, no centro do monitor), aquário (`8ff8e2`), abóbora (`f79617`) e árvore de Natal (`f9c22b`).

#### [ ] T42 · 🤖 · P3 · Mesma arte no site
- Depende de: T41
- `site/src/pixel/` passa a usar os PNG com CSS `image-rendering: pixelated`.

#### [ ] T43 · 🤖 · ❓ D3 · P3 · Quarto grande com tarefas numa folha de baixo
- Depende de: T41, D3
- O quarto ocupa a parte de cima da Hoje (uns 45% da altura); as tarefas ficam numa folha que sobe de baixo. Presentes (saída da noite, baú) e café viram objetos tocáveis **dentro** do quarto, em vez de cartões de texto.

#### [ ] T44 · 🤖 · P3 · Escolher tom de pele e cabelo
- Depende de: T40
- Hoje o personagem tem pele e cabelo fixos (`SKIN` e `h` em `shared/src/game/pixel/art/character.ts`). Colunas novas em `users` (`skin_tone`, `hair_style`, `hair_color`) com valores de uma lista fixa; escolha no cadastro e no Personagem; o sprite usa `recolor`.

#### [ ] T45 · 🤖 · ❓ D9 · P2 · Dormir às 22:00 e acordar no alarme (backend e app)
- Depende de: D9 (o visual novo usa a T41, mas a regra pode entrar antes, com a arte atual, que já tem o personagem dormindo)
- Regra: `docs/game-design.md`, seção 8.
- **O orquestrador detalha antes de delegar.** Esboço:
  1. Migration nova (o próximo número livre na hora) com `bed_time TIME NOT NULL DEFAULT '22:00'` e `wake_time TIME NOT NULL DEFAULT '07:00'` em `users`.
  2. Campos no `PATCH /me` e no perfil do app.
  3. `CharacterStateResolver`: entre `bed_time` e `wake_time` no fuso do usuário, o estado é `SLEEPING`, acima de qualquer outro.
  4. App: o quarto fica no período `NIGHT` com as luzes apagadas enquanto o personagem dorme, e a animação de acordar toca uma vez por dia.
  5. Testes de integração com `TestClock`, incluindo o caso em que a hora de dormir passa da meia-noite (ex.: 23:30 até 07:00).

#### [ ] T45b · 🤖 · ❓ D9 · P3 · Notificação do alarme
- Depende de: T45, e só se D9 = com notificação
- Agendar uma notificação local diária no `wake_time` com `expo-notifications`, igual aos lembretes que já existem.

#### [x] T46 · 🤖 · P2 · Script que limpa a imagem gerada por IA (feito em 10/12/2026)
- Depende de: D10 (paleta)
- Para quê: transformar a imagem do Gemini em pixel art de verdade (`docs/arte.md`, seção 7).
- Detalhado em 10/12/2026. Node puro (ESM, `.mjs`), única dependência `pngjs` (sem módulo nativo). Pasta `tools/pixelize/`:
  - `package.json`: `"name": "kumpri-pixelize"`, `"private": true`, `"type": "module"`, scripts `"test": "node --test"` e `"pixelize": "node pixelize.mjs"`; dependência instalada com `npm install pngjs` (gera `package-lock.json`, que vai para o Git).
  - `.gitignore`: `node_modules/`.
  - `palettes/resurrect-64.hex`: as 64 cores da Resurrect 64 (Kerrie Lake, lospec.com), uma por linha, sem `#`.
  - `lib.mjs` exporta:
    - `readHexPalette(texto)` → `[[r,g,b], …]` (ignora linhas vazias e espaços; erro se a linha não for hex de 6 dígitos);
    - `colorDistance(a, b)` → distância "redmean": `rm = (a.r+b.r)/2`; `sqrt((2+rm/256)·dr² + 4·dg² + (2+(255-rm)/256)·db²)`;
    - `nearestColor(rgb, paleta)` → a cor da paleta com menor `colorDistance`;
    - `isBackground(r,g,b,a, tolerancia)` → `a < 128` ou distância euclidiana simples a (255,0,255) `<= tolerancia`;
    - `pixelize(imagem, { largura, altura, paleta, tolerancia = 100 })`, onde `imagem = { width, height, data }` (RGBA, como o `pngjs`), devolve `{ width: largura, height: altura, data }`:
      1. marca cada pixel como fundo ou objeto (`isBackground`);
      2. caixa do objeto (menor retângulo com todos os pixels de objeto); sem nenhum → `throw new Error('Nenhum objeto encontrado: a imagem é só fundo.')`;
      3. escala `s = max(caixaL / largura, caixaA / altura)`; tamanho final do objeto `w = max(1, round(caixaL / s))`, `h = max(1, round(caixaA / s))`;
      4. para cada célula (cx, cy) de w×h: região da fonte `[caixaX + floor(cx·s), caixaX + floor((cx+1)·s))` × idem em y (mínimo 1 px); conta os pixels de objeto, cada um trocado por `nearestColor`; se os pixels de objeto forem **menos da metade** da região, a célula fica transparente; senão recebe a cor da paleta mais frequente (empate: a que apareceu primeiro);
      5. tela `largura × altura` toda transparente; o objeto entra em `x = floor((largura - w) / 2)`, `y = altura - h` (pisa na última linha);
      6. todo pixel de saída tem alfa 0 (RGB 0,0,0) ou 255.
  - `pixelize.mjs` (linha de comando): `node pixelize.mjs <entrada.png> --largura <n> --altura <n> --saida <arquivo.png> [--paleta <arquivo.hex>] [--tolerancia <n>]`. Paleta padrão: `palettes/resurrect-64.hex` relativo ao próprio script. Lê com `PNG.sync.read`, chama `pixelize`, grava com `PNG.sync.write`. Erro de argumento → mensagem em português, mostra o uso e sai com código 1. Sucesso → imprime `Salvo <saida> (<largura>x<altura>)`.
  - `pixelize.test.mjs` (`node:test` + `node:assert/strict`), com imagens geradas no próprio teste (sem arquivo binário):
    1. grade 8×5 de blocos 10×10 px com cores da paleta (cada bloco escolhido da paleta), com ruído de ±6 em cada canal, sobre fundo magenta com 20 px de margem → `pixelize` para 8×5 devolve exatamente as cores da grade;
    2. (corrigido depois da execução: o objeto sempre cresce até encher uma das direções) grade 8×5 em tela 8×8 → objeto em x=0, y=3, linhas 0 a 2 transparentes; grade 8×8 em tela 12×8 → objeto em x=2, y=0, colunas 0-1 e 10-11 transparentes;
    3. imagem toda magenta → lança o erro "Nenhum objeto encontrado";
    4. `nearestColor` de uma cor exata da paleta devolve ela mesma;
    5. toda saída tem alfa só 0 ou 255;
    6. `readHexPalette` do arquivo `palettes/resurrect-64.hex` tem 64 cores e a primeira é `[46,34,47]`.
  - `README.md` (português, curto): para que serve, `npm install`, exemplo de uso, e o lembrete de que o resultado ainda passa por ajuste à mão (`docs/arte.md`, seção 7).
- Verificação: em `tools/pixelize/`, `npm install` e `npm test` com todos os testes passando; e `node pixelize.mjs` sem argumentos sai com código 1 mostrando o uso.

#### [x] T47 · 🤖 · P2 · Processar todos os sprites de uma vez e gerar os arquivos simples (feito em 10/12/2026)
- Depende de: T46
- Para quê (D12): o Hugo não desenha. Ele só salva as imagens do Gemini com o nome certo numa pasta e roda **um** comando. Nenhum tamanho é digitado à mão, e o que é simples (escuridão, sombra, lombadas, Zzz, tons de pele) sai de um script.
- **Já criado pelo orquestrador:** `tools/pixelize/sprites.json`, com `{ "saida": "../../shared/assets/pixel", "sprites": [ { "nome", "pasta", "largura", "altura", "alturaObjeto"?, "preencher"? } ] }` e 95 itens. **Não altere esse arquivo.**
- Passos, todos em `tools/pixelize/`:
  1. `npm install jpeg-js` (JS puro). Em `lib.mjs`, criar `lerImagem(buffer, nomeDoArquivo)`: se a extensão (minúscula) for `.png`, usa `PNG.sync.read`; se for `.jpg` ou `.jpeg`, usa `jpeg.decode(buffer, { useTArray: true })`; senão, `throw new Error('Formato não suportado: use PNG ou JPG.')`. Devolve `{ width, height, data }`. Para isso, `lib.mjs` passa a importar `pngjs` e `jpeg-js`. Usar `lerImagem` no `pixelize.mjs`, no lugar do `PNG.sync.read`.
  2. Em `pixelize(imagem, opções)`, aceitar duas opções novas (usar as duas juntas → `throw new Error('Use alturaObjeto ou preencher, não os dois.')`):
     - `alturaObjeto` (inteiro): no passo 3, a escala passa a ser `s = caixaA / alturaObjeto`. `w` e `h` são calculados igual. Se `w > largura` ou `h > altura` → ``throw new Error(`O objeto ficou com ${w}x${h} e não cabe em ${largura}x${altura}. Gere de novo com os braços mais junto ao corpo.`)``. Serve para o personagem ficar na mesma escala em todas as poses.
     - `preencher` (booleano): pula o passo 1 (todo pixel é objeto, nada é fundo). A caixa vira o maior recorte central da imagem com a proporção `largura/altura`: se `width/height > largura/altura`, então `caixaA = height`, `caixaL = round(height·largura/altura)`, `caixaX = floor((width-caixaL)/2)`, `caixaY = 0`; senão, `caixaL = width`, `caixaA = round(width·altura/largura)`, `caixaX = 0`, `caixaY = floor((height-caixaA)/2)`. O resto segue igual. Serve para o fundo do quarto, que não tem magenta.
  3. `pixelize.mjs`: opções novas `--altura-objeto <n>` (inteiro maior que zero) e `--preencher` (sem valor). Antes de gravar, `fs.mkdirSync(path.dirname(saida), { recursive: true })`. Atualizar o texto `USO`.
  4. Em `lib.mjs`, criar a função pura `planejarLote(sprites, arquivos)`, em que `sprites` é a lista do `sprites.json` e `arquivos` são nomes de arquivo da pasta de entrada. Um arquivo combina com o sprite se o nome sem extensão for igual a `sprite.nome` e a extensão (minúscula) for `.png`, `.jpg` ou `.jpeg`. Devolve `{ fazer: [{ sprite, arquivo }], faltando: [sprite.nome], ignorados: [arquivo] }`, em que `ignorados` são os arquivos que não combinam com nenhum sprite. Se dois arquivos combinarem com o mesmo sprite, o primeiro em ordem alfabética vai para `fazer` e o outro para `ignorados`.
  5. `lote.mjs` (script `"tudo": "node lote.mjs"`): lê `sprites.json`; a entrada é `entrada/` ao lado do script (cria se não existir); chama `planejarLote`. Para cada item de `fazer`, roda `pixelize` com `largura`, `altura`, `alturaObjeto` e `preencher` do sprite e grava em `<saida>/<pasta>/<nome>.png`, com caminhos relativos ao script e a pasta criada se faltar. Imprime `OK <pasta>/<nome>.png` ou `ERRO <arquivo>: <mensagem>` e segue para o próximo. Para cada ignorado, imprime `IGNORADO <arquivo> (nome fora da lista de docs/prompts-sprites.md)`. No fim, `Prontos: X | Com erro: Y | Faltando: Z de N`. Sai com código 1 se Y > 0, senão com 0.
  6. `simples.mjs` (script `"simples": "node simples.mjs"`): grava em `<saida>` (a mesma do `sprites.json`), criando as pastas. Cores em hex da Resurrect 64:
     - `room/noite_luz.png`, 256×144: todo pixel `323353` com alfa 140;
     - `room/sombra_objeto.png`, 32×6: pixel (x, y) pintado com `2e222f` e alfa 102 se `((x+0.5-16)/16)² + ((y+0.5-3)/3)² <= 1`; o resto transparente;
     - `room/lombadas.png`, 24×13: 8 lombadas de 3 px de largura (a lombada i ocupa x de 3i a 3i+2), alturas `[12,13,12,12,13,12,12,13]` pisando na linha 12, cores `[b33831, 4d65b4, 239063, f9c22b, 6b3e75, cd683d, 0b8a8f, c32454]`, e a 3ª linha de cima de cada lombada em `c7dcd0`; alfa 255; o resto transparente;
     - `character/body/zzz.png`, 12×10, `#` = `c7dcd0` com alfa 255 e `.` = transparente, linhas de cima para baixo: `......#####.`, `.........#..`, `........#...`, `.......#....`, `......#####.`, `............`, `.###........`, `..#.........`, `.###........`, `............`;
     - `character/skin/tons.png`, 3×4 (colunas: sombra, base, luz; linhas: clara, média, morena, negra): `f68181 fca790 fdcbb0` / `cd683d e6904e fbb954` / `9e4539 cd683d e6904e` / `6e2727 9e4539 cd683d`, alfa 255 (valores iniciais; a T44 pode ajustar).
     Imprime `Salvo <caminho>` para cada um.
  7. `.gitignore`: acrescentar `entrada/`.
  8. Testes novos em `pixelize.test.mjs`:
     7. `alturaObjeto`: grade 8×8 de blocos de 10 px sobre magenta, `pixelize` com largura 10, altura 10 e `alturaObjeto` 4 → objeto 4×4 em x=3, y=6, e o resto transparente;
     8. `alturaObjeto` grande demais (mesma grade, largura 10, altura 10, `alturaObjeto` 20) → lança um erro com "não cabe";
     9. `preencher`: imagem 20×10 sem magenta, metade esquerda com uma cor da paleta e metade direita com outra, saída 4×2 → colunas 0-1 com a 1ª cor, colunas 2-3 com a 2ª, todo alfa 255;
     10. `planejarLote` com sprites `a`, `b` e `c` e arquivos `a.png`, `B.JPG`, `x.png` e `a.jpg` → `fazer` = [`a` com `a.jpg`], `faltando` = [`b`, `c`], `ignorados` = [`B.JPG`, `a.png`, `x.png`]. O nome compara exato (`B` ≠ `b`); só a extensão ignora maiúsculas. `ignorados` sai na ordem do `Array.prototype.sort()` padrão;
     11. `lerImagem` com nome `foto.gif` → lança "Formato não suportado".
  9. `README.md`: explicar `npm run tudo` (salvar as imagens em `entrada/` com o nome de `docs/prompts-sprites.md`) e `npm run simples`.
- Verificação: `npm test` todo verde; `npm run simples` cria os 5 arquivos com os tamanhos acima; `npm run tudo` com `entrada/` vazia imprime `Prontos: 0 | Com erro: 0 | Faltando: 95 de 95` e sai com 0. **Apagar os arquivos gerados em `shared/assets/pixel/` depois de conferir** (eles entram quando o Hugo rodar de verdade).

### Fase 6 — Ideias de funcionalidades (backlog, sem ordem)

Cada uma vira tarefa detalhada só quando o Hugo escolher.

- **Timer de foco** dentro da tarefa (pomodoro): o personagem aparece estudando ou no computador enquanto o tempo corre; ao fim, conclui a tarefa. Aproveita o estado `STUDYING`/`AT_COMPUTER` que já existe.
- **Grupos de amigos** com ranking só entre eles (o global desanima quem está começando). O ranking já é modelado como (período, métrica, escopo).
- **Revisão de domingo**: 2 minutos para ver a semana e planejar a próxima, com o resumo semanal que já existe.
- **Sons 8-bit** curtos ao concluir (com opção de desligar).
- **Widget** na tela inicial do celular com a próxima tarefa (precisa de código nativo; fazer depois das lojas).
- **Concluir sem internet** e mandar quando voltar.
- **Desfazer** uma conclusão nos primeiros 5 minutos (hoje a regra RN13 proíbe; mudar exige rever recompensas).
- **Avisos do servidor** (push) para baú, saída da noite e sequência em risco.
- **Plano Pro** (já previsto no modelo): temas de quarto, escritório, roupas exclusivas, histórico longo.

---

## 6. Ordem sugerida

1. T00 → T01, T02, T05, T04 (rápidas, tiram riscos)
2. T03, T07, T30, T31, T32 (a tela já fica mais leve)
3. Hugo responde D1 a D8
4. T10 → T11 → T12 (login completo; Hugo aprendendo)
5. T20, T21
6. T33, T34, T35, T37
7. Fase 5 (arte): T47 primeiro, depois o Hugo gera a Fase A (T40) e a T41; depois T13, T14 e Fase 6

---

## 7. Registro

| Data | Tarefa | O que mudou | Arquivos |
|---|---|---|---|
| 08/12/2026 | — | Análise completa do repositório e criação deste arquivo. Nenhum código alterado. `mvnw verify` do backend passou; mobile, shared e site não foram verificados (Node ausente). | `ORQUESTRACAO.md` |
| 08/12/2026 | — | Fluxo com 3 agentes: agente executor (Sonnet), agente QA (Opus, só leitura) e comando `/tarefa` para o orquestrador. Seção 1.1 explica o uso. Nenhum código do app alterado. | `.claude/agents/executor.md`, `.claude/agents/qa.md`, `.claude/skills/tarefa/SKILL.md`, `ORQUESTRACAO.md` |
| 08/12/2026 | T04 | Índice `ix_proofs_user` em `proofs (user_id)`. Executor criou; QA aprovado (sem BOM, V1–V16 intactas, Flyway aplicou a v17, `mvnw verify`: 102 testes de unidade e 87 de integração verdes). **A próxima migration livre agora é `V18`.** | `backend/src/main/resources/db/migration/V17__add_proofs_user_index.sql` |
| 08/12/2026 | — | Prompt reutilizável para montar a pasta `orquestracao/` (orquestrador, executor, QA) em qualquer projeto e qualquer IA, com guia de uso. O Kumpri continua no formato atual (este arquivo na raiz). | `PROMPT-ORQUESTRACAO.md` |
| 09/12/2026 | T05 | Swagger e `/v3/api-docs` desligados por padrão (`API_DOCS_ENABLED`, padrão `false`); ligados nos perfis `dev` e `test`; variável repassada no Compose e documentada. Orquestrador acrescentou à tarefa o passo do `docker-compose.yml` e o aviso de UTF-8. QA aprovado: nomes das propriedades conferidos no jar do springdoc 3.1.1, sem mojibake, `mvnw verify` verde (102 unitários e 87 de integração). Observação do QA: aparece um stack trace no log perto do `DayClosingJobTest`, sem teste falhando — olhar junto com a T20. |
| 09/12/2026 | T00 | Hugo instalou o Node (o `winget` deu erro 1603 porque já havia a v26.15.0, que funciona). `npm ci` em `shared/`, `site/` e `mobile/`, sem alterar lockfiles. Foto inicial: **tudo verde** — shared typecheck e 42 testes; site lint e build; mobile typecheck, lint e 2 testes. Nenhuma tarefa nova. | — |
| 09/12/2026 | T01 | `pickPhoto` devolve `photo`, `denied` ou `canceled`; cancelar não mostra mais o aviso de permissão. Orquestrador passou o código exato ao executor. QA aprovado: typecheck, lint e testes do `mobile/` verdes, diff só no arquivo da tarefa. Teste manual no celular **ainda não feito** (sem aparelho no ambiente). Da revisão saiu a T07 (exceção ao abrir câmera/galeria). | `mobile/src/features/today/CompleteSheet.tsx` |
| 10/12/2026 | — | Visão de arte do Hugo registrada: anime feito à mão, começa no chão com o celular, dorme às 22:00 e acorda no alarme, corpo evolui com o treino. Criada a bíblia de arte (tamanhos, poses, 4 físicos, todos os itens, prompts do Gemini). D4 revisada (personagem 48×64); D9, D10 e D11 novas; T40 e T41 atualizadas; T45, T45b e T46 novas; regra 10. Nenhum código alterado. | `docs/arte.md`, `docs/game-design.md`, `README.md`, `ORQUESTRACAO.md` |
| 10/12/2026 | T46 | D10 = Resurrect 64. Script `tools/pixelize` (Node + pngjs): tira o fundo magenta, reduz para o tamanho exato, força a paleta e põe o objeto pisando na última linha. Executor apontou que o teste 2 da tarefa contradizia o algoritmo; o orquestrador corrigiu o texto. QA aprovado: 6 testes verdes, casos de borda (imagem menor que a tela, arredondamento) e teste ponta a ponta com PNG real. | `tools/pixelize/` |
| 10/12/2026 | — | Commit `dd21f0c` na branch `melhorias-orquestracao-arte` com T04, T05, T01, T46, docs de arte/visão e os agentes. Nada enviado ao GitHub. | (todos acima) |
| 10/12/2026 | — | Hugo não desenha pixel art: decisão D12 (1 quadro e animação pelo código, brilhos pelo código, arquivos simples por script, sem retoque obrigatório) e D13 em aberto (camadas de roupa e cabelo). Criados `tools/pixelize/sprites.json` (95 sprites com tamanho e pasta) e a tarefa T47 (`npm run tudo` e `npm run simples`). `docs/prompts-sprites.md` reescrito: prompts curtos, uma coisa por imagem, sem números para digitar. T40, T41 (passos 8 e 9) e ordem atualizados. | `ORQUESTRACAO.md`, `docs/prompts-sprites.md`, `docs/arte.md`, `tools/pixelize/sprites.json` |
| 10/12/2026 | T47 | `npm run tudo` (lote pelo `sprites.json`, aceita PNG e JPG, avisa OK/ERRO/IGNORADO e o que falta) e `npm run simples` (noite_luz, sombra, lombadas, zzz, tons de pele). `pixelize` ganhou `--altura-objeto` (mesma escala do personagem em todas as poses) e `--preencher` (fundo do quarto). QA aprovado: 11 testes, os 5 arquivos simples conferidos pixel a pixel e um lote ponta a ponta com PNG, JPG, nome errado, arquivo corrompido e personagem largo demais. Obs.: com `x.jpg` e `x.png` juntos, vale o `.jpg`, e o outro aparece como IGNORADO. | `tools/pixelize/` |
