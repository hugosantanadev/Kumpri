import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '../theme/ThemeProvider'
import { space } from '../theme/tokens'
import { Text } from './Text'

type Props = {
  title: string
  /** Texto curto à direita do título (ex.: "3 de 5"). */
  aside?: string
  /** Um atalho discreto à direita (ex.: "Semana"). */
  action?: { label: string; onPress: () => void }
  children: ReactNode
}

/**
 * Um bloco da tela com título: separa os assuntos com espaço e uma linha fina, para a tela não virar uma pilha de
 * cartões. O conteúdo vem logo abaixo do título.
 */
export function Section({ title, aside, action, children }: Props) {
  const { colors } = useTheme()
  return (
    <View style={styles.section}>
      <View style={[styles.head, { borderBottomColor: colors.rule }]}>
        <Text variant="label" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {aside && (
          <Text variant="smallBold" tone="pencil">
            {aside}
          </Text>
        )}
        {action && (
          <Pressable onPress={action.onPress} accessibilityRole="button" hitSlop={10}>
            <Text variant="smallBold" tone="pen">
              {action.label}
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: space[3], marginTop: space[3] },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingBottom: space[2], borderBottomWidth: 1 },
  title: { flex: 1 },
})
