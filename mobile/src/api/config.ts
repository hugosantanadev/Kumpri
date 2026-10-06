import Constants from 'expo-constants'

/**
 * Endereço da API. Em produção vem de EXPO_PUBLIC_API_URL (ex.: https://gasmtask.up.railway.app), definido no
 * build. Em desenvolvimento, sem a variável, usa o mesmo computador que roda o Expo (o IP da rede local que o
 * celular já enxerga) na porta EXPO_PUBLIC_API_PORT, ou 8080.
 */
function resolveApiUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '')
  if (configured) return configured
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost'
  const port = process.env.EXPO_PUBLIC_API_PORT ?? '8080'
  return `http://${host}:${port}`
}

export const API_URL = resolveApiUrl()

/** Site de divulgação, com a política de privacidade e os termos. Sem EXPO_PUBLIC_SITE_URL, o próprio servidor da API. */
export const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL?.replace(/\/+$/, '') || API_URL
