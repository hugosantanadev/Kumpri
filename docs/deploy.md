# Como publicar o GasmTask

O GasmTask tem três partes, e cada uma vai para um lugar:

| Parte | Pasta | Onde roda |
|---|---|---|
| API (Spring Boot) + site de divulgação | `backend/` + `site/` + `shared/` | Uma imagem Docker só, num serviço de contêiner (recomendado: Railway), com PostgreSQL |
| App do celular (React Native + Expo) | `mobile/` + `shared/` | Montado na nuvem pelo EAS (Expo) e enviado para a Google Play e a App Store |

O site (início, `/privacidade`, `/termos` e `/excluir-conta`) vai dentro da mesma imagem da API: um endereço só, por exemplo `https://gasmtask.up.railway.app`, serve as duas coisas. É esse endereço que o app usa para a API e para abrir a privacidade e os termos.

Nenhum passo precisa de Docker no seu computador nem de Mac: o Railway monta a imagem do servidor e o EAS monta o app (inclusive o de iPhone).

---

## Parte 1. API e site no Railway

[Railway](https://railway.com): US$ 5 por mês com US$ 5 de uso incluídos (conta nova vem com crédito de teste). O app não dorme, tem PostgreSQL e volume para as fotos de prova. Pela linha de comando, a pasta vai direto do seu computador: o código não precisa estar no GitHub.

1. Instale a CLI e entre na conta:

   ```bash
   npm install -g @railway/cli
   railway login
   ```

2. Na pasta do projeto (a raiz, onde está o `Dockerfile`), crie o projeto, o banco e o serviço:

   ```bash
   railway init
   railway add --database postgres
   railway add --service app
   ```

3. No painel (projeto → serviço **app** → **Variables**), defina as variáveis. Use o painel, não o terminal: o PowerShell entende o `${{...}}` como variável dele.

   | Variável | Valor |
   |---|---|
   | `DB_URL` | `jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}` |
   | `DB_USER` | `${{Postgres.PGUSER}}` |
   | `DB_PASSWORD` | `${{Postgres.PGPASSWORD}}` |
   | `JWT_SECRET` | um valor novo e aleatório (`openssl rand -base64 48`), diferente do de desenvolvimento |
   | `AUTH_COOKIE_SECURE` | `true` |
   | `RAILWAY_RUN_UID` | `0` (o volume do Railway só aceita escrita do root) |
   | `JAVA_TOOL_OPTIONS` | `-Xmx350m` (limita a memória do Java; o Railway cobra pela memória usada) |
   | `VITE_CONTACT_EMAIL` | o e-mail de contato e de pedidos de dados (aparece no site; as lojas exigem um) |
   | `VITE_PLAY_STORE_URL` | o link do app na Google Play, quando existir (antes disso, o site mostra "em breve") |
   | `VITE_APP_STORE_URL` | o link na App Store, quando existir |
   | `BOOKS_AFFILIATE_TAG` | opcional: a sua tag do programa de afiliados da Amazon (Amazon Associados) |

   As `VITE_*` entram no site na hora da montagem: depois de mudar uma, publique de novo (passo 5).

4. Adicione um volume em `/app/data`, para as fotos de prova sobreviverem a novas versões:

   ```bash
   railway service app
   railway volume add --mount-path /app/data
   ```

5. Publique:

   ```bash
   railway up --service app
   ```

   A primeira montagem leva de 5 a 10 minutos; as migrations do banco rodam sozinhas ao subir.

6. Em **Settings → Networking**, gere um domínio (`…up.railway.app`) ou ligue o seu. O HTTPS vem pronto.

7. Confira: abra `https://SEU-DOMINIO/` (o site), `https://SEU-DOMINIO/privacidade` e `https://SEU-DOMINIO/actuator/health` (deve responder `{"status":"UP"}`).

Para atualizar o servidor depois, rode `railway up --service app` de novo. O `railway up` respeita o `.gitignore`, então o `.env` não vai junto.

**Com o GitHub (opcional):** em vez da CLI, crie o serviço com **Deploy from GitHub repo**; cada `git push` na `main` publica sozinho. Funciona com repositório privado, que é o recomendado para o código não ficar aberto.

**Banco no Supabase (opcional):** pule o `railway add --database postgres` e use o **Session pooler** do Supabase (Project Settings → Database → Connection string): `DB_URL=jdbc:postgresql://aws-0-<região>.pooler.supabase.com:5432/postgres?sslmode=require`, `DB_USER=postgres.<id-do-projeto>` e a senha do banco. O pooler da porta 6543 não serve (o Hibernate usa prepared statements), e o plano grátis pausa o projeto depois de 7 dias sem uso.

---

## Parte 2. Testar o app no seu celular

### Rápido, ligado no seu computador (Expo Go)

1. Instale o **Expo Go** no celular (Play Store ou App Store).
2. No computador, suba a API (pasta `backend`):

   ```bash
   mvnw.cmd spring-boot:run
   ```

3. Em `mobile/.env` (copie de `mobile/.env.example`), defina `EXPO_PUBLIC_API_PORT` com a porta da API (a mesma do `SERVER_PORT` do `.env` da raiz).
4. Na pasta `mobile`:

   ```bash
   npm install
   npx expo start
   ```

5. Leia o QR code com a câmera (iPhone) ou com o Expo Go (Android). Celular e computador precisam estar na mesma rede Wi-Fi; se o Windows perguntar, libere o Node e o Java no firewall.

O app usa o IP do computador na rede e a porta da API. Com o perfil `dev` do backend, entre com **demo@gasmtask.app** / **demo1234**.

### Um APK de verdade, apontando para o servidor publicado

1. Crie uma conta grátis em [expo.dev](https://expo.dev) e instale a CLI do EAS:

   ```bash
   npm install -g eas-cli
   eas login
   ```

2. Na pasta `mobile`, ligue o projeto à sua conta (isso grava o `projectId` no `app.json`):

   ```bash
   eas init
   ```

3. Diga ao app onde está a API, nos ambientes do EAS (troque pelo seu domínio):

   ```bash
   eas env:create --environment preview --name EXPO_PUBLIC_API_URL --value https://SEU-DOMINIO --visibility plaintext
   eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://SEU-DOMINIO --visibility plaintext
   ```

4. Monte o APK de teste (na nuvem, de 10 a 20 minutos na fila grátis):

   ```bash
   eas build --platform android --profile preview
   ```

5. No fim, o EAS mostra um link e um QR code: abra no celular Android, baixe e instale o APK (o Android pede para permitir a instalação de fontes desconhecidas).

---

## Parte 3. Publicar na Google Play

1. **Conta de desenvolvedor:** [Google Play Console](https://play.google.com/console), taxa única de US$ 25, com verificação de identidade.
2. **Criar o app** no Play Console: nome GasmTask, idioma português (Brasil), app, grátis.
3. **Montar o pacote de produção** (formato AAB, o que a loja pede):

   ```bash
   eas build --platform android --profile production
   ```

4. **Enviar:** no Play Console, em **Testar → Teste interno**, crie uma versão e envie o arquivo `.aab` baixado do EAS. (Depois, para automatizar, `eas submit --platform android` envia sozinho, com uma chave de conta de serviço do Google Cloud.)
5. **Preencher a ficha da loja e as declarações** (menu **Política do app** e **Presença na loja**):
   - **Política de privacidade:** `https://SEU-DOMINIO/privacidade`
   - **Exclusão de conta:** o app permite excluir a conta (Perfil → Conta → Excluir conta) e o link `https://SEU-DOMINIO/excluir-conta`
   - **Segurança dos dados:** coleta nome, e-mail, fotos (opcionais, só para a pessoa), atividade no app; tudo criptografado em trânsito; a pessoa pode pedir a exclusão; nada é compartilhado para publicidade nem vendido
   - **Acesso ao app:** crie uma conta só para a revisão do Google (com algumas missões) e informe o e-mail e a senha
   - **Classificação de conteúdo, público-alvo (13 anos ou mais), anúncios (não tem)**
   - **Ficha:** descrição curta e completa, ícone 512 × 512 (`mobile/assets/icon.png` serve), imagem de destaque 1024 × 500 e pelo menos duas capturas de tela do celular
6. **Teste fechado obrigatório:** contas pessoais novas só liberam a produção depois de um teste fechado com **pelo menos 12 testadores por 14 dias seguidos**. Crie a faixa **Teste fechado**, adicione os e-mails (amigos, família) e mande o link de convite. Passados os 14 dias, peça o acesso à produção no painel.
7. **Produção:** promova a versão para **Produção**. A primeira revisão leva de algumas horas a alguns dias. Quando sair, copie o link da loja para a variável `VITE_PLAY_STORE_URL` no Railway e publique o servidor de novo.

## Parte 4. Publicar na App Store (iPhone)

1. **Conta:** [Apple Developer Program](https://developer.apple.com/programs/), US$ 99 por ano. Não precisa de Mac: o EAS cuida dos certificados e monta o app na nuvem.
2. **Montar e enviar:**

   ```bash
   eas build --platform ios --profile production
   eas submit --platform ios
   ```

   O `eas submit` cria o app no App Store Connect (bundle `app.gasmtask`) e envia a versão para o **TestFlight**, onde você testa no próprio iPhone.
3. **No App Store Connect:** capturas de tela (iPhone 6,7"), descrição, palavras-chave, URL da política de privacidade (`https://SEU-DOMINIO/privacidade`), a seção **Privacidade do app** (as mesmas respostas da Google Play), classificação etária e a conta de revisão (e-mail e senha).
4. Envie para a revisão. A Apple exige que a conta possa ser excluída de dentro do app: já está em Perfil → Conta → Excluir conta.

---

## Atualizar depois

| O que mudou | Como publicar |
|---|---|
| Backend ou site | `railway up --service app` (ou `git push`, se ligou o GitHub) |
| Telas e regras do app (só JavaScript) | novo build (`eas build ... --profile production`) e nova versão nas lojas; ou, mais rápido, EAS Update (abaixo) |
| Ícone, permissões, pacotes nativos | sempre um build novo e uma versão nova nas lojas |

**EAS Update (opcional):** manda correções de JavaScript direto para os celulares, sem passar pela revisão da loja. Para ligar, uma vez:

```bash
npx expo install expo-updates
eas update:configure
eas build --platform all --profile production
```

Depois, a cada correção: `eas update --channel production --message "o que mudou"`.

## Segurança antes de abrir para o público

- `JWT_SECRET` novo e forte em produção, nunca o de desenvolvimento. O `.env` nunca vai para o Git.
- Nunca suba o servidor com o perfil `dev` em produção: ele cria a conta demo com senha pública.
- `AUTH_COOKIE_SECURE=true` atrás de HTTPS.
- Deixe o repositório do GitHub **privado**.
- Revise os textos de privacidade e termos (`site/src/pages/LegalPages.tsx`) com quem entende de LGPD antes de cobrar por algo.

## Quanto custa

| Item | Valor |
|---|---|
| Railway (API, site e banco) | US$ 5 por mês, com US$ 5 de uso incluídos |
| Expo / EAS | grátis no plano Free (fila de build mais lenta); planos pagos para builds rápidos |
| Google Play | US$ 25, uma vez |
| Apple Developer | US$ 99 por ano |
| Domínio próprio (opcional) | cerca de R$ 40 por ano (`.com.br`) |
