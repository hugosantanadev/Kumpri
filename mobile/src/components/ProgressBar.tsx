import { StyleSheet, View } from 'react-native'

import { useTheme } from '../theme/ThemeProvider'
import { radius } from '../theme/tokens'

type Props = {
  /** De 0 a 1. */
  value: number
  color?: string
  height?: number
  label: string
  /** Para o leitor de tela: "3 de 5". */
  now?: number
  max?: number
}

/** Barra de vida de jogo: contorno de pixel e o preenchimento cortado em blocos. */
export function ProgressBar({ value, color, height = 18, label, now, max }: Props) {
  const { colors } = useTheme()
  const fill = color ?? colors.doneStrong
  const ratio = Math.min(1, Math.max(0, value))
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: max ?? 100, now: now ?? Math.round(ratio * 100) }}
      style={[styles.track, { height, borderColor: colors.line, backgroundColor: colors.paperSunk }]}
    >
      <View style={[styles.fill, { width: `${ratio * 100}%`, backgroundColor: fill }]}>
        {/* Cortes de 2 px a cada 10: o preenchimento parece feito de blocos */}
        <View style={styles.notches}>
          {Array.from({ length: 40 }, (_, index) => (
            <View key={index} style={[styles.notch, { backgroundColor: colors.paperSunk }]} />
          ))}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  track: { borderWidth: 2, borderRadius: radius.s, padding: 2, overflow: 'hidden' },
  fill: { height: '100%', overflow: 'hidden' },
  notches: { flexDirection: 'row', height: '100%', gap: 10, paddingLeft: 10 },
  notch: { width: 2, height: '100%' },
})
