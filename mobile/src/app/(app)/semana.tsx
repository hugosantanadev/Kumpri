import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'

import type { DayPlan, Occurrence, Week } from '@shared/api/types'
import { safeTimeZone } from '@shared/lib/datetime'
import { addDays, datesBetween, dayOfWeekOf, formatDay, formatDayMonth, formatShortDate, formatTime, longDay, shortDay, todayIso, weekStartOf } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { useCurrentUser } from '../../auth/context'
import { Button } from '../../components/Button'
import { Chips, TimeField } from '../../components/Choice'
import { ErrorBox, Loading } from '../../components/Feedback'
import { FormAlert } from '../../components/Field'
import { PixelBox } from '../../components/PixelBox'
import { Screen } from '../../components/Screen'
import { Sheet } from '../../components/Sheet'
import { Text } from '../../components/Text'
import { ToggleGroup } from '../../components/ToggleGroup'
import { useMissions } from '../../features/missions/missionsApi'
import { useAddOccurrence, useMoveOccurrence, useRemoveOccurrence, useWeek, type WhichWeek } from '../../features/planning/planningApi'
import { CompleteSheet } from '../../features/today/CompleteSheet'
import { OccurrenceRow } from '../../features/today/OccurrenceRow'
import { useTheme } from '../../theme/ThemeProvider'
import { space } from '../../theme/tokens'

type AddTarget = { date: string; weekStart: string }

const WEEKS = [
  { value: 'current', label: 'Esta semana' },
  { value: 'next', label: 'Próxima' },
] as const

function dayChip(iso: string): string {
  return `${shortDay(dayOfWeekOf(iso))} ${formatDayMonth(iso)}`
}

/** O plano da semana, dia a dia: incluir missões e metas num dia, mover, tirar e criar extras avulsas. */
export default function WeekScreen() {
  const user = useCurrentUser()
  const today = todayIso(safeTimeZone(user.timeZone))
  // "Planejar a próxima semana" (resumo semanal) chega aqui com semana=proxima
  const params = useLocalSearchParams<{ semana?: string }>()
  const [which, setWhich] = useState<WhichWeek>(params.semana === 'proxima' ? 'next' : 'current')
  const week = useWeek(which)
  const [adding, setAdding] = useState<AddTarget | null>(null)
  const [selected, setSelected] = useState<Occurrence | null>(null)
  const current = selected && week.data ? (findOccurrence(week.data, selected.id) ?? selected) : selected
  // Hoje e o passado não mudam: tocar nelas abre as ações de conclusão; o resto abre "mover ou tirar"
  const planning = current?.removable ?? false

  return (
    <Screen title="Semana" back onRefresh={() => week.refetch()}>
      <ToggleGroup label="Qual semana" value={which} options={WEEKS} onChange={setWhich} />
      {week.data && (
        <Text variant="small" tone="pencil">
          {formatShortDate(week.data.weekStart)} a {formatShortDate(week.data.weekEnd)}. Toque numa tarefa futura para mover ou tirar.
        </Text>
      )}
      {week.isPending && <Loading label="Carregando a semana…" />}
      {week.isError && <ErrorBox error={week.error} onRetry={() => void week.refetch()} />}
      {week.data?.days.map((day) => (
        <DaySection key={day.date} day={day} onAdd={() => setAdding({ date: day.date, weekStart: week.data.weekStart })} onSelect={setSelected} />
      ))}

      <View style={styles.actions}>
        <Button block onPress={() => router.push('/missoes/nova')}>
          Nova missão
        </Button>
        <Button block variant="secondary" onPress={() => router.push('/missoes')}>
          Minhas missões
        </Button>
      </View>

      <Sheet open={adding !== null} title={adding ? `Incluir em ${formatDay(adding.date)}` : ''} onClose={() => setAdding(null)}>
        {adding && <AddForm key={adding.date} target={adding} onDone={() => setAdding(null)} />}
      </Sheet>
      <Sheet open={planning && current !== null} title={current?.title ?? ''} onClose={() => setSelected(null)}>
        {planning && current && <PlanForm key={current.id} occurrence={current} today={today} onDone={() => setSelected(null)} />}
      </Sheet>
      <CompleteSheet occurrence={planning ? null : current} isToday={current?.date === today} onClose={() => setSelected(null)} />
    </Screen>
  )
}

function findOccurrence(week: Week, id: string): Occurrence | undefined {
  return week.days.flatMap((day) => day.occurrences).find((occurrence) => occurrence.id === id)
}

