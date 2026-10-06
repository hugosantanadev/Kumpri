/*
 * Tokens visuais do GasmTask: um joguinho de pixel art. Paleta inspirada na Sweetie 16, com cor viva só nos
 * destaques (moeda, sequência, feito, XP e ação principal), contorno quase preto e sombras em degrau.
 * O claro e o escuro têm as mesmas chaves: as telas pedem a cor pelo papel, nunca pelo valor.
 */

export type Palette = {
  paper: string
  paperRaised: string
  paperSunk: string
  rule: string
  ink: string
  pencil: string
  pen: string
  penStrong: string
  penSoft: string
  onPen: string
  danger: string
  dangerPaper: string
  /** Contorno de pixel (bordas e sombras em degrau). */
  line: string
  /** Bloco invertido (aba marcada, faixa de estado). */
  inverse: string
  onInverse: string
  /** Texto sobre as cores vivas (moeda, feito, XP, sequência). */
  onBright: string
  coin: string
  coinShade: string
  coinSoft: string
  streak: string
  streakSoft: string
  done: string
  doneStrong: string
  xp: string
  silverSoft: string
  bronzeSoft: string
  chartDone: string
  chartPlanned: string
  overlay: string
}

export const light: Palette = {
  paper: '#ffffff',
  paperRaised: '#ffffff',
  paperSunk: '#f2f5fa',
  rule: '#d3dce8',
  ink: '#1a1c2c',
  pencil: '#566c86',
  pen: '#3b5dc9',
  penStrong: '#29366f',
  penSoft: '#dfe6fb',
  onPen: '#ffffff',
  danger: '#b13e53',
  dangerPaper: '#fde8ec',
  line: '#1a1c2c',
  inverse: '#1a1c2c',
  onInverse: '#ffffff',
  onBright: '#1a1c2c',
  coin: '#ffcd75',
  coinShade: '#e8a33d',
  coinSoft: '#fff1cf',
  streak: '#ef7d57',
  streakSoft: '#ffe1d4',
  done: '#a7f070',
  doneStrong: '#38b764',
  xp: '#73eff7',
  silverSoft: '#e3e9f2',
  bronzeSoft: '#f2c7a5',
  chartDone: '#1a7f45',
  chartPlanned: '#72c793',
  overlay: 'rgba(26, 28, 44, 0.6)',
}

export const dark: Palette = {
  paper: '#151726',
  paperRaised: '#1f2236',
  paperSunk: '#12131f',
  rule: '#333c57',
  ink: '#eef1f6',
  pencil: '#9fb2c8',
  pen: '#5574f2',
  penStrong: '#9bb0ff',
  penSoft: '#273260',
  onPen: '#ffffff',
  danger: '#ff7a8f',
  dangerPaper: '#3a1d27',
  line: '#07080f',
  inverse: '#eef1f6',
  onInverse: '#151726',
  onBright: '#1a1c2c',
  coin: '#ffcd75',
  coinShade: '#e8a33d',
  coinSoft: '#3b3220',
  streak: '#ef7d57',
  streakSoft: '#3d2a22',
  done: '#a7f070',
  doneStrong: '#38b764',
  xp: '#73eff7',
  silverSoft: '#2b3346',
  bronzeSoft: '#43301f',
  chartDone: '#5fd38d',
  chartPlanned: '#2e6b4a',
  overlay: 'rgba(0, 0, 0, 0.7)',
}

export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 } as const

export const radius = { s: 2, m: 4, l: 6 } as const

/** Espessura do contorno de pixel. */
export const PX = 3

/** Pixelify Sans nos títulos e números do jogo; Atkinson Hyperlegible no texto corrido, para ler fácil. */
export const font = {
  display: 'PixelifySans_700Bold',
  displayMedium: 'PixelifySans_500Medium',
  text: 'AtkinsonHyperlegibleNext_400Regular',
  textBold: 'AtkinsonHyperlegibleNext_700Bold',
} as const

/** Escala tipográfica: 12, 14, 16, 21, 24, 36 e 60. */
export const size = { xs: 12, s: 14, m: 16, l: 21, xl: 24, xxl: 36, display: 60 } as const
