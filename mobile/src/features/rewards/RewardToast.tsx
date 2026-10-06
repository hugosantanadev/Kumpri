import { useEffect, useState } from 'react'
import { Animated, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import type { DailyChallenge } from '@shared/api/types'
import { ATTRIBUTE_LABELS } from '@shared/lib/attributes'
import { challengeName } from '@shared/lib/challenges'
import { listJoin, plural } from '@shared/lib/days'
import { compareRanks, rankLabel } from '@shared/lib/rank'

import { Icon } from '../../components/Icon'
import { RankBadge } from '../../components/RankBadge'
import { Text } from '../../components/Text'
import { PixelIcon } from '../../game/PixelSprite'
import { onReward, type RewardEvent } from '../../game/rewardFeedback'
import { useTheme } from '../../theme/ThemeProvider'
import { PX, radius, space } from '../../theme/tokens'

/** Aviso de recompensa no topo: o que a conclusão rendeu, parte por parte, e se a sequência subiu. */
export function RewardToast() {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const [event, setEvent] = useState<RewardEvent | null>(null)
  const [slide] = useState(() => new Animated.Value(0))

  // Baú aberto e subida de elo viram a comemoração em tela cheia; aqui ficam os avisos pequenos
  useEffect(
    () =>
      onReward((next) => {
        if (next.kind === 'chest') return
        if (next.kind === 'rank' && compareRanks(next.to, next.from) > 0) return
        setEvent(next)
      }),
    [],
  )

  useEffect(() => {
    if (!event) return
    slide.setValue(0)
    Animated.spring(slide, { toValue: 1, useNativeDriver: true, friction: 7 }).start()
    const timer = setTimeout(() => setEvent(null), 6500)
    return () => clearTimeout(timer)
  }, [event, slide])

  if (!event) return null
  return (
    <Animated.View
      pointerEvents="box-none"
      accessibilityLiveRegion="polite"
      style={[
        styles.region,
        { top: insets.top + space[2] },
        { opacity: slide, transform: [{ translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) }] },
      ]}
    >
      <View style={[styles.toast, { backgroundColor: colors.paperRaised, borderColor: colors.line }]}>
        <View style={[styles.shadow, { backgroundColor: colors.line }]} />
        <View style={styles.text}>
          {event.kind === 'completed' && <Completed event={event} />}
          {event.kind === 'proof' && <ProofSent event={event} />}
          {event.kind === 'rank' && <RankDown event={event} />}
          {event.kind === 'outing' && <OutingGift event={event} />}
          {event.kind === 'purchase' && (
            <>
              <Text variant="heading">Comprado: {event.title}</Text>
              <Text variant="small" tone="pencil">
                {event.detail ?? 'Já está na sua coleção.'} Saldo: {plural(event.balance, 'moeda', 'moedas')}.
              </Text>
            </>
          )}
        </View>
        <Pressable onPress={() => setEvent(null)} accessibilityRole="button" accessibilityLabel="Fechar aviso" hitSlop={12}>
          <Icon name="cross" color={colors.pencil} />
        </Pressable>
      </View>
    </Animated.View>
  )
}

function OutingGift({ event }: { event: Extract<RewardEvent, { kind: 'outing' }> }) {
  const { colors } = useTheme()
  const { coins, itemGranted, outing, walletBalance } = event.result
  return (
    <>
      <Text variant="heading">Presente da noite</Text>
      <View style={styles.amounts}>
        <Pill icon="coin" text={`+${plural(coins, 'moeda', 'moedas')}`} background={colors.coin} />
      </View>
      {itemGranted && outing.item && <Text variant="smallBold">{outing.item.name} foi para a sua coleção.</Text>}
      <Text variant="small" tone="pencil">
        Saldo: {plural(walletBalance, 'moeda', 'moedas')}.
      </Text>
    </>
  )
}

function Pill({ icon, text, background }: { icon: 'star' | 'coin' | 'gem' | 'flame'; text: string; background: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.pill, { backgroundColor: background, borderColor: colors.line }]}>
      <PixelIcon name={icon} size={16} />
      <Text variant="smallBold" color={colors.onBright}>
        {text}
      </Text>
    </View>
  )
}

