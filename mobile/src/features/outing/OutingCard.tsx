import { StyleSheet, View } from 'react-native'

import type { Outing } from '@shared/api/types'
import { plural } from '@shared/lib/days'
import { destinationLabel, outingStory } from '@shared/lib/outings'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormAlert } from '../../components/Field'
import { Text } from '../../components/Text'
import { PixelIcon } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useCharacter } from '../store/storeApi'
import { useCollectOuting } from './outingApi'

/**
 * A volta da saída da noite, numa linha do bloco "Para pegar": para onde foi, o que aconteceu e o presente.
 * Aparece de manhã, depois de um dia cumprido.
 */
export function OutingCard({ outing }: { outing: Outing }) {
  const { colors } = useTheme()
  const collect = useCollectOuting()
  const character = useCharacter()
  const place = destinationLabel(outing.destination, character.data?.career.code)
  const gifts = [plural(outing.coins, 'moeda', 'moedas')]
  if (outing.item) gifts.push(outing.item.owned ? `${outing.item.name} (você já tem)` : outing.item.name)
  if (outing.book) gifts.push('uma dica de livro')

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={[styles.icon, { borderColor: colors.line, backgroundColor: colors.coinSoft }]}>
          <PixelIcon name="coin" size={20} />
        </View>
        <View style={styles.text}>
          <Text variant="bodyBold">Ontem à noite: {place}</Text>
          <Text variant="small" tone="pencil">
            {outingStory(outing.destination, outing.story)}
          </Text>
          <Text variant="xsBold">Trouxe: {gifts.join(', ')}</Text>
        </View>
        <Button small disabled={collect.isPending} onPress={() => collect.mutate(outing.id)} label="Pegar o presente da saída da noite">
          Pegar
        </Button>
      </View>
      {collect.error && <FormAlert>{asApiError(collect.error).message}</FormAlert>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: space[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  icon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: radius.m },
  text: { flex: 1, gap: 2 },
})
