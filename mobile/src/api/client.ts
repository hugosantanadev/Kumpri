import type { AuthResponse, ProblemDetails } from '@shared/api/types'

import { getItem, removeItem, setItem } from '../lib/storage'
import { API_URL } from './config'
import { ApiError, messageFor } from './errors'

/*
 * Cliente HTTP do app.
 * - O access token (15 minutos) fica só em memória.
 * - O refresh token (30 dias) fica no cofre do aparelho e roda a cada renovação; o servidor só o devolve no
 *   corpo para clientes com o header X-Client: mobile.
 * - Uma resposta 401 dispara UMA renovação por vez, e a requisição é repetida uma única vez com o token novo.
 */

const BASE_URL = `${API_URL}/api/v1`
const REFRESH_KEY = 'gasmtask-refresh-token'
export const CLIENT_HEADERS = { 'X-Client': 'mobile' }

type SessionListener = (session: AuthResponse | null) => void

let accessToken: string | null = null
let refreshInFlight: Promise<AuthResponse | null> | null = null
const listeners = new Set<SessionListener>()

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Objeto vira JSON; FormData vai como multipart. */
  body?: unknown
  signal?: AbortSignal
  /** 'text' para arquivos de texto (exportação dos dados); 'dataUrl' para imagens com autorização. */
  responseType?: 'json' | 'text' | 'dataUrl'
}

/** Avisa quando a sessão começa, é renovada (com o usuário atualizado) ou termina (null). */
export function onSessionChange(listener: SessionListener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function publish(session: AuthResponse | null) {
  accessToken = session?.accessToken ?? null
  listeners.forEach((listener) => listener(session))
}

/** Login ou cadastro: guarda o refresh token no cofre e abre a sessão. */
export async function startSession(session: AuthResponse): Promise<void> {
  if (session.refreshToken) await setItem(REFRESH_KEY, session.refreshToken)
  publish(session)
}

/** Termina a sessão neste aparelho (avisa o servidor quando dá). */
export async function endSession(notifyServer = true): Promise<void> {
  const token = await getItem(REFRESH_KEY)
  await removeItem(REFRESH_KEY)
  publish(null)
  if (notifyServer && token) {
    await send('/auth/logout', { method: 'POST', body: { refreshToken: token } }, null).catch(() => undefined)
  }
}

/** O token de acesso atual, para quem precisa montar a requisição sozinho (ex.: imagem da prova). */
export function currentAccessToken(): string | null {
  return accessToken
}

/**
 * Troca o refresh token guardado por uma sessão nova. Resolve com null quando não há sessão válida e rejeita
 * com ApiError quando o servidor não pôde ser consultado (aí o app mostra "sem conexão" e deixa tentar de novo).
 */
export function refreshSession(): Promise<AuthResponse | null> {
  refreshInFlight ??= requestRefresh().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function requestRefresh(): Promise<AuthResponse | null> {
  const token = await getItem(REFRESH_KEY)
  if (!token) {
    publish(null)
    return null
  }
  const response = await send('/auth/refresh', { method: 'POST', body: { refreshToken: token } }, null)
  if (response.ok) {
    const session = (await response.json()) as AuthResponse
    if (session.refreshToken) await setItem(REFRESH_KEY, session.refreshToken)
    publish(session)
    return session
  }
  if (response.status === 401) {
    await removeItem(REFRESH_KEY)
    publish(null)
    return null
  }
  throw await toApiError(response)
}

/** Requisição autenticada. Renova a sessão e repete uma vez se o access token tiver vencido. */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  if (!accessToken && !(await refreshSession())) throw unauthenticated()

  const usedToken = accessToken
  let response = await send(path, options, usedToken)

  if (response.status === 401) {
    // Outra requisição pode já ter renovado enquanto esta estava no ar.
    const freshToken =
      accessToken && accessToken !== usedToken ? accessToken : ((await refreshSession())?.accessToken ?? null)
    if (!freshToken) throw unauthenticated()
    response = await send(path, options, freshToken)
  }
  return parse<T>(response, options.responseType)
}

/** Requisição sem access token (cadastro e login). */
export async function publicRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return parse<T>(await send(path, options, null))
}

async function send(path: string, options: RequestOptions, token: string | null): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json, application/problem+json', ...CLIENT_HEADERS }
  const isForm = options.body instanceof FormData
  if (options.body !== undefined && !isForm) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  try {
    return await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : isForm ? (options.body as FormData) : JSON.stringify(options.body),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error
    throw new ApiError(0, 'NETWORK_ERROR', messageFor('NETWORK_ERROR'))
  }
}

async function parse<T>(response: Response, responseType: RequestOptions['responseType'] = 'json'): Promise<T> {
  if (!response.ok) throw await toApiError(response)
  if (response.status === 204) return undefined as T
  if (responseType === 'text') return (await response.text()) as T
  if (responseType === 'dataUrl') return (await toDataUrl(await response.blob())) as T
  return (await response.json()) as T
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new ApiError(0, 'NETWORK_ERROR', messageFor('NETWORK_ERROR')))
    reader.readAsDataURL(blob)
  })
}

async function toApiError(response: Response): Promise<ApiError> {
  let problem: ProblemDetails | null = null
  try {
    problem = (await response.json()) as ProblemDetails
  } catch {
    // Corpo vazio ou HTML (ex.: 502 do proxy quando o backend está fora do ar)
  }
  const code = problem?.code ?? fallbackCode(response.status)
  const fieldErrors = Object.fromEntries((problem?.errors ?? []).map((error) => [error.field, error.message]))
  return new ApiError(response.status, code, messageFor(code, problem?.detail), fieldErrors)
}

function fallbackCode(status: number): string {
  if (status === 502 || status === 503 || status === 504) return 'SERVER_UNAVAILABLE'
  return status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_FAILED'
}

function unauthenticated(): ApiError {
  return new ApiError(401, 'UNAUTHENTICATED', messageFor('UNAUTHENTICATED'))
}

/** URL completa de um caminho da API (para imagens com header de autorização). */
export function apiUrl(path: string): string {
  return `${BASE_URL}${path}`
}
