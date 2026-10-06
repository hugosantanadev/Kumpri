import type { RankRef } from '@shared/api/types'

import { getItem, setItem } from '../lib/storage'

/*
 * O último elo que a pessoa viu, por usuário e por aparelho: assim o app avisa uma vez quando o elo mudou fora de
 * uma conclusão (ex.: caiu na virada do dia por obrigatórias perdidas).
 */
const key = (userId: string) => `gasmtask-rank-${userId}`

export async function readSeenRank(userId: string): Promise<RankRef | null> {
  const saved = await getItem(key(userId))
  if (!saved) return null
  try {
    return JSON.parse(saved) as RankRef
  } catch {
    return null
  }
}

export function writeSeenRank(userId: string, rank: RankRef): void {
  void setItem(key(userId), JSON.stringify({ tier: rank.tier, division: rank.division }))
}
