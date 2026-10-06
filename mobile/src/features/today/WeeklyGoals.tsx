import { StyleSheet, View } from 'react-native'

import type { Occurrence, Today, WeeklyGoal } from '@shared/api/types'
import { categoryColor } from '@shared/lib/categories'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormAlert } from '../../components/Field'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useDoToday } from './todayApi'

/**
 * Metas da semana ("Java 1/3"): um bloquinho por vez, cheio quando feito. "Fazer hoje" põe a meta no plano de
 * hoje; se já está em hoje, tocar abre a conclusão.
 */
export function WeeklyGoals({ data, onSelect }: { data: Today; onSelect: (occurrence: Occurrence) => void }) {
  const doToday = useDoToday()
  if (data.weeklyGoals.length === 0) return null

  return (
    <View style={styles.panel}>
      <Text variant="heading" accessibilityRole="header">
        Metas da semana
      </Text>
      {data.weeklyGoals.map((goal) => (
        <GoalRow
          key={goal.taskId}
          goal={goal}
          busy={doToday.isPending}
          onDoToday={() => doToday.mutate(goal.taskId)}
          onOpen={() => {
            const occurrence = data.occurrences.find((item) => item.id === goal.todayOccurrenceId)
            if (occurrence) onSelect(occurrence)
          }}
        />
      ))}
      {doToday.error && <FormAlert>{asApiError(doToday.error).message}</FormAlert>}
    </View>
  )
}

function GoalRow({ goal, busy, onDoToday, onOpen }: { goal: WeeklyGoal; busy: boolean; onDoToday: () => void; onOpen: () => void }) {
  const { colors } = useTheme()
  const met = goal.done >= goal.target
  const blocks = Math.max(goal.target, goal.done)
  const status = met
    ? goal.done > goal.target
      ? `Meta batida, +${goal.done - goal.target} extra`
      : 'Meta batida'
    : `${goal.done} de ${goal.target}${goal.planned > 0 ? ` · ${goal.planned} no plano` : ''}`

  return (
    <View style={[styles.row, { borderColor: met ? colors.line : colors.rule, borderLeftColor: categoryColor(goal.category), backgroundColor: colors.paperRaised }]}>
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
                  borderColor: colors.line,
                  backgroundColor: index < goal.done ? (index < goal.target ? colors.done : colors.coin) : colors.paperSunk,
                },
              ]}
            />
          ))}
        </View>
        <Text variant="xs" tone="pencil">
          {status}
        </Text>
      </View>
      {goal.todayOccurrenceId === null ? (
        <Button small variant={met ? 'secondary' : 'primary'} disabled={busy} onPress={onDoToday} label={`Fazer hoje: ${goal.name}`}>
          Fazer hoje
        </Button>
      ) : goal.todayStatus === 'COMPLETED' ? (
        <Text variant="smallBold" tone="doneStrong">
          Feito hoje
        </Text>
      ) : (
        <Button small variant="secondary" onPress={onOpen} label={`Concluir: ${goal.name}`}>
          Concluir
        </Button>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: { gap: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], padding: space[3], borderWidth: 2, borderLeftWidth: 6, borderRadius: radius.m },
  text: { flex: 1, gap: space[1] },
  blocks: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  block: { width: 14, height: 14, borderWidth: 2, borderRadius: 2 },
})
