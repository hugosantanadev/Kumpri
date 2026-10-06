import { useState } from 'react'
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native'
import { router } from 'expo-router'

import type { DayOfWeek, Mission, MissionInput, TaskCategory, TaskKind } from '@shared/api/types'
import { CATEGORIES, categoryColor } from '@shared/lib/categories'
import { safeTimeZone } from '@shared/lib/datetime'
import { dayOfWeekOf, formatTime, longDay, todayIso, WEEK_DAYS } from '@shared/lib/days'

import { asApiError } from '../../api/errors'
import { useCurrentUser } from '../../auth/context'
import { Button } from '../../components/Button'
import { Chips, Stepper, TimeField, Toggle } from '../../components/Choice'
import { Field, FormAlert } from '../../components/Field'
import { Icon } from '../../components/Icon'
import { Text } from '../../components/Text'
import { ToggleGroup } from '../../components/ToggleGroup'
import { useTheme } from '../../theme/ThemeProvider'
import { font, radius, size, space } from '../../theme/tokens'
import { fetchSuggestion, useArchiveMission, useSaveMission } from './missionsApi'

type Mode = 'FIXED' | 'GOAL'

type FormState = {
  name: string
  description: string
  category: TaskCategory
  kind: TaskKind
  points: number
  mode: Mode
  days: DayOfWeek[]
  weeklyTarget: number
  time: string
  duration: string
  options: string[]
  requiresProof: boolean
  startToday: boolean
}

const EMPTY: FormState = {
  name: '',
  description: '',
  category: 'STUDY',
  kind: 'MANDATORY',
  points: 1,
  mode: 'FIXED',
  days: [],
  weeklyTarget: 3,
  time: '',
  duration: '',
  options: [],
  requiresProof: false,
  startToday: true,
}

function fromMission(mission: Mission): FormState {
  return {
    name: mission.name,
    description: mission.description ?? '',
    category: mission.category,
    kind: mission.kind,
    points: mission.kind === 'EXTRA' ? mission.points : 1,
    mode: mission.weeklyTarget ? 'GOAL' : 'FIXED',
    days: mission.schedule.map((entry) => entry.dayOfWeek),
    weeklyTarget: mission.weeklyTarget ?? 3,
    time: formatTime(mission.schedule.find((entry) => entry.time)?.time) ?? '',
    duration: mission.durationMinutes ? String(mission.durationMinutes) : '',
    options: mission.options.map((option) => option.name),
    requiresProof: mission.requiresProof,
    startToday: false,
  }
}

const MODES = [
  { value: 'FIXED', label: 'Dias fixos' },
  { value: 'GOAL', label: 'Meta da semana' },
] as const

/**
 * Criar ou editar uma missão. Duas formas de repetir: dias fixos (com horário) ou meta da semana ("Java 3x":
 * você escolhe o dia na tela Hoje). Opções servem para missões com variações, como "Treino: academia ou cardio".
 */
