import type { CollectedOuting, CompletionResult, OpenedChest, ProofAttached, RankRef } from '../api/types'

/**
 * Eventos de recompensa: quem conclui publica, quem mostra (o aviso pequeno e a comemoração em tela cheia)
 * escuta. O canal em si fica em cada cliente; aqui só o formato.
 */
export type RewardEvent =
  | { kind: 'completed'; title: string; result: CompletionResult }
  | { kind: 'proof'; title: string; result: ProofAttached }
  /** `detail` troca a frase padrão ("Já está na sua coleção."), para compras que não viram item. */
  | { kind: 'purchase'; title: string; balance: number; detail?: string }
  /** O elo mudou fora de uma conclusão (ex.: caiu na virada do dia por obrigatórias perdidas). */
  | { kind: 'rank'; from: RankRef; to: RankRef }
  /** Baú semanal aberto: vira uma comemoração em tela cheia. */
  | { kind: 'chest'; result: OpenedChest }
  /** Presente da saída da noite pego. */
  | { kind: 'outing'; result: CollectedOuting }
