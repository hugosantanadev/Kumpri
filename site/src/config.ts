/**
 * Endereços que mudam com a publicação, vindos do build (variáveis VITE_*). Sem eles, o site mostra "em breve"
 * no lugar dos botões das lojas e não exibe e-mail de contato.
 */
function value(raw: string | undefined): string | null {
  const trimmed = raw?.trim()
  return trimmed ? trimmed : null
}

export const PLAY_STORE_URL = value(import.meta.env.VITE_PLAY_STORE_URL)
export const APP_STORE_URL = value(import.meta.env.VITE_APP_STORE_URL)
export const CONTACT_EMAIL = value(import.meta.env.VITE_CONTACT_EMAIL)

/** Data da última revisão dos textos legais (mude junto com o texto). */
export const LEGAL_UPDATED_AT = '6 de outubro de 2026'
