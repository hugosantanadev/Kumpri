import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

import { useTheme } from '../../theme/ThemeProvider'
import { radius } from '../../theme/tokens'
import { useProofImage } from '../today/todayApi'

/** A foto de uma tarefa; enquanto carrega (ou se falhar), fica o espaço dela em papel. */
export function ProofThumb({ occurrenceId, label, style }: { occurrenceId: string; label: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme()
  const image = useProofImage(occurrenceId)
  return (
    <View style={[styles.frame, { borderColor: colors.line, backgroundColor: colors.paperSunk }, style]}>
      {image.data && <Image source={{ uri: image.data }} accessibilityLabel={label} style={styles.image} resizeMode="cover" />}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderWidth: 2, borderRadius: radius.m },
  image: { width: '100%', height: '100%' },
})
