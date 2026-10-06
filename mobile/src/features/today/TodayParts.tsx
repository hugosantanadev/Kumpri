import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { Occurrence, Period, Today } from '@shared/api/types'
import { DAY_PERIODS, timeOfDay } from '@shared/lib/datetime'
import { formatTime, minutesOf, plural } from '@shared/lib/days'

import { Empty } from '../../components/Feedback'
import { Icon } from '../../components/Icon'
import { PixelBox } from '../../components/PixelBox'
import { ProgressBar } from '../../components/ProgressBar'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { OccurrenceRow } from './OccurrenceRow'

/** Quanto falta para cumprir o dia, numa frase, com a barra das obrigatórias. */
export function ProgressPanel({ data }: { data: Today }) {
  const { mandatoryPlanned: planned, mandatoryDone: done } = data.progress
  const missing = planned - done
  let message: string
  if (data.streak.todayStatus === 'REST') message = 'Dia de descanso: sem obrigatórias, a sequência fica como está.'
  else if (data.streak.todayStatus === 'FULFILLED') message = `Dia cumprido. Sequência de ${plural(data.streak.current, 'dia', 'dias')}.`
  else message = `${missing === 1 ? 'Falta 1 obrigatória' : `Faltam ${missing} obrigatórias`} para manter a sequência.`

  return (
    <View style={styles.progress}>
      <Text variant="heading" accessibilityRole="header">
        {message}
      </Text>
      {planned > 0 && (
        <>
          <ProgressBar value={done / planned} label="Obrigatórias concluídas" now={done} max={planned} />
          <Text variant="small" tone="pencil">
            {done} de {plural(planned, 'obrigatória', 'obrigatórias')}
            {data.progress.extrasPlanned > 0 &&
              `, ${data.progress.extrasDone} de ${plural(data.progress.extrasPlanned, 'extra', 'extras')}`}
          </Text>
        </>
      )}
    </View>
  )
}

/** A próxima tarefa, num cartão que se toca para concluir. */
export function NextCard({ next, onSelect }: { next: Occurrence; onSelect: (occurrence: Occurrence) => void }) {
  const { colors } = useTheme()
  return (
    <Pressable
      onPress={() => onSelect(next)}
      accessibilityRole="button"
      accessibilityLabel={`Próxima: ${next.title}, ${formatTime(next.plannedTime) ?? 'sem horário'}`}
    >
      {({ pressed }) => (
        <PixelBox background={colors.penSoft} shadow={pressed ? 'none' : 'bottom'} style={pressed && { marginTop: 4 }} contentStyle={styles.next}>
          <Text variant="smallBold" tone="pen">
            Próxima
          </Text>
          <View style={styles.nextRow}>
            <Text variant="heading" style={styles.flex} numberOfLines={2}>
              {next.title}
            </Text>
            <Text tone="pencil">{formatTime(next.plannedTime) ?? 'sem horário'}</Text>
          </View>
        </PixelBox>
      )}
    </Pressable>
  )
}

/** Agrupa pelo período do horário planejado; na noite, 19h–23h vêm antes da madrugada. */
function inPeriod(occurrences: Occurrence[], period: Period): Occurrence[] {
  const key = (o: Occurrence) => {
    const minutes = minutesOf(o.plannedTime ?? '00:00')
    return minutes < 300 ? minutes + 1440 : minutes
  }
  return occurrences
    .filter((o) => o.plannedTime && timeOfDay(Number(o.plannedTime.slice(0, 2))) === period)
    .sort((a, b) => key(a) - key(b))
}

/** A agenda do dia em períodos (manhã, tarde, pôr do sol, noite) e as tarefas sem horário no fim. */
export function Agenda({
  data,
  period,
  nextId,
  onSelect,
}: {
  data: Today
  period: Period
  nextId: string | null
  onSelect: (occurrence: Occurrence) => void
}) {
  const { colors } = useTheme()
  const untimed = data.occurrences.filter((o) => !o.plannedTime)
  if (data.occurrences.length === 0) {
    return (
      <Empty
        title="Nenhuma tarefa para hoje."
        text={
          data.onboarding
            ? 'É seu primeiro dia: crie uma missão ou escolha uma trilha pronta e ela já entra no plano de hoje.'
            : 'Crie uma missão, faça uma meta da semana hoje ou inclua uma das suas no dia pela Semana.'
        }
      />
    )
  }
  return (
    <View style={[styles.agenda, { borderColor: colors.line, backgroundColor: colors.paperRaised }]}>
      {DAY_PERIODS.map((slot) => {
        const items = inPeriod(data.occurrences, slot.id)
        const current = slot.id === period
        return (
          <View key={slot.id}>
            <PeriodHead start={slot.start} label={slot.label} current={current} />
            {items.map((o) => (
              <OccurrenceRow key={o.id} occurrence={o} next={o.id === nextId} onSelect={onSelect} />
            ))}
          </View>
        )
      })}
      {untimed.length > 0 && (
        <View>
          <PeriodHead start="" label="Sem horário" current={false} />
          {untimed.map((o) => (
            <OccurrenceRow key={o.id} occurrence={o} next={o.id === nextId} onSelect={onSelect} />
          ))}
        </View>
      )}
    </View>
  )
}

function PeriodHead({ start, label, current }: { start: string; label: string; current: boolean }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.periodHead, { borderBottomColor: colors.rule }]} accessibilityRole="header">
      <Text variant="tiny" tone="pencil" style={styles.periodStart}>
        {start}
      </Text>
      <Text variant="label" tone={current ? 'pen' : 'ink'}>
        {label}
      </Text>
      {current && (
        <View style={[styles.now, { backgroundColor: colors.coin, borderColor: colors.line }]}>
          <Text variant="xsBold" color={colors.onBright}>
            agora
          </Text>
        </View>
      )}
    </View>
  )
}

/** Atalhos para planejar: a semana, as missões e uma missão nova. */
export function QuickActions() {
  const { colors } = useTheme()
  const actions = [
    { label: 'Semana', icon: 'calendar' as const, href: '/semana' as const },
    { label: 'Missões', icon: 'pencil' as const, href: '/missoes' as const },
    { label: 'Nova missão', icon: 'plus' as const, href: '/missoes/nova' as const },
  ]
  return (
    <View style={styles.actions}>
      {actions.map((action) => (
        <Pressable
          key={action.label}
          onPress={() => router.push(action.href)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.action,
            {
              borderColor: colors.line,
              backgroundColor: colors.paperRaised,
              borderBottomWidth: pressed ? 2 : 5,
              marginTop: pressed ? 3 : 0,
            },
          ]}
        >
          <Icon name={action.icon} size={20} />
          <Text variant="smallLabel" numberOfLines={1}>
            {action.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  progress: { gap: space[2] },
  next: { padding: space[3], gap: 2 },
  nextRow: { flexDirection: 'row', alignItems: 'baseline', gap: space[3] },
  agenda: { borderWidth: 2, borderRadius: radius.m, overflow: 'hidden' },
  periodHead: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 40, borderBottomWidth: 1 },
  periodStart: { width: 52, paddingRight: space[2], textAlign: 'right' },
  now: { paddingHorizontal: space[2], borderWidth: 2, borderRadius: radius.s },
  actions: { flexDirection: 'row', gap: space[2] },
  action: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: space[2],
    borderWidth: 2,
    borderRadius: radius.m,
  },
})
