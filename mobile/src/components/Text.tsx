import { Text as NativeText, type TextProps, type TextStyle } from 'react-native'

import { useTheme } from '../theme/ThemeProvider'
import { font, size, type Palette } from '../theme/tokens'

/*
 * Texto do app com as variantes da escala. "title", "heading" e "display" usam a fonte de pixel; o resto, a
 * Atkinson Hyperlegible, fácil de ler em tela pequena.
 */
const VARIANTS = {
  display: { fontFamily: font.display, fontSize: size.display, lineHeight: size.display * 1.05 },
  hero: { fontFamily: font.display, fontSize: size.xxl, lineHeight: size.xxl * 1.1 },
  title: { fontFamily: font.display, fontSize: size.xl, lineHeight: size.xl * 1.2 },
  heading: { fontFamily: font.display, fontSize: size.l, lineHeight: size.l * 1.25 },
  label: { fontFamily: font.display, fontSize: size.m, lineHeight: size.m * 1.3 },
  smallLabel: { fontFamily: font.display, fontSize: size.s, lineHeight: size.s * 1.3 },
  tiny: { fontFamily: font.display, fontSize: size.xs, lineHeight: size.xs * 1.3 },
  body: { fontFamily: font.text, fontSize: size.m, lineHeight: size.m * 1.45 },
  bodyBold: { fontFamily: font.textBold, fontSize: size.m, lineHeight: size.m * 1.45 },
  small: { fontFamily: font.text, fontSize: size.s, lineHeight: size.s * 1.45 },
  smallBold: { fontFamily: font.textBold, fontSize: size.s, lineHeight: size.s * 1.45 },
  xs: { fontFamily: font.text, fontSize: size.xs, lineHeight: size.xs * 1.4 },
  xsBold: { fontFamily: font.textBold, fontSize: size.xs, lineHeight: size.xs * 1.4 },
} satisfies Record<string, TextStyle>

export type TextVariant = keyof typeof VARIANTS
type Tone = keyof Pick<Palette, 'ink' | 'pencil' | 'pen' | 'danger' | 'onPen' | 'onInverse' | 'onBright' | 'doneStrong'>

type Props = TextProps & { variant?: TextVariant; tone?: Tone; color?: string; center?: boolean }

export function Text({ variant = 'body', tone = 'ink', color, center, style, ...props }: Props) {
  const { colors } = useTheme()
  return (
    <NativeText
      {...props}
      style={[VARIANTS[variant], { color: color ?? colors[tone] }, center && { textAlign: 'center' }, style]}
    />
  )
}
