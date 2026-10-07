import { useInfiniteQuery } from '@tanstack/react-query'

import { apiRequest } from '../../api/client'
import type { Page, ProofFeedItem } from '@shared/api/types'

/** As tarefas com foto, da mais nova para a mais antiga. A foto em si vem de `useProofImage`, uma por vez. */
export function useProofFeed(size = 12) {
  return useInfiniteQuery({
    queryKey: ['proofs', size],
    queryFn: ({ pageParam, signal }) =>
      apiRequest<Page<ProofFeedItem>>(`/occurrences/proofs?page=${pageParam}&size=${size}`, { signal }),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
  })
}
