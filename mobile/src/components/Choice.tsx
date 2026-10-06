import { useState } from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native'
import DateTimePicker from '@react-native-community/datetimepicker'

import { useTheme } from '../theme/ThemeProvider'
import { font, PX, radius, size, space } from '../theme/tokens'
import { Icon } from './Icon'
import { Text } from './Text'

/**
 * Chips de escolha (uma ou várias), com a fita de cor opcional à esquerda. Com "scroll", ficam numa linha só que
 * rola para o lado (bom para listas longas, como os dias de duas semanas).
 */
export function Chips<T extends string>({
  label,
  options,
  selected,
  onToggle,
  multiple = false,
  scroll = false,
}: {
  label: string
  options: readonly { value: T; label: string; color?: string; a11y?: string }[]
  selected: readonly T[]
  onToggle: (value: T) => void
  multiple?: boolean
  scroll?: boolean
}) {
  const { colors } = useTheme()
  const Row = scroll ? ScrollView : View
  const rowProps = scroll
    ? { horizontal: true, showsHorizontalScrollIndicator: false, contentContainerStyle: styles.scrollChips }
    : { style: styles.chips }
  return (
    <View style={styles.group}>
      <Text variant="smallLabel">{label}</Text>
      <Row {...rowProps} accessibilityRole={multiple ? undefined : 'radiogroup'}>
        {options.map((option) => {
          const active = selected.includes(option.value)
          return (
            <Pressable
              key={option.value}
              onPress={() => onToggle(option.value)}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={multiple ? { checked: active } : { selected: active }}
              accessibilityLabel={option.a11y ?? option.label}
              style={[
                styles.chip,
                {
                  borderColor: colors.line,
                  borderLeftColor: option.color ?? colors.line,
                  borderLeftWidth: option.color ? 6 : 2,
                  backgroundColor: active ? colors.pen : colors.paperRaised,
                },
              ]}
            >
              <Text variant="smallLabel" color={active ? colors.onPen : colors.ink}>
                {option.label}
              </Text>
            </Pressable>
          )
        })}
      </Row>
    </View>
  )
}

/** Liga e desliga, com título e explicação ao lado. */
export function Toggle({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (value: boolean) => void }) {
  const { colors } = useTheme()
  return (
    <View style={styles.toggle}>
      <View style={styles.flex}>
        <Text variant="bodyBold">{label}</Text>
        {hint && (
          <Text variant="small" tone="pencil">
            {hint}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ true: colors.doneStrong, false: colors.rule }}
        thumbColor="#ffffff"
      />
    </View>
  )
}

/** Mais e menos para números pequenos (ex.: 3 vezes por semana). */
export function Stepper({ label, value, min, max, onChange, suffix }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void; suffix?: string }) {
  const { colors } = useTheme()
  const button = (delta: number, icon: 'minus' | 'plus') => (
    <Pressable
      onPress={() => onChange(Math.min(max, Math.max(min, value + delta)))}
      disabled={delta < 0 ? value <= min : value >= max}
      accessibilityRole="button"
      accessibilityLabel={delta < 0 ? `Menos: ${label}` : `Mais: ${label}`}
      style={({ pressed }) => [
        styles.stepButton,
        { borderColor: colors.line, backgroundColor: pressed ? colors.paperSunk : colors.paperRaised, opacity: (delta < 0 ? value <= min : value >= max) ? 0.4 : 1 },
      ]}
    >
      <Icon name={icon} size={20} />
    </Pressable>
  )
  return (
    <View style={styles.group}>
      <Text variant="smallLabel">{label}</Text>
      <View style={styles.stepper} accessible accessibilityLabel={`${label}: ${value}`} accessibilityRole="adjustable">
        {button(-1, 'minus')}
        <Text variant="title" style={styles.stepValue}>
          {value}
          {suffix ?? ''}
        </Text>
        {button(1, 'plus')}
      </View>
    </View>
  )
}

/** Horário "HH:mm" (vazio = sem horário). No celular abre o relógio do sistema; no navegador, um campo de texto. */
export function TimeField({ label, value, onChange, hint }: { label: string; value: string; onChange: (value: string) => void; hint?: string }) {
  const { colors } = useTheme()
  const [open, setOpen] = useState(false)
  const [hours, minutes] = value ? value.split(':').map(Number) : [8, 0]
  const date = new Date(2000, 0, 1, hours, minutes)

  return (
    <View style={styles.group}>
      <Text variant="smallLabel">{label}</Text>
      {Platform.OS === 'web' ? (
        <TextInput
          value={value}
          onChangeText={(text) => onChange(text.replace(/[^0-9:]/g, '').slice(0, 5))}
          placeholder="08:00"
          placeholderTextColor={colors.pencil}
          accessibilityLabel={label}
          style={[styles.timeInput, { color: colors.ink, borderColor: colors.line, backgroundColor: colors.paperRaised }]}
        />
      ) : (
        <View style={styles.timeRow}>
          <Pressable
            onPress={() => setOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`${label}: ${value || 'sem horário'}`}
            style={[styles.timeButton, { borderColor: colors.line, backgroundColor: colors.paperRaised }]}
          >
            <Text variant="title">{value || '--:--'}</Text>
          </Pressable>
          {value !== '' && (
            <Pressable onPress={() => onChange('')} accessibilityRole="button" hitSlop={8}>
              <Text variant="smallBold" tone="pen">
                Sem horário
              </Text>
            </Pressable>
          )}
        </View>
      )}
      {open && (
        <DateTimePicker
          value={date}
          mode="time"
          is24Hour
          onChange={(event, picked) => {
            setOpen(Platform.OS === 'ios')
            if (event.type === 'set' && picked) {
              onChange(`${String(picked.getHours()).padStart(2, '0')}:${String(picked.getMinutes()).padStart(2, '0')}`)
            }
          }}
        />
      )}
      {hint && (
        <Text variant="small" tone="pencil">
          {hint}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  group: { gap: space[2] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  scrollChips: { flexDirection: 'row', gap: space[2], paddingRight: space[4] },
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: space[3], borderWidth: 2, borderRadius: radius.m },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  stepButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderBottomWidth: 5, borderRadius: radius.m },
  stepValue: { minWidth: 48, textAlign: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  timeButton: { paddingHorizontal: space[4], paddingVertical: space[2], borderWidth: PX, borderRadius: radius.m },
  timeInput: { minHeight: 48, paddingHorizontal: space[3], borderWidth: PX, borderRadius: radius.m, fontFamily: font.text, fontSize: size.m, width: 120 },
})
