import { StyleSheet, View } from 'react-native'

import type { Outing } from '@shared/api/types'
import { BOOK } from '@shared/game/pixel/art/scenery'
import { plural } from '@shared/lib/days'
import { destinationLabel, outingStory } from '@shared/lib/outings'

import { asApiError } from '../../api/errors'
import { Button } from '../../components/Button'
import { FormAlert } from '../../components/Field'
import { PixelBox } from '../../components/PixelBox'
import { Text } from '../../components/Text'
import { PixelIcon, PixelSprite } from '../../game/PixelSprite'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { ItemSticker } from '../store/ItemSticker'
import { useCharacter } from '../store/storeApi'
import { useCollectOuting } from './outingApi'

/**
 * A volta da saída da noite: para onde foi, o que aconteceu e o presente para pegar. Aparece de manhã, depois
 * de um dia cumprido.
 */
export function OutingCard({ outing }: { outing: Outing }) {
  const { colors } = useTheme()
  const collect = useCollectOuting()
  const character = useCharacter()
  const place = destinationLabel(outing.destination, character.data?.career.code)

  return (
    <PixelBox shadow="step" background={colors.paperRaised} contentStyle={styles.card}>
      <Text variant="smallLabel" tone="pencil">
        ONTEM À NOITE · {place.toUpperCase()}
      </Text>
      <Text>{outingStory(outing.destination, outing.story)}</Text>
      <View style={styles.gifts} accessible accessibilityLabel="O presente que trouxe">
        <View style={[styles.gift, { borderColor: colors.line, backgroundColor: colors.coinSoft }]}>
          <PixelIcon name="coin" size={16} />
          <Text variant="smallBold">{plural(outing.coins, 'moeda', 'moedas')}</Text>
        </View>
        {outing.item && (
          <View style={[styles.gift, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
            <ItemSticker item={outing.item} />
            <Text variant="smallBold">{outing.item.owned ? `${outing.item.name} (você já tem)` : outing.item.name}</Text>
          </View>
        )}
        {outing.book && (
          <View style={[styles.gift, { borderColor: colors.line, backgroundColor: colors.paperSunk }]}>
            <PixelSprite sprite={BOOK} scale={2} />
            <Text variant="smallBold">Uma dica de livro</Text>
          </View>
        )}
      </View>
      {collect.error && <FormAlert>{asApiError(collect.error).message}</FormAlert>}
      <Button block disabled={collect.isPending} onPress={() => collect.mutate(outing.id)}>
        Pegar o presente
      </Button>
    </PixelBox>
  )
}

const styles = StyleSheet.create({
  card: { gap: space[3], padding: space[4] },
  gifts: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2] },
  gift: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingHorizontal: space[3], paddingVertical: space[1], borderWidth: 2, borderRadius: radius.m },
})
