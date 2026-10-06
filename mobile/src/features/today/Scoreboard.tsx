import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { Today } from '@shared/api/types'

import { RankBadge } from '../../components/RankBadge'
import { Text } from '../../components/Text'
import { PixelIcon } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

/** Placar do dia: elo, sequência (com os protetores), moedas e pontos de hoje, em plaquinhas de jogo. */
export function Scoreboard({ data }: { data: Today }) {
  const { colors } = useTheme()
  const { streak } = data
  return (
    <View style={styles.row} accessibilityRole="summary">
      <Chip background={colors.paperRaised} onPress={() => router.push('/elo')} label="Seu elo: ver elos e recompensas">
        <RankBadge rank={data.rank} size="s" />
      </Chip>
      <Chip
        background={colors.streakSoft}
        label={`${streak.current} ${streak.current === 1 ? 'dia' : 'dias'} de sequência${streak.freezes > 0 ? `, ${streak.freezes} ${streak.freezes === 1 ? 'protetor' : 'protetores'}` : ''}`}
      >
        <PixelIcon name="flame" size={18} />
        <Text variant="label">{streak.current}</Text>
        {streak.freezes > 0 && (
          <>
            <View style={[styles.divider, { backgroundColor: colors.line }]} />
            <PixelIcon name="shield" size={16} />
            <Text variant="label">{streak.freezes}</Text>
          </>
        )}
      </Chip>
      <Chip background={colors.coinSoft} label={`${data.walletBalance} moedas`}>
        <PixelIcon name="coin" size={18} />
        <Text variant="label">{data.walletBalance}</Text>
      </Chip>
      <Chip background={colors.penSoft} label={`${data.progress.points} pontos hoje`}>
        <PixelIcon name="star" size={18} />
        <Text variant="label">{data.progress.points}</Text>
      </Chip>
    </View>
  )
}

function Chip({ children, background, label, onPress }: { children: ReactNode; background: string; label: string; onPress?: () => void }) {
  const { colors } = useTheme()
  const content = (
    <View style={[styles.chip, { backgroundColor: background, borderColor: colors.line }]}>{children}</View>
  )
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label}>
        {content}
      </View>
    )
  }
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    paddingHorizontal: space[2],
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: radius.m,
  },
  divider: { width: 2, height: 18, marginHorizontal: 2 },
})
