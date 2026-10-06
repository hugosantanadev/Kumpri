import { useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'

import { useAuth } from '../../auth/context'
import { Button } from '../../components/Button'
import { Text } from '../../components/Text'
import { Wordmark } from '../../components/Wordmark'
import { useTheme } from '../../theme/ThemeProvider'
import { space } from '../../theme/tokens'

/** Enquanto a sessão é restaurada, ou quando o servidor não respondeu. */
export function SessionScreen() {
  const { state, retry } = useAuth()
  const { colors } = useTheme()
  return (
    <View style={[styles.screen, { backgroundColor: colors.paper }]}>
      <Wordmark large />
      {state.status === 'offline' ? (
        <View style={styles.offline} accessibilityRole="alert">
          <Text variant="bodyBold" center>
            Não foi possível falar com o servidor.
          </Text>
          <Text variant="small" tone="pencil" center>
            Confira sua conexão. Se ela estiver normal, o servidor pode estar fora do ar.
          </Text>
          <Button onPress={retry}>Tentar de novo</Button>
        </View>
      ) : (
        <LoadingBlocks />
      )}
    </View>
  )
}

/** Carregando de jogo: três blocos que acendem um de cada vez. */
function LoadingBlocks() {
  const { colors } = useTheme()
  const [step] = useState(() => new Animated.Value(0))
  useEffect(() => {
    const loop = Animated.loop(Animated.timing(step, { toValue: 3, duration: 900, useNativeDriver: false }))
    loop.start()
    return () => loop.stop()
  }, [step])
  return (
    <View style={styles.blocks} accessibilityLabel="Abrindo sua agenda" accessibilityRole="progressbar">
      {[0, 1, 2].map((index) => (
        <Animated.View
          key={index}
          style={[
            styles.block,
            {
              borderColor: colors.line,
              backgroundColor: step.interpolate({
                inputRange: [0, index, index + 0.99, index + 1, 3],
                outputRange: [colors.paperSunk, colors.paperSunk, colors.coin, colors.paperSunk, colors.paperSunk],
                extrapolate: 'clamp',
              }),
            },
          ]}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[6], padding: space[6] },
  offline: { alignItems: 'center', gap: space[3], maxWidth: 340 },
  blocks: { flexDirection: 'row', gap: 6 },
  block: { width: 14, height: 14, borderWidth: 2 },
})
