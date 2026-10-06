import { Pressable, StyleSheet, View } from 'react-native'
import { router } from 'expo-router'

import type { CharacterState, Period, TitleCode } from '@shared/api/types'
import { tiersOf } from '@shared/lib/equipment'
import { isMasterTitle, titleLabel } from '@shared/lib/titles'

import { Text } from '../../components/Text'
import { PixelIcon } from '../../game/PixelSprite'
import { RoomScene } from '../../game/RoomScene'
import { useTheme } from '../../theme/ThemeProvider'
import { radius, space } from '../../theme/tokens'
import { useReading } from '../books/booksApi'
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
}

/** O topo da tela Hoje: o quarto do personagem e, por cima, só o cumprimento, a data, o título e "Melhorar". */
export function RoomHero({ period, greeting, dateLabel, dateShort, wearing, state, strength, title }: Props) {
  const { colors } = useTheme()
  const room = useRoom()
  const equipment = useEquipment()
  const reading = useReading()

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
          period={period}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { gap: space[3] },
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
