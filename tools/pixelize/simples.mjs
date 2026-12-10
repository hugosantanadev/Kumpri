import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PNG } from 'pngjs'

const aqui = path.dirname(fileURLToPath(import.meta.url))
const config = JSON.parse(fs.readFileSync(path.join(aqui, 'sprites.json'), 'utf8'))
const pastaSaida = path.resolve(aqui, config.saida)

function rgb(hex) {
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ]
}

function criar(largura, altura) {
  return new PNG({ width: largura, height: altura })
}

function pintar(png, x, y, hex, alfa = 255) {
  const o = (y * png.width + x) * 4
  const [r, g, b] = rgb(hex)
  png.data[o] = r
  png.data[o + 1] = g
  png.data[o + 2] = b
  png.data[o + 3] = alfa
}

function salvar(png, relativo) {
  const destino = path.join(pastaSaida, relativo)
  fs.mkdirSync(path.dirname(destino), { recursive: true })
  fs.writeFileSync(destino, PNG.sync.write(png))
  console.log(`Salvo ${destino}`)
}

// room/noite_luz.png
{
  const png = criar(256, 144)
  for (let y = 0; y < 144; y++) {
    for (let x = 0; x < 256; x++) pintar(png, x, y, '323353', 140)
  }
  salvar(png, 'room/noite_luz.png')
}

// room/sombra_objeto.png
{
  const png = criar(32, 6)
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 32; x++) {
      const dx = (x + 0.5 - 16) / 16
      const dy = (y + 0.5 - 3) / 3
      if (dx * dx + dy * dy <= 1) pintar(png, x, y, '2e222f', 102)
    }
  }
  salvar(png, 'room/sombra_objeto.png')
}

// room/lombadas.png
{
  const png = criar(24, 13)
  const alturas = [12, 13, 12, 12, 13, 12, 12, 13]
  const cores = ['b33831', '4d65b4', '239063', 'f9c22b', '6b3e75', 'cd683d', '0b8a8f', 'c32454']
  for (let i = 0; i < 8; i++) {
    const topo = 13 - alturas[i]
    for (let y = topo; y <= 12; y++) {
      for (let dx = 0; dx < 3; dx++) {
        pintar(png, 3 * i + dx, y, y === topo + 2 ? 'c7dcd0' : cores[i])
      }
    }
  }
  salvar(png, 'room/lombadas.png')
}

// character/body/zzz.png
{
  const linhas = [
    '......#####.',
    '.........#..',
    '........#...',
    '.......#....',
    '......#####.',
    '............',
    '.###........',
    '..#.........',
    '.###........',
    '............',
  ]
  const png = criar(12, 10)
  linhas.forEach((linha, y) => {
    for (let x = 0; x < 12; x++) {
      if (linha[x] === '#') pintar(png, x, y, 'c7dcd0')
    }
  })
  salvar(png, 'character/body/zzz.png')
}

// character/skin/tons.png
{
  const tons = [
    ['f68181', 'fca790', 'fdcbb0'],
    ['cd683d', 'e6904e', 'fbb954'],
    ['9e4539', 'cd683d', 'e6904e'],
    ['6e2727', '9e4539', 'cd683d'],
  ]
  const png = criar(3, 4)
  tons.forEach((linha, y) => {
    linha.forEach((hex, x) => pintar(png, x, y, hex))
  })
  salvar(png, 'character/skin/tons.png')
}
