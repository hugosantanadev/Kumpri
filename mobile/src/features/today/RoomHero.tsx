import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { CharacterState, Period, Spices } from '@shared/api/types'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { safeTimeZone } from '@shared/lib/datetime'
import { plural } from '@shared/lib/days'
import { tiersOf } from '@shared/lib/equipment'

import { Text } from '../../components/Text'
import { RoomScene } from '../../game/RoomScene'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useCurrentUser } from '../../auth/context'
import { useReading } from '../books/booksApi'
import { useDrinkCoffee } from './todayApi'
import { useEquipment, useRoom } from '../store/storeApi'

type Props = {
  period: Period
  greeting: string
  dateLabel: string
  dateShort: string
  wearing: readonly string[]
  state: CharacterState
  strength: number
  /** Categoria em alta e café do quarto (vem da tela Hoje). */
  spices?: Spices
}

/** O topo da tela Hoje: o cumprimento e a data, o quarto do personagem e um atalho discreto para melhorá-lo. */
export function RoomHero({ period, greeting, dateLabel, dateShort, wearing, state, strength, spices }: Props) {
  const { colors } = useTheme()
  const room = useRoom()
  const equipment = useEquipment()
  const reading = useReading()
  const drink = useDrinkCoffee()
  const zone = safeTimeZone(useCurrentUser().timeZone)

  return (
    <View style={styles.hero}>
      <View style={styles.bar}>
        <View style={styles.heading}>
          <Text variant="title" accessibilityRole="header">
            {greeting}
          </Text>
          <Text variant="smallBold" tone="pencil" accessibilityLabel={dateLabel}>
            {dateShort}
          </Text>
        </View>
        <Pressable onPress={() => router.push('/loja')} accessibilityRole="button" accessibilityLabel="Melhorar o quarto" hitSlop={10}>
          <Text variant="smallBold" tone="pen">
            Melhorar
          </Text>
        </Pressable>
      </View>
      {room.isPending || equipment.isPending ? (
        <View style={[styles.placeholder, { borderColor: colors.line, backgroundColor: colors.paperSunk }]} />
      ) : (
        <RoomScene
          equipment={tiersOf(equipment.data)}
          items={room.data?.items.map((placed) => placed.item.code) ?? []}
          wearing={wearing}
          strength={strength}
          sleeping={state === 'SLEEPING'}
          books={reading.data?.shelf.length ?? 0}
          onCoffee={spices?.coffeeReady && !drink.isPending ? () => drink.mutate() : undefined}
          period={period}
        />
      )}
      {spices && (
        <View style={styles.spices}>
          {spices.trendingBonus > 0 && (
            <View style={styles.spice} accessible accessibilityLabel={`Em alta hoje: ${categoryLabel(spices.trending)}, mais ${plural(spices.trendingBonus, 'moeda', 'moedas')} por tarefa`}>
              <View style={[styles.dot, { backgroundColor: categoryColor(spices.trending), borderColor: colors.line }]} />
              <Text variant="xsBold">
                Em alta: {categoryLabel(spices.trending)} (+{spices.trendingBonus})
              </Text>
            </View>
          )}
          {spices.coffeeReady && (
            <Text variant="xsBold" tone="pencil">
              Café pronto: toque nele
            </Text>
          )}
          {spices.coffeeActive && spices.activeUntil && (
            <Text variant="xsBold" tone="doneStrong">
              Café tomado: +{spices.coffeeBonus} na próxima até{' '}
              {new Date(spices.activeUntil).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: zone })}
            </Text>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { gap: space[3] },
  spices: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[3], marginTop: -space[1] },
  spice: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  dot: { width: 10, height: 10, borderWidth: 1, borderRadius: 2 },
  bar: { flexDirection: 'row', alignItems: 'flex-start', gap: space[3] },
  heading: { flex: 1, gap: 2 },
  placeholder: { aspectRatio: 128 / 72, borderWidth: 3, borderRadius: radius.l },
})
