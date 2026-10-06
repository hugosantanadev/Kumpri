import { StyleSheet, View } from 'react-native'

import { MASCOT } from '@shared/game/pixel/art/brand'

import { PixelSprite } from '../game/PixelSprite'
import { useTheme } from '../theme/ThemeProvider'
import { radius } from '../theme/tokens'
import { Text } from './Text'

/** Marca: o rosto do mascote numa plaquinha amarela, ao lado do nome em letra de pixel. */
export function Wordmark({ large = false }: { large?: boolean }) {
  const { colors } = useTheme()
  const box = large ? 44 : 32
  return (
    <View style={styles.row} accessible accessibilityRole="header" accessibilityLabel="GasmTask">
      <View style={{ marginRight: 2, marginBottom: 2 }}>
        <View style={[styles.shadow, { width: box, height: box, backgroundColor: colors.line }]} />
        <View
          style={[
            styles.mark,
            { width: box, height: box, borderColor: colors.line, backgroundColor: colors.coin },
          ]}
        >
          <PixelSprite sprite={MASCOT} width={box * 0.82} />
        </View>
      </View>
      <Text variant={large ? 'hero' : 'title'}>GasmTask</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  shadow: { position: 'absolute', left: 2, top: 2, borderRadius: radius.m },
  mark: { borderWidth: 2, borderRadius: radius.m, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
})
