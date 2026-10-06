import type { CharacterSlot } from '../../../api/types'
import { stack, type Palette, type Sprite } from '../sprite'

/*
 * Personagem em 16 × 20: cabeça grande (estilo chibi), corpo curto. Cada roupa é uma camada do mesmo tamanho
 * que cobre só os pixels dela. A arte é original do GasmTask; a paleta segue a Sweetie 16.
 */

export const CHARACTER_WIDTH = 16
export const CHARACTER_HEIGHT = 20

const INK = '#1a1c2c'
const SKIN = '#f6c69e'

const BASE_PALETTE: Palette = {
  k: INK,
  h: '#6b3e26', // cabelo
  s: SKIN,
  c: '#f39a8b', // bochecha
  m: '#b13e53', // boca
  t: '#41a6f6', // camiseta padrão
  p: '#333c57', // calça
  o: '#566c86', // tênis
}

/** Corpo sem roupa nova: cabelo castanho, camiseta azul e olhos abertos ou fechados (dormindo). */
function base(sleeping: boolean): Sprite {
  const eyes = sleeping ? ['..khsssssssshk..', '..khkksssskkhk..'] : ['..khsksssskshk..', '..khsksssskshk..']
  return {
    rows: [
      '................',
      '....kkkkkkkk....',
      '...khhhhhhhhk...',
      '..khhhhhhhhhhk..',
      '..khhhhhhhhhhk..',
      '..khhhssssshhk..',
      '..khsssssssshk..',
      ...eyes,
      '..kscsssssscsk..',
      '..kssssmmssssk..',
      '...kkkkkkkkkk...',
      '...kttttttttk...',
      '..kttttttttttk..',
      '..kttttttttttk..',
      '..kskttttttksk..',
      '....kppppppk....',
      '....kppkkppk....',
      '....kookkook....',
      '....kkkkkkkk....',
    ],
    palette: BASE_PALETTE,
  }
}

/** Camada que começa na linha `top` da grade do personagem; o resto fica vazio. */
function layer(top: number, rows: readonly string[], palette: Palette): Sprite {
  const empty = '.'.repeat(CHARACTER_WIDTH)
  return {
    rows: Array.from({ length: CHARACTER_HEIGHT }, (_, y) => rows[y - top] ?? empty),
    palette: { k: INK, s: SKIN, ...palette },
  }
}

type Wearable = { slot: CharacterSlot; sprite: Sprite; behind?: boolean }

/** Roupas por código do item da loja (inclusive as recompensas de elo). */
export const WEARABLES: Record<string, Wearable> = {
  cap_red: {
    slot: 'HEAD',
    sprite: layer(
      0,
      ['....kkkkkkkk....', '...krrrrrrrrk...', '..krrrrwwrrrrk..', '..krrrrrrrrrrk..', '..kRRRRRRRRRRRRk'],
      { r: '#d6455b', R: '#8a2238', w: '#f4f4f4' },
    ),
  },
  headphones_basic: {
    slot: 'HEAD',
    sprite: layer(
      0,
      [
        '...kkkkkkkkkk...',
        '..kggggggggggk..',
        '.kgk........kgk.',
        'kgk..........kgk',
        'kgk..........kgk',
        'kkkk........kkkk',
        'kaak........kaak',
        'kaak........kaak',
        'kkkk........kkkk',
      ],
      { g: '#333c57', a: '#ef7d57' },
    ),
  },
  rank_bronze_headband: {
    slot: 'HEAD',
    sprite: layer(4, ['..kbbbbbbbbbbbk.', '............kbbk', '.............kBk'], { b: '#cd7f4a', B: '#8f4f26' }),
  },
  rank_platinum_visor: {
    slot: 'HEAD',
    sprite: layer(
      6,
      ['.kkkkkkkkkkkkkk.', '.kvvvvvvvvvvvvk.', '.kvwwvvvvvvvvvk.', '.kkkkkkkkkkkkkk.'],
      { v: '#73eff7', w: '#f4f4f4' },
    ),
  },
  rank_legend_crown: {
    slot: 'HEAD',
    sprite: layer(
      0,
      [
        '..k....kk....k..',
        '..kk..kyyk..kk..',
        '..kyk.kyyk.kyk..',
        '..kyykkyykkyyk..',
        '..kyyyyyyyyyyk..',
        '..kyryybyyyryk..',
        '..kkkkkkkkkkkk..',
      ],
      { y: '#ffcd75', r: '#b13e53', b: '#41a6f6' },
    ),
  },
  tshirt_stripes: {
    slot: 'OUTFIT',
    sprite: layer(
      12,
      ['...kooooooook...', '..kyyyyyyyyyyk..', '..kggggggggggk..', '..kskbbbbbbksk..'],
      { o: '#29366f', y: '#f4f4f4', g: '#29366f', b: '#f4f4f4' },
    ),
  },
  hoodie_purple: {
    slot: 'OUTFIT',
    sprite: layer(
      12,
      ['...kmmwmmwmmk...', '..kmmmwmmwmmmk..', '..kmmmmmmmmmmk..', '..kskmMMMMmksk..'],
      { m: '#8d5ad1', M: '#5d3a9b', w: '#f4f4f4' },
    ),
  },
  rank_silver_jacket: {
    slot: 'OUTFIT',
    sprite: layer(
      12,
      ['...klllttlllk...', '..klllLttLlllk..', '..klllLttLlllk..', '..kskllttllksk..'],
      { l: '#c2cddb', L: '#566c86', t: '#41a6f6' },
    ),
  },
  rank_diamond_armor: {
    slot: 'OUTFIT',
    sprite: layer(
      12,
      ['..kDDddddddDDk..', '..kDddddddddDk..', '..kDdddwwdddDk..', '..kskDkkkkDksk..'],
      { d: '#73eff7', D: '#41a6f6', w: '#f4f4f4' },
    ),
  },
  scarf_knit: {
    slot: 'ACCESSORY',
    sprite: layer(
      11,
      ['..kffffffffffk..', '..kfFfFfFfFffk..', '.........kfk....', '.........kFk....', '.........kkk....'],
      { f: '#e8558e', F: '#b13e53' },
    ),
  },
  glasses_round: {
    slot: 'ACCESSORY',
    sprite: layer(6, ['....kkk..kkk....', '..kkk.kkkk.kkk..', '....k.k..k.k....', '....kkk..kkk....'], {
      k: '#333c57',
    }),
  },
  rank_gold_chain: {
    slot: 'ACCESSORY',
    sprite: layer(12, ['.....y....y.....', '......y..y......', '......kyyk......', '......kYYk......'], {
      y: '#ffcd75',
      Y: '#e8a33d',
    }),
  },
  rank_master_cape: {
    slot: 'ACCESSORY',
    behind: true,
    sprite: layer(
      11,
      [
        '.kcccccccccccck.',
        '.kcccccccccccck.',
        'kcccccccccccccck',
        'kcccccccccccccck',
        'kcccccccccccccck',
        'kcccccccccccccck',
        'kcccccccccccccck',
        'kCCCCCCCCCCCCCCk',
        'kkkkkkkkkkkkkkkk',
      ],
      { c: '#b13e53', C: '#ffcd75' },
    ),
  },
}

