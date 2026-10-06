import type { RewardEvent } from '@shared/game/rewardEvents'

export type { RewardEvent }

/**
 * Canal de feedback de recompensa: quem conclui publica, quem mostra (o aviso pequeno e a comemoração em tela
 * cheia) escuta. Nenhuma tela precisa conhecer a outra.
 */
type Listener = (event: RewardEvent) => void

const listeners = new Set<Listener>()

export function publishReward(event: RewardEvent): void {
  listeners.forEach((listener) => listener(event))
}

export function onReward(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