function Completed({ event }: { event: Extract<RewardEvent, { kind: 'completed' }> }) {
  const { colors } = useTheme()
  const { reward, streak, xp, attribute } = event.result
  const attributeName = ATTRIBUTE_LABELS[attribute.status.attribute]
  const parts = [`${reward.baseCoins} da tarefa`]
  if (reward.onTimeBonus > 0) parts.push(`${reward.onTimeBonus} pelo horário`)
  if (reward.proofBonus > 0) parts.push(`${reward.proofBonus} pela foto`)
  if (reward.equipmentBonus > 0) parts.push(`${reward.equipmentBonus} das melhorias`)
  if (reward.trendingBonus > 0) parts.push(`${reward.trendingBonus} da categoria em alta`)
  if (reward.coffeeBonus > 0) parts.push(`${reward.coffeeBonus} do café`)
  return (
    <>
      <Text variant="heading">Feito: {event.title}</Text>
      <View style={styles.amounts}>
        <Pill icon="star" text={`+${plural(reward.points, 'ponto', 'pontos')}`} background={colors.penSoft} />
        <Pill icon="coin" text={`+${plural(reward.totalCoins, 'moeda', 'moedas')}`} background={colors.coin} />
        {xp.gained > 0 && <Pill icon="gem" text={`+${xp.gained} XP`} background={colors.xp} />}
      </View>
      {attribute.gained > 0 && (
        <Text variant="smallBold">
          {attributeName} +{attribute.gained}
          {attribute.leveledUp ? ` · subiu para o nível ${attribute.status.level}!` : ''}
        </Text>
      )}
      {parts.length > 1 && (
        <Text variant="small" tone="pencil">
          Moedas: {listJoin(parts)}.
        </Text>
      )}
      {streak.increasedNow && (
        <View style={styles.line}>
          <PixelIcon name="flame" size={16} />
          <Text variant="smallBold">Dia cumprido. Sequência de {plural(streak.current, 'dia', 'dias')}.</Text>
        </View>
      )}
      <ChallengeLines challenges={event.result.completedChallenges} />
      {event.result.unlockedAchievements.map((achievement) => (
        <View key={achievement.code} style={styles.line}>
          <Icon name="trophy" size={16} color={colors.coinShade} />
          <Text variant="smallBold">Conquista: {achievement.name}</Text>
        </View>
      ))}
    </>
  )
}

function ChallengeLines({ challenges }: { challenges: DailyChallenge[] }) {
  return challenges.map((challenge) => (
    <View key={challenge.code} style={styles.line}>
      <PixelIcon name="star" size={16} />
      <Text variant="smallBold">
        Desafio cumprido: {challengeName(challenge.code)} (+{challenge.xpReward} XP
        {challenge.coinReward > 0 ? `, +${plural(challenge.coinReward, 'moeda', 'moedas')}` : ''})
      </Text>
    </View>
  ))
}

function RankDown({ event }: { event: Extract<RewardEvent, { kind: 'rank' }> }) {
  return (
    <>
      <Text variant="heading">Você caiu para {rankLabel(event.to)}</Text>
      <RankBadge rank={event.to} size="s" />
      <Text variant="small" tone="pencil">
        Obrigatórias perdidas custam XP. Cumpra o dia de hoje para voltar a subir.
      </Text>
    </>
  )
}

function ProofSent({ event }: { event: Extract<RewardEvent, { kind: 'proof' }> }) {
  const { colors } = useTheme()
  return (
    <>
      <Text variant="heading">Foto enviada: {event.title}</Text>
      {event.result.proofBonus > 0 && (
        <View style={styles.amounts}>
          <Pill icon="coin" text={`+${plural(event.result.proofBonus, 'moeda', 'moedas')}`} background={colors.coin} />
        </View>
      )}
      <ChallengeLines challenges={event.result.completedChallenges} />
    </>
  )
}

const styles = StyleSheet.create({
  region: { position: 'absolute', left: space[3], right: space[3], zIndex: 30 },
  toast: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[2],
    padding: space[3],
    borderWidth: PX,
    borderRadius: radius.m,
  },
  shadow: { position: 'absolute', left: 4, top: 4, right: -4, bottom: -4, zIndex: -1, borderRadius: radius.m },
  text: { flex: 1, gap: space[1] },
  amounts: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space[2], paddingVertical: 2, borderWidth: 2, borderRadius: radius.m },
  line: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
})
