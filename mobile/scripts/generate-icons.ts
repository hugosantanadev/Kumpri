/*
 * Gera os ícones do app a partir do mascote em pixel art (shared/src/game/pixel/art/brand.ts):
 *   assets/icon.png (1024, iOS e loja), android-icon-foreground.png e android-icon-monochrome.png (ícone
 *   adaptativo do Android, fundo amarelo no app.json), splash-icon.png (tela de abertura) e favicon.png.
 *
 * Rode com:  node scripts/generate-icons.ts   (Node 24 executa TypeScript direto)
 */
import { rmSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

import { BRAND_BACKGROUND, MASCOT } from '../../shared/src/game/pixel/art/brand.ts'

const INK = '#1a1c2c'
const CLEAR = 'transparent'
const OUT = new URL('../assets/', import.meta.url)

type Rgba = [number, number, number, number]

function rgba(color: string): Rgba {
  if (color === CLEAR) return [0, 0, 0, 0]
  const value = Number.parseInt(color.slice(1), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255, 255]
}

type Options = { background: string; border: boolean; inset: number; sparkles?: [number, number][]; mono?: boolean }

/** O ícone numa grade de pixels da arte: fundo, contorno opcional e o mascote encostado embaixo, centralizado. */
function artGrid(grid: number, options: Options): string[][] {
  const cells = Array.from({ length: grid }, () => Array<string>(grid).fill(options.background))
  if (options.border) {
    for (let i = 0; i < grid; i++) cells[0][i] = cells[grid - 1][i] = cells[i][0] = cells[i][grid - 1] = INK
  }
  const height = MASCOT.rows.length
  const width = MASCOT.rows[0].length
  const left = Math.floor((grid - width) / 2)
  const top = grid - height - options.inset
  MASCOT.rows.forEach((row, y) => {
    ;[...row].forEach((key, x) => {
      const color = MASCOT.palette[key]
      if (key !== '.' && color) cells[top + y][left + x] = options.mono ? '#ffffff' : color
    })
  })
  for (const [cx, cy] of options.sparkles ?? []) {
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) cells[cy + dy][cx + dx] = '#ffffff'
  }
  return cells
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(bytes: Buffer): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 255] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

/** PNG RGBA de `size` px, ampliando cada pixel da arte em blocos nítidos. */
function png(cells: string[][], size: number): Buffer {
  const grid = cells.length
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1)
    for (let x = 0; x < size; x++) {
      raw.set(rgba(cells[Math.floor((y * grid) / size)][Math.floor((x * grid) / size)]), rowStart + 1 + x * 4)
    }
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const SPARKLES: [number, number][] = [[4, 3], [16, 4]]

// Loja e iOS: quadrado cheio, sem transparência
writeFileSync(new URL('icon.png', OUT), png(artGrid(20, { background: BRAND_BACKGROUND, border: false, inset: 0, sparkles: SPARKLES }), 1024))
// Android adaptativo: o sistema recorta um círculo/forma; o mascote fica na zona segura (66% do centro)
writeFileSync(new URL('android-icon-foreground.png', OUT), png(artGrid(32, { background: CLEAR, border: false, inset: 8 }), 1024))
writeFileSync(new URL('android-icon-monochrome.png', OUT), png(artGrid(32, { background: CLEAR, border: false, inset: 8, mono: true }), 1024))
// Tela de abertura: a plaquinha amarela com o mascote, sobre o fundo do tema
writeFileSync(new URL('splash-icon.png', OUT), png(artGrid(20, { background: BRAND_BACKGROUND, border: true, inset: 0, sparkles: SPARKLES }), 1024))
writeFileSync(new URL('favicon.png', OUT), png(artGrid(18, { background: BRAND_BACKGROUND, border: true, inset: 0 }), 48))
rmSync(new URL('android-icon-background.png', OUT), { force: true })
console.log('Ícones gerados em assets/')
