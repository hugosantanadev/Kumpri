import type { Season } from '../api/types'

export const SEASON_LABEL: Record<Season, string> = {
  BACK_TO_SCHOOL: 'Volta às aulas',
  CARNIVAL: 'Carnaval',
  HALLOWEEN: 'Halloween',
  CHRISTMAS: 'Natal',
}

type MonthDay = readonly [month: number, day: number]

/** Janelas de venda de cada época (espelham o servidor); a do Natal vira o ano. */
const WINDOWS: Record<Season, readonly (readonly [MonthDay, MonthDay])[]> = {
  BACK_TO_SCHOOL: [
    [
      [1, 20],
      [3, 10],
    ],
    [
      [7, 10],
      [8, 10],
    ],
  ],
  CARNIVAL: [
    [
      [2, 1],
      [3, 10],
    ],
  ],
  HALLOWEEN: [
    [
      [10, 15],
      [11, 2],
    ],
  ],
  CHRISTMAS: [
    [
      [12, 1],
      [1, 6],
    ],
  ],
}

const key = ([month, day]: MonthDay) => month * 100 + day

/** Último dia de venda ("2026-11-02") da janela em curso em `iso`; null fora da época. */
export function seasonEndsOn(season: Season, iso: string): string | null {
  const [year, month, day] = iso.split('-').map(Number)
  const today = month * 100 + day
  for (const [start, end] of WINDOWS[season]) {
    const wraps = key(start) > key(end)
    const inside = wraps ? today >= key(start) || today <= key(end) : today >= key(start) && today <= key(end)
    if (!inside) continue
    const endYear = wraps && today >= key(start) ? year + 1 : year
    return `${endYear}-${String(end[0]).padStart(2, '0')}-${String(end[1]).padStart(2, '0')}`
  }
  return null
}
