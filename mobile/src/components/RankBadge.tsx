import { StyleSheet, View } from 'react-native'
import Svg, { Polygon, Rect } from 'react-native-svg'

import type { RankRef } from '@shared/api/types'
import { rankLabel, tierColor } from '@shared/lib/rank'

import { useTheme } from '../theme/ThemeProvider'
import { Text } from './Text'

type Props = { rank: RankRef; size?: 's' | 'm' | 'l'; showLabel?: boolean }

const SIZES = { s: 20, m: 28, l: 72 }

/** Emblema do elo: escudo de pixel na cor do elo com as divisões como blocos, e o nome ("Prata 2") ao lado. */
export function RankBadge({ rank, size = 'm', showLabel = true }: Props) {
  const { colors } = useTheme()
  const width = SIZES[size]
  const label = rankLabel(rank)
  const pips = rank.division ?? 0
  const legend = rank.division === null
  return (
    <View style={styles.badge} accessible accessibilityLabel={`Elo ${label}`}>
      <Svg width={width} height={width * 1.15} viewBox="0 0 20 23">
        <Polygon points="10,0 20,3.5 20,14 10,23 0,14 0,3.5" fill={colors.line} />
        <Polygon points="10,2.2 18,5 18,13.2 10,20.6 2,13.2 2,5" fill={legend ? '#ffcd75' : tierColor(rank.tier)} />
        {legend ? (
          <Polygon points="10,5 11.8,9 16,9.4 12.8,12 13.8,16.2 10,14 6.2,16.2 7.2,12 4,9.4 8.2,9" fill="#ef7d57" />
        ) : (
          [0, 1, 2].map((index) => (
            <Rect
              key={index}
              x={5.2 + index * 3.6}
              y={8.5}
              width={2.4}
              height={2.4}
              fill={index < pips ? '#ffffff' : 'rgba(255,255,255,0.35)'}
            />
          ))
        )}
      </Svg>
      {showLabel && <Text variant={size === 'l' ? 'title' : size === 's' ? 'smallBold' : 'bodyBold'}>{label}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
})
