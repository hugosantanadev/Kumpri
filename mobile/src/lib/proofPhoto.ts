import { Platform } from 'react-native'

/** Foto escolhida no celular (câmera ou galeria), como o expo-image-picker devolve. */
export type ProofPhoto = { uri: string; mimeType?: string | null; fileName?: string | null }

/**
 * Monta o multipart da prova. No celular o FormData aceita o arquivo pelo endereço local; no navegador (só para
 * testar), a foto vira um Blob antes.
 */
export async function proofForm(photo: ProofPhoto | undefined): Promise<FormData | undefined> {
  if (!photo) return undefined
  const type = photo.mimeType ?? 'image/jpeg'
  const name = photo.fileName ?? `prova.${type.split('/')[1] ?? 'jpg'}`
  const form = new FormData()
  if (Platform.OS === 'web') {
    form.append('proof', await (await fetch(photo.uri)).blob(), name)
  } else {
    form.append('proof', { uri: photo.uri, name, type } as unknown as Blob)
  }
  return form
}
