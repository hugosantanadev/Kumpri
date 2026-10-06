import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import type { HistoryPeriod, StatsGranularity } from '@shared/api/types'
import { formatDayMonth, formatMonth, formatMonthShort, formatShortDate, plural } from '@shared/lib/days'
import { niceStep } from '@shared/lib/scale'

import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'

type Props = { granularity: StatsGranularity; periods: HistoryPeriod[]; stale?: boolean }

const PLOT_HEIGHT = 140

function periodTitle(period: HistoryPeriod, granularity: StatsGranularity): string {
  const title =
    granularity === 'WEEK' ? `Semana de ${formatShortDate(period.start)} a ${formatShortDate(period.end)}` : formatMonth(period.start)
  return period.current ? `${title} (em andamento)` : title
}

/**
 * Colunas de planejado × concluído: cada coluna é o planejado do período e a parte de baixo, mais escura, o que
 * foi concluído. Tocar numa coluna mostra os números dela embaixo.
 */
export function PlannedDoneChart({ granularity, periods, stale = false }: Props) {
  const { colors } = useTheme()
  const [selected, setSelected] = useState<string | null>(null)
  const active = periods.find((period) => period.start === selected) ?? periods[periods.length - 1]
  const step = niceStep(Math.max(...periods.map((period) => period.totals.planned), 1) / 2)
  const max = step * 2

  if (periods.every((period) => period.totals.planned === 0)) {
    return (
      <Text variant="small" tone="pencil">
        Ainda não há tarefas planejadas nesse período.
      </Text>
    )
  }

  return (
    <View style={[styles.figure, stale && { opacity: 0.55 }]}>
      <View style={styles.legend}>
        <View style={styles.key}>
          <View style={[styles.swatch, { backgroundColor: colors.chartDone }]} />
          <Text variant="xs">Concluídas</Text>
        </View>
        <View style={styles.key}>
          <View style={[styles.swatch, { backgroundColor: colors.chartPlanned }]} />
          <Text variant="xs">Planejadas</Text>
        </View>
      </View>

      <View style={styles.plot}>
        <View style={styles.axis}>
          {[max, step, 0].map((tick) => (
            <Text key={tick} variant="xs" tone="pencil">
              {tick}
            </Text>
          ))}
        </View>
        <View style={[styles.area, { borderBottomColor: colors.line }]}>
          {[0.5, 1].map((fraction) => (
            <View key={fraction} style={[styles.gridline, { bottom: PLOT_HEIGHT * fraction, borderColor: colors.rule }]} />
          ))}
          {periods.map((period) => {
            const { planned, done } = period.totals
            const isActive = period === active
            const label = granularity === 'WEEK' ? formatDayMonth(period.start) : formatMonthShort(period.start)
            return (
              <Pressable
                key={period.start}
                style={styles.slot}
                onPress={() => setSelected(period.start)}
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={`${periodTitle(period, granularity)}: ${done} de ${planned} concluídas`}
              >
                <View style={styles.columnArea}>
                  {planned > 0 && (
                    <View
                      style={[
                        styles.stack,
                        {
                          height: (planned / max) * PLOT_HEIGHT,
                          borderColor: isActive ? colors.line : 'transparent',
                        },
                      ]}
                    >
                      {planned > done && <View style={{ flex: planned - done, backgroundColor: colors.chartPlanned }} />}
                      {done > 0 && <View style={{ flex: done, backgroundColor: colors.chartDone }} />}
                    </View>
                  )}
                </View>
                <Text variant="xs" tone={isActive ? 'ink' : 'pencil'} numberOfLines={1} style={styles.tick}>
                  {label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {active && (
        <View style={[styles.readout, { borderColor: colors.rule }]} accessibilityLiveRegion="polite">
          <Text variant="bodyBold">
            {active.totals.planned === 0
              ? 'Nada planejado'
              : `${active.totals.done} de ${active.totals.planned} concluídas${
                  active.totals.completionRate === null ? '' : ` (${active.totals.completionRate}%)`
                }`}
          </Text>
          <Text variant="small" tone="pencil">
            {periodTitle(active, granularity)}
          </Text>
          {active.totals.planned > 0 && (
            <Text variant="xs" tone="pencil">
              {plural(active.totals.missed, 'perdida', 'perdidas')} · {plural(active.totals.points, 'ponto', 'pontos')} ·{' '}
              {plural(active.totals.coins, 'moeda', 'moedas')}
            </Text>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  figure: { gap: space[3] },
  legend: { flexDirection: 'row', gap: space[4] },
  key: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  swatch: { width: 12, height: 12, borderRadius: 2 },
  plot: { flexDirection: 'row', gap: space[2] },
  axis: { height: PLOT_HEIGHT, justifyContent: 'space-between', alignItems: 'flex-end', marginTop: -8 },
  area: { flex: 1, flexDirection: 'row', height: PLOT_HEIGHT + 22, borderBottomWidth: 0, gap: 4 },
  gridline: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed' },
  slot: { flex: 1, alignItems: 'center' },
  columnArea: { height: PLOT_HEIGHT, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  stack: { width: '80%', maxWidth: 34, borderWidth: 2, borderRadius: radius.s, overflow: 'hidden' },
  tick: { marginTop: 4 },
  readout: { gap: 2, paddingTop: space[2], borderTopWidth: 1 },
})
