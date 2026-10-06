import type { AuthResponse } from '@shared/api/types'

import { publicRequest } from '../api/client'

export type LoginInput = { email: string; password: string }
export type RegisterInput = {
  displayName: string
  email: string
  password: string
  timeZone: string
  /** Código de quem convidou; null quando a pessoa chegou sozinha. */
  referralCode: string | null
}

export const authApi = {
  login: (input: LoginInput) => publicRequest<AuthResponse>('/auth/login', { method: 'POST', body: input }),
  register: (input: RegisterInput) => publicRequest<AuthResponse>('/auth/register', { method: 'POST', body: input }),
}
