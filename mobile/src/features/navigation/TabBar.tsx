import { Pressable, StyleSheet, View } from 'react-native'
import type { BottomTabBarProps } from 'expo-router/tabs'

import { Icon, type IconName } from '../../components/Icon'
import { Text } from '../../components/Text'
import { useTheme } from '../../theme/ThemeProvider'
import { PX, radius, space } from '../../theme/tokens'

const ICONS: Record<string, IconName> = {
  index: 'today',
  evolucao: 'stats',
  loja: 'store',
  ranking: 'ranking',
  perfil: 'profile',
}

/** Barra de jogo: faixa com contorno de pixel em cima e a aba atual como um bloco amarelo. */
export function TabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  const { colors } = useTheme()
  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: insets.bottom + space[1], backgroundColor: colors.paperRaised, borderTopColor: colors.line },
      ]}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index
        const label = descriptors[route.key].options.title ?? route.name
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
              if (!focused && !event.defaultPrevented) navigation.navigate(route.name)
            }}
            style={styles.item}
          >
            <View
              style={[
                styles.tab,
                focused && {
                  backgroundColor: colors.coin,
                  borderColor: colors.line,
                  borderBottomWidth: 5,
                },
              ]}
            >
              <Icon name={ICONS[route.name] ?? 'circle'} size={22} color={focused ? colors.onBright : colors.pencil} />
              <Text variant="tiny" color={focused ? colors.onBright : colors.pencil} numberOfLines={1}>
                {label}
              </Text>
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: PX, paddingTop: space[1], paddingHorizontal: space[1] },
  item: { flex: 1, paddingHorizontal: 2 },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 56,
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: radius.m,
  },
})
