import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'

import type { User } from '@shared/api/types'

import { endSession, onSessionChange, refreshSession, startSession } from '../api/client'
import { authApi, type LoginInput, type RegisterInput } from './authApi'
import { AuthContext, type AuthContextValue, type AuthState } from './context'

/**
 * Dono do estado de sessão. Ao abrir o app, tenta renovar a sessão com o refresh token guardado (login
 * silencioso); o resultado chega pelo onSessionChange, assim como qualquer renovação feita pelo cliente HTTP.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<AuthState>({ status: 'checking' })

  useEffect(
    () =>
      onSessionChange((session) => {
        if (session) {
          setState({ status: 'authenticated', user: session.user })
        } else {
          setState({ status: 'anonymous' })
          queryClient.clear() // nada do usuário anterior fica em cache
        }
      }),
    [queryClient],
  )

  // Login silencioso ao abrir. Sessão válida ou sem sessão chegam pelo onSessionChange; aqui só a falha de rede.
  useEffect(() => {
    refreshSession().catch(() => setState({ status: 'offline' }))
  }, [])

  const retry = useCallback(() => {
    setState({ status: 'checking' })
    refreshSession().catch(() => setState({ status: 'offline' }))
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    await startSession(await authApi.login(input))
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    await startSession(await authApi.register(input))
  }, [])

  const logout = useCallback(async () => {
    await endSession()
  }, [])

  const updateUser = useCallback((user: User) => {
    setState({ status: 'authenticated', user })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ state, login, register, logout, retry, updateUser }),
    [state, login, register, logout, retry, updateUser],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
