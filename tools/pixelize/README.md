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

## Testes

```
npm test
```

O resultado ainda passa por ajuste à mão no programa de desenho (`docs/arte.md`, seção 7).