export function isWearable(code: string): boolean {
  return code in WEARABLES
}

// ------------------------------------------------------------------ físico (Força)

/** O físico do personagem, pelo nível de Força: começa magrinho e vai ganhando ombro com a academia. */
export type Build = 'SLIM' | 'FIT' | 'ATHLETIC' | 'STRONG'

export const BUILD_LABEL: Record<Build, string> = {
  SLIM: 'Magrinho',
  FIT: 'Em forma',
  ATHLETIC: 'Atlético',
  STRONG: 'Forte',
}

/** Nível de Força em que cada físico chega. */
export const BUILD_LEVELS: Record<Build, number> = { SLIM: 1, FIT: 3, ATHLETIC: 6, STRONG: 10 }

export function buildFor(strengthLevel: number): Build {
  if (strengthLevel >= BUILD_LEVELS.STRONG) return 'STRONG'
  if (strengthLevel >= BUILD_LEVELS.ATHLETIC) return 'ATHLETIC'
  if (strengthLevel >= BUILD_LEVELS.FIT) return 'FIT'
  return 'SLIM'
}

const TORSO_ROWS = [12, 13, 14, 15]
const BUILD_DELTA: Record<Build, number> = { SLIM: -1, FIT: 0, ATHLETIC: 1, STRONG: 2 }

/**
 * Alarga (ou estreita) o tronco pelo meio: colunas do centro são repetidas (ou tiradas), então os braços e as
 * mãos vão para fora sem mudar de forma, e as roupas acompanham porque já estão empilhadas.
 */
function resizeTorso(row: string, delta: number): string {
  if (delta < 0) return `.${row.slice(0, 7)}${row.slice(9)}.`
  const grown = row.slice(0, 8) + row[7].repeat(delta) + row[8].repeat(delta) + row.slice(8)
  return grown.slice(delta, delta + CHARACTER_WIDTH)
}

export function reshape(sprite: Sprite, build: Build): Sprite {
  const delta = BUILD_DELTA[build]
  if (delta === 0) return sprite
  return {
    rows: sprite.rows.map((row, y) => (TORSO_ROWS.includes(y) ? resizeTorso(row, delta) : row)),
    palette: sprite.palette,
  }
}

/**
 * Monta o personagem com o que ele veste: capa por trás, corpo, roupa, acessório e, por cima, o que vai na
 * cabeça. Códigos sem desenho são ignorados (o personagem aparece sem aquela peça). Com `strength` (nível de
 * Força), o físico acompanha o treino; sem ele, o personagem fica "em forma".
 */
export function dressCharacter(
  codes: readonly string[],
  options: { sleeping?: boolean; strength?: number } = {},
): Sprite {
  const worn = codes.map((code) => WEARABLES[code]).filter((item): item is Wearable => item !== undefined)
  const order: CharacterSlot[] = ['OUTFIT', 'ACCESSORY', 'HEAD']
  const dressed = stack([
    ...worn.filter((item) => item.behind).map((item) => item.sprite),
    base(options.sleeping ?? false),
    ...order.flatMap((slot) => worn.filter((item) => item.slot === slot && !item.behind).map((item) => item.sprite)),
  ])
  return reshape(dressed, options.strength === undefined ? 'FIT' : buildFor(options.strength))
}