export function MissionForm({ mission }: { mission?: Mission }) {
  const { colors } = useTheme()
  const user = useCurrentUser()
  const todayDay = dayOfWeekOf(todayIso(safeTimeZone(user.timeZone)))
  const [form, setForm] = useState<FormState>(mission ? fromMission(mission) : EMPTY)
  const [timesPerWeek, setTimesPerWeek] = useState(3)
  const [newOption, setNewOption] = useState('')
  const [daysError, setDaysError] = useState<string | null>(null)
  const save = useSaveMission()
  const archive = useArchiveMission()
  const apiError = save.error ? asApiError(save.error) : null
  const editing = mission !== undefined
  const goal = form.mode === 'GOAL'
  const includesToday = form.days.includes(todayDay)
  const set = (changes: Partial<FormState>) => setForm((previous) => ({ ...previous, ...changes }))

  const toggleDay = (day: DayOfWeek) =>
    set({ days: form.days.includes(day) ? form.days.filter((d) => d !== day) : [...form.days, day] })

  const suggest = async () => {
    try {
      const suggestion = await fetchSuggestion(timesPerWeek)
      set({ days: suggestion.days })
      setDaysError(null)
    } catch (error) {
      setDaysError(asApiError(error).message)
    }
  }

  const addOption = () => {
    const name = newOption.trim()
    if (!name || form.options.includes(name) || form.options.length >= 6) return
    set({ options: [...form.options, name] })
    setNewOption('')
  }

  const submit = () => {
    if (!goal && form.days.length === 0) {
      setDaysError('Escolha pelo menos um dia.')
      return
    }
    setDaysError(null)
    const input: MissionInput = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      category: form.category,
      kind: goal ? 'MANDATORY' : form.kind,
      points: !goal && form.kind === 'EXTRA' ? form.points : null,
      durationMinutes: form.duration ? Number(form.duration) : null,
      requiresProof: form.requiresProof,
      schedule: goal
        ? []
        : WEEK_DAYS.filter((day) => form.days.includes(day.id)).map((day) => ({ dayOfWeek: day.id, time: form.time || null })),
      weeklyTarget: goal ? form.weeklyTarget : null,
      options: form.options,
      startToday: !editing && !goal && form.startToday && includesToday,
    }
    save.mutate({ id: mission?.id, input }, { onSuccess: () => (router.canGoBack() ? router.back() : router.replace('/')) })
  }

  const confirmArchive = () => {
    if (!mission) return
    Alert.alert('Arquivar esta missão?', 'Ela sai do plano a partir de amanhã e o histórico continua.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Arquivar', style: 'destructive', onPress: () => archive.mutate(mission.id, { onSuccess: () => router.back() }) },
    ])
  }

  return (
    <View style={styles.form}>
      {editing && (
        <Text variant="small" tone="pencil">
          As mudanças valem a partir de amanhã. O que já está no plano de hoje fica como está.
        </Text>
      )}
      <Field
        label="Nome"
        value={form.name}
        onChangeText={(name) => set({ name })}
        maxLength={60}
        placeholder="Estudar Java"
        error={apiError?.fieldErrors.name}
      />
      <Chips
        label="Categoria"
        options={CATEGORIES.map((category) => ({ value: category.id, label: category.label, color: categoryColor(category.id) }))}
        selected={[form.category]}
        onToggle={(category) => set({ category })}
      />

      <View style={styles.group}>
        <Text variant="smallLabel">Como repetir</Text>
        <ToggleGroup label="Como repetir" value={form.mode} options={MODES} onChange={(mode) => set({ mode })} />
        <Text variant="small" tone="pencil">
          {goal
            ? 'Você define quantas vezes por semana e escolhe o dia na tela Hoje, em "Fazer hoje". A meta é cobrada no fim da semana.'
            : 'A missão entra no plano nos dias escolhidos. Dá para mover um dia na tela Semana.'}
        </Text>
      </View>

      {goal ? (
        <Stepper label="Vezes por semana" value={form.weeklyTarget} min={1} max={7} onChange={(weeklyTarget) => set({ weeklyTarget })} suffix="×" />
      ) : (
        <>
          <Chips
            label="Tipo"
            options={[
              { value: 'MANDATORY', label: 'Obrigatória' },
              { value: 'EXTRA', label: 'Extra' },
            ]}
            selected={[form.kind]}
            onToggle={(kind) => set({ kind })}
          />
          <Text variant="small" tone="pencil">
            {form.kind === 'MANDATORY'
              ? 'Vale 5 pontos e 3 moedas. Conta para a sequência: o dia só é cumprido com todas as obrigatórias feitas.'
              : 'Vale 1 ou 2 pontos e 1 moeda. Não afeta a sequência.'}
          </Text>
          {form.kind === 'EXTRA' && (
            <Chips
              label="Pontos"
              options={[
                { value: '1', label: '1 ponto' },
                { value: '2', label: '2 pontos' },
              ]}
              selected={[String(form.points)]}
              onToggle={(points) => set({ points: Number(points) })}
            />
          )}
          <Chips
            label="Dias da semana"
            multiple
            options={WEEK_DAYS.map((day) => ({ value: day.id, label: day.short, a11y: day.long }))}
            selected={form.days}
            onToggle={toggleDay}
          />
          <View style={styles.suggest}>
            <Stepper label="Ou quantas vezes por semana" value={timesPerWeek} min={1} max={7} onChange={setTimesPerWeek} suffix="×" />
            <Button variant="quiet" onPress={() => void suggest()}>
              Sugerir dias
            </Button>
          </View>
          {(daysError ?? apiError?.fieldErrors.schedule) && (
            <Text variant="smallBold" tone="danger">
              {daysError ?? apiError?.fieldErrors.schedule}
            </Text>
          )}
          <TimeField
            label="Horário"
            value={form.time}
            onChange={(time) => set({ time })}
            hint="Opcional, vale para todos os dias. Concluir perto do horário rende 1 moeda a mais."
          />
        </>
      )}

      <View style={styles.group}>
        <Text variant="smallLabel">Opções (opcional)</Text>
        <Text variant="small" tone="pencil">
          Para missões com variações: “Treino” com academia ou cardio. Ao concluir, você diz qual fez.
        </Text>
        <View style={styles.optionList}>
          {form.options.map((option) => (
            <Pressable
              key={option}
              onPress={() => set({ options: form.options.filter((name) => name !== option) })}
              accessibilityRole="button"
              accessibilityLabel={`Tirar a opção ${option}`}
              style={[styles.option, { borderColor: colors.line, backgroundColor: colors.penSoft }]}
            >
              <Text variant="smallLabel">{option}</Text>
              <Icon name="cross" size={14} />
            </Pressable>
          ))}
        </View>
        <View style={styles.addOption}>
          <TextInput
            value={newOption}
            onChangeText={setNewOption}
            onSubmitEditing={addOption}
            placeholder="Ex.: Academia"
            placeholderTextColor={colors.pencil}
            maxLength={40}
            accessibilityLabel="Nova opção"
            style={[styles.optionInput, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.paperRaised }]}
          />
          <Button small variant="secondary" onPress={addOption} disabled={!newOption.trim()}>
            Adicionar
          </Button>
        </View>
      </View>

      <Field
        label="Duração em minutos"
        keyboardType="number-pad"
        value={form.duration}
        onChangeText={(duration) => set({ duration: duration.replace(/\D/g, '').slice(0, 3) })}
        hint="Opcional. Aumenta a janela do bônus de horário."
        error={apiError?.fieldErrors.durationMinutes}
      />
      <Field label="Descrição" value={form.description} onChangeText={(description) => set({ description })} maxLength={280} hint="Opcional." multiline />
      <Toggle
        label="Pedir foto como prova"
        hint="A tarefa só pode ser concluída com uma foto."
        value={form.requiresProof}
        onChange={(requiresProof) => set({ requiresProof })}
      />
      {!editing && !goal && includesToday && (
        <Toggle
          label="Incluir hoje"
          hint={`Hoje é ${longDay(todayDay)}: a missão já entra no plano de hoje. Desligue para começar amanhã.`}
          value={form.startToday}
          onChange={(startToday) => set({ startToday })}
        />
      )}
      {apiError && Object.keys(apiError.fieldErrors).length === 0 && <FormAlert>{apiError.message}</FormAlert>}
      <Button block disabled={save.isPending || form.name.trim().length === 0} onPress={submit}>
        {editing ? 'Salvar alterações' : 'Criar missão'}
      </Button>
      {editing && (
        <Button variant="quiet" tone="danger" disabled={archive.isPending} onPress={confirmArchive}>
          Arquivar missão
        </Button>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: space[5] },
  group: { gap: space[2] },
  suggest: { flexDirection: 'row', alignItems: 'flex-end', gap: space[3], flexWrap: 'wrap' },
  optionList: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  option: { flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[3], paddingVertical: space[1], borderWidth: 2, borderRadius: radius.m },
  addOption: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  optionInput: { flex: 1, minHeight: 44, paddingHorizontal: space[3], borderWidth: 2, borderRadius: radius.m, fontFamily: font.text, fontSize: size.m },
})
