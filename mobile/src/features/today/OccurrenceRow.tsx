import { Pressable, StyleSheet, View } from 'react-native'

import type { Occurrence, OccurrenceStatus } from '@shared/api/types'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { formatTime } from '@shared/lib/days'

import { Icon } from '../../components/Icon'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

const STATUS_LABEL: Record<OccurrenceStatus, string> = {
  PENDING: 'pendente',
  COMPLETED: 'concluída',
  MISSED: 'perdida',
}

/** `compact`: linha curta e riscada, para o bloco "Feitas" do caderno. */
type Props = { occurrence: Occurrence; next?: boolean; compact?: boolean; onSelect: (occurrence: Occurrence) => void }

/** Uma linha da agenda: horário na margem, fita da categoria e o estado no quadradinho à direita. */
export function OccurrenceRow({ occurrence, next = false, compact = false, onSelect }: Props) {
  const { colors } = useTheme()
  const time = formatTime(occurrence.plannedTime)
  const done = occurrence.status === 'COMPLETED'
  const missed = occurrence.status === 'MISSED'
  const tags = [
    occurrence.kind === 'EXTRA' ? 'extra' : null,
    occurrence.goal ? 'meta da semana' : null,
    occurrence.requiresProof ? 'pede foto' : null,
  ].filter((tag): tag is string => tag !== null)

  return (
    <View style={[styles.row, { borderBottomColor: colors.rule }]}>
      <Text variant="tiny" tone="pencil" style={styles.time}>
        {time ?? ''}
      </Text>
      <Pressable
        onPress={() => onSelect(occurrence)}
        accessibilityRole="button"
        accessibilityLabel={`${occurrence.title}, ${categoryLabel(occurrence.category)}${time ? `, ${time}` : ''}, ${STATUS_LABEL[occurrence.status]}`}
        style={({ pressed }) => [
          styles.card,
          compact && styles.compact,
          {
            borderLeftColor: categoryColor(occurrence.category),
            backgroundColor: pressed ? colors.paperSunk : next ? colors.penSoft : 'transparent',
          },
        ]}
      >
        <View style={styles.text}>
          <Text
            variant="bodyBold"
            tone={missed || compact ? 'pencil' : 'ink'}
            style={(missed || compact) && { textDecorationLine: 'line-through' }}
            numberOfLines={2}
          >
            {occurrence.title}
            {occurrence.optionName ? ` · ${occurrence.optionName}` : ''}
          </Text>
          {!compact && <View style={styles.meta}>
            <Text variant="xs" tone="pencil">
              {categoryLabel(occurrence.category)}
            </Text>
            {tags.map((tag) => (
              <Text key={tag} variant="xsBold" tone="pencil" style={[styles.tag, { borderColor: colors.rule }]}>
                {tag}
              </Text>
            ))}
            {next && (
              <Text variant="xsBold" color={colors.onPen} style={[styles.tag, { backgroundColor: colors.pen, borderColor: colors.pen }]}>
                próxima
              </Text>
            )}
          </View>}
        </View>
        <View
          style={[
            styles.mark,
            {
              borderColor: missed ? colors.pencil : colors.line,
              backgroundColor: done ? colors.done : 'transparent',
              borderBottomWidth: done ? 5 : 2,
              borderBottomColor: done ? colors.doneStrong : missed ? colors.pencil : colors.line,
            },
          ]}
        >
          {done && <Icon name="check" size={18} color={colors.onBright} strokeWidth={3} />}
          {missed && <Icon name="cross" size={16} color={colors.pencil} />}
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1 },
  time: { width: 52, paddingTop: space[4], paddingRight: space[2], textAlign: 'right' },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    paddingVertical: space[3],
    paddingLeft: space[3],
    paddingRight: space[3],
    borderLeftWidth: 6,
  },
  compact: { paddingVertical: space[2] },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[1] },
  tag: { borderWidth: 1, borderRadius: radius.s, paddingHorizontal: 4, overflow: 'hidden' },
  mark: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: radius.s,
  },
})
