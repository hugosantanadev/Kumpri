import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Rect } from 'react-native-svg'

import { dressCharacter } from '@shared/game/pixel/art/character'
import { CLOUD, ICONS, SUN, chestSprite } from '@shared/game/pixel/art/scenery'

import { useTheme } from '../theme/ThemeProvider'
import { PX, radius } from '../theme/tokens'
import { Placed } from './PixelSprite'

const WIDTH = 96
const HEIGHT = 48

/** A cena da capa: o mascote no gramado, um baú de ouro e moedas no ar. */
export function HeroScene({ label = 'O mascote do GasmTask ao lado de um baú de ouro' }: { label?: string }) {
  const { colors } = useTheme()
  const [width, setWidth] = useState(0)
  const player = useMemo(() => dressCharacter(['cap_red', 'scarf_knit'], { strength: 1 }), [])
  const chest = useMemo(() => chestSprite('GOLD'), [])
  const scale = width / WIDTH

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width - PX * 2)}
      style={[styles.frame, { borderColor: colors.line }]}
    >
      {width > 0 && (
        <Svg width={width} height={HEIGHT * scale} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <Rect width={WIDTH} height={18} fill="#73d6ff" />
          <Rect y={18} width={WIDTH} height={14} fill="#9fe6ff" />
          <Rect y={32} width={WIDTH} height={8} fill="#cdf5ff" />
          <Placed sprite={SUN} x={78} y={4} />
          <Placed sprite={CLOUD} x={6} y={7} />
          <Placed sprite={CLOUD} x={44} y={14} />
          <Rect y={39} width={WIDTH} height={1} fill="#1a1c2c" />
          <Rect y={40} width={WIDTH} height={2} fill="#a7f070" />
          <Rect y={42} width={WIDTH} height={6} fill="#38b764" />
          <Placed sprite={player} x={28} y={20} />
          <Placed sprite={chest} x={50} y={27} />
          <Placed sprite={ICONS.coin} x={54} y={14} />
          <Placed sprite={ICONS.coin} x={64} y={9} />
        </Svg>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { borderWidth: PX, borderRadius: radius.l, overflow: 'hidden', backgroundColor: '#73d6ff' },
})
