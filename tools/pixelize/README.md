# pixelize

Transforma uma imagem gerada por IA (objeto sobre fundo magenta) em pixel art de verdade: recorta o objeto, reduz para o tamanho pedido e usa só as cores da paleta (Resurrect 64 por padrão).

## Instalar

```
npm install
```

## Usar

```
node pixelize.mjs entrada.png --largura 48 --altura 64 --saida saida.png
```

Opções: `--paleta <arquivo.hex>` (uma cor por linha, sem `#`) e `--tolerancia <n>` (quão perto do magenta conta como fundo; padrão 100).

Aceita PNG ou JPG. Opções extras: `--altura-objeto <n>` (altura fixa do objeto, para o personagem ficar na mesma escala em todas as poses) e `--preencher` (sem fundo magenta: recorta o centro da imagem na proporção da saída, usado no fundo do quarto). As duas não podem ser usadas juntas.

## Processar tudo de uma vez

```
npm run tudo
```

Salve as imagens geradas em `entrada/` com o nome de `docs/prompts-sprites.md` (por exemplo `quarto_base.png`). O comando lê `sprites.json`, faz o tamanho de cada sprite e grava em `shared/assets/pixel/<pasta>/<nome>.png`. Mostra `OK`, `ERRO` ou `IGNORADO` por arquivo e, no fim, quantos estão prontos, com erro e faltando. Pode rodar de novo quantas vezes quiser.

## Arquivos simples

```
npm run simples
```

Gera por código, em `shared/assets/pixel/`, o que não precisa de imagem da IA: `room/noite_luz.png`, `room/sombra_objeto.png`, `room/lombadas.png`, `character/body/zzz.png` e `character/skin/tons.png`.

## Testes

```
npm test
```

O resultado ainda passa por ajuste à mão no programa de desenho (`docs/arte.md`, seção 7).
