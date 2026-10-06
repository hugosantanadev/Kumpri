import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { CharacterState, Period, Spices, TitleCode } from '@shared/api/types'
import { categoryColor, categoryLabel } from '@shared/lib/categories'
import { safeTimeZone } from '@shared/lib/datetime'
import { plural } from '@shared/lib/days'
import { tiersOf } from '@shared/lib/equipment'
import { isMasterTitle, titleLabel } from '@shared/lib/titles'

import { Text } from '../../components/Text'
import { PixelIcon } from '../../game/PixelSprite'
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
  title: TitleCode | null
  /** Categoria em alta e café do quarto (vem da tela Hoje). */
  spices?: Spices
}

/** O topo da tela Hoje: o quarto do personagem e, por cima, só o cumprimento, a data, o título e "Melhorar". */
export function RoomHero({ period, greeting, dateLabel, dateShort, wearing, state, strength, title, spices }: Props) {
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
          <View style={styles.dateRow} accessible accessibilityLabel={dateLabel}>
            <Text variant="smallBold" tone="pencil">
              {dateShort}
            </Text>
            {title && (
              <View
                style={[
                  styles.title,
                  { borderColor: colors.line, backgroundColor: isMasterTitle(title) ? colors.coin : colors.paperRaised },
                ]}
              >
                <PixelIcon name="star" size={14} />
                <Text variant="tiny" color={isMasterTitle(title) ? colors.onBright : colors.ink}>
                  {titleLabel(title)}
                </Text>
              </View>
            )}
          </View>
        </View>
        <Pressable
          onPress={() => router.push('/loja')}
          accessibilityRole="button"
          accessibilityLabel="Melhorar o quarto"
          style={({ pressed }) => [
            styles.upgrade,
            {
              borderColor: colors.line,
              backgroundColor: colors.paperRaised,
              borderBottomWidth: pressed ? 2 : 5,
              marginTop: pressed ? 3 : 0,
            },
          ]}
        >
          <Text variant="smallLabel">Melhorar</Text>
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
  dateRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  title: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: space[2],
    borderWidth: 2,
    borderRadius: radius.s,
  },
  upgrade: { paddingHorizontal: space[3], paddingVertical: space[1], borderWidth: 2, borderRadius: radius.m },
  placeholder: { aspectRatio: 128 / 72, borderWidth: 3, borderRadius: radius.l },
})
