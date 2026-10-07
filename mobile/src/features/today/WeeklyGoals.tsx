import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import type { Occurrence, Today, WeeklyGoal } from '@shared/api/types'
import { categoryColor } from '@shared/lib/categories'
import { dayOfWeekOf, listJoin, shortDay } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormAlert } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useDoToday, useShuffleGoals } from './todayApi'

/** Quantas vezes da meta ainda não foram feitas nem postas em algum dia. */
function unplanned(goal: WeeklyGoal): number {
  return Math.max(0, goal.target - goal.done - goal.planned)
}

/**
 * Metas da semana ("Java 3x"), uma linha por meta. "Sortear minha semana" espalha o que falta em dias livres até
 * domingo, e as metas viram tarefas normais no caderno de cada dia; "Hoje" põe uma meta no dia de hoje.
 */
export function WeeklyGoals({ data, onSelect }: { data: Today; onSelect: (occurrence: Occurrence) => void }) {
  const doToday = useDoToday()
  const shuffle = useShuffleGoals()
  const [placed, setPlaced] = useState<string | null>(null)
  if (data.weeklyGoals.length === 0) return null
  const missing = data.weeklyGoals.reduce((sum, goal) => sum + unplanned(goal), 0)
  const error = doToday.error ?? shuffle.error

  const draw = () =>
    shuffle.mutate(undefined, {
      onSuccess: (occurrences) => {
        const days = [...new Set(occurrences.map((occurrence) => occurrence.date))].sort()
        setPlaced(
          occurrences.length === 0
            ? 'Não sobrou dia livre nesta semana.'
            : `Pronto: ${listJoin(days.map((date) => (date === data.date ? 'hoje' : shortDay(dayOfWeekOf(date)))))}.`,
        )
      },
    })

  return (
    <View style={styles.list}>
      {data.weeklyGoals.map((goal) => (
        <GoalRow
          key={goal.taskId}
          goal={goal}
          busy={doToday.isPending}
          onToday={() => doToday.mutate(goal.taskId)}
          onOpen={() => {
            const occurrence = data.occurrences.find((item) => item.id === goal.todayOccurrenceId)
            if (occurrence) onSelect(occurrence)
          }}
        />
      ))}
      {missing > 0 && (
        <Button block variant="secondary" disabled={shuffle.isPending} onPress={draw}>
          {shuffle.isPending ? 'Sorteando…' : 'Sortear minha semana'}
        </Button>
      )}
      {placed && (
        <Text variant="small" tone="pencil" accessibilityLiveRegion="polite">
          {placed}
        </Text>
      )}
      {error && <FormAlert>{asApiError(error).message}</FormAlert>}
    </View>
  )
}

function GoalRow({ goal, busy, onToday, onOpen }: { goal: WeeklyGoal; busy: boolean; onToday: () => void; onOpen: () => void }) {
  const { colors } = useTheme()
  const met = goal.done >= goal.target
  const blocks = Math.max(goal.target, goal.done)

  return (
    <View style={styles.row}>
      <View style={[styles.tape, { backgroundColor: categoryColor(goal.category) }]} />
      <View style={styles.text}>
        <Text variant="bodyBold" numberOfLines={1}>
          {goal.name}
        </Text>
        <View style={styles.blocks} accessible accessibilityLabel={`${goal.done} de ${goal.target} nesta semana`}>
          {Array.from({ length: blocks }, (_, index) => (
            <View
              key={index}
              style={[
                styles.block,
                {
                  borderColor: index < goal.done ? colors.doneStrong : colors.rule,
                  backgroundColor: index < goal.done ? colors.done : index < goal.done + goal.planned ? colors.paperSunk : 'transparent',
                },
              ]}
            />
          ))}
          <Text variant="xsBold" tone="pencil" style={styles.count}>
            {goal.done}/{goal.target}
          </Text>
        </View>
      </View>
      {goal.todayStatus === 'COMPLETED' ? (
        <Icon name="check" size={20} color={colors.doneStrong} strokeWidth={3} />
      ) : goal.todayOccurrenceId ? (
        <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Concluir ${goal.name}`} hitSlop={8}>
          <Text variant="smallBold" tone="pen">
            Concluir
          </Text>
        </Pressable>
      ) : met ? (
        <Text variant="xsBold" tone="doneStrong">
          Meta batida
        </Text>
      ) : (
        <Pressable onPress={onToday} disabled={busy} accessibilityRole="button" accessibilityLabel={`Fazer hoje: ${goal.name}`} hitSlop={8}>
          <Text variant="smallBold" tone="pen">
            Hoje
          </Text>
        </Pressable>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  tape: { width: 4, alignSelf: 'stretch', borderRadius: radius.s },
  text: { flex: 1, gap: space[1] },
  blocks: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 3 },
  block: { width: 12, height: 12, borderWidth: 2, borderRadius: 2 },
  count: { marginLeft: space[1] },
})
