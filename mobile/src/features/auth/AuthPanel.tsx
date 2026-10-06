import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { PixelBox } from '../../components/PixelBox'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { Wordmark } from '../../components/Wordmark'
import { Avatar } from '../../game/Avatar'
import { space } from '../../theme/tokens'

/** Moldura de entrar e cadastro: a marca, o mascote espiando e o formulário num painel de jogo. */
export function AuthPanel({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <Screen back contentStyle={styles.content}>
      <Wordmark />
      <View style={styles.panelWrap}>
        <View style={styles.peek}>
          <Avatar wearing={['cap_red']} strength={1} scale={3} idle />
        </View>
        <PixelBox shadow="step" rounded="l" contentStyle={styles.panel}>
          <Text variant="title" accessibilityRole="header">
            {title}
          </Text>
          {children}
        </PixelBox>
      </View>
      <View style={styles.footer}>{footer}</View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: space[4] },
  panelWrap: { marginTop: space[8] },
  peek: { position: 'absolute', right: space[4], top: -54, zIndex: 1 },
  panel: { padding: space[4], gap: space[4] },
  footer: { alignItems: 'center' },
})
