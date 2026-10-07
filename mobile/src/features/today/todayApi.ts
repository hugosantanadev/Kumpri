import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as Haptics from 'expo-haptics'

import { apiRequest } from '../../api/client'
import type { CompletionResult, HabitCheck, Occurrence, ProofAttached, Spices, Today } from '@shared/api/types'
import { useCurrentUser } from '../../auth/context'
import { writeSeenRank } from '../../game/rankMemory'
import { publishReward } from '../../game/rewardFeedback'
import { proofForm, type ProofPhoto } from '../../lib/proofPhoto'

export const todayKey = ['today'] as const

export function useToday() {
  return useQuery({
    queryKey: todayKey,
    queryFn: ({ signal }) => apiRequest<Today>('/today', { signal }),
    refetchInterval: 5 * 60_000,
  })
}

/** Depois de concluir ou mudar o plano, Hoje, Semana e o que depende deles precisam ser recarregados. */
export function useRefreshPlan() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: todayKey })
    void queryClient.invalidateQueries({ queryKey: ['week'] })
    void queryClient.invalidateQueries({ queryKey: ['wallet'] })
    void queryClient.invalidateQueries({ queryKey: ['achievements'] })
    void queryClient.invalidateQueries({ queryKey: ['character'] })
    void queryClient.invalidateQueries({ queryKey: ['stats'] })
    void queryClient.invalidateQueries({ queryKey: ['ranking'] })
    void queryClient.invalidateQueries({ queryKey: ['reminders'] })
    void queryClient.invalidateQueries({ queryKey: ['rank'] })
    void queryClient.invalidateQueries({ queryKey: ['streak'] })
    void queryClient.invalidateQueries({ queryKey: ['proofs'] })
  }
}

/** Toma o café pronto do quarto: a próxima conclusão da hora seguinte rende uma moeda a mais. */
export function useDrinkCoffee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => apiRequest<Spices>('/coffee/drink', { method: 'POST' }),
    onSuccess: (spices) => {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined)
      queryClient.setQueryData<Today>(todayKey, (today) => (today ? { ...today, spices } : today))
    },
  })
}

/** "Fiz": marca um hábito do dia (sem celular, água, versículo…). */
export function useCheckHabit() {
  const refresh = useRefreshPlan()
  return useMutation({
    mutationFn: (code: string) => apiRequest<HabitCheck>(`/challenges/${code}/check`, { method: 'POST' }),
    onSuccess: () => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
      refresh()
    },
  })
}

/** "Sortear minha semana": as metas que faltam vão para dias livres sorteados até domingo. */
export function useShuffleGoals() {
  const refresh = useRefreshPlan()
  return useMutation({
    mutationFn: () => apiRequest<Occurrence[]>('/weeks/current/goals/shuffle', { method: 'POST' }),
    onSuccess: () => {
      void Haptics.selectionAsync().catch(() => undefined)
      refresh()
    },
  })
}

/** "Fazer hoje": põe a meta da semana no plano de hoje. */
export function useDoToday() {
  const refresh = useRefreshPlan()
  return useMutation({
    mutationFn: (taskId: string) => apiRequest<Occurrence>(`/tasks/${taskId}/today`, { method: 'POST' }),
    onSuccess: () => {
      void Haptics.selectionAsync()
      refresh()
    },
  })
}

export function useCompleteOccurrence() {
  const refresh = useRefreshPlan()
  const user = useCurrentUser()
  return useMutation({
    mutationFn: async ({ occurrence, photo, optionId }: { occurrence: Occurrence; photo?: ProofPhoto; optionId?: string | null }) =>
      apiRequest<CompletionResult>(
        `/occurrences/${occurrence.id}/complete${optionId ? `?optionId=${optionId}` : ''}`,
        { method: 'POST', body: await proofForm(photo) },
      ),
    onSuccess: (result, { occurrence }) => {
      // A promoção já aparece no aviso da conclusão: o elo novo fica como "visto"
      writeSeenRank(user.id, result.xp.status)
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
      publishReward({ kind: 'completed', title: occurrence.title, result })
      refresh()
    },
  })
}

export function useAttachProof() {
  const refresh = useRefreshPlan()
  return useMutation({
    mutationFn: async ({ occurrence, photo }: { occurrence: Occurrence; photo: ProofPhoto }) =>
      apiRequest<ProofAttached>(`/occurrences/${occurrence.id}/proof`, { method: 'POST', body: await proofForm(photo) }),
    onSuccess: (result, { occurrence }) => {
      publishReward({ kind: 'proof', title: occurrence.title, result })
      refresh()
    },
  })
}

/** A foto vem com o token no cabeçalho: chega como data URL, pronta para o <Image>. */
export function useProofImage(occurrenceId: string | null) {
  return useQuery({
    queryKey: ['proof', occurrenceId],
    queryFn: ({ signal }) => apiRequest<string>(`/occurrences/${occurrenceId}/proof`, { signal, responseType: 'dataUrl' }),
    enabled: occurrenceId !== null,
    staleTime: Infinity,
  })
}
