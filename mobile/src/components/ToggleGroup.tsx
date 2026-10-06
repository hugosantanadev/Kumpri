import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '../theme/ThemeProvider'
import { radius, space } from '../theme/tokens'
import { Text } from './Text'

type Option<T extends string> = { value: T; label: string }

type Props<T extends string> = {
  label: string
  value: T
  options: readonly Option<T>[]
  onChange: (value: T) => void
}

/** Abas de jogo: botõezinhos lado a lado; o marcado afunda e fica azul. */
export function ToggleGroup<T extends string>({ label, value, options, onChange }: Props<T>) {
  const { colors } = useTheme()
  return (
    <View style={styles.group} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={{ paddingBottom: active ? 0 : 3, marginTop: active ? 3 : 0 }}
          >
            <View
              style={[
                styles.option,
                {
                  backgroundColor: active ? colors.pen : colors.paperRaised,
                  borderColor: colors.line,
                  borderBottomWidth: active ? 2 : 5,
                },
              ]}
            >
              <Text variant="smallLabel" color={active ? colors.onPen : colors.ink}>
                {option.label}
              </Text>
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  option: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: space[4],
    borderWidth: 2,
    borderRadius: radius.m,
  },
})
