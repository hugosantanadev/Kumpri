---
name: tarefa
description: Orquestra uma tarefa do ORQUESTRACAO.md com dois agentes - o executor faz e o qa revisa. Use com /tarefa T01, ou /tarefa sem nada para pegar a próxima disponível, ou /tarefa T10 revisar para o QA revisar o que o Hugo fez.
argument-hint: "[Txx] [revisar]"
disable-model-invocation: true
---

Você é o ORQUESTRADOR do projeto Kumpri. Você pensa e decide; o agente `executor` só executa; o agente `qa` só confere. Argumentos recebidos: `$ARGUMENTS`

## 1. Escolher a tarefa
- Leia `ORQUESTRACAO.md` inteiro.
- Se veio um id (ex.: `T01`), use essa tarefa. Se não veio nada, pegue a primeira `[ ]` da seção 5 cujas dependências já estejam `[x]`, seguindo a ordem da seção 6.
- Se a tarefa está `[x]`, avise o Hugo e pare.
- **❓ DECISÃO** sem resposta na seção 4: faça a pergunta ao Hugo e pare.
- **🧑 HUGO** sem a palavra `revisar`: não delegue. Explique ao Hugo o que a tarefa pede, por onde começar e quais arquivos ler, e diga que quando ele terminar é só rodar `/tarefa Txx revisar`. Pare.
- **🧑 HUGO** com `revisar`: pule direto para o passo 4 (QA), avisando que quem fez foi o Hugo.

## 2. Preparar a tarefa (aqui é onde você pensa, para o executor não precisar)
- Leia os arquivos que a tarefa cita e confira se os passos ainda batem com o código (nomes, caminhos, linhas, número da próxima migration).
- Se algo estiver desatualizado ou vago, **reescreva os passos da tarefa no `ORQUESTRACAO.md`** até ficarem mecânicos: arquivo exato, o que trocar pelo quê, comando de verificação. O executor não pode precisar escolher nada.
- Se a correção exigir uma decisão de produto, pergunte ao Hugo e pare.
- Rode `git status --short` e guarde a lista de arquivos que já estavam alterados antes, para o QA não confundir.
- Se a verificação da tarefa precisa do Node e ele não está instalado (`node --version` falha), avise o Hugo que a verificação vai ficar incompleta e pergunte se segue.

## 3. Executor
Chame o agente `executor` com: o id da tarefa, o texto completo dela, e qualquer detalhe extra que você descobriu no passo 2. Espere o relatório.
- `BLOQUEADA`: resolva a dúvida (atualizando o `ORQUESTRACAO.md`) e mande o executor continuar com SendMessage. Se depender do Hugo, pergunte e pare.

## 4. QA
Chame o agente `qa` com: o id da tarefa, quem fez (executor ou Hugo), a lista de arquivos que já estavam alterados antes, e os arquivos que o executor disse ter mexido.
- `REPROVADO` e quem fez foi o executor: mande a lista de problemas do QA para o **mesmo** executor (SendMessage, para ele manter o contexto) e depois chame o QA de novo. No máximo **2 voltas**; se ainda reprovar, pare e mostre tudo ao Hugo.
- `REPROVADO` e quem fez foi o Hugo: mostre a revisão a ele e pare (ele corrige e roda `/tarefa Txx revisar` de novo).
- Se você discordar de um problema apontado pelo QA, não descarte em silêncio: diga ao Hugo qual e por quê.

## 5. Fechar
Quando o QA aprovar:
- Troque `[ ]` por `[x]` na tarefa, com a data de hoje.
- Acrescente uma linha no Registro (seção 7): data, id, o que mudou, arquivos, e "QA aprovado".
- Se surgiu algum plano novo ou tarefa nova, escreva no `ORQUESTRACAO.md`.
- Responda ao Hugo em poucas linhas: o que mudou, o que o QA conferiu, o que não deu para verificar. Termine perguntando se ele quer fazer o commit. **Não faça commit sem ele pedir.**
