import { StyleSheet } from 'react-native'
import { router } from 'expo-router'

import { Button } from '../../components/Button'
import { PixelBox } from '../../components/PixelBox'
import { Text } from '../../components/Text'
import { space } from '../../theme/tokens'
import { useMissions } from '../missions/missionsApi'

/** Primeiro acesso, sem nenhuma missão: começar por uma trilha pronta ou criar do zero. */
export function StartCard() {
  const missions = useMissions(false)
  if (!missions.data || missions.data.length > 0) return null
  return (
    <PixelBox shadow="step" contentStyle={styles.card}>
      <Text variant="heading">Por onde começar?</Text>
      <Text>Escolha uma trilha pronta (ficar forte, passar na prova, ler mais...) ou monte suas missões do zero.</Text>
      <Button block onPress={() => router.push('/trilhas')}>
        Ver trilhas prontas
      </Button>
      <Button block variant="secondary" onPress={() => router.push('/missoes/nova')}>
        Criar uma missão
      </Button>
    </PixelBox>
  )
}

const styles = StyleSheet.create({
  card: { gap: space[3], padding: space[4] },
})
