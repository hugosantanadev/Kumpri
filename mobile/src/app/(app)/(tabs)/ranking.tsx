import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'

import type { Ranking, RankingMetric, Streak } from '@shared/api/types'
import { safeTimeZone } from '@shared/lib/datetime'
import { formatShortDate, plural, todayIso, weekStartOf } from '@shared/lib/days'
import { rankProgress } from '@shared/lib/rank'
import { isMasterTitle, titleLabel } from '@shared/lib/titles'

import { useCurrentUser } from '../../../auth/context'
import { Button } from '../../../components/Button'
import { Empty, ErrorBox, Loading } from '../../../components/Feedback'
import { Icon } from '../../../components/Icon'
import { PixelBox } from '../../../components/PixelBox'
import { ProgressBar } from '../../../components/ProgressBar'
import { RankBadge } from '../../../components/RankBadge'
import { Screen } from '../../../components/Screen'
import { Section } from '../../../components/Section'
import { Text } from '../../../components/Text'
import { ToggleGroup } from '../../../components/ToggleGroup'
import { ChestProgress } from '../../../features/chest/ChestCard'
import { useMyRank, useRanking } from '../../../features/ranking/rankingApi'
import { useWeekSummary } from '../../../features/stats/statsApi'
import { useStreak } from '../../../features/store/storeApi'
import { PixelIcon } from '../../../game/PixelSprite'
import { useTheme } from '../../../theme/ThemeProvider'
import { radius, space } from '../../../theme/tokens'

const METRICS = [
  { value: 'XP', label: 'Elo' },
  { value: 'POINTS', label: 'Pontos' },
  { value: 'COMPLETED_TASKS', label: 'Tarefas' },
  { value: 'STREAK', label: 'Sequência' },
] as const

const UNITS: Record<RankingMetric, [string, string]> = {
  XP: ['XP', 'XP'],
  POINTS: ['ponto', 'pontos'],
  COMPLETED_TASKS: ['tarefa', 'tarefas'],
  COINS_EARNED: ['moeda', 'moedas'],
  STREAK: ['dia', 'dias'],
}

function valueOf(metric: RankingMetric, value: number): string {
  const [one, many] = UNITS[metric]
  return plural(value, one, many)
}

/** Ranking: seu elo, sua sequência com o baú da semana e, embaixo, a lista pela métrica escolhida. */
export default function RankingScreen() {
  const { colors } = useTheme()
  const queryClient = useQueryClient()
  const [metric, setMetric] = useState<RankingMetric>('XP')
  const ranking = useRanking(metric)
  const first = ranking.data?.pages[0]
  const entries = ranking.data?.pages.flatMap((page) => page.entries.content) ?? []
  const stale = ranking.isPlaceholderData

  return (
    <Screen
      tabs
      title="Ranking"
      onRefresh={() =>
        Promise.all(['ranking', 'rank', 'streak', 'stats'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })))
      }
    >
      <MyRank />
      <StreakSection />
      <Section title="Classificação">
        <ToggleGroup label="Ordenar por" value={metric} options={METRICS} onChange={setMetric} />
        {first && (
          <Text variant="small" tone="pencil">
            {first.metric === 'XP'
              ? 'Pelo XP: sobe com as tarefas, desce com as obrigatórias perdidas.'
              : `Semana de ${formatShortDate(first.from)} a ${formatShortDate(first.to)}.`}
          </Text>
        )}
        {ranking.isPending && <Loading label="Carregando o ranking…" />}
        {ranking.isError && <ErrorBox error={ranking.error} onRetry={() => void ranking.refetch()} />}

        {first && (
          <View style={[styles.body, stale && styles.stale]}>
            <MyPosition ranking={first} />
            {entries.length === 0 ? (
              <Empty title="Ninguém pontuou nesta semana ainda" />
            ) : (
              <View style={styles.list}>
                {entries.map((entry) => (
                  <View
                    key={`${entry.position}-${entry.displayName}-${entry.you}`}
                    style={[
                      styles.row,
                      {
                        borderColor: entry.you ? colors.line : colors.rule,
                        backgroundColor: entry.you ? colors.penSoft : colors.paperRaised,
                      },
                    ]}
                  >
                    <Text variant="label" style={styles.position} color={entry.position <= 3 ? colors.coinShade : colors.pencil}>
                      {entry.position}
                    </Text>
                    <View style={styles.who}>
                      <Text variant="bodyBold" numberOfLines={1}>
                        {entry.displayName}
                        {entry.you ? ' (você)' : ''}
                      </Text>
                      <View style={styles.meta}>
                        <RankBadge rank={entry.rank} size="s" />
                        {entry.title && (
                          <Text variant="xsBold" color={isMasterTitle(entry.title) ? colors.coinShade : colors.pencil} numberOfLines={1}>
                            {titleLabel(entry.title)}
                          </Text>
                        )}
                      </View>
                    </View>
                    <Text variant="smallBold">{valueOf(first.metric, entry.value)}</Text>
                  </View>
                ))}
              </View>
            )}
            {ranking.hasNextPage && (
              <Button variant="secondary" disabled={ranking.isFetchingNextPage} onPress={() => void ranking.fetchNextPage()}>
                {ranking.isFetchingNextPage ? 'Carregando…' : 'Ver mais'}
              </Button>
            )}
          </View>
        )}
      </Section>
    </Screen>
  )
}

