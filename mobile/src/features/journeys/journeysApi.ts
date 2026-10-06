import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { Journey, JourneyStart } from '@shared/api/types'

import { apiRequest } from '../../api/client'
import { useRefreshPlan } from '../today/todayApi'

export function useJourneys() {
  return useQuery({
    queryKey: ['journeys'],
    queryFn: ({ signal }) => apiRequest<Journey[]>('/journeys', { signal }),
    staleTime: Infinity,
  })
}

export function useStartJourney() {
  const queryClient = useQueryClient()
  const refreshPlan = useRefreshPlan()
  return useMutation({
    mutationFn: (code: string) => apiRequest<JourneyStart>(`/journeys/${code}/start`, { method: 'POST' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['missions'] })
      void queryClient.invalidateQueries({ queryKey: ['books'] })
      refreshPlan()
    },
  })
}
