import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import { Button } from '../../components/Button'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { Wordmark } from '../../components/Wordmark'
import { HeroScene } from '../../game/HeroScene'
import { PixelIcon } from '../../game/PixelSprite'
import { space } from '../../theme/tokens'

const POINTS = [
  { icon: 'flame', text: 'Cumpra o dia e veja a sequência crescer.' },
  { icon: 'gem', text: 'Suba de elo e ganhe títulos como "Mestre nos estudos".' },
  { icon: 'coin', text: 'Moedas viram melhorias: seu quarto começa com um colchão.' },
] as const

/** Primeira tela de quem não tem sessão: o que é o app e os dois caminhos. */
export default function WelcomeScreen() {
  return (
    <Screen contentStyle={styles.content}>
      <Wordmark large />
      <Text variant="hero">Sua rotina vira um jogo.</Text>
      <Text tone="pencil">Estudar, treinar, ler e dormir no horário valem XP, moedas e dias seguidos.</Text>
      <HeroScene />
      <View style={styles.points}>
        {POINTS.map((point) => (
          <View key={point.icon} style={styles.point}>
            <PixelIcon name={point.icon} size={22} />
            <Text style={styles.pointText}>{point.text}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Button block onPress={() => router.push('/cadastro')}>
          Criar conta grátis
        </Button>
        <Button block variant="secondary" onPress={() => router.push('/entrar')}>
          Já tenho conta
        </Button>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: { gap: space[5] },
  points: { gap: space[3] },
  point: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  pointText: { flex: 1 },
  actions: { gap: space[3] },
})
