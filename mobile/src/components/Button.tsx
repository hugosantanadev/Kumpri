import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import * as Haptics from 'expo-haptics'

import { useTheme } from '../theme/ThemeProvider'
import { font, PX, radius, size, space } from '../theme/tokens'
import { Text } from './Text'

type Variant = 'primary' | 'secondary' | 'quiet'

type Props = {
  children: ReactNode
  onPress?: () => void
  variant?: Variant
  tone?: 'default' | 'danger'
  disabled?: boolean
  block?: boolean
  small?: boolean
  /** Texto para leitor de tela quando o conteúdo não diz tudo (ex.: só um preço). */
  label?: string
  style?: StyleProp<ViewStyle>
}

/** Botão de jogo: contorno de tinta, sombra em degrau embaixo e afunda ao apertar. */
export function Button({ children, onPress, variant = 'primary', tone = 'default', disabled, block, small, label, style }: Props) {
  const { colors } = useTheme()
  const danger = tone === 'danger'
  const quiet = variant === 'quiet'
  const background = quiet ? 'transparent' : variant === 'primary' ? (danger ? colors.danger : colors.pen) : colors.paperRaised
  const foreground = quiet || variant === 'secondary' ? (danger ? colors.danger : quiet ? colors.pen : colors.ink) : colors.onPen
  const height = small ? 40 : 48

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        if (variant === 'primary') void Haptics.selectionAsync().catch(() => undefined)
        onPress?.()
      }}
      style={[block ? styles.block : styles.inline, { opacity: disabled ? 0.5 : 1 }, style]}
      hitSlop={quiet ? 8 : 0}
    >
      {({ pressed }) => (
        <View style={{ paddingBottom: quiet ? 0 : 4 }}>
          {!quiet && !pressed && (
            <View style={[styles.shadow, { backgroundColor: colors.line, borderRadius: radius.m + 1 }]} />
          )}
          <View
            style={[
              styles.face,
              {
                minHeight: quiet ? 44 : height,
                paddingHorizontal: quiet ? space[2] : small ? space[4] : space[6],
                backgroundColor: background,
                borderColor: quiet ? 'transparent' : colors.line,
                borderWidth: quiet ? 0 : PX,
                transform: [{ translateY: pressed && !quiet ? 4 : 0 }],
              },
            ]}
          >
            {!quiet && <View style={[styles.shade, { backgroundColor: variant === 'primary' ? 'rgba(0,0,0,0.22)' : colors.paperSunk }]} />}
            {typeof children === 'string' ? (
              <Text
                style={{
                  fontFamily: quiet ? font.textBold : font.display,
                  fontSize: small ? size.s : size.m,
                  color: foreground,
                  textDecorationLine: quiet ? 'underline' : 'none',
                }}
              >
                {children}
              </Text>
            ) : (
              <View style={styles.row}>{children}</View>
            )}
          </View>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  inline: { alignSelf: 'flex-start' },
  block: { alignSelf: 'stretch' },
  shadow: { position: 'absolute', left: 0, right: 0, top: 4, bottom: 0 },
  face: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.m,
    overflow: 'hidden',
  },
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
})