function DaySection({ day, onAdd, onSelect }: { day: DayPlan; onAdd: () => void; onSelect: (occurrence: Occurrence) => void }) {
  const { colors } = useTheme()
  return (
    <PixelBox
      shadow={day.today ? 'small' : 'none'}
      border={2}
      background={day.today ? colors.paperRaised : colors.paper}
      borderColor={day.today ? colors.line : colors.rule}
      style={day.past && styles.past}
      contentStyle={styles.day}
    >
      <View style={styles.dayHead}>
        <View style={styles.dayTitle}>
          <Text variant="label">{longDay(day.dayOfWeek)}</Text>
          <Text variant="small" tone="pencil">
            {formatShortDate(day.date)}
            {day.today ? ' · hoje' : ''}
          </Text>
        </View>
        {day.canAddMandatory && (
          <Button variant="quiet" small onPress={onAdd} label={`Incluir missão em ${formatDay(day.date)}`}>
            Incluir
          </Button>
        )}
        {day.canAddExtra && (
          <Button
            variant="quiet"
            small
            onPress={() => router.push({ pathname: '/extra', params: { data: day.date } })}
            label={`Criar extra em ${formatDay(day.date)}`}
          >
            Extra
          </Button>
        )}
      </View>
      {day.occurrences.length > 0 ? (
        <View style={styles.list}>
          {day.occurrences.map((occurrence) => (
            <OccurrenceRow key={occurrence.id} occurrence={occurrence} onSelect={onSelect} />
          ))}
        </View>
      ) : (
        <Text variant="small" tone="pencil">
          {day.past ? 'Nada planejado.' : 'Livre.'}
        </Text>
      )}
    </PixelBox>
  )
}

function AddForm({ target, onDone }: { target: AddTarget; onDone: () => void }) {
  const missions = useMissions(false)
  const add = useAddOccurrence()
  const [taskId, setTaskId] = useState('')
  const [time, setTime] = useState('')

  if (missions.isPending) return <Loading label="Carregando suas missões…" />
  if (!missions.data || missions.data.length === 0) {
    return (
      <View style={styles.form}>
        <Text tone="pencil">Você ainda não tem missões para incluir.</Text>
        <Button
          block
          onPress={() => {
            onDone()
            router.push('/missoes/nova')
          }}
        >
          Criar missão
        </Button>
      </View>
    )
  }
  const chosen = taskId || missions.data[0].id
  const mission = missions.data.find((item) => item.id === chosen)
  return (
    <View style={styles.form}>
      <Chips
        label="Missão"
        options={missions.data.map((item) => ({
          value: item.id,
          label: item.weeklyTarget ? `${item.name} (meta ${item.weeklyTarget}×)` : item.kind === 'EXTRA' ? `${item.name} (extra)` : item.name,
        }))}
        selected={[chosen]}
        onToggle={setTaskId}
      />
      {mission?.weeklyTarget && (
        <Text variant="small" tone="pencil">
          É uma meta da semana: incluir aqui é só um lembrete do dia. Se não der, ela não quebra a sequência.
        </Text>
      )}
      <TimeField label="Horário" value={time} onChange={setTime} hint="Opcional. Vazio usa o horário da missão nesse dia, se houver." />
      {add.error && <FormAlert>{asApiError(add.error).message}</FormAlert>}
      <Button
        block
        disabled={add.isPending}
        onPress={() => add.mutate({ weekStart: target.weekStart, taskId: chosen, date: target.date, time: time || null }, { onSuccess: onDone })}
      >
        Incluir no dia
      </Button>
    </View>
  )
}

function PlanForm({ occurrence, today, onDone }: { occurrence: Occurrence; today: string; onDone: () => void }) {
  const move = useMoveOccurrence()
  const remove = useRemoveOccurrence()
  const [date, setDate] = useState(occurrence.date)
  const [time, setTime] = useState(formatTime(occurrence.plannedTime) ?? '')
  const first = occurrence.kind === 'EXTRA' ? addDays(today, 1) : today
  const options = datesBetween(first, addDays(weekStartOf(today), 13))
  if (!options.includes(occurrence.date)) options.unshift(occurrence.date)
  const error = move.error ?? remove.error
  const busy = move.isPending || remove.isPending

  return (
    <View style={styles.form}>
      <Text tone="pencil">
        {formatDay(occurrence.date)}, {formatTime(occurrence.plannedTime) ?? 'sem horário'}
      </Text>
      <Chips label="Dia" scroll options={options.map((option) => ({ value: option, label: dayChip(option), a11y: formatDay(option) }))} selected={[date]} onToggle={setDate} />
      <TimeField label="Horário" value={time} onChange={setTime} hint="Vazio deixa sem horário." />
      <Button block disabled={busy} onPress={() => move.mutate({ id: occurrence.id, date, time: time || null }, { onSuccess: onDone })}>
        Salvar mudança
      </Button>
      <Button variant="secondary" tone="danger" block disabled={busy} onPress={() => remove.mutate(occurrence.id, { onSuccess: onDone })}>
        Tirar do plano
      </Button>
      {occurrence.date === today && (
        <Text variant="small" tone="pencil">
          Para concluir, use a tela Hoje.
        </Text>
      )}
      {error && <FormAlert>{asApiError(error).message}</FormAlert>}
    </View>
  )
}

const styles = StyleSheet.create({
  day: { gap: space[3], padding: space[3] },
  past: { opacity: 0.7 },
  dayHead: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  dayTitle: { flex: 1 },
  list: { gap: space[2] },
  actions: { gap: space[3] },
  form: { gap: space[4] },
})
