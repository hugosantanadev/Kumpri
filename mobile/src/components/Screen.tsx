import { useState, type ReactNode } from 'react'
import { Pressable, RefreshControl, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { router } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useTheme } from '../theme/ThemeProvider'
import { space } from '../theme/tokens'
import { Icon } from './Icon'
import { Text } from './Text'

type Props = {
  children: ReactNode
  /** Título grande no topo; telas empilhadas ganham a seta de voltar. */
  title?: string
  back?: boolean
  /** Algo à direita do título (ex.: saldo). */
  aside?: ReactNode
  /** Puxar para atualizar. */
  onRefresh?: () => Promise<unknown>
  contentStyle?: StyleProp<ViewStyle>
  /** Telas com barra de abas embaixo precisam de espaço extra no fim. */
  tabs?: boolean
}

/** Moldura das telas: área segura, rolagem, puxar para atualizar e o título com a fonte de pixel. */
export function Screen({ children, title, back, aside, onRefresh, contentStyle, tabs }: Props) {
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const [refreshing, setRefreshing] = useState(false)

  return (
    <ScrollView
      style={{ backgroundColor: colors.paper }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + space[4], paddingBottom: (tabs ? 0 : insets.bottom) + space[8] },
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            tintColor={colors.pen}
            colors={[colors.pen]}
            onRefresh={() => {
              setRefreshing(true)
              void onRefresh().finally(() => setRefreshing(false))
            }}
          />
        ) : undefined
      }
    >
      {(title || back) && (
        <View style={styles.header}>
          {back && (
            <Pressable
              onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              hitSlop={12}
              style={styles.back}
            >
              <Icon name="chevronLeft" size={26} />
            </Pressable>
          )}
          {title && (
            <Text variant="hero" style={styles.title} accessibilityRole="header">
              {title}
            </Text>
          )}
          {aside}
        </View>
      )}
      {children}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space[4], gap: space[4] },
  header: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  back: { width: 36, height: 44, justifyContent: 'center', marginLeft: -space[2] },
  title: { flex: 1 },
})
