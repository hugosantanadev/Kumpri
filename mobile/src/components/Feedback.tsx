import { ActivityIndicator, StyleSheet, View } from 'react-native'

import { asApiError } from '../api/errors'
import { useTheme } from '../theme/ThemeProvider'
import { PX, radius, space } from '../theme/tokens'
import { Button } from './Button'
import { Text } from './Text'

/** Carregando: o indicador do sistema e uma frase curta. */
export function Loading({ label = 'Carregando…' }: { label?: string }) {
  const { colors } = useTheme()
  return (
    <View style={styles.loading} accessibilityLiveRegion="polite">
      <ActivityIndicator color={colors.pen} />
      <Text variant="small" tone="pencil">
        {label}
      </Text>
    </View>
  )
}

/** Erro de carregamento, com a mensagem traduzida e um botão para tentar de novo. */
export function ErrorBox({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { colors } = useTheme()
  return (
    <View
      accessibilityRole="alert"
      style={[styles.error, { backgroundColor: colors.dangerPaper, borderColor: colors.danger }]}
    >
      <Text variant="bodyBold" tone="danger">
        {asApiError(error).message}
      </Text>
      {onRetry && (
        <Button variant="secondary" small onPress={onRetry}>
          Tentar de novo
        </Button>
      )}
    </View>
  )
}

/** Lista vazia: título e uma frase que diz o que fazer. */
export function Empty({ title, text }: { title: string; text?: string }) {
  const { colors } = useTheme()
  return (
    <View style={[styles.empty, { borderColor: colors.rule }]}>
      <Text variant="bodyBold" center>
        {title}
      </Text>
      {text && (
        <Text variant="small" tone="pencil" center>
          {text}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  loading: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[2] },
  error: { gap: space[3], padding: space[4], borderWidth: PX, borderRadius: radius.m, alignItems: 'flex-start' },
  empty: { gap: space[1], padding: space[6], borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.m },
})