const STREAK_TODAY: Record<Streak['todayStatus'], string> = {
  FULFILLED: 'Hoje já conta para a sequência.',
  PENDING: 'Cumpra as obrigatórias de hoje para manter a sequência.',
  REST: 'Hoje é dia de descanso: a sequência não corre risco.',
}

/** Sequência (dias seguidos cumprindo as obrigatórias), o recorde, os protetores e o baú desta semana. */
function StreakSection() {
  const user = useCurrentUser()
  const streak = useStreak()
  const summary = useWeekSummary(weekStartOf(todayIso(safeTimeZone(user.timeZone))))
  if (!streak.data) return null
  const { current, longest, freezes, maxFreezes, todayStatus } = streak.data

  return (
    <Section title="Sequência" action={{ label: 'Protetores', onPress: () => router.push('/loja') }}>
      <View style={styles.streak}>
        <View
          style={styles.streakCell}
          accessible
          accessibilityLabel={`${plural(current, 'dia', 'dias')} de sequência, recorde de ${plural(longest, 'dia', 'dias')}`}
        >
          <PixelIcon name="flame" size={28} />
          <View>
            <Text variant="title">{current}</Text>
            <Text variant="xs" tone="pencil">
              {current === 1 ? 'dia seguido' : 'dias seguidos'} · recorde {longest}
            </Text>
          </View>
        </View>
        <View style={styles.streakCell} accessible accessibilityLabel={`${freezes} de ${maxFreezes} protetores`}>
          <PixelIcon name="shield" size={24} />
          <View>
            <Text variant="label">
              {freezes}/{maxFreezes}
            </Text>
            <Text variant="xs" tone="pencil">
              {freezes === 1 ? 'protetor' : 'protetores'}
            </Text>
          </View>
        </View>
      </View>
      <Text variant="small" tone={todayStatus === 'FULFILLED' ? 'doneStrong' : 'pencil'}>
        {STREAK_TODAY[todayStatus]}
      </Text>
      {summary.data && <ChestProgress summary={summary.data} />}
    </Section>
  )
}

function MyPosition({ ranking }: { ranking: Ranking }) {
  const { me, metric } = ranking
  return (
    <View style={styles.me}>
      {me.position === null ? (
        <Text variant="small" tone="pencil">
          {metric === 'STREAK'
            ? 'Cumpra todas as obrigatórias de um dia para começar uma sequência e entrar no ranking.'
            : metric === 'XP'
              ? 'Conclua tarefas para ganhar XP e entrar no ranking.'
              : 'Conclua tarefas nesta semana para entrar no ranking.'}
        </Text>
      ) : (
        <Text>
          <Text variant="title">{me.position}º </Text>
          <Text variant="small">
            {me.visible ? 'sua posição' : 'onde você estaria'} · {valueOf(metric, me.value)}
          </Text>
        </Text>
      )}
      {!me.visible && (
        <Text variant="xs" tone="pencil">
          Seu nome não aparece para outras pessoas. Dá para mudar no Perfil.
        </Text>
      )}
    </View>
  )
}

/** Seu elo, a barra até o próximo degrau e o atalho para a escada e as recompensas. */
function MyRank() {
  const { colors } = useTheme()
  const rank = useMyRank()
  if (!rank.data) return null
  const { status } = rank.data
  return (
    <Pressable onPress={() => router.push('/elo')} accessibilityRole="button" accessibilityLabel="Ver elos e recompensas">
      {({ pressed }) => (
        <PixelBox shadow={pressed ? 'none' : 'step'} contentStyle={styles.myRank}>
          <View style={styles.myRankTop}>
            <View style={styles.flex}>
              <RankBadge rank={status} />
            </View>
            <Text variant="xsBold" tone="pencil">
              {status.nextRankXp === null ? `${status.xp} XP` : `${status.xp} / ${status.nextRankXp} XP`}
            </Text>
            <Icon name="chevronRight" size={18} color={colors.pencil} />
          </View>
          <ProgressBar value={rankProgress(status)} color={colors.xp} height={12} label="XP até o próximo degrau" />
        </PixelBox>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { gap: space[3] },
  stale: { opacity: 0.55 },
  list: { gap: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingHorizontal: space[3], paddingVertical: space[2], borderWidth: 2, borderRadius: radius.m },
  position: { width: 28, textAlign: 'center' },
  who: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space[2], flexWrap: 'wrap' },
  me: { gap: space[1] },
  myRank: { gap: space[2], padding: space[3] },
  myRankTop: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  streak: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3] },
  streakCell: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
})
