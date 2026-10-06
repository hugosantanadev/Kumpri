import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import { wornCodes } from '@shared/game/pixel/items'
import { itemKind } from '@shared/lib/collection'
import { hourIn, safeTimeZone, timeOfDay } from '@shared/lib/datetime'
import { tiersOf } from '@shared/lib/equipment'

import { asApiError } from '../../api/errors'
import { useCurrentUser } from '../../auth/context'
import { Button } from '../../components/Button'
import { Empty, Loading } from '../../components/Feedback'
import { FormAlert } from '../../components/Field'
import { Screen } from '../../components/Screen'
import { Text } from '../../components/Text'
import { useReading } from '../../features/books/booksApi'
import { ItemSticker } from '../../features/store/ItemSticker'
import { useCharacter, useEquipment, useRemoveItem, useRoom } from '../../features/store/storeApi'
import { RoomScene } from '../../game/RoomScene'
import { useNow } from '../../lib/useNow'
import { useTheme } from '../../theme/ThemeProvider'
import { space } from '../../theme/tokens'

/** O quarto desenhado e, embaixo, a decoração que está nele para tirar. */
export default function RoomScreen() {
  const { colors } = useTheme()
  const room = useRoom()
  const remove = useRemoveItem()
  const character = useCharacter()
  const equipment = useEquipment()
  const reading = useReading()
  const user = useCurrentUser()
  const period = timeOfDay(hourIn(safeTimeZone(user.timeZone), useNow()))
  const strength = character.data?.attributes.find((status) => status.attribute === 'STRENGTH')?.level ?? 1
  const error = room.error ?? remove.error

  return (
    <Screen title="Seu quarto" back onRefresh={() => room.refetch()}>
      {room.data && (
        <RoomScene
          equipment={tiersOf(equipment.data)}
          items={room.data.items.map((placed) => placed.item.code)}
          wearing={wornCodes(character.data)}
          sleeping={character.data?.state === 'SLEEPING'}
          strength={strength}
          books={reading.data?.shelf.length ?? 0}
          period={period}
        />
      )}
      <Text variant="small" tone="pencil">
        As melhorias (cama, mesa, computador…) aparecem sozinhas. Aqui você escolhe a decoração que fica no quarto.
      </Text>
      {room.isPending && <Loading />}
      {error && <FormAlert>{asApiError(error).message}</FormAlert>}
      {room.data?.items.length === 0 && <Empty title="Nenhuma decoração ainda" text="Que tal começar por uma caneca de café? Custa só 5 moedas." />}
      <View style={styles.list}>
        {room.data?.items.map((placed) => (
          <View key={placed.id} style={[styles.row, { borderColor: colors.rule }]}>
            <ItemSticker item={placed.item} />
            <View style={styles.flex}>
              <Text variant="bodyBold">{placed.item.name}</Text>
              <Text variant="xs" tone="pencil">
                {itemKind(placed.item)}
              </Text>
            </View>
            <Button variant="quiet" small disabled={remove.isPending} onPress={() => remove.mutate(placed.id)} label={`Tirar do quarto: ${placed.item.name}`}>
              Tirar
            </Button>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Button block variant="secondary" onPress={() => router.push({ pathname: '/loja', params: { visao: 'melhorias' } })}>
          Melhorar o quarto
        </Button>
        <Button block variant="secondary" onPress={() => router.push({ pathname: '/loja', params: { visao: 'colecao' } })}>
          Minha coleção
        </Button>
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2], borderBottomWidth: 1 },
  actions: { gap: space[3] },
})
