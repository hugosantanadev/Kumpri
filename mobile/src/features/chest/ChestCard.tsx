import { useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import type { Chest, WeekSummary } from '@shared/api/types'
import { chestSprite } from '@shared/game/pixel/art/scenery'
import { CHEST_LABEL, chestLook, chestTierFor, nextChest } from '@shared/lib/chest'
import { plural } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { PixelBox } from '../../components/PixelBox'
import { Text } from '../../components/Text'
import { PixelSprite } from '../../game/PixelSprite'
import { useReducedMotion } from '../../lib/useReducedMotion'
import { useTheme } from '../../theme/ThemeProvider'
import { space } from '../../theme/tokens'
import { useOpenChest } from './chestApi'

/** O baú da semana passada, esperando ser aberto. Ele balança de vez em quando até a pessoa abrir. */
export function ChestCard({ chest }: { chest: Chest }) {
  const { colors } = useTheme()
  const open = useOpenChest()
  const reduced = useReducedMotion()
  const [wiggle] = useState(() => new Animated.Value(0))
  const contents = [plural(chest.coins, 'moeda', 'moedas'), `${chest.xp} XP`]
  if (chest.hasItem) contents.push('um item surpresa')

  useEffect(() => {
    if (reduced) return
    const shake = (to: number) => Animated.timing(wiggle, { toValue: to, duration: 70, useNativeDriver: true })
    const loop = Animated.loop(
      Animated.sequence([Animated.delay(2200), shake(-1), shake(1), shake(-0.6), shake(0.5), shake(0)]),
    )
    loop.start()
    return () => loop.stop()
  }, [reduced, wiggle])

  return (
    <PixelBox shadow="step" rounded="l" background={colors.coinSoft} contentStyle={styles.card}>
      <Animated.View
        style={{ transform: [{ rotate: wiggle.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] }) }] }}
      >
        <PixelSprite sprite={chestSprite(chestLook(chest.tier))} scale={5} />
      </Animated.View>
      <View style={styles.text}>
        <Text variant="xsBold" tone="pencil">
          RECOMPENSA DA SEMANA
        </Text>
        <Text variant="title">{CHEST_LABEL[chest.tier]}</Text>
        <Text variant="small">
          {plural(chest.fulfilledDays, 'dia cumprido', 'dias cumpridos')} na semana passada. Dentro: {contents.join(', ')}.
        </Text>
        {open.error && (
          <Text variant="smallBold" tone="danger" accessibilityRole="alert">
            {asApiError(open.error).message}
          </Text>
        )}
        <Button small onPress={() => open.mutate(chest)} disabled={open.isPending} style={styles.button}>
          {open.isPending ? 'Abrindo…' : 'Abrir o baú'}
        </Button>
      </View>
    </PixelBox>
  )
}

/** Quanto falta para o baú desta semana melhorar: os 7 dias como casas e o próximo baú. */
export function ChestProgress({ summary }: { summary: WeekSummary }) {
  const { colors } = useTheme()
  const days = summary.fulfilledDays
  const tier = chestTierFor(days)
  const next = nextChest(days)
  const remaining = summary.days.filter((day) => day.status === 'PENDING' || day.status === 'UPCOMING').length

  let message: string
  if (!next) message = 'Semana perfeita: o baú lendário está garantido.'
  else if (next.missing > remaining)
    message = tier === 'NONE' ? 'Nesta semana não dá mais baú.' : `Seu baú desta semana: ${CHEST_LABEL[tier].toLowerCase()}.`
  else message = `Cumpra mais ${plural(next.missing, 'dia', 'dias')} para o ${CHEST_LABEL[next.tier].toLowerCase()}.`

  const pipColor = (status: string) =>
    status === 'FULFILLED'
      ? colors.doneStrong
      : status === 'FAILED'
        ? colors.danger
        : status === 'FROZEN'
          ? colors.xp
          : status === 'REST'
            ? colors.rule
            : colors.paperRaised

  return (
    <View style={[styles.progress, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
      <PixelSprite sprite={chestSprite(chestLook(next?.tier ?? 'LEGENDARY'))} scale={3} />
      <View style={styles.text}>
        <Text variant="label">Baú da semana</Text>
        <Text variant="small">{message}</Text>
        <View style={styles.pips} accessible accessibilityLabel={`${days} de 7 dias cumpridos`}>
          {summary.days.map((day) => (
            <View key={day.date} style={[styles.pip, { borderColor: colors.line, backgroundColor: pipColor(day.status) }]} />
          ))}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: space[4], padding: space[4] },
  text: { flex: 1, gap: space[1] },
  button: { marginTop: space[2] },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderWidth: 2, borderRadius: 4 },
  pips: { flexDirection: 'row', gap: 3, marginTop: space[1] },
  pip: { flex: 1, height: 10, borderWidth: 2 },
})
