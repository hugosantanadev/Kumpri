import type { BookTip, Career, OpenedChest, RankRef, StoreItem, TitleCode } from '../api/types'
import { careerFor } from '../lib/career'
import { compareRanks } from '../lib/rank'
import type { RewardEvent } from './rewardEvents'

/** Os momentos grandes, que merecem a tela inteira; o resto fica no aviso pequeno (RewardToast). */
export type Moment =
  | { kind: 'title'; code: TitleCode }
  | { kind: 'rank'; rank: RankRef; items: StoreItem[] }
  | { kind: 'chest'; result: OpenedChest }
  | { kind: 'career'; career: Career; salary: number }
  | { kind: 'book'; tip: BookTip }

/**
 * Título novo, promoção na carreira, subida de elo, baú aberto e dica de livro viram comemoração; queda de elo
 * e o resto, não.
 */
export function momentsOf(event: RewardEvent): Moment[] {
  if (event.kind === 'completed') {
    const { attribute, xp } = event.result
    const moments: Moment[] = attribute.unlockedTitles.map((code) => ({ kind: 'title', code }))
    if (attribute.leveledUp && attribute.status.attribute === 'INTELLIGENCE') {
      const before = careerFor(attribute.status.level - 1)
      const after = careerFor(attribute.status.level)
      if (after.code !== before.code) moments.push({ kind: 'career', career: after.code, salary: after.salary })
    }
    if (xp.promoted) moments.push({ kind: 'rank', rank: xp.status, items: xp.unlockedItems })
    if (event.result.bookTip) moments.push({ kind: 'book', tip: event.result.bookTip })
    return moments
  }
  if (event.kind === 'outing' && event.result.outing.book) return [{ kind: 'book', tip: event.result.outing.book }]
  if (event.kind === 'rank' && compareRanks(event.to, event.from) > 0) return [{ kind: 'rank', rank: event.to, items: [] }]
  if (event.kind === 'chest') return [{ kind: 'chest', result: event.result }]
  return []
}
