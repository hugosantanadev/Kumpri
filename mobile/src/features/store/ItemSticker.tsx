import { StyleSheet, View } from 'react-native'

import type { StoreItem, StoreItemCategory } from '@shared/api/types'
import { itemSprite } from '@shared/game/pixel/items'

import { Icon } from '../../components/Icon'
import { PixelSprite } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { PX, radius } from '../../theme/tokens'

const TINT: Record<StoreItemCategory, string> = {
  FURNITURE: '#f2a33a',
  DECORATION: '#e8558e',
  CHARACTER: '#8d5ad1',
  EQUIPMENT: '#3b5dc9',
}

/** Vitrine do item: o desenho em pixel art numa moldura com a cor da categoria. */
export function ItemSticker({ item, size = 'm' }: { item: StoreItem; size?: 'm' | 'l' }) {
  const { colors } = useTheme()
  const sprite = itemSprite(item.code)
  const box = size === 'l' ? 88 : 54
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.sticker,
        { width: box, height: box, borderColor: colors.line, backgroundColor: `${TINT[item.category]}22` },
      ]}
    >
      <View style={[styles.floor, { backgroundColor: `${TINT[item.category]}44` }]} />
      {sprite ? (
        <PixelSprite sprite={sprite} fit={box - 12} />
      ) : (
        <Icon name={item.category === 'CHARACTER' ? 'shirt' : 'sofa'} size={box / 2} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  sticker: { alignItems: 'center', justifyContent: 'center', borderWidth: PX, borderRadius: radius.m, overflow: 'hidden' },
  floor: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '30%' },
})
