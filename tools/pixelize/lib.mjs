import path from 'node:path'
import { PNG } from 'pngjs'
import jpeg from 'jpeg-js'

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

// Lê PNG ou JPG e devolve { width, height, data } (RGBA).
export function lerImagem(buffer, nomeDoArquivo) {
  const ext = path.extname(nomeDoArquivo).toLowerCase()
  if (ext === '.png') {
    const png = PNG.sync.read(buffer)
    return { width: png.width, height: png.height, data: png.data }
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    const jpg = jpeg.decode(buffer, { useTArray: true })
    return { width: jpg.width, height: jpg.height, data: jpg.data }
  }
  throw new Error('Formato não suportado: use PNG ou JPG.')
}

// Decide quais sprites têm arquivo na pasta de entrada.
export function planejarLote(sprites, arquivos) {
  const fazer = []
  const faltando = []
  const usados = new Set()
  const ordenados = [...arquivos].sort()
  for (const sprite of sprites) {
    const achado = ordenados.find((arquivo) => {
      const ext = path.extname(arquivo)
      const nome = arquivo.slice(0, arquivo.length - ext.length)
      return nome === sprite.nome && ['.png', '.jpg', '.jpeg'].includes(ext.toLowerCase())
    })
    if (achado === undefined) {
      faltando.push(sprite.nome)
    } else {
      fazer.push({ sprite, arquivo: achado })
      usados.add(achado)
    }
  }
  const ignorados = arquivos.filter((arquivo) => !usados.has(arquivo)).sort()
  return { fazer, faltando, ignorados }
}

export function pixelize(
  imagem,
  { largura, altura, paleta, tolerancia = 100, alturaObjeto, preencher = false },
) {
  if (alturaObjeto !== undefined && preencher) {
    throw new Error('Use alturaObjeto ou preencher, não os dois.')
  }
  const { width, height, data } = imagem

  // 1. fundo ou objeto
  const objeto = new Uint8Array(width * height)
  let caixaX
  let caixaY
  let caixaL
  let caixaA
  if (preencher) {
    objeto.fill(1)
    if (width / height > largura / altura) {
      caixaA = height
      caixaL = Math.round((height * largura) / altura)
      caixaX = Math.floor((width - caixaL) / 2)
      caixaY = 0
    } else {
      caixaL = width
      caixaA = Math.round((width * altura) / largura)
      caixaX = 0
      caixaY = Math.floor((height - caixaA) / 2)
    }
  } else {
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
    caixaX = minX
    caixaY = minY
    caixaL = maxX - minX + 1
    caixaA = maxY - minY + 1
  }

  // 3. escala e tamanho final
  const s =
    alturaObjeto !== undefined
      ? caixaA / alturaObjeto
      : Math.max(caixaL / largura, caixaA / altura)
  const w = Math.max(1, Math.round(caixaL / s))
  const h = Math.max(1, Math.round(caixaA / s))
  if (w > largura || h > altura) {
    throw new Error(
      `O objeto ficou com ${w}x${h} e não cabe em ${largura}x${altura}. Gere de novo com os braços mais junto ao corpo.`,
    )
  }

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
