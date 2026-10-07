import { StyleSheet, View } from 'react-native'

import type { Occurrence, Period, Today } from '@shared/api/types'
import { DAY_PERIODS, timeOfDay } from '@shared/lib/datetime'
import { minutesOf } from '@shared/lib/days'

import { Empty } from '../../components/Feedback'
import { ProgressBar } from '../../components/ProgressBar'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { OccurrenceRow } from './OccurrenceRow'

/** Feitas e total do dia (obrigatórias, extras e metas), para o título da seção. */
export function dayCount(data: Today): { done: number; total: number } {
  return {
    done: data.occurrences.filter((o) => o.status === 'COMPLETED').length,
    total: data.occurrences.length,
  }
}

/** Ordem dentro do período; na noite, 19h–23h vêm antes da madrugada. */
function byTime(a: Occurrence, b: Occurrence): number {
  const key = (o: Occurrence) => {
    const minutes = minutesOf(o.plannedTime ?? '00:00')
    return minutes < 300 ? minutes + 1440 : minutes
  }
  return key(a) - key(b)
}

/**
 * O caderno do dia. Em cima, o que já foi feito (riscado, para dar a ideia de progresso); embaixo, o que falta,
 * separado pelos períodos que têm tarefa e, no fim, as tarefas sem horário.
 */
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
  if (data.occurrences.length === 0) {
    return (
      <Empty
        title="Nada para hoje."
        text={
          data.onboarding
            ? 'É seu primeiro dia: crie uma missão ou escolha uma trilha pronta e ela já entra no plano de hoje.'
            : 'Aproveite o descanso, ou ponha uma meta da semana no dia.'
        }
      />
    )
  }
  const { done, total } = dayCount(data)
  const finished = data.occurrences.filter((o) => o.status !== 'PENDING').sort(byTime)
  const pending = data.occurrences.filter((o) => o.status === 'PENDING')
  const untimed = pending.filter((o) => !o.plannedTime)
  const periods = DAY_PERIODS.map((slot) => ({
    slot,
    items: pending.filter((o) => o.plannedTime && timeOfDay(Number(o.plannedTime.slice(0, 2))) === slot.id).sort(byTime),
  })).filter((group) => group.items.length > 0)

  return (
    <View style={styles.wrap}>
      <ProgressBar value={total > 0 ? done / total : 0} height={10} label="Tarefas feitas hoje" now={done} max={total} />
      <View style={[styles.notebook, { borderColor: colors.line, backgroundColor: colors.paperRaised }]}>
        {finished.length > 0 && (
          <View>
            <Head label="Feitas" />
            {finished.map((o) => (
              <OccurrenceRow key={o.id} occurrence={o} compact onSelect={onSelect} />
            ))}
          </View>
        )}
        {periods.map(({ slot, items }) => (
          <View key={slot.id}>
            <Head label={slot.label} start={slot.start} current={slot.id === period} />
            {items.map((o) => (
              <OccurrenceRow key={o.id} occurrence={o} next={o.id === nextId} onSelect={onSelect} />
            ))}
          </View>
        ))}
        {untimed.length > 0 && (
          <View>
            <Head label="Sem horário" />
            {untimed.map((o) => (
              <OccurrenceRow key={o.id} occurrence={o} next={o.id === nextId} onSelect={onSelect} />
            ))}
          </View>
        )}
        {pending.length === 0 && (
          <View style={styles.allDone}>
            <Text variant="bodyBold" tone="doneStrong">
              Tudo feito por hoje.
            </Text>
          </View>
        )}
      </View>
    </View>
  )
}

function Head({ label, start = '', current = false }: { label: string; start?: string; current?: boolean }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.head, { borderBottomColor: colors.rule }]} accessibilityRole="header">
      <Text variant="tiny" tone="pencil" style={styles.start}>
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

const styles = StyleSheet.create({
  wrap: { gap: space[3] },
  notebook: { borderWidth: 2, borderRadius: radius.m, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2], minHeight: 40, borderBottomWidth: 1 },
  start: { width: 52, paddingRight: space[2], textAlign: 'right' },
  now: { paddingHorizontal: space[2], borderWidth: 2, borderRadius: radius.s },
  allDone: { padding: space[4], alignItems: 'center' },
})
