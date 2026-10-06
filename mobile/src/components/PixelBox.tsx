import type { ReactNode } from 'react'
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { useTheme } from '../theme/ThemeProvider'
import { PX, radius } from '../theme/tokens'

type Shadow = 'none' | 'step' | 'bottom' | 'small'

type Props = {
  children?: ReactNode
  /** Cor do fundo; padrão é o papel elevado. */
  background?: string
  borderColor?: string
  border?: number
  /** Sombra em degrau, sem desfoque: "step" (4 × 4), "bottom" (só embaixo) ou "small" (2 × 2). */
  shadow?: Shadow
  rounded?: keyof typeof radius
  style?: StyleProp<ViewStyle>
  /** Estilo do conteúdo (padding, gap...). */
  contentStyle?: StyleProp<ViewStyle>
}

const OFFSET: Record<Shadow, { x: number; y: number }> = {
  none: { x: 0, y: 0 },
  step: { x: 4, y: 4 },
  bottom: { x: 0, y: 4 },
  small: { x: 2, y: 2 },
}

/**
 * Caixa de pixel: contorno grosso e sombra em degrau sem desfoque. A sombra é uma caixa da cor do contorno
 * deslocada por trás, porque a sombra nativa do Android não faz degrau.
 */
export function PixelBox({ children, background, borderColor, border = PX, shadow = 'none', rounded = 'm', style, contentStyle }: Props) {
  const { colors } = useTheme()
  const offset = OFFSET[shadow]
  return (
    <View style={[{ marginRight: offset.x, marginBottom: offset.y }, style]}>
      {shadow !== 'none' && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { top: offset.y, left: offset.x, right: -offset.x, bottom: -offset.y },
            { backgroundColor: borderColor ?? colors.line, borderRadius: radius[rounded] + 1 },
          ]}
        />
      )}
      <View
        style={[
          {
            borderWidth: border,
            borderColor: borderColor ?? colors.line,
            borderRadius: radius[rounded],
            backgroundColor: background ?? colors.paperRaised,
            overflow: 'hidden',
          },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  )
}
