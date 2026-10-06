import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { Platform } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

import { apiRequest, endSession } from '../../api/client'
import type { Referrals, User } from '@shared/api/types'
import { useAuth } from '../../auth/context'

export type ProfileChanges = Partial<Pick<User, 'displayName' | 'timeZone' | 'rankingVisible'>>

const profileKey = ['me'] as const

/** Convites: o código, quem entrou com ele e os pets ganhos. */
export function useReferrals() {
  return useQuery({ queryKey: ['referrals'], queryFn: ({ signal }) => apiRequest<Referrals>('/me/referrals', { signal }) })
}

/** Hooks de dados do perfil: as telas não falam com a API diretamente. */
export function useProfile(initial: User) {
  return useQuery({
    queryKey: profileKey,
    queryFn: ({ signal }) => apiRequest<User>('/me', { signal }),
    initialData: initial,
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  const { updateUser } = useAuth()
  return useMutation({
    mutationFn: (changes: ProfileChanges) => apiRequest<User>('/me', { method: 'PATCH', body: changes }),
    onSuccess: (user) => {
      queryClient.setQueryData(profileKey, user)
      updateUser(user)
      // Aparecer ou não no ranking muda a lista
      void queryClient.invalidateQueries({ queryKey: ['ranking'] })
    },
  })
}

/**
 * Tudo o que a conta guarda (LGPD: portabilidade) num arquivo JSON, entregue pela folha de compartilhar do
 * celular: dá para salvar nos arquivos, mandar por e-mail ou para o computador.
 */
export function useExportData() {
  return useMutation({
    mutationFn: async () => {
      const json = await apiRequest<string>('/me/export', { responseType: 'text' })
      const name = `gasmtask-dados-${new Date().toISOString().slice(0, 10)}.json`
      if (Platform.OS === 'web') {
        const link = globalThis.document.createElement('a')
        link.href = `data:application/json;charset=utf-8,${encodeURIComponent(json)}`
        link.download = name
        link.click()
        return
      }
      const file = new File(Paths.cache, name)
      if (file.exists) file.delete()
      file.create()
      file.write(json)
      await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Seus dados do GasmTask' })
    },
  })
}

/** Exclui a conta de vez (confirma com a senha) e encerra a sessão neste aparelho. */
export function useDeleteAccount() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (password: string) => apiRequest<void>('/me', { method: 'DELETE', body: { password } }),
    onSuccess: () => {
      queryClient.clear()
      void endSession(false)
    },
  })
}
