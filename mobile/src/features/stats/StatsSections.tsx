import { useState, type ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { CharacterView, MissionEvolution, StatsGranularity, StatsOverview, SummaryDayStatus, WeekSummary } from '@shared/api/types'
import { buildFor, BUILD_LABEL } from '@shared/game/pixel/art/character'
import { ATTRIBUTE_LABELS, attributeColor, levelProgress } from '@shared/lib/attributes'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { addDays, formatMonth, formatShortDate, longDay, plural, shortDay } from '@shared/lib/days'
import { defaultMission } from '@shared/lib/missionPick'
import { bestTitle, isMasterTitle, nextTitle, titleLabel } from '@shared/lib/titles'

import { Button } from '../../components/Button'
import { Empty, ErrorBox, Loading } from '../../components/Feedback'
import { Icon } from '../../components/Icon'
import { PixelBox } from '../../components/PixelBox'
import { ProgressBar } from '../../components/ProgressBar'
import { Text } from '../../components/Text'
import { ToggleGroup } from '../../components/ToggleGroup'
import { PixelIcon } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useCharacter } from '../store/storeApi'
import { PlannedDoneChart } from './PlannedDoneChart'
import { useMissionEvolution, useMissionStats, useStatsHistory, useStatsOverview, useWeekSummary } from './statsApi'

function Card({ children }: { children: ReactNode }) {
  return (
    <PixelBox shadow="step" rounded="l" contentStyle={styles.card}>
      {children}
    </PixelBox>
  )
}

// ------------------------------------------------------------------ resumo semanal

const DAY_STATUS: Record<SummaryDayStatus, string> = {
  FULFILLED: 'cumprido',
  FAILED: 'falhou',
  REST: 'descanso',
  FROZEN: 'protegido pelo protetor de sequência',
  PENDING: 'em andamento',
  UPCOMING: 'ainda não chegou',
}

function weekTitle(weekStart: string, currentWeek: string): string {
  if (weekStart === currentWeek) return 'Esta semana'
  if (weekStart === addDays(currentWeek, -7)) return 'Semana passada'
  return `Semana de ${formatShortDate(weekStart)}`
}

export function WeekSummarySection({ currentWeek, firstWeek }: { currentWeek: string; firstWeek: string }) {
  const { colors } = useTheme()
  const [weekStart, setWeekStart] = useState(currentWeek)
  const summary = useWeekSummary(weekStart)
  const isCurrent = weekStart === currentWeek

  const nav = (direction: -1 | 1, disabled: boolean) => (
    <Pressable
      disabled={disabled}
      onPress={() => setWeekStart(addDays(weekStart, 7 * direction))}
      accessibilityRole="button"
      accessibilityLabel={direction < 0 ? 'Semana anterior' : 'Semana seguinte'}
      style={[styles.navButton, { borderColor: colors.rule, opacity: disabled ? 0.35 : 1 }]}
    >
      <Icon name={direction < 0 ? 'chevronLeft' : 'chevronRight'} />
    </Pressable>
  )

  return (
    <Card>
      <View style={styles.cardHeader}>
        <View style={styles.flex}>
          <Text variant="heading" accessibilityRole="header">
            {weekTitle(weekStart, currentWeek)}
          </Text>
          <Text variant="small" tone="pencil">
            {formatShortDate(weekStart)} a {formatShortDate(addDays(weekStart, 6))}
            {summary.data && !summary.isPlaceholderData && (summary.data.finished ? ' · resumo final' : ' · parcial')}
          </Text>
        </View>
        {nav(-1, weekStart <= firstWeek)}
        {nav(1, isCurrent)}
      </View>
      {summary.isPending && <Loading label="Carregando a semana…" />}
      {summary.isError && <ErrorBox error={summary.error} onRetry={() => void summary.refetch()} />}
      {summary.data && <WeekSummaryBody summary={summary.data} stale={summary.isPlaceholderData} />}
      {isCurrent && (
        <Button variant="secondary" block onPress={() => router.push({ pathname: '/semana', params: { semana: 'proxima' } })}>
          Planejar a próxima semana
        </Button>
      )}
    </Card>
  )
}

