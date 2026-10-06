import { AppState, Platform } from 'react-native'
import { focusManager, QueryClient } from '@tanstack/react-query'

import { ApiError } from '../api/errors'

/** Cache dos dados da API: 30 s "fresco", uma nova tentativa só para falha de rede ou de servidor. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: (failures, error) => failures < 1 && (!(error instanceof ApiError) || error.status === 0 || error.status >= 500),
    },
  },
})

// Voltar ao app (de outro app ou da tela bloqueada) conta como "foco": as telas abertas se atualizam
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (status) => focusManager.setFocused(status === 'active'))
}
