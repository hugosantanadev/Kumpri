import type { AuthResponse } from '@shared/api/types'

import { publicRequest } from '../api/client'

export type LoginInput = { email: string; password: string }
export type RegisterInput = { displayName: string; email: string; password: string; timeZone: string }

export const authApi = {
  login: (input: LoginInput) => publicRequest<AuthResponse>('/auth/login', { method: 'POST', body: input }),
  register: (input: RegisterInput) => publicRequest<AuthResponse>('/auth/register', { method: 'POST', body: input }),
}
