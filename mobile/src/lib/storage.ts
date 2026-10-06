import { Platform } from 'react-native'
import * as SecureStore from 'expo-secure-store'

/*
 * Armazenamento pequeno e persistente: no celular, o cofre do sistema (Keychain no iPhone, Keystore no Android);
 * no navegador (só para testar em desenvolvimento), o localStorage. Falhas viram "sem valor", nunca erro na tela.
 */

const web = Platform.OS === 'web'

export async function getItem(key: string): Promise<string | null> {
  try {
    if (web) return globalThis.localStorage?.getItem(key) ?? null
    return await SecureStore.getItemAsync(key)
  } catch {
    return null
  }
}

export async function setItem(key: string, value: string): Promise<void> {
  try {
    if (web) globalThis.localStorage?.setItem(key, value)
    else await SecureStore.setItemAsync(key, value)
  } catch {
    // Sem armazenamento, o valor vale só até fechar o app
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    if (web) globalThis.localStorage?.removeItem(key)
    else await SecureStore.deleteItemAsync(key)
  } catch {
    // Nada a fazer
  }
}
