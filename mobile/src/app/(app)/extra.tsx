import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'

import type { TaskCategory } from '@shared/api/types'
import { CATEGORIES, categoryColor } from '@shared/lib/categories'
import { safeTimeZone } from '@shared/lib/datetime'
import { addDays, datesBetween, dayOfWeekOf, formatDay, formatDayMonth, shortDay, todayIso, weekStartOf } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { useCurrentUser } from '../../auth/context'
import { Button } from '../../components/Button'
import { Chips, TimeField, Toggle } from '../../components/Choice'
import { Field, FormAlert } from '../../components/Field'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { useCreateExtra } from '../../features/planning/planningApi'
import { space } from '../../theme/tokens'

/** Extra avulsa: uma tarefa de um dia só, a partir de amanhã, que vale 1 ou 2 pontos e não afeta a sequência. */
export default function ExtraScreen() {
  const user = useCurrentUser()
  const params = useLocalSearchParams<{ data?: string }>()
  const today = todayIso(safeTimeZone(user.timeZone))
  const options = datesBetween(addDays(today, 1), addDays(weekStartOf(today), 13))
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<TaskCategory>('HOME')
  const [points, setPoints] = useState(1)
  const [date, setDate] = useState(params.data && options.includes(params.data) ? params.data : (options[0] ?? today))
  const [time, setTime] = useState('')
  const [requiresProof, setRequiresProof] = useState(false)
  const create = useCreateExtra()
  const apiError = create.error ? asApiError(create.error) : null

  const submit = () =>
    create.mutate(
      { title: title.trim(), category, points, date, time: time || null, durationMinutes: null, requiresProof },
      { onSuccess: () => router.back() },
    )

  return (
    <Screen title="Nova extra" back>
      <Text tone="pencil">Uma tarefa avulsa para um dia a partir de amanhã. Rende 1 moeda e não mexe na sequência.</Text>
      <View style={styles.form}>
        <Field label="O que fazer" value={title} onChangeText={setTitle} maxLength={60} placeholder="Arrumar a mesa" error={apiError?.fieldErrors.title} />
        <Chips
          label="Categoria"
          options={CATEGORIES.map((option) => ({ value: option.id, label: option.label, color: categoryColor(option.id) }))}
          selected={[category]}
          onToggle={setCategory}
        />
        <Chips
          label="Pontos"
          options={[
            { value: '1', label: '1 ponto' },
            { value: '2', label: '2 pontos' },
          ]}
          selected={[String(points)]}
          onToggle={(value) => setPoints(Number(value))}
        />
        <Chips
          label="Dia"
          scroll
          options={options.map((option) => ({ value: option, label: `${shortDay(dayOfWeekOf(option))} ${formatDayMonth(option)}`, a11y: formatDay(option) }))}
          selected={[date]}
          onToggle={setDate}
        />
        <TimeField label="Horário" value={time} onChange={setTime} hint="Opcional." />
        <Toggle label="Pedir foto como prova" value={requiresProof} onChange={setRequiresProof} />
        {apiError && Object.keys(apiError.fieldErrors).length === 0 && <FormAlert>{apiError.message}</FormAlert>}
        <Button block disabled={create.isPending || title.trim().length === 0} onPress={submit}>
          Criar extra
        </Button>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  form: { gap: space[5] },
})
