import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { Reading, ReadingBook, ReadingBookInput } from '@shared/api/types'

import { apiRequest } from '../../api/client'

const readingKey = ['books'] as const

export function useReading() {
  return useQuery({ queryKey: readingKey, queryFn: ({ signal }) => apiRequest<Reading>('/books', { signal }) })
}

function useRefreshReading() {
  const queryClient = useQueryClient()
  return () => void queryClient.invalidateQueries({ queryKey: readingKey })
}

export function useStartBook() {
  const refresh = useRefreshReading()
  return useMutation({
    mutationFn: (input: ReadingBookInput) => apiRequest<ReadingBook>('/books', { method: 'POST', body: input }),
    onSuccess: refresh,
  })
}

export function useBookProgress() {
  const refresh = useRefreshReading()
  return useMutation({
    mutationFn: ({ id, currentPage, totalPages }: { id: string; currentPage: number; totalPages?: number | null }) =>
      apiRequest<ReadingBook>(`/books/${id}/progress`, { method: 'PATCH', body: { currentPage, totalPages } }),
    onSuccess: refresh,
  })
}

export function useFinishBook() {
  const refresh = useRefreshReading()
  return useMutation({
    mutationFn: (id: string) => apiRequest<ReadingBook>(`/books/${id}/finish`, { method: 'POST' }),
    onSuccess: refresh,
  })
}

export function useRemoveBook() {
  const refresh = useRefreshReading()
  return useMutation({
    mutationFn: (id: string) => apiRequest<void>(`/books/${id}`, { method: 'DELETE' }),
    onSuccess: refresh,
  })
}

/** Um resultado da busca da Open Library (catálogo aberto, sem chave). */
export type FoundBook = {
  workKey: string
  title: string
  author: string | null
  coverId: number | null
  pages: number | null
}

type SearchDoc = {
  key: string
  title: string
  author_name?: string[]
  cover_i?: number
  number_of_pages_median?: number
}

/** Busca livros pelo título ou autor. Só o texto digitado vai para a Open Library; nada da conta. */
export function useBookSearch(query: string) {
  const term = query.trim()
  return useQuery({
    queryKey: ['book-search', term],
    enabled: term.length >= 3,
    staleTime: 10 * 60_000,
    queryFn: async ({ signal }): Promise<FoundBook[]> => {
      const params = new URLSearchParams({
        q: term,
        limit: '8',
        fields: 'key,title,author_name,cover_i,number_of_pages_median',
      })
      const response = await fetch(`https://openlibrary.org/search.json?${params.toString()}`, { signal })
      if (!response.ok) throw new Error('A busca de livros não respondeu. Tente de novo ou digite o livro.')
      const data = (await response.json()) as { docs: SearchDoc[] }
      return data.docs
        .filter((doc) => /^\/works\/OL\d+W$/.test(doc.key))
        .map((doc) => ({
          workKey: doc.key,
          title: doc.title.slice(0, 200),
          author: doc.author_name?.[0]?.slice(0, 200) ?? null,
          coverId: doc.cover_i ?? null,
          pages: doc.number_of_pages_median ?? null,
        }))
    },
  })
}

export function coverUrl(coverId: number | null, size: 'S' | 'M' = 'S'): string | null {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg` : null
}
