import type { CharacterSlot, CharacterState, StoreItem, StoreItemCategory } from '../api/types'
import { TRACK_LABEL } from './equipment'
import { SEASON_LABEL } from './seasons'

export const ITEM_CATEGORY_LABEL: Record<StoreItemCategory, string> = {
  FURNITURE: 'Móveis',
  DECORATION: 'Decoração',
  CHARACTER: 'Personagem',
  EQUIPMENT: 'Melhoria do quarto',
}

export const SLOT_LABEL: Record<CharacterSlot, string> = {
  HEAD: 'Cabeça',
  OUTFIT: 'Roupa',
  ACCESSORY: 'Acessório',
}

export const STATE_LABEL: Record<CharacterState, string> = {
  IDLE: 'Livre',
  STUDYING: 'Estudando',
  AT_COMPUTER: 'No computador',
  READING: 'Lendo',
  SLEEPING: 'Dormindo',
}

/** "Móveis", "Personagem, cabeça" ou "Melhoria do quarto, mesa". */
export function itemKind(item: StoreItem): string {
  if (item.track) return `${ITEM_CATEGORY_LABEL.EQUIPMENT}, ${TRACK_LABEL[item.track].toLowerCase()}`
  if (item.code.startsWith('pet_')) return 'Pet, presente de indicação'
  if (item.season) return `${ITEM_CATEGORY_LABEL[item.category]}, ${SEASON_LABEL[item.season].toLowerCase()}`
  return item.slot ? `${ITEM_CATEGORY_LABEL[item.category]}, ${SLOT_LABEL[item.slot].toLowerCase()}` : ITEM_CATEGORY_LABEL[item.category]
}
