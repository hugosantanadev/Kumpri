import { useState } from 'react'
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native'

import { useTheme } from '../theme/ThemeProvider'
import { font, PX, radius, size, space } from '../theme/tokens'
import { Text } from './Text'

type Props = TextInputProps & { label: string; hint?: string; error?: string }

/** Campo de jogo: caixa com contorno de pixel; no foco, a borda vira azul. Rótulo, dica e erro embaixo. */
export function Field({ label, hint, error, style, ...input }: Props) {
  const { colors } = useTheme()
  const [focused, setFocused] = useState(false)
  return (
    <View style={styles.field}>
      <Text variant="smallLabel">{label}</Text>
      <TextInput
        {...input}
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.pencil}
        onFocus={(event) => {
          setFocused(true)
          input.onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          input.onBlur?.(event)
        }}
        style={[
          styles.input,
          {
            color: colors.ink,
            backgroundColor: colors.paperRaised,
            borderColor: error ? colors.danger : focused ? colors.pen : colors.line,
          },
          input.multiline && styles.multiline,
          style,
        ]}
      />
      {hint && !error && (
        <Text variant="small" tone="pencil">
          {hint}
        </Text>
      )}
      {error && (
        <Text variant="smallBold" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  )
}

/** Aviso de erro de formulário, em destaque acima dos campos. */
export function FormAlert({ children }: { children: string }) {
  const { colors } = useTheme()
  return (
    <View
      accessibilityRole="alert"
      style={[styles.alert, { borderColor: colors.danger, backgroundColor: colors.dangerPaper }]}
    >
      <Text variant="bodyBold" tone="danger">
        {children}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: space[1] },
  input: {
    minHeight: 48,
    paddingHorizontal: space[3],
    paddingVertical: space[2],
    borderWidth: PX,
    borderRadius: radius.m,
    fontFamily: font.text,
    fontSize: size.m,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  alert: { padding: space[3], borderWidth: PX, borderRadius: radius.m },
})
