import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { Progression, RankTier, XpReason } from '@shared/api/types'
import { safeTimeZone } from '@shared/lib/datetime'
import { formatShortDate, todayIso } from '@shared/lib/days'
import { rankLabel, rankProgress, sameRank, TIER_LABELS } from '@shared/lib/rank'

import { useCurrentUser } from '../../auth/context'
import { Button } from '../../components/Button'
import { ErrorBox, Loading } from '../../components/Feedback'
import { Icon } from '../../components/Icon'
import { PixelBox } from '../../components/PixelBox'
import { ProgressBar } from '../../components/ProgressBar'
import { RankBadge } from '../../components/RankBadge'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { useMyRank } from '../../features/ranking/rankingApi'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

const REASONS: Record<XpReason, string> = {
  TASK_COMPLETED: 'Tarefa concluída',
  DAY_FULFILLED: 'Dia cumprido',
  TASK_MISSED: 'Obrigatória perdida',
  BACKFILL: 'XP do seu histórico',
  CHALLENGE_COMPLETED: 'Desafio do dia',
  CHEST_OPENED: 'Baú da semana',
  WEEKLY_GOAL: 'Meta da semana',
}

const FEMININE: ReadonlySet<RankTier> = new Set(['SILVER', 'PLATINUM', 'LEGEND'])

/** "ao Bronze", "à Prata": a frase pede o artigo certo. */
function toTier(tier: RankTier): string {
  return `${FEMININE.has(tier) ? 'à' : 'ao'} ${TIER_LABELS[tier]}`
}

/** Elos e recompensas: onde você está, a escada inteira, as roupas de cada elo e o extrato de XP. */
export default function RankScreen() {
  const rank = useMyRank()
  return (
    <Screen title="Elos" back onRefresh={() => rank.refetch()}>
      {rank.isPending && <Loading />}
      {rank.isError && <ErrorBox error={rank.error} onRetry={() => void rank.refetch()} />}
      {rank.data && <RankDetails progression={rank.data} />}
    </Screen>
  )
}

function RankDetails({ progression }: { progression: Progression }) {
  const { colors } = useTheme()
  const { status, peakRank } = progression
  const zone = safeTimeZone(useCurrentUser().timeZone)
  const toNext = status.nextRankXp === null ? null : status.nextRankXp - status.xp

  return (
    <>
      <PixelBox shadow="step" contentStyle={styles.hero}>
        <RankBadge rank={status} size="l" />
        <ProgressBar value={rankProgress(status)} color={colors.xp} label="XP até o próximo degrau" now={status.xp} max={status.nextRankXp ?? status.xp} />
        <Text variant="bodyBold">
          {status.xp} XP{toNext === null ? ' · você está no topo' : ` · faltam ${toNext} para o próximo degrau`}
        </Text>
        {!sameRank(peakRank, status) && (
          <Text variant="small" tone="pencil">
            Seu maior elo foi {rankLabel(peakRank)}. As roupas dele continuam suas.
          </Text>
        )}
        <Text variant="small" tone="pencil">
          Cada tarefa concluída rende os pontos dela em XP, e o dia cumprido dá um bônus. Cada obrigatória perdida tira XP.
        </Text>
      </PixelBox>

      <View style={styles.section}>
        <Text variant="heading" accessibilityRole="header">
          Roupas de elo
        </Text>
        <Text variant="small" tone="pencil">
          Ninguém compra: só quem chega ao elo ganha.
        </Text>
        {progression.rewards.map(({ tier, item }) => (
          <View key={tier} style={[styles.reward, { borderColor: colors.rule, opacity: item.owned ? 1 : 0.65 }]}>
            <Icon name={item.owned ? 'shirt' : 'lock'} size={20} color={item.owned ? colors.doneStrong : colors.pencil} />
            <View style={styles.flex}>
              <Text variant="bodyBold">{item.name}</Text>
              <Text variant="xs" tone="pencil">
                {item.owned ? 'Desbloqueada' : `Chegue ${toTier(tier)}`}
              </Text>
            </View>
          </View>
        ))}
        <Button variant="secondary" onPress={() => router.push('/personagem')}>
          Vestir o personagem
        </Button>
      </View>

      <View style={styles.section}>
        <Text variant="heading" accessibilityRole="header">
          A escada
        </Text>
        {[...progression.ladder].reverse().map((step) => {
          const current = sameRank(step.rank, status)
          return (
            <View
              key={`${step.rank.tier}-${step.rank.division}`}
              style={[styles.step, { borderColor: current ? colors.line : colors.rule, backgroundColor: current ? colors.paperRaised : 'transparent' }]}
            >
              <View style={styles.flex}>
                <RankBadge rank={step.rank} size="s" />
              </View>
              <Text variant="small" tone="pencil">
                {step.minXp} XP
              </Text>
              {current && <Text variant="tiny">você</Text>}
            </View>
          )
        })}
      </View>

      <View style={styles.section}>
        <Text variant="heading" accessibilityRole="header">
          Últimas mudanças de XP
        </Text>
        {progression.recent.length === 0 ? (
          <Text variant="small" tone="pencil">
            Conclua uma tarefa para ganhar o primeiro XP.
          </Text>
        ) : (
          progression.recent.map((event) => (
            <View key={`${event.createdAt}-${event.reason}-${event.title ?? ''}`} style={[styles.event, { borderColor: colors.rule }]}>
              <View style={styles.flex}>
                <Text variant="smallBold">{REASONS[event.reason] ?? 'XP'}</Text>
                <Text variant="xs" tone="pencil">
                  {event.title ? `${event.title} · ` : ''}
                  {formatShortDate(event.eventDate ?? todayIso(zone, new Date(event.createdAt)))}
                </Text>
              </View>
              <Text variant="smallBold" tone={event.amount < 0 ? 'danger' : 'doneStrong'}>
                {event.amount > 0 ? `+${event.amount}` : event.amount} XP
              </Text>
            </View>
          ))
        )}
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { gap: space[3], padding: space[4], alignItems: 'flex-start' },
  section: { gap: space[2] },
  reward: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2], borderBottomWidth: 1 },
  step: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[3], paddingVertical: space[2], borderWidth: 2, borderRadius: radius.m },
  event: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2], borderBottomWidth: 1 },
})
