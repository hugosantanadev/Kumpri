import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerImagem, nearestColor, pixelize, planejarLote, readHexPalette } from './lib.mjs'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const caminhoPaleta = path.join(aqui, 'palettes', 'resurrect-64.hex')
const paleta = readHexPalette(fs.readFileSync(caminhoPaleta, 'utf8'))

const MARGEM = 20
const BLOCO = 10

function limitar(v) {
  return Math.max(0, Math.min(255, v))
}

// Grade de colunas x linhas blocos de 10x10 px sobre fundo magenta, com ruído de +-6.
function criarGrade(colunas, linhas) {
  const width = colunas * BLOCO + MARGEM * 2
  const height = linhas * BLOCO + MARGEM * 2
  const data = new Uint8Array(width * height * 4)
  const cores = []
  for (let i = 0; i < colunas * linhas; i++) cores.push(paleta[(i * 7) % 64])
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4
      const bx = Math.floor((x - MARGEM) / BLOCO)
      const by = Math.floor((y - MARGEM) / BLOCO)
      const dentro = bx >= 0 && bx < colunas && by >= 0 && by < linhas
      if (dentro) {
        const cor = cores[by * colunas + bx]
        for (let c = 0; c < 3; c++) {
          data[o + c] = limitar(cor[c] + ((x * 3 + y * 5 + c) % 13) - 6)
        }
      } else {
        data[o] = 255
        data[o + 1] = 0
        data[o + 2] = 255
      }
      data[o + 3] = 255
    }
  }
  return { imagem: { width, height, data }, cores }
}

function pixel(saida, x, y) {
  const o = (y * saida.width + x) * 4
  return [saida.data[o], saida.data[o + 1], saida.data[o + 2], saida.data[o + 3]]
}

test('grade com ruído volta exatamente às cores da paleta', () => {
  const { imagem, cores } = criarGrade(8, 5)
  const saida = pixelize(imagem, { largura: 8, altura: 5, paleta })
  assert.equal(saida.width, 8)
  assert.equal(saida.height, 5)
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 8; x++) {
      assert.deepEqual(pixel(saida, x, y), [...cores[y * 8 + x], 255])
    }
  }
})

test('objeto fica centrado na horizontal e pisa na última linha', () => {
  // Grade 8x5 em tela 8x8: objeto 8x5 em x=0, y=3.
  const a = criarGrade(8, 5)
  const saidaA = pixelize(a.imagem, { largura: 8, altura: 8, paleta })
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 8; x++) assert.equal(pixel(saidaA, x, y)[3], 0)
  }
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 8; x++) {
      assert.deepEqual(pixel(saidaA, x, y + 3), [...a.cores[y * 8 + x], 255])
    }
  }

  // Grade 8x8 em tela 12x8: objeto 8x8 em x=2, y=0.
  const b = criarGrade(8, 8)
  const saidaB = pixelize(b.imagem, { largura: 12, altura: 8, paleta })
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 12; x++) {
      const px = pixel(saidaB, x, y)
      if (x < 2 || x >= 10) {
        assert.equal(px[3], 0)
      } else {
        assert.deepEqual(px, [...b.cores[y * 8 + (x - 2)], 255])
      }
    }
  }
})

test('imagem toda magenta lança erro', () => {
  const width = 20
  const height = 20
  const data = new Uint8Array(width * height * 4)
  for (let i = 0; i < width * height; i++) {
    data[i * 4] = 255
    data[i * 4 + 1] = 0
    data[i * 4 + 2] = 255
    data[i * 4 + 3] = 255
  }
  assert.throws(
    () => pixelize({ width, height, data }, { largura: 4, altura: 4, paleta }),
    /Nenhum objeto encontrado/,
  )
})

test('nearestColor de cor exata da paleta devolve ela mesma', () => {
  for (const cor of paleta) {
    assert.deepEqual(nearestColor(cor, paleta), cor)
  }
})

test('toda saída tem alfa só 0 ou 255', () => {
  const { imagem } = criarGrade(8, 5)
  const saida = pixelize(imagem, { largura: 12, altura: 8, paleta })
  for (let i = 3; i < saida.data.length; i += 4) {
    assert.ok(saida.data[i] === 0 || saida.data[i] === 255)
  }
})

test('paleta resurrect-64 tem 64 cores e começa em 2e222f', () => {
  assert.equal(paleta.length, 64)
  assert.deepEqual(paleta[0], [46, 34, 47])
})

test('alturaObjeto fixa a altura do objeto', () => {
  const { imagem } = criarGrade(8, 8)
  const saida = pixelize(imagem, { largura: 10, altura: 10, paleta, alturaObjeto: 4 })
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      const dentro = x >= 3 && x < 7 && y >= 6
      assert.equal(pixel(saida, x, y)[3], dentro ? 255 : 0)
    }
  }
})

test('alturaObjeto grande demais lança erro', () => {
  const { imagem } = criarGrade(8, 8)
  assert.throws(
    () => pixelize(imagem, { largura: 10, altura: 10, paleta, alturaObjeto: 20 }),
    /não cabe/,
  )
})

test('preencher recorta o centro sem procurar fundo', () => {
  const width = 20
  const height = 10
  const data = new Uint8Array(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4
      const cor = x < 10 ? paleta[0] : paleta[1]
      data[o] = cor[0]
      data[o + 1] = cor[1]
      data[o + 2] = cor[2]
      data[o + 3] = 255
    }
  }
  const saida = pixelize({ width, height, data }, { largura: 4, altura: 2, paleta, preencher: true })
  for (let y = 0; y < 2; y++) {
    for (let x = 0; x < 4; x++) {
      assert.deepEqual(pixel(saida, x, y), [...(x < 2 ? paleta[0] : paleta[1]), 255])
    }
  }
})

test('planejarLote separa fazer, faltando e ignorados', () => {
  const sprites = [{ nome: 'a' }, { nome: 'b' }, { nome: 'c' }]
  const r = planejarLote(sprites, ['a.png', 'B.JPG', 'x.png', 'a.jpg'])
  assert.deepEqual(r.fazer, [{ sprite: sprites[0], arquivo: 'a.jpg' }])
  assert.deepEqual(r.faltando, ['b', 'c'])
  assert.deepEqual(r.ignorados, ['B.JPG', 'a.png', 'x.png'])
})

test('lerImagem recusa formato desconhecido', () => {
  assert.throws(() => lerImagem(Buffer.alloc(0), 'foto.gif'), /Formato não suportado/)
})