function WeekSummaryBody({ summary, stale }: { summary: WeekSummary; stale: boolean }) {
  const { colors } = useTheme()
  const { totals } = summary
  const mark = (status: SummaryDayStatus) => {
    switch (status) {
      case 'FULFILLED':
        return { background: colors.done, icon: <Icon name="check" size={16} color={colors.onBright} strokeWidth={3} /> }
      case 'FAILED':
        return { background: colors.dangerPaper, icon: <Icon name="cross" size={14} color={colors.danger} strokeWidth={3} /> }
      case 'REST':
        return { background: colors.paperSunk, icon: <Icon name="minus" size={14} color={colors.pencil} /> }
      case 'FROZEN':
        return { background: colors.penSoft, icon: <PixelIcon name="shield" size={14} /> }
      case 'PENDING':
        return { background: colors.paperRaised, icon: <Icon name="circle" size={12} color={colors.pen} /> }
      default:
        return { background: colors.paperRaised, icon: null }
    }
  }
  return (
    <View style={[styles.gap3, stale && { opacity: 0.55 }]}>
      <Text>
        {totals.planned === 0 ? (
          'Nenhuma tarefa planejada nessa semana.'
        ) : (
          <>
            <Text variant="heading">
              {totals.done} de {totals.planned}
            </Text>{' '}
            tarefas concluídas{totals.completionRate !== null ? ` · ${totals.completionRate}%` : ''}
          </>
        )}
      </Text>
      <View style={styles.days}>
        {summary.days.map((day) => {
          const { background, icon } = mark(day.status)
          const counts = day.totals.mandatoryPlanned > 0 ? `${day.totals.mandatoryDone}/${day.totals.mandatoryPlanned}` : ''
          return (
            <View
              key={day.date}
              style={styles.day}
              accessible
              accessibilityLabel={`${longDay(day.dayOfWeek)}, ${formatShortDate(day.date)}: ${DAY_STATUS[day.status]}${counts ? `, ${counts} obrigatórias` : ''}`}
            >
              <Text variant="xsBold" tone="pencil">
                {shortDay(day.dayOfWeek)}
              </Text>
              <View style={[styles.dayMark, { borderColor: colors.line, backgroundColor: background }]}>{icon}</View>
              <Text variant="xs" tone="pencil">
                {counts}
              </Text>
            </View>
          )
        })}
      </View>
      <View style={styles.figures}>
        {[
          ['Dias cumpridos', summary.fulfilledDays],
          ['Perdidas', totals.missed],
          ['Pontos', totals.points],
          ['Moedas', totals.coins],
        ].map(([label, value]) => (
          <View key={label} style={styles.figure}>
            <Text variant="xs" tone="pencil">
              {label}
            </Text>
            <Text variant="heading">{Number(value).toLocaleString('pt-BR')}</Text>
          </View>
        ))}
      </View>
      {summary.achievements.length > 0 && (
        <View style={styles.gap2}>
          <Text variant="label">Conquistas da semana</Text>
          <View style={styles.wrap}>
            {summary.achievements.map((achievement) => (
              <View key={achievement.code} style={[styles.achievement, { backgroundColor: colors.coin, borderColor: colors.line }]}>
                <Icon name="trophy" size={14} color={colors.onBright} />
                <Text variant="xsBold" color={colors.onBright}>
                  {achievement.name}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  )
}

// ------------------------------------------------------------------ evolução por missão

/** Evolução por missão: escolha uma (ex.: Academia) e veja semana a semana quantas vezes ela foi feita. */
export function MissionEvolutionSection() {
  const { colors } = useTheme()
  const missions = useMissionStats()
  const [chosen, setChosen] = useState<string | null>(null)
  const list = missions.data ?? []
  const selected = list.find((mission) => mission.taskId === chosen) ?? defaultMission(list)
  const evolution = useMissionEvolution(selected?.taskId ?? null)
  const sorted = [...list].sort((a, b) => Number(a.archived) - Number(b.archived) || b.completed - a.completed)

  return (
    <Card>
      <View>
        <Text variant="heading" accessibilityRole="header">
          Evolução por missão
        </Text>
        <Text variant="small" tone="pencil">
          Quantas vezes você foi à academia, estudou ou leu em cada semana.
        </Text>
      </View>
      {missions.isPending && <Loading label="Carregando as missões…" />}
      {missions.isError && <ErrorBox error={missions.error} onRetry={() => void missions.refetch()} />}
      {missions.data && list.length === 0 && (
        <View style={styles.gap2}>
          <Text variant="small">Crie uma missão para acompanhar a evolução dela aqui.</Text>
          <Button variant="secondary" small onPress={() => router.push('/missoes/nova')}>
            Criar missão
          </Button>
        </View>
      )}
      {selected && (
        <>
          <View style={styles.wrap}>
            {sorted.map((mission) => {
              const active = mission.taskId === selected.taskId
              return (
                <Pressable
                  key={mission.taskId}
                  onPress={() => setChosen(mission.taskId)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.missionChip,
                    {
                      borderColor: colors.line,
                      borderLeftColor: categoryColor(mission.category),
                      backgroundColor: active ? colors.inverse : colors.paperRaised,
                    },
                  ]}
                >
                  <Text variant="smallLabel" color={active ? colors.onInverse : colors.ink}>
                    {mission.name}
                    {mission.archived ? ' (arquivada)' : ''}
                  </Text>
                </Pressable>
              )
            })}
          </View>
          {evolution.isError && <ErrorBox error={evolution.error} />}
          {evolution.data && <EvolutionBody evolution={evolution.data} stale={evolution.isPlaceholderData} />}
        </>
      )}
    </Card>
  )
}

function EvolutionBody({ evolution, stale }: { evolution: MissionEvolution; stale: boolean }) {
  const { summary } = evolution
  const average = evolution.weeklyAverage.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  return (
    <View style={[styles.gap3, stale && { opacity: 0.55 }]}>
      <Text variant="bodyBold">
        {categoryLabel(summary.category)} ·{' '}
        {summary.completed === 0
          ? 'ainda não foi concluída.'
          : `feita ${plural(summary.completed, 'vez', 'vezes')}${evolution.firstCompletedDate ? ` desde ${formatShortDate(evolution.firstCompletedDate)}` : ''}.`}
      </Text>
      <View style={styles.stats}>
        <Stat icon="flame" label="Sequência" value={plural(summary.currentStreak, 'seguida', 'seguidas')} detail={`recorde: ${summary.bestStreak}`} />
        <Stat icon="star" label="Taxa" value={summary.completionRate === null ? '—' : `${summary.completionRate}%`} detail={plural(summary.missed, 'perdida', 'perdidas')} />
        <Stat icon="gem" label="Por semana" value={average} detail="média das últimas 12" />
        <Stat
          icon="coin"
          label="Melhor mês"
          value={evolution.bestMonth ? formatMonth(evolution.bestMonth) : '—'}
          detail={evolution.bestMonth ? plural(evolution.bestMonthCompleted, 'vez', 'vezes') : 'sem conclusões'}
        />
      </View>
      {evolution.byOption && evolution.byOption.length > 0 && (
        <Text variant="small" tone="pencil">
          Por opção: {evolution.byOption.map((option) => `${option.name} ${option.completed}`).join(' · ')}
        </Text>
      )}
      <PlannedDoneChart granularity="WEEK" periods={evolution.weeks} stale={stale} />
    </View>
  )
}

function Stat({ icon, label, value, detail }: { icon: 'flame' | 'star' | 'gem' | 'coin'; label: string; value: string; detail: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.stat, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
      <View style={styles.row}>
        <PixelIcon name={icon} size={14} />
        <Text variant="xsBold" tone="pencil">
          {label}
        </Text>
      </View>
      <Text variant="heading">{value}</Text>
      <Text variant="xs" tone="pencil">
        {detail}
      </Text>
    </View>
  )
}

// ------------------------------------------------------------------ treino

/** O treino de cada atributo: nível, barra, o próximo título e, na Força, o físico do personagem. */
export function TrainingSection() {
  const character = useCharacter()
  if (!character.data) return null
  return <TrainingBody character={character.data} />
}

function TrainingBody({ character }: { character: CharacterView }) {
  const { colors } = useTheme()
  const trained = [...character.attributes].sort((a, b) => b.xp - a.xp)
  return (
    <Card>
      <View>
        <Text variant="heading" accessibilityRole="header">
          Seu treino
        </Text>
        <Text variant="small" tone="pencil">
          Cada tarefa concluída treina um atributo. Os títulos chegam nos níveis 3, 6 e 10.
        </Text>
      </View>
      {trained.map((status) => {
        const best = bestTitle(character.titles, status.attribute)
        const next = nextTitle(character.titles, status.attribute)
        const name = ATTRIBUTE_LABELS[status.attribute]
        const color = attributeColor(status)
        return (
          <View key={status.attribute} style={styles.attribute}>
            <View style={[styles.level, { borderColor: colors.line, backgroundColor: color }]}>
              <Text variant="title" color="#ffffff">
                {status.level}
              </Text>
            </View>
            <View style={[styles.flex, styles.gap1]}>
              <View style={[styles.row, styles.wrap]}>
                <Text variant="bodyBold">{name}</Text>
                {best && (
                  <View style={[styles.badge, { borderColor: colors.line, backgroundColor: isMasterTitle(best.code) ? colors.coin : colors.penSoft }]}>
                    <Text variant="tiny" color={isMasterTitle(best.code) ? colors.onBright : colors.ink}>
                      {titleLabel(best.code)}
                    </Text>
                  </View>
                )}
              </View>
              <ProgressBar value={levelProgress(status)} color={color} height={14} label={`${name}: progresso do nível ${status.level}`} />
              <Text variant="xs" tone="pencil">
                {next ? `${titleLabel(next.code)} no nível ${next.level}` : 'Todos os títulos ganhos'}
                {status.attribute === 'STRENGTH' ? ` · físico: ${BUILD_LABEL[buildFor(status.level)].toLowerCase()}` : ''}
              </Text>
            </View>
          </View>
        )
      })}
    </Card>
  )
}

// ------------------------------------------------------------------ histórico e totais

const GRANULARITIES = [
  { value: 'WEEK', label: 'Semanas' },
  { value: 'MONTH', label: 'Meses' },
] as const

export function HistorySection() {
  const [granularity, setGranularity] = useState<StatsGranularity>('WEEK')
  const history = useStatsHistory(granularity, granularity === 'WEEK' ? 8 : 6)
  return (
    <View style={styles.gap3}>
      <Text variant="heading" accessibilityRole="header">
        Planejado × concluído
      </Text>
      <ToggleGroup label="Agrupar por" value={granularity} options={GRANULARITIES} onChange={setGranularity} />
      {history.isPending && <Loading label="Carregando o histórico…" />}
      {history.isError && <ErrorBox error={history.error} onRetry={() => void history.refetch()} />}
      {history.data && (
        <PlannedDoneChart granularity={history.data.granularity} periods={history.data.periods} stale={history.isPlaceholderData} />
      )}
    </View>
  )
}

export function OverviewSection() {
  const overview = useStatsOverview()
  return (
    <View style={styles.gap3}>
      <Text variant="heading" accessibilityRole="header">
        Desde o começo
      </Text>
      {overview.isPending && <Loading />}
      {overview.isError && <ErrorBox error={overview.error} onRetry={() => void overview.refetch()} />}
      {overview.data && <OverviewBody overview={overview.data} />}
    </View>
  )
}

function OverviewBody({ overview }: { overview: StatsOverview }) {
  const { colors } = useTheme()
  const top = Math.max(...overview.completedByCategory.map((category) => category.completed), 1)
  const tiles: [string, string, string][] = [
    ['Tarefas concluídas', overview.completedTasks.toLocaleString('pt-BR'), plural(overview.missedTasks, 'perdida', 'perdidas')],
    ['Taxa de conclusão', overview.completionRate === null ? '—' : `${overview.completionRate}%`, 'das tarefas já encerradas'],
    ['Pontos', overview.points.toLocaleString('pt-BR'), plural(overview.achievementsUnlocked, 'conquista', 'conquistas')],
    ['Maior sequência', plural(overview.longestStreak, 'dia', 'dias'), `agora: ${plural(overview.currentStreak, 'dia', 'dias')}`],
    ['Moedas ganhas', overview.coinsEarned.toLocaleString('pt-BR'), `${overview.coinsSpent.toLocaleString('pt-BR')} gastas`],
    [
      'Dias cumpridos',
      overview.fulfilledDays.toLocaleString('pt-BR'),
      `${plural(overview.failedDays, 'falha', 'falhas')}, ${overview.restDays} de descanso${overview.frozenDays > 0 ? `, ${overview.frozenDays} protegidos` : ''}`,
    ],
  ]
  return (
    <>
      <View style={styles.tiles}>
        {tiles.map(([label, value, detail]) => (
          <View key={label} style={[styles.tile, { borderColor: colors.line, backgroundColor: colors.paperRaised }]}>
            <Text variant="xsBold" tone="pencil">
              {label}
            </Text>
            <Text variant="title">{value}</Text>
            <Text variant="xs" tone="pencil">
              {detail}
            </Text>
          </View>
        ))}
      </View>
      <Text variant="label">Concluídas por categoria</Text>
      {overview.completedByCategory.length === 0 ? (
        <Empty title="Nada ainda." text="Conclua tarefas para ver onde você mais investe o seu tempo." />
      ) : (
        overview.completedByCategory.map(({ category, completed }) => (
          <View key={category} style={styles.category}>
            <Text variant="small" style={styles.categoryName}>
              {categoryLabel(category)}
            </Text>
            <View style={[styles.categoryTrack, { backgroundColor: colors.paperSunk }]}>
              <View style={{ width: `${(completed / top) * 100}%`, height: '100%', backgroundColor: categoryColor(category) }} />
            </View>
            <Text variant="smallBold" style={styles.categoryValue}>
              {completed.toLocaleString('pt-BR')}
            </Text>
          </View>
        ))
      )}
    </>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  gap1: { gap: space[1] },
  gap2: { gap: space[2] },
  gap3: { gap: space[3] },
  card: { padding: space[4], gap: space[4] },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: space[2] },
  navButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.s },
  days: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 2, flex: 1 },
  dayMark: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.s },
  figures: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  figure: { minWidth: '40%', flexGrow: 1 },
  achievement: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: space[2], paddingVertical: 2, borderWidth: 2, borderRadius: radius.m },
  missionChip: { paddingHorizontal: space[3], paddingVertical: space[2], borderWidth: 2, borderLeftWidth: 6, borderRadius: radius.m },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  stat: { width: '48%', flexGrow: 1, gap: 2, padding: space[3], borderWidth: 2, borderRadius: radius.m },
  attribute: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  level: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderBottomWidth: 5, borderRadius: radius.m },
  badge: { paddingHorizontal: space[2], borderWidth: 2, borderRadius: radius.s },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  tile: { width: '48%', flexGrow: 1, gap: 2, padding: space[3], borderWidth: 2, borderRadius: radius.m },
  category: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  categoryName: { width: 104 },
  categoryTrack: { flex: 1, height: 12, borderRadius: radius.s, overflow: 'hidden' },
  categoryValue: { width: 40, textAlign: 'right' },
})
