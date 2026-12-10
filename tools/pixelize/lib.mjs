// Lê um texto com uma cor hex (6 dígitos, sem #) por linha.
export function readHexPalette(texto) {
  const cores = []
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.trim()
    if (linha === '') continue
    if (!/^[0-9a-fA-F]{6}$/.test(linha)) {
      throw new Error(`Linha de paleta inválida: "${linha}"`)
    }
    cores.push([
      parseInt(linha.slice(0, 2), 16),
      parseInt(linha.slice(2, 4), 16),
      parseInt(linha.slice(4, 6), 16),
    ])
  }
  return cores
}

// Distância "redmean" entre duas cores [r, g, b].
export function colorDistance(a, b) {
  const rm = (a[0] + b[0]) / 2
  const dr = a[0] - b[0]
  const dg = a[1] - b[1]
  const db = a[2] - b[2]
  return Math.sqrt(
    (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db,
  )
}

// A cor da paleta mais próxima de rgb.
export function nearestColor(rgb, paleta) {
  let melhor = paleta[0]
  let menor = Infinity
  for (const cor of paleta) {
    const d = colorDistance(rgb, cor)
    if (d < menor) {
      menor = d
      melhor = cor
    }
  }
  return melhor
}

// Fundo = transparente ou perto do magenta (255, 0, 255).
export function isBackground(r, g, b, a, tolerancia) {
  if (a < 128) return true
  const dr = r - 255
  const dg = g
  const db = b - 255
  return Math.sqrt(dr * dr + dg * dg + db * db) <= tolerancia
}

export function pixelize(imagem, { largura, altura, paleta, tolerancia = 100 }) {
  const { width, height, data } = imagem

  // 1. fundo ou objeto
  const objeto = new Uint8Array(width * height)
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4
      if (!isBackground(data[i], data[i + 1], data[i + 2], data[i + 3], tolerancia)) {
        objeto[y * width + x] = 1
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  // 2. caixa do objeto
  if (maxX < 0) {
    throw new Error('Nenhum objeto encontrado: a imagem é só fundo.')
  }
  const caixaX = minX
  const caixaY = minY
  const caixaL = maxX - minX + 1
  const caixaA = maxY - minY + 1

  // 3. escala e tamanho final
  const s = Math.max(caixaL / largura, caixaA / altura)
  const w = Math.max(1, Math.round(caixaL / s))
  const h = Math.max(1, Math.round(caixaA / s))

  // 5. tela toda transparente
  const saida = new Uint8Array(largura * altura * 4)
  const offX = Math.floor((largura - w) / 2)
  const offY = altura - h

  // 4. cada célula vira uma cor da paleta (ou transparente)
  for (let cy = 0; cy < h; cy++) {
    const y0 = caixaY + Math.floor(cy * s)
    const y1 = Math.max(y0 + 1, caixaY + Math.floor((cy + 1) * s))
    for (let cx = 0; cx < w; cx++) {
      const x0 = caixaX + Math.floor(cx * s)
      const x1 = Math.max(x0 + 1, caixaX + Math.floor((cx + 1) * s))

      let total = 0
      let deObjeto = 0
      const contagem = new Map()
      for (let y = y0; y < y1 && y < height; y++) {
        for (let x = x0; x < x1 && x < width; x++) {
          total++
          if (!objeto[y * width + x]) continue
          deObjeto++
          const i = (y * width + x) * 4
          const cor = nearestColor([data[i], data[i + 1], data[i + 2]], paleta)
          contagem.set(cor, (contagem.get(cor) ?? 0) + 1)
        }
      }
      if (total === 0 || deObjeto * 2 < total) continue

      // mais frequente; empate fica com a que apareceu primeiro (Map mantém a ordem)
      let vencedora = null
      let maior = 0
      for (const [cor, n] of contagem) {
        if (n > maior) {
          maior = n
          vencedora = cor
        }
      }
      const o = ((offY + cy) * largura + (offX + cx)) * 4
      saida[o] = vencedora[0]
      saida[o + 1] = vencedora[1]
      saida[o + 2] = vencedora[2]
      saida[o + 3] = 255
    }
  }

  return { width: largura, height: altura, data: saida }
}
