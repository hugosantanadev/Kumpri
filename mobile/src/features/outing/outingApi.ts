import { useMutation } from '@tanstack/react-query'
import * as Haptics from 'expo-haptics'

import type { CollectedOuting } from '@shared/api/types'

import { apiRequest } from '../../api/client'
import { publishReward } from '../../game/rewardFeedback'
import { useRefreshPlan } from '../today/todayApi'

/** Pega o presente da saída da noite: moedas, às vezes uma decoração e às vezes uma dica de livro. */
export function useCollectOuting() {
  const refresh = useRefreshPlan()
  return useMutation({
    mutationFn: (id: string) => apiRequest<CollectedOuting>(`/outings/${id}/collect`, { method: 'POST' }),
    onSuccess: (result) => {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined)
      publishReward({ kind: 'outing', result })
      refresh()
    },
  })
}
